"""Gera as camadas 3D (parallax) das ilustrações de cena.

Roda FORA do app, só para preparar as imagens:
    pip install rembg onnxruntime opencv-contrib-python-headless pillow numpy
    # modelo de profundidade (Depth Anything v2 small, ONNX, entrada 518x518):
    # https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx
    python tools/make_parallax.py --depth-model da2s.onnx assets/img/p1_1.png [outras...]
    python tools/make_parallax.py --depth-model da2s.onnx --all      # todas + reescreve o manifesto

Como funciona (por ilustração):
  1. rembg recorta o personagem (bordas nítidas); fragmentos soltos são descartados.
  2. O mapa de profundidade fatia o resto do cenário em planos (longe → perto).
  3. Cada plano ganha uma "sobra" reconstruída (inpainting) por baixo dos planos da frente,
     para não abrir buracos quando as camadas se deslocam.
  4. Elementos marcados à mão em tools/parallax_regions/<nome>.json (hologramas etc.)
     viram camadas próprias.
Saída: assets/img/layers/<nome>_L<i>.(jpg|webp) (+ <nome>_<extra>.webp) e, com --all,
app/js/parallax_manifest.js (arquivo GERADO — não editar à mão).

JSON opcional por imagem (tools/parallax_regions/<nome>.json):
  { "size": [768,1376], "bands": 3, "fg_max": 1,
    "layers": [ { "name": "holo1", "polys": [[[x,y],...]], "z": 0.3, "front": false } ] }
"""
import argparse
import glob
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

MAX_W = 768
MARGIN = 44          # px de sobra reconstruída sob os planos da frente
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'img', 'layers')

# Ilustrações usadas pelas histórias → caminhos (no app) que mostram a mesma imagem
SCENES = {
    'p1_1.png': ['p1_1.png', 'p1_1.jpg'],
    'p1_2.png': ['p1_2.png', 'p1_2.jpg', 'paris_pantheon.jpg'],
    'paris_cdg.jpg': ['paris_cdg.jpg', 'p2_1.png', 'p2_2.png'],
    'geneve_lac_leman.jpg': ['geneve_lac_leman.jpg', 'geneve_jetdeau.jpg', 'geneve_jetdeau.png'],
    'dakar_goree.jpg': ['dakar_goree.jpg', 'dakar_goree.png'],
    'quebec_frontenac.jpg': ['quebec_frontenac.jpg', 'quebec_frontenac.png'],
    'abidjan_plateau.jpg': ['abidjan_plateau.jpg'],
    'bruxelles_cbbd.jpg': ['bruxelles_cbbd.jpg'],
    'bruxelles_grand_place.jpg': ['bruxelles_grand_place.jpg'],
    'bruxelles_sablon.jpg': ['bruxelles_sablon.jpg'],
    'dakar_griot_baobab.jpg': ['dakar_griot_baobab.jpg'],
    'haiti_citadelle.jpg': ['haiti_citadelle.jpg'],
    'madagascar_baobab.jpg': ['madagascar_baobab.jpg'],
    'monaco_hercule.jpg': ['monaco_hercule.jpg'],
    'quebec_chasse_galerie.jpg': ['quebec_chasse_galerie.jpg'],
}

_sessions = {}


def depth_map(rgb, model):
    """Profundidade 0 (longe) … 1 (perto), no tamanho da imagem, com bordas coladas ao desenho."""
    import onnxruntime as ort
    if model not in _sessions:
        _sessions[model] = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
    sess = _sessions[model]
    h, w = rgb.shape[:2]
    x = cv2.resize(rgb, (518, 518), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    d = sess.run(None, {sess.get_inputs()[0].name: x})[0].squeeze()
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if hasattr(cv2, 'ximgproc'):
        d = cv2.ximgproc.guidedFilter(rgb, d, 10, 1e-3)
    return np.clip(d, 0, 1)


def person_mask(img, model_name, spec):
    from rembg import new_session, remove
    key = 'rembg:' + model_name
    if key not in _sessions:
        _sessions[key] = new_session(model_name)
    m = np.array(remove(img, session=_sessions[key], only_mask=True, post_process_mask=True).convert('L'))
    # Descarta fragmentos soltos (pedaços de figurantes "rasgam" ao mover)
    n, lab, stats, _ = cv2.connectedComponentsWithStats((m > 127).astype(np.uint8))
    if n > 2:
        order = sorted(range(1, n), key=lambda i: -stats[i, cv2.CC_STAT_AREA])
        keep = [i for i in order if stats[i, cv2.CC_STAT_AREA] >= 0.25 * stats[order[0], cv2.CC_STAT_AREA]]
        keep = keep[:spec.get('fg_max', len(keep))]
        solid = cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((9, 9), np.uint8))
        m = (m * solid).astype(np.uint8)
    return m


def inpaint(bgr, hole, big=False):
    """Reconstrói a área `hole` (o que fica escondido atrás dos planos da frente).

    Perto da borda do buraco — a única parte que aparece quando a câmera gira — a textura
    vizinha é ESPELHADA para dentro (cada ponto copia o ponto simétrico em relação à borda
    mais próxima): linhas do cenário continuam retas, nada fica borrado e nunca se copia o
    personagem. Mais para dentro, onde o espelho não alcança, entra um preenchimento suave.
    """
    if not hole.any():
        return bgr
    h, w = hole.shape
    # preenchimento suave de base (baixa resolução)
    s = 0.25
    sb = cv2.resize(bgr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    sh = cv2.resize(hole, (sb.shape[1], sb.shape[0]), interpolation=cv2.INTER_NEAREST)
    base = cv2.inpaint(sb, sh, 7, cv2.INPAINT_TELEA)
    base = cv2.GaussianBlur(cv2.resize(base, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 3)

    # ponto válido mais próximo de cada pixel do buraco
    dist, labels = cv2.distanceTransformWithLabels((hole > 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(hole == 0)
    lut_x = np.zeros(labels.max() + 1, np.float32)
    lut_y = np.zeros(labels.max() + 1, np.float32)
    lut_x[labels[ys, xs]] = xs
    lut_y[labels[ys, xs]] = ys
    qx, qy = lut_x[labels], lut_y[labels]
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    mx, my = 2 * qx - gx, 2 * qy - gy                      # ponto simétrico
    inside = (mx >= 0) & (mx < w) & (my >= 0) & (my < h)
    mxi, myi = np.clip(mx, 0, w - 1).astype(np.int32), np.clip(my, 0, h - 1).astype(np.int32)
    ok = inside & (hole[myi, mxi] == 0) & (hole > 0)
    mirrored = cv2.remap(bgr, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # peso: espelho perto da borda, some aos poucos até REACH px; costuras suavizadas
    REACH = 150.0
    wgt = np.where(ok, np.clip(1.25 - dist / REACH, 0, 1), 0).astype(np.float32)
    wgt = cv2.GaussianBlur(wgt, (0, 0), 2.5)[..., None]
    fill = mirrored.astype(np.float32) * wgt + base.astype(np.float32) * (1 - wgt)
    fill = cv2.GaussianBlur(fill, (0, 0), 0.8)
    soft = cv2.GaussianBlur(hole, (0, 0), 1.5).astype(np.float32)[..., None] / 255.0
    return (bgr * (1 - soft) + fill * soft).astype(np.uint8)


def split_bands(d, free, k):
    """Divide os pixels livres (sem personagem) em k planos pela profundidade."""
    vals = d[free].reshape(-1, 1)
    if len(vals) < 1000:
        return []
    sample = vals[np.random.RandomState(0).choice(len(vals), min(len(vals), 60000), replace=False)]
    _, _, centers = cv2.kmeans(sample, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 1e-4), 4, cv2.KMEANS_PP_CENTERS)
    cs = np.sort(centers.ravel())
    cuts = (cs[:-1] + cs[1:]) / 2
    lab = np.digitize(d, cuts).astype(np.uint8)
    lab = cv2.medianBlur(lab, 17)          # tira ilhas e serrilhado entre planos
    return [((lab == i) & free) for i in range(k)]


def process(path, args):
    name = os.path.splitext(os.path.basename(path))[0]
    regions = os.path.join(ROOT, 'tools', 'parallax_regions', f'{name}.json')
    spec = json.load(open(regions, encoding='utf-8')) if os.path.exists(regions) else {}
    for old in glob.glob(os.path.join(OUT, f'{name}_*')):
        os.remove(old)

    img = Image.open(path).convert('RGB')
    if img.width > MAX_W:
        img = img.resize((MAX_W, round(img.height * MAX_W / img.width)), Image.LANCZOS)
    rgb = np.array(img)
    h, w = rgb.shape[:2]
    d = depth_map(rgb, args.depth_model)
    m = person_mask(img, args.model, spec)
    char = m > 127

    out = []   # [{file, z, kind, front}]

    # Elementos marcados à mão (hologramas): recortados e apagados da base
    extras = []
    if spec.get('layers'):
        k = w / spec['size'][0]
        erase = np.zeros((h, w), np.uint8)
        for layer in spec['layers']:
            lm = np.zeros((h, w), np.uint8)
            for poly in layer['polys']:
                cv2.fillPoly(lm, [np.round(np.array(poly) * k).astype(np.int32)], 255)
            la = cv2.GaussianBlur(lm, (0, 0), 2.0)
            f = f"{name}_{layer['name']}.webp"
            Image.fromarray(np.dstack([rgb, la]), 'RGBA').save(os.path.join(OUT, f), quality=88, method=6)
            erase |= cv2.dilate(lm, np.ones((13, 13), np.uint8))
            extras.append({'file': f, 'z': layer.get('z', float(np.median(d[lm > 0]))), 'kind': 'holo',
                           'front': bool(layer.get('front'))})
        rgb = cv2.cvtColor(inpaint(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), erase), cv2.COLOR_BGR2RGB)
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

    # Planos: cenário fatiado pela profundidade + personagem
    planes = []
    for b in split_bands(d, ~char, spec.get('bands', args.bands)):
        if b.mean() >= 0.015:
            planes.append({'mask': b, 'z': float(np.median(d[b])), 'kind': 'plane'})
    if char.mean() >= 0.01:
        planes.append({'mask': char, 'z': float(np.median(d[char])), 'kind': 'fg', 'soft': m})
    planes.sort(key=lambda p: p['z'])
    # pixels que sobraram (planos pequenos descartados) vão para o plano do fundo
    covered = np.zeros((h, w), bool)
    for p in planes:
        covered |= p['mask']
    planes[0]['mask'] = planes[0]['mask'] | ~covered

    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * MARGIN + 1, 2 * MARGIN + 1))
    for i, p in enumerate(planes):
        own = p['mask'].astype(np.uint8) * 255
        nearer = np.zeros((h, w), np.uint8)
        for q in planes[i + 1:]:
            nearer |= q['mask'].astype(np.uint8) * 255
        if i == 0:
            hole = cv2.dilate(nearer, np.ones((11, 11), np.uint8))
            color = inpaint(bgr, hole)
            f = f'{name}_L0.jpg'
            cv2.imwrite(os.path.join(OUT, f), color, [cv2.IMWRITE_JPEG_QUALITY, 84])
        else:
            fill = cv2.bitwise_and(cv2.dilate(own, ker), nearer)        # sobra sob os planos da frente
            # o buraco é TODA a área dos planos da frente, para as cores deles não vazarem na sobra
            # … e inclui uma faixa de 5 px junto à borda, onde sobra o contorno do objeto da frente
            hole = cv2.dilate(nearer, np.ones((11, 11), np.uint8))
            color = inpaint(bgr, hole)
            alpha = cv2.bitwise_or(own, fill)
            if p['kind'] == 'fg':
                # recorte 1 px para dentro: tira a franja clara do fundo em volta do personagem
                alpha = np.maximum(cv2.GaussianBlur(cv2.erode(p['soft'], np.ones((3, 3), np.uint8)), (0, 0), 1.0), fill)
            else:
                alpha = cv2.GaussianBlur(alpha, (0, 0), 1.3)
            f = f'{name}_L{i}.webp'
            Image.fromarray(np.dstack([cv2.cvtColor(color, cv2.COLOR_BGR2RGB), alpha]), 'RGBA').save(
                os.path.join(OUT, f), quality=86, method=6)
        out.append({'file': f, 'z': round(p['z'], 3), 'kind': 'bg' if i == 0 else p['kind'], 'front': False})

    char_z = next((o['z'] for o in out if o['kind'] == 'fg'), 0.7)
    for e in extras:
        e['z'] = round(char_z + 0.08 if e['front'] else min(e['z'], char_z - 0.03), 3)
    layers = sorted(out + extras, key=lambda o: (o['kind'] != 'bg', o['z']))
    # hologramas da frente em escadinha, para cada um ter a sua profundidade
    step = 0
    for o in layers:
        if o['kind'] == 'holo' and o['front']:
            o['z'] = round(o['z'] + 0.07 * step, 3)
            step += 1
    print(f"{name}: {w}x{h} → " + ', '.join(f"{o['kind']}@{o['z']}" for o in layers))
    return layers


def write_manifest(result):
    lines = [
        '/**',
        ' * Camadas 3D por ilustração — ARQUIVO GERADO por tools/make_parallax.py --all (não editar).',
        ' * Ordem = de trás para a frente. z = profundidade (0 longe … 1 perto); o motor calcula o',
        " * deslocamento a partir dela. kind: 'bg' fundo opaco | 'plane' plano do cenário |",
        " * 'fg' personagem | 'holo' holograma (brilha e flutua sozinho).",
        ' */',
        "const L = '../assets/img/layers/';",
        "const I = '../assets/img/';",
        '',
    ]
    keys = []
    for src, layers in result.items():
        var = 'S_' + os.path.splitext(src)[0].upper()
        lines.append(f'const {var} = [')
        for o in layers:
            lines.append(f"  {{ kind: '{o['kind']}', src: L + '{o['file']}', z: {o['z']} }},")
        lines.append('];')
        for alias in SCENES[src]:
            keys.append(f"  [I + '{alias}']: {var},")
    lines += ['', 'export const PARALLAX_LAYERS = {'] + keys + ['};', '']
    with open(os.path.join(ROOT, 'app', 'js', 'parallax_manifest.js'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(lines))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('images', nargs='*')
    ap.add_argument('--all', action='store_true', help='todas as ilustrações das histórias + manifesto')
    ap.add_argument('--depth-model', required=True)
    ap.add_argument('--model', default='isnet-general-use', help='modelo do rembg')
    ap.add_argument('--bands', type=int, default=3, help='planos do cenário (além do personagem)')
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)

    if args.all:
        result = {src: process(os.path.join(ROOT, 'assets', 'img', src), args) for src in SCENES}
        write_manifest(result)
        print('manifesto: app/js/parallax_manifest.js')
    elif args.images:
        for path in args.images:
            process(path, args)
    else:
        sys.exit('informe as imagens ou --all')


if __name__ == '__main__':
    main()
