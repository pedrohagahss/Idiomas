/**
 * Camadas de parallax por ilustração (geradas por tools/make_parallax.py).
 * Ordem = de trás para a frente. `depth` = quanto a camada se desloca (px):
 * negativo vai contra o movimento (longe), positivo acompanha (perto).
 * kind: 'bg' fundo | 'fg' personagem | 'holo' holograma (brilha e flutua sozinho).
 * `front: true` = holograma preso ao plano do personagem (na frente dele).
 */
const L = '../assets/img/layers/';

export const PARALLAX_LAYERS = {
  '../assets/img/p1_1.png': [
    { kind: 'bg', src: L + 'p1_1_bg.jpg', depth: -10 },
    { kind: 'holo', src: L + 'p1_1_holo1.webp', depth: 3, float: 3 },
    { kind: 'holo', src: L + 'p1_1_holo5.webp', depth: 9, float: 4 },
    { kind: 'fg', src: L + 'p1_1_fg.webp', depth: 16 },
    { kind: 'holo', src: L + 'p1_1_holo2.webp', depth: 23, float: 3, front: true },
    { kind: 'holo', src: L + 'p1_1_holo3.webp', depth: 29, float: 4, front: true },
    { kind: 'holo', src: L + 'p1_1_holo4.webp', depth: 36, float: 5, front: true }
  ]
};
