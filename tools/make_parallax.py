"""Gera as camadas de parallax 3D de uma ilustração de cena.

Uso (fora do app, só para preparar as imagens):
    pip install rembg onnxruntime opencv-python-headless pillow numpy
    python tools/make_parallax.py assets/img/p1_1.png [--model isnet-general-use]

Saída em assets/img/layers/:
    <nome>_fg.webp  personagem recortado (com transparência)
    <nome>_bg.jpg   fundo com a área do personagem reconstruída
Depois, registre a cena em app/js/parallax_manifest.js.
"""
import argparse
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

    print(f'{name}: {img.width}x{img.height}, personagem = {coverage:.0%} da imagem → {out_dir}')


if __name__ == '__main__':
    main()
