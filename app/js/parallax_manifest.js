/**
 * Camadas 3D por ilustração — ARQUIVO GERADO por tools/make_parallax.py --all (não editar).
 * Ordem = de trás para a frente. z = profundidade (0 longe … 1 perto); o motor calcula o
 * deslocamento a partir dela. kind: 'bg' fundo opaco | 'plane' plano do cenário |
 * 'fg' personagem | 'holo' holograma (brilha e flutua sozinho).
 */
const L = '../assets/img/layers/';
const I = '../assets/img/';

const S_P1_1 = [
  { kind: 'bg', src: L + 'p1_1_L0.jpg', z: 0.048 },
  { kind: 'holo', src: L + 'p1_1_holo1.webp', z: 0.102 },
  { kind: 'holo', src: L + 'p1_1_holo5.webp', z: 0.118 },
  { kind: 'plane', src: L + 'p1_1_L1.webp', z: 0.123 },
  { kind: 'plane', src: L + 'p1_1_L2.webp', z: 0.299 },
  { kind: 'fg', src: L + 'p1_1_L3.webp', z: 0.801 },
  { kind: 'holo', src: L + 'p1_1_holo2.webp', z: 0.881 },
  { kind: 'holo', src: L + 'p1_1_holo3.webp', z: 0.951 },
  { kind: 'holo', src: L + 'p1_1_holo4.webp', z: 1.021 },
];
const S_P1_2 = [
  { kind: 'bg', src: L + 'p1_2_L0.jpg', z: 0.009 },
  { kind: 'plane', src: L + 'p1_2_L1.webp', z: 0.25 },
  { kind: 'plane', src: L + 'p1_2_L2.webp', z: 0.539 },
  { kind: 'fg', src: L + 'p1_2_L3.webp', z: 0.838 },
];
const S_PARIS_CDG = [
  { kind: 'bg', src: L + 'paris_cdg_L0.jpg', z: 0.084 },
  { kind: 'plane', src: L + 'paris_cdg_L1.webp', z: 0.383 },
  { kind: 'fg', src: L + 'paris_cdg_L2.webp', z: 0.536 },
  { kind: 'plane', src: L + 'paris_cdg_L3.webp', z: 0.824 },
];
const S_GENEVE_LAC_LEMAN = [
  { kind: 'bg', src: L + 'geneve_lac_leman_L0.jpg', z: 0.0 },
  { kind: 'plane', src: L + 'geneve_lac_leman_L1.webp', z: 0.151 },
  { kind: 'plane', src: L + 'geneve_lac_leman_L2.webp', z: 0.384 },
  { kind: 'fg', src: L + 'geneve_lac_leman_L3.webp', z: 0.717 },
];
const S_DAKAR_GOREE = [
  { kind: 'bg', src: L + 'dakar_goree_L0.jpg', z: 0.0 },
  { kind: 'plane', src: L + 'dakar_goree_L1.webp', z: 0.33 },
  { kind: 'fg', src: L + 'dakar_goree_L2.webp', z: 0.523 },
  { kind: 'plane', src: L + 'dakar_goree_L3.webp', z: 0.698 },
];
const S_QUEBEC_FRONTENAC = [
  { kind: 'bg', src: L + 'quebec_frontenac_L0.jpg', z: 0.0 },
  { kind: 'plane', src: L + 'quebec_frontenac_L1.webp', z: 0.5 },
  { kind: 'plane', src: L + 'quebec_frontenac_L2.webp', z: 0.705 },
  { kind: 'fg', src: L + 'quebec_frontenac_L3.webp', z: 0.887 },
];
const S_ABIDJAN_PLATEAU = [
  { kind: 'bg', src: L + 'abidjan_plateau_L0.jpg', z: 0.008 },
  { kind: 'plane', src: L + 'abidjan_plateau_L1.webp', z: 0.467 },
  { kind: 'fg', src: L + 'abidjan_plateau_L2.webp', z: 0.619 },
  { kind: 'plane', src: L + 'abidjan_plateau_L3.webp', z: 0.727 },
];
const S_BRUXELLES_CBBD = [
  { kind: 'bg', src: L + 'bruxelles_cbbd_L0.jpg', z: 0.072 },
  { kind: 'plane', src: L + 'bruxelles_cbbd_L1.webp', z: 0.464 },
  { kind: 'fg', src: L + 'bruxelles_cbbd_L2.webp', z: 0.623 },
  { kind: 'plane', src: L + 'bruxelles_cbbd_L3.webp', z: 0.773 },
];
const S_BRUXELLES_GRAND_PLACE = [
  { kind: 'bg', src: L + 'bruxelles_grand_place_L0.jpg', z: 0.073 },
  { kind: 'plane', src: L + 'bruxelles_grand_place_L1.webp', z: 0.21 },
  { kind: 'plane', src: L + 'bruxelles_grand_place_L2.webp', z: 0.545 },
  { kind: 'fg', src: L + 'bruxelles_grand_place_L3.webp', z: 0.872 },
];
const S_BRUXELLES_SABLON = [
  { kind: 'bg', src: L + 'bruxelles_sablon_L0.jpg', z: 0.011 },
  { kind: 'plane', src: L + 'bruxelles_sablon_L1.webp', z: 0.234 },
  { kind: 'plane', src: L + 'bruxelles_sablon_L2.webp', z: 0.534 },
  { kind: 'fg', src: L + 'bruxelles_sablon_L3.webp', z: 0.875 },
];
const S_DAKAR_GRIOT_BAOBAB = [
  { kind: 'bg', src: L + 'dakar_griot_baobab_L0.jpg', z: 0.001 },
  { kind: 'plane', src: L + 'dakar_griot_baobab_L1.webp', z: 0.401 },
  { kind: 'fg', src: L + 'dakar_griot_baobab_L2.webp', z: 0.462 },
  { kind: 'plane', src: L + 'dakar_griot_baobab_L3.webp', z: 0.725 },
];
const S_HAITI_CITADELLE = [
  { kind: 'bg', src: L + 'haiti_citadelle_L0.jpg', z: 0.073 },
  { kind: 'plane', src: L + 'haiti_citadelle_L1.webp', z: 0.339 },
  { kind: 'fg', src: L + 'haiti_citadelle_L2.webp', z: 0.618 },
  { kind: 'plane', src: L + 'haiti_citadelle_L3.webp', z: 0.696 },
];
const S_MADAGASCAR_BAOBAB = [
  { kind: 'bg', src: L + 'madagascar_baobab_L0.jpg', z: 0.0 },
  { kind: 'plane', src: L + 'madagascar_baobab_L1.webp', z: 0.308 },
  { kind: 'fg', src: L + 'madagascar_baobab_L2.webp', z: 0.673 },
  { kind: 'plane', src: L + 'madagascar_baobab_L3.webp', z: 0.767 },
];
const S_MONACO_HERCULE = [
  { kind: 'bg', src: L + 'monaco_hercule_L0.jpg', z: 0.011 },
  { kind: 'plane', src: L + 'monaco_hercule_L1.webp', z: 0.241 },
  { kind: 'fg', src: L + 'monaco_hercule_L2.webp', z: 0.59 },
  { kind: 'plane', src: L + 'monaco_hercule_L3.webp', z: 0.636 },
];
const S_QUEBEC_CHASSE_GALERIE = [
  { kind: 'bg', src: L + 'quebec_chasse_galerie_L0.jpg', z: 0.0 },
  { kind: 'plane', src: L + 'quebec_chasse_galerie_L1.webp', z: 0.309 },
  { kind: 'plane', src: L + 'quebec_chasse_galerie_L2.webp', z: 0.692 },
  { kind: 'fg', src: L + 'quebec_chasse_galerie_L3.webp', z: 0.888 },
];

export const PARALLAX_LAYERS = {
  [I + 'p1_1.png']: S_P1_1,
  [I + 'p1_1.jpg']: S_P1_1,
  [I + 'p1_2.png']: S_P1_2,
  [I + 'p1_2.jpg']: S_P1_2,
  [I + 'paris_pantheon.jpg']: S_P1_2,
  [I + 'paris_cdg.jpg']: S_PARIS_CDG,
  [I + 'p2_1.png']: S_PARIS_CDG,
  [I + 'p2_2.png']: S_PARIS_CDG,
  [I + 'geneve_lac_leman.jpg']: S_GENEVE_LAC_LEMAN,
  [I + 'geneve_jetdeau.jpg']: S_GENEVE_LAC_LEMAN,
  [I + 'geneve_jetdeau.png']: S_GENEVE_LAC_LEMAN,
  [I + 'dakar_goree.jpg']: S_DAKAR_GOREE,
  [I + 'dakar_goree.png']: S_DAKAR_GOREE,
  [I + 'quebec_frontenac.jpg']: S_QUEBEC_FRONTENAC,
  [I + 'quebec_frontenac.png']: S_QUEBEC_FRONTENAC,
  [I + 'abidjan_plateau.jpg']: S_ABIDJAN_PLATEAU,
  [I + 'bruxelles_cbbd.jpg']: S_BRUXELLES_CBBD,
  [I + 'bruxelles_grand_place.jpg']: S_BRUXELLES_GRAND_PLACE,
  [I + 'bruxelles_sablon.jpg']: S_BRUXELLES_SABLON,
  [I + 'dakar_griot_baobab.jpg']: S_DAKAR_GRIOT_BAOBAB,
  [I + 'haiti_citadelle.jpg']: S_HAITI_CITADELLE,
  [I + 'madagascar_baobab.jpg']: S_MADAGASCAR_BAOBAB,
  [I + 'monaco_hercule.jpg']: S_MONACO_HERCULE,
  [I + 'quebec_chasse_galerie.jpg']: S_QUEBEC_CHASSE_GALERIE,
};
