"""Gera as camadas de parallax 3D de uma ilustração de cena.

Uso (fora do app, só para preparar as imagens):
    pip install rembg onnxruntime opencv-python-headless pillow numpy
    python tools/make_parallax.py assets/img/p1_1.png [--model isnet-general-use]

Saída em assets/img/layers/:
    <nome>_fg.webp     personagem recortado (com transparência)
    <nome>_bg.jpg      fundo com a área do personagem reconstruída
    <nome>_<camada>.webp  elementos extras (hologramas etc.), um arquivo por camada,
                       se existir tools/parallax_regions/<nome>.json com os contornos
Depois, registre a cena em app/js/parallax_manifest.js.
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

MAX_W = 1080


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('image')
    ap.add_argument('--model', default='isnet-general-use')
    ap.add_argument('--out', default=None)
    args = ap.parse_args()

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = args.out or os.path.join(root, 'assets', 'img', 'layers')
    os.makedirs(out_dir, exist_ok=True)
    name = os.path.splitext(os.path.basename(args.image))[0]

    img = Image.open(args.image).convert('RGB')
    if img.width > MAX_W:
        img = img.resize((MAX_W, round(img.height * MAX_W / img.width)), Image.LANCZOS)

    # 1. Máscara do personagem
    mask = remove(img, session=new_session(args.model), only_mask=True, post_process_mask=True)
    m = np.array(mask.convert('L'))
    coverage = (m > 127).mean()
    if coverage < 0.04 or coverage > 0.85:
        print(f'AVISO: o recorte cobre {coverage:.0%} da imagem; confira o resultado.', file=sys.stderr)

    # 1b. Elementos extras (hologramas): cada camada é recortada pelos contornos do JSON
    #     e apagada da imagem-base, para não aparecer em dobro quando se mover.
    regions = os.path.join(root, 'tools', 'parallax_regions', f'{name}.json')
    extras = []
    spec = json.load(open(regions, encoding='utf-8')) if os.path.exists(regions) else {}

    # 1a. Descarta fragmentos soltos do recorte (pedaços de figurantes "rasgam" ao mover):
    #     ficam só os blocos com pelo menos 25% do maior; "fg_max" no JSON limita a quantidade.
    n, lab, stats, _ = cv2.connectedComponentsWithStats((m > 127).astype(np.uint8))
    if n > 2:
        order = sorted(range(1, n), key=lambda i: -stats[i, cv2.CC_STAT_AREA])
        keep = [i for i in order if stats[i, cv2.CC_STAT_AREA] >= 0.25 * stats[order[0], cv2.CC_STAT_AREA]]
        keep = keep[:spec.get('fg_max', len(keep))]
        solid = cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((9, 9), np.uint8))
        m = (m * solid).astype(np.uint8)
        coverage = (m > 127).mean()

    if spec.get('layers'):
        k = img.width / spec['size'][0]
        rgb = np.array(img)
        erase = np.zeros(m.shape, np.uint8)
        for layer in spec['layers']:
            lm = np.zeros(m.shape, np.uint8)
            for poly in layer['polys']:
                cv2.fillPoly(lm, [np.round(np.array(poly) * k).astype(np.int32)], 255)
            la = cv2.GaussianBlur(lm, (0, 0), 2.0)
            Image.fromarray(np.dstack([rgb, la]), 'RGBA').save(
                os.path.join(out_dir, f"{name}_{layer['name']}.webp"), quality=88, method=6)
            erase |= cv2.dilate(lm, np.ones((13, 13), np.uint8))
            extras.append(layer['name'])
        clean = cv2.inpaint(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), erase, 5, cv2.INPAINT_TELEA)
        img = Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB))

    # 2. Frente: personagem com borda levemente suavizada
    alpha = cv2.GaussianBlur(m, (0, 0), 1.2)
    fg = np.dstack([np.array(img), alpha])
    Image.fromarray(fg, 'RGBA').save(os.path.join(out_dir, f'{name}_fg.webp'), quality=88, method=6)

    # 3. Fundo: apaga o personagem (máscara dilatada) e reconstrói por inpainting
    hole = cv2.dilate((m > 40).astype(np.uint8) * 255, np.ones((31, 31), np.uint8))
    bgr = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
    small = 0.25  # reconstrução em baixa resolução: mais suave e muito mais rápida
    sb = cv2.resize(bgr, None, fx=small, fy=small, interpolation=cv2.INTER_AREA)
    sh = cv2.resize(hole, (sb.shape[1], sb.shape[0]), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(sb, sh, 9, cv2.INPAINT_TELEA)
    filled = cv2.GaussianBlur(cv2.resize(filled, (bgr.shape[1], bgr.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    soft = cv2.GaussianBlur(hole, (0, 0), 8).astype(np.float32)[..., None] / 255.0
    bg = (bgr * (1 - soft) + filled * soft).astype(np.uint8)
    cv2.imwrite(os.path.join(out_dir, f'{name}_bg.jpg'), bg, [cv2.IMWRITE_JPEG_QUALITY, 84])

    print(f'{name}: {img.width}x{img.height}, personagem = {coverage:.0%} da imagem, extras = {extras} → {out_dir}')


if __name__ == '__main__':
    main()
