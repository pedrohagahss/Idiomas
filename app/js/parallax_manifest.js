/**
 * Camadas de parallax por ilustração (geradas por tools/make_parallax.py).
 * Ordem = de trás para a frente. `depth` = quanto a camada se desloca (px):
 * negativo vai contra o movimento (longe), positivo acompanha (perto).
 * kind: 'bg' fundo | 'fg' personagem | 'holo' holograma (brilha e flutua sozinho).
 * `front: true` = holograma preso ao plano do personagem (na frente dele).
 */
const L = '../assets/img/layers/';
const I = '../assets/img/';

/** Padrão: fundo reconstruído + personagem recortado. */
const basic = (name) => [
  { kind: 'bg', src: `${L}${name}_bg.jpg`, depth: -10 },
  { kind: 'fg', src: `${L}${name}_fg.webp`, depth: 16 }
];

const P1_1 = [
  { kind: 'bg', src: L + 'p1_1_bg.jpg', depth: -10 },
  { kind: 'holo', src: L + 'p1_1_holo1.webp', depth: 3, float: 3 },
  { kind: 'holo', src: L + 'p1_1_holo5.webp', depth: 9, float: 4 },
  { kind: 'fg', src: L + 'p1_1_fg.webp', depth: 16 },
  { kind: 'holo', src: L + 'p1_1_holo2.webp', depth: 23, float: 3, front: true },
  { kind: 'holo', src: L + 'p1_1_holo3.webp', depth: 29, float: 4, front: true },
  { kind: 'holo', src: L + 'p1_1_holo4.webp', depth: 36, float: 5, front: true }
];

export const PARALLAX_LAYERS = {
  [I + 'p1_1.png']: P1_1,
  [I + 'p1_1.jpg']: P1_1,
  // arquivos diferentes com a mesma ilustração compartilham as camadas
  [I + 'p1_2.png']: basic('p1_2'),
  [I + 'p1_2.jpg']: basic('p1_2'),
  [I + 'paris_pantheon.jpg']: basic('p1_2'),
  [I + 'paris_cdg.jpg']: basic('paris_cdg'),
  [I + 'p2_1.png']: basic('paris_cdg'),
  [I + 'p2_2.png']: basic('paris_cdg'),
  [I + 'geneve_lac_leman.jpg']: basic('geneve_lac_leman'),
  [I + 'geneve_jetdeau.jpg']: basic('geneve_lac_leman'),
  [I + 'geneve_jetdeau.png']: basic('geneve_lac_leman'),
  [I + 'dakar_goree.jpg']: basic('dakar_goree'),
  [I + 'dakar_goree.png']: basic('dakar_goree'),
  [I + 'quebec_frontenac.jpg']: basic('quebec_frontenac'),
  [I + 'quebec_frontenac.png']: basic('quebec_frontenac'),
  [I + 'abidjan_plateau.jpg']: basic('abidjan_plateau'),
  [I + 'bruxelles_cbbd.jpg']: basic('bruxelles_cbbd'),
  [I + 'bruxelles_grand_place.jpg']: basic('bruxelles_grand_place'),
  [I + 'bruxelles_sablon.jpg']: basic('bruxelles_sablon'),
  [I + 'dakar_griot_baobab.jpg']: basic('dakar_griot_baobab'),
  [I + 'haiti_citadelle.jpg']: basic('haiti_citadelle'),
  [I + 'madagascar_baobab.jpg']: basic('madagascar_baobab'),
  [I + 'monaco_hercule.jpg']: basic('monaco_hercule'),
  [I + 'quebec_chasse_galerie.jpg']: basic('quebec_chasse_galerie')
};
