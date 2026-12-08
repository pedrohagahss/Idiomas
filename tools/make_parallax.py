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


_lama = {'path': None, 'model': None}


def lama_inpaint(bgr, hole):
    """Reconstrução com LaMa (modelo de inpainting): continua linhas, fachadas e texturas de verdade."""
    import torch
    if _lama['model'] is None:
        torch.set_num_threads(4)
        _lama['model'] = torch.jit.load(_lama['path'], map_location='cpu').eval()
    h, w = hole.shape
    H, W = (h + 7) // 8 * 8, (w + 7) // 8 * 8
    im = np.pad(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), ((0, H - h), (0, W - w), (0, 0)), mode='reflect')
    mk = np.pad(hole, ((0, H - h), (0, W - w)), mode='reflect')
    with torch.no_grad():
        o = _lama['model'](torch.from_numpy(im).permute(2, 0, 1)[None].float() / 255,
                           torch.from_numpy((mk > 0).astype(np.float32))[None, None])
    out = cv2.cvtColor(np.clip(o[0].permute(1, 2, 0).numpy() * 255, 0, 255).astype(np.uint8)[:h, :w], cv2.COLOR_RGB2BGR)
    # Leve desfoque gaussiano no que foi reconstruído, crescendo para dentro do buraco: a área
    # inventada lê-se como "fora de foco" (profundidade de campo) em vez de chamar atenção.
    dist = cv2.distanceTransform((hole > 0).astype(np.uint8), cv2.DIST_L2, 5)
    k1 = np.clip(dist / 10.0, 0, 1)[..., None]
    k2 = np.clip((dist - 10) / 30.0, 0, 1)[..., None]
    out = out * (1 - k1) + cv2.GaussianBlur(out, (0, 0), 1.6) * k1
    out = out * (1 - k2) + cv2.GaussianBlur(out.astype(np.uint8), (0, 0), 3.2) * k2
    soft = cv2.GaussianBlur(cv2.dilate(hole, np.ones((5, 5), np.uint8)), (0, 0), 1.5).astype(np.float32)[..., None] / 255.0
    return (out * soft + bgr * (1 - soft)).astype(np.uint8)


def inpaint(bgr, hole, big=False):
    """Reconstrói a área `hole` (o que fica escondido atrás dos planos da frente).

    Perto da borda do buraco — a única parte que aparece quando a câmera gira — a textura
    vizinha é ESPELHADA para dentro (cada ponto copia o ponto simétrico em relação à borda
    mais próxima): linhas do cenário continuam retas, nada fica borrado e nunca se copia o
    personagem. Mais para dentro, onde o espelho não alcança, entra um preenchimento suave.
    """
    if _lama['path'] and hole.any():
        return lama_inpaint(bgr, hole)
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


def split_bands(d, free, k, rgb=None):
    """Divide os pixels livres (sem personagem) em k planos pela profundidade."""
    vals = d[free].reshape(-1, 1)
    if len(vals) < 1000:
        return []
    sample = vals[np.random.RandomState(0).choice(len(vals), min(len(vals), 60000), replace=False)]
    _, _, centers = cv2.kmeans(sample, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 1e-4), 4, cv2.KMEANS_PP_CENTERS)
    cs = np.sort(centers.ravel())
    cuts = (cs[:-1] + cs[1:]) / 2
    # Cada "célula" do desenho (superpixel, que acompanha os traços e as áreas de cor) vai inteira
    # para um plano, pela sua profundidade mediana: a fronteira entre planos segue o contorno dos objetos.
    if rgb is not None:
        sp = cv2.ximgproc.createSuperpixelSLIC(cv2.cvtColor(cv2.GaussianBlur(rgb, (0, 0), 1), cv2.COLOR_RGB2LAB), cv2.ximgproc.SLICO, 12)
        sp.iterate(12)
        sp.enforceLabelConnectivity(40)
        cells = sp.getLabels()
        n = cells.max() + 1
        order = np.argsort(cells.ravel(), kind='stable')
        sorted_d = d.ravel()[order]
        starts = np.searchsorted(cells.ravel()[order], np.arange(n))
        med = np.array([np.median(c) if len(c) else 0 for c in np.split(sorted_d, starts[1:])], np.float32)
        snapped = cv2.medianBlur(np.digitize(med[cells], cuts).astype(np.uint8), 5)
        # …mas só onde há um degrau real de profundidade (borda de objeto). Em superfícies contínuas
        # (chão, fachada que se afasta) o corte é uma linha suave, que quase não se nota.
        smooth = cv2.medianBlur(np.digitize(d, cuts).astype(np.uint8), 21)
        gx, gy = cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(d, cv2.CV_32F, 0, 1, ksize=3)
        step = cv2.dilate((np.hypot(gx, gy) > 0.10).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
        lab = np.where(step > 0, snapped, smooth).astype(np.uint8)
        lab = cv2.medianBlur(lab, 5)
    else:
        lab = cv2.medianBlur(np.digitize(d, cuts).astype(np.uint8), 17)
    return [((lab == i) & free) for i in range(k)]


def vector_alpha(mask, scale=1.0, inset=0.0, min_area=60, smooth=1.6):
    """
    Contorno VETORIAL do recorte: traça o contorno da máscara, suaviza a curva (tira o serrilhado
    de pixel) e a redesenha com antisserrilhado em alta resolução (4× de superamostragem).
    Devolve o alfa (uint8) no tamanho `scale` × o da máscara. inset = px para dentro (tira franja).
    """
    m = (mask > 0).astype(np.uint8) * 255
    if inset > 0:
        r = int(np.ceil(inset))
        m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    h, w = m.shape
    ss = 4
    big = np.zeros((round(h * scale) * ss, round(w * scale) * ss), np.uint8)
    cnts, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    if hier is None:
        return np.zeros((round(h * scale), round(w * scale)), np.uint8)
    outer, holes = [], []
    for c, hr in zip(cnts, hier[0]):
        if cv2.contourArea(c) < min_area or len(c) < 8:
            continue
        pts = c[:, 0, :].astype(np.float32)
        # suavização gaussiana ao longo da curva fechada (as pontas "dão a volta")
        k = int(smooth * 3)
        ext = np.concatenate([pts[-k:], pts, pts[:k]])
        sm = np.stack([cv2.GaussianBlur(ext[:, i].reshape(-1, 1), (1, 0), smooth, sigmaY=smooth, borderType=cv2.BORDER_REPLICATE).ravel() for i in range(2)], 1)[k:-k]
        # pontos colados na borda da imagem ficam onde estão (a camada tem de ir até a borda)
        edge = (pts[:, 0] <= 0) | (pts[:, 0] >= w - 1) | (pts[:, 1] <= 0) | (pts[:, 1] >= h - 1)
        sm[edge] = pts[edge]
        poly = np.round((sm + 0.5) * scale * ss * 16).astype(np.int32)   # 4 bits de subpixel
        (holes if hr[3] >= 0 else outer).append(poly)
    if outer:
        cv2.fillPoly(big, outer, 255, lineType=cv2.LINE_AA, shift=4)
    if holes:
        cv2.fillPoly(big, holes, 0, lineType=cv2.LINE_AA, shift=4)
    return cv2.resize(big, (round(w * scale), round(h * scale)), interpolation=cv2.INTER_AREA)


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
    if _lama['path']:
        import gc
        _sessions.clear()
        gc.collect()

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
    for b in split_bands(d, ~char, spec.get('bands', args.bands), rgb):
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
        # O que fica escondido sob os planos da frente:
        #  - sob personagem ou objeto bem mais próximo (degrau de profundidade) → reconstruído (inpaint);
        #  - sob a continuação da MESMA superfície (chão, parede) → os pixels reais da ilustração,
        #    para o plano de trás continuar o desenho em vez de mostrar textura inventada.
        far_top = float(np.percentile(d[p['mask']], 97)) if p['kind'] != 'fg' else 1.0
        occl = np.zeros((h, w), np.uint8)
        for q in planes[i + 1:]:
            qm = q['mask'] if q['kind'] == 'fg' else (q['mask'] & (d > far_top + 0.10))
            occl |= qm.astype(np.uint8) * 255
        occl = cv2.morphologyEx(occl, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        if i == 0:
            hole = cv2.dilate(occl, np.ones((11, 11), np.uint8))
            color = inpaint(bgr, hole)
            f = f'{name}_L0.jpg'
            cv2.imwrite(os.path.join(OUT, f), color, [cv2.IMWRITE_JPEG_QUALITY, 84])
        else:
            fill = cv2.bitwise_and(cv2.dilate(own, ker), nearer)        # sobra sob os planos da frente
            # o buraco é TODA a área dos planos da frente, para as cores deles não vazarem na sobra
            # … e inclui uma faixa de 5 px junto à borda, onde sobra o contorno do objeto da frente
            hole = cv2.dilate(occl, np.ones((11, 11), np.uint8))
            color = inpaint(bgr, hole)
            # contorno vetorial: a borda visível do plano (onde não há plano da frente por cima)
            # é redesenhada como curva suave; personagem entra 0,8 px para tirar a franja do fundo
            S = args.scale
            alpha = vector_alpha(cv2.bitwise_or(own, fill), S, inset=0.8 if p['kind'] == 'fg' else 0.0, smooth=1.6 if p['kind'] == 'fg' else 3.0)
            big = cv2.resize(color, (alpha.shape[1], alpha.shape[0]), interpolation=cv2.INTER_LANCZOS4)
            f = f'{name}_L{i}.webp'
            Image.fromarray(np.dstack([cv2.cvtColor(big, cv2.COLOR_BGR2RGB), alpha]), 'RGBA').save(
                os.path.join(OUT, f), quality=84, method=6)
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
    ap.add_argument('--model', default='birefnet-general-lite', help='modelo do rembg (BiRefNet recorta melhor que o isnet)')
    ap.add_argument('--scale', type=float, default=1.5, help='resolução das camadas recortadas em relação à base (contorno vetorial)')
    ap.add_argument('--lama', default=None, help='big-lama.pt (github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt; precisa de torch). Sem ele: preenchimento espelhado.')
    ap.add_argument('--bands', type=int, default=3, help='planos do cenário (além do personagem)')
    args = ap.parse_args()
    _lama['path'] = args.lama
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
