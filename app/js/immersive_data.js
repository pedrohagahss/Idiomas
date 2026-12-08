/**
 * MODO IMERSIVO — dados (cenários 3D + histórias inéditas em falas curtas).
 * Nenhum código aqui. Coordenadas em pixels da ilustração original (768 × 1376).
 *
 * IM_SETS[id]:  image; heads[QUEM] = [x, yTopoDaCabeça, alturaDaCabeça?]  ou 'L' / 'R' (fora de quadro);
 *               orb = true → LUMI aparece como esfera holográfica desenhada pelo motor.
 * Cena:         set, title/title_pt, beats[], mot (palavra encontrada na cena).
 * Fala (beat):  w = quem fala (null = legenda/efeito); t = tipo de balão:
 *               say (fala) | shout (explosão) | think (pensamento) | whisper (sussurro) |
 *               robot (LUMI) | caption (legenda) | sfx (onomatopeia) | devil (voz do diabo)
 * Campos opcionais:
 *   set.amb   = [[arquivo em assets/audio/ambient, volume], …] → som de fundo do cenário.
 *   cena.heads = posições das cabeças só para esta cena (substitui as do cenário).
 *   cena.cam / fala.cam = [x, y, zoom] → enquadramento (o "quadro" da HQ); a fala herda o da cena.
 *   cena.tone = filtro de cor do quadro (nuit | feu | rouge | aube); cena.snow = neve caindo.
 *   fala.focus = profundidade 0…1 em foco (padrão: quem fala fica nítido e o resto desfoca).
 *   fala.fx   = shake | flash | rouge ; fala.prop = clocher | yeux (desenhos do motor).
 *   cena.words = [{x, y, fr, pt, ex}] → palavras do capítulo presas ao cenário (senão usa as do ambiente).
 *   história: place, kind, cover (set), minutes, end_fr/end_pt (nota cultural no fim).
 * As vozes (MP3) são geradas por tools/make_im_voices.py → app/js/immersive_audio.js.
 */

const I = '../assets/img/';

export const IM_CAST = {
  PEDRO: { name: 'Pedro', voice: 'PEDRO' },
  LUMI: { name: 'Lumi', voice: 'FEMME_LUMI' },
  CLAIRE: { name: 'Claire', voice: 'ELENA' },
  DOUANIER: { name: 'Le douanier', voice: 'GUIDE' },
  AWA: { name: 'Awa', voice: 'AMINA' },
  GRIOT: { name: 'Le griot', voice: 'GRIOT' },
  MATHIEU: { name: 'Mathieu', voice: 'MATHIEU' },
  BUCHERON: { name: 'Le bûcheron', voice: 'MARIN' },
  CANOT: { name: 'Les voyageurs', voice: 'MATHIEU' },
  NARR: { name: '', voice: 'NARRATEUR' },
  JOE: { name: 'Joe', voice: 'YANN' },
  BAPTISTE: { name: 'Baptiste', voice: 'MARIN' },
  DIABLE: { name: '???', voice: 'GRIOT' },
  LISE: { name: 'Lise', voice: 'SYLVIE' },
  HOMMES: { name: 'Les bûcherons', voice: 'MATHIEU' }
};

export const IM_SETS = {
  recife_studio: { amb: [['office.mp3', 0.09], ['waves.mp3', 0.02]], image: I + 'p1_1.png', heads: { PEDRO: [335, 315, 330], LUMI: [600, 235, 60] } },
  paris_cdg: { amb: [['airport.mp3', 0.12]], image: I + 'paris_cdg.jpg', heads: { PEDRO: [250, 505, 190], DOUANIER: [625, 545, 150] } },
  paris_bureau: { amb: [['office.mp3', 0.09], ['traffic.mp3', 0.03]], image: I + 'p1_2.png', heads: { CLAIRE: [450, 260, 330], PEDRO: 'L' } },
  bruxelles_grand_place: { amb: [['cafe.mp3', 0.09], ['traffic.mp3', 0.02]], image: I + 'bruxelles_grand_place.jpg', orb: true, heads: { PEDRO: [425, 365, 260], LUMI: [190, 760, 70] } },
  bruxelles_cbbd: { amb: [['church.mp3', 0.1]], image: I + 'bruxelles_cbbd.jpg', orb: true, heads: { PEDRO: [410, 795, 90], LUMI: [290, 730, 70] } },
  bruxelles_sablon: { amb: [['cafe.mp3', 0.11]], image: I + 'bruxelles_sablon.jpg', orb: true, heads: { PEDRO: [480, 575, 190], LUMI: [270, 520, 70] } },
  geneve_lac: { amb: [['river.mp3', 0.09], ['wind.mp3', 0.03]], image: I + 'geneve_lac_leman.jpg', orb: true, heads: { PEDRO: [300, 420, 270], LUMI: [640, 640, 70] } },
  dakar_goree: { amb: [['waves.mp3', 0.12]], image: I + 'dakar_goree.jpg', heads: { PEDRO: [230, 490, 190], AWA: [425, 560, 170] } },
  dakar_baobab: { amb: [['waves.mp3', 0.06], ['wind.mp3', 0.05]], image: I + 'dakar_griot_baobab.jpg', heads: { PEDRO: [250, 715, 120], GRIOT: [555, 695, 130] } },
  abidjan_plateau: { amb: [['traffic.mp3', 0.05], ['waves.mp3', 0.05]], image: I + 'abidjan_plateau.jpg', orb: true, heads: { PEDRO: [280, 430, 140], LUMI: [500, 560, 70] } },
  madagascar_baobab: { amb: [['wind.mp3', 0.09]], image: I + 'madagascar_baobab.jpg', orb: true, heads: { PEDRO: [545, 745, 90], LUMI: [400, 700, 70] } },
  quebec_frontenac: { amb: [['wind.mp3', 0.09], ['river.mp3', 0.03]], image: I + 'quebec_frontenac.jpg', heads: { PEDRO: [250, 555, 220], MATHIEU: [560, 600, 200] } },
  quebec_chasse_galerie: { amb: [['wind.mp3', 0.12]], image: I + 'quebec_chasse_galerie.jpg', orb: true, heads: { BUCHERON: [590, 1020, 150], CANOT: [470, 330, 120], PEDRO: 'L', MATHIEU: 'R', LUMI: [170, 800, 70] } },
  haiti_citadelle: { amb: [['wind.mp3', 0.07], ['waves.mp3', 0.05]], image: I + 'haiti_citadelle.jpg', orb: true, heads: { PEDRO: [250, 835, 90], LUMI: [390, 770, 70] } },
  monaco_hercule: { amb: [['waves.mp3', 0.09], ['cafe.mp3', 0.03]], image: I + 'monaco_hercule.jpg', orb: true, heads: { PEDRO: [300, 525, 150], LUMI: [530, 560, 70] } }
};

export const IM_STORIES = [
  {
    id: 'chasse_galerie',
    title: 'La Chasse-galerie',
    title_pt: 'A canoa voadora',
    place: 'Québec · Canada', kind: 'Lenda do folclore quebequense', cover: 'quebec_chasse_galerie', minutes: 12,
    pitch_pt: 'Véspera de Ano-Novo de 1858. Presos num acampamento de lenhadores, oito homens fazem um pacto com o diabo para voar numa canoa e dançar com as namoradas — a 500 km dali. Três regras. Seis horas. E um piloto bêbado.',
    end_fr: "La Chasse-galerie est la légende la plus célèbre du Québec. Honoré Beaugrand l'a publiée en 1892. Elle mélange une vieille légende française et les récits autochtones de canots volants.",
    end_pt: 'A Chasse-galerie é a lenda mais famosa do Quebec. Honoré Beaugrand a publicou em 1892. Ela mistura uma antiga lenda francesa com as narrativas indígenas de canoas voadoras. Os lenhadores passavam o inverno inteiro isolados na floresta — daí o sonho de voar para casa.',
    scenes: [
      {
        set: 'quebec_frontenac', title: 'La nuit du 31', title_pt: 'A noite do dia 31', snow: true,
        mot: { fr: 'la légende', pt: 'a lenda' },
        beats: [
          { w: null, t: 'caption', fr: 'Québec. Le 31 décembre. Moins vingt degrés.', pt: 'Quebec. 31 de dezembro. Vinte graus negativos.' },
          { w: 'PEDRO', t: 'say', fr: "Il fait froid… mais c'est magnifique.", pt: 'Está frio… mas é magnífico.' },
          { w: 'MATHIEU', t: 'say', fr: 'Attends minuit. Le ciel va danser.', pt: 'Espere a meia-noite. O céu vai dançar.' },
          { w: 'PEDRO', t: 'say', fr: 'Danser ? Le ciel ?', pt: 'Dançar? O céu?' },
          { w: 'MATHIEU', t: 'say', fr: 'Les aurores. Et parfois… un canot.', pt: 'As auroras. E às vezes… uma canoa.', cam: [560, 690, 1.45] },
          { w: 'PEDRO', t: 'think', fr: 'Un canot ? Dans le ciel ?', pt: 'Uma canoa? No céu?', cam: [250, 660, 1.45] },
          { w: 'MATHIEU', t: 'say', fr: 'Tu ne connais pas la Chasse-galerie ?', pt: 'Você não conhece a Chasse-galerie?' },
          { w: 'PEDRO', t: 'say', fr: 'Non. Raconte !', pt: 'Não. Conta!' },
          { w: 'MATHIEU', t: 'whisper', fr: "D'accord. Mais c'est une histoire avec le diable.", pt: 'Tudo bem. Mas é uma história com o diabo.', cam: [560, 690, 1.6] }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'Le camp', title_pt: 'O acampamento', snow: true, tone: 'nuit',
        cam: [240, 1080, 1.5], heads: { JOE: [600, 1035, 130], BAPTISTE: 'L' },
        mot: { fr: 'la blonde', pt: 'a namorada (no Quebec)' },
        words: [
          { x: 190, y: 990, fr: 'la cabane', pt: 'a cabana', ex: 'La cabane est couverte de neige.' },
          { x: 590, y: 960, fr: 'la fenêtre', pt: 'a janela', ex: 'Joe regarde par la fenêtre.' },
          { x: 470, y: 800, fr: 'la forêt', pt: 'a floresta', ex: 'Le camp est loin dans la forêt.' },
          { x: 300, y: 1230, fr: 'la neige', pt: 'a neve', ex: 'Il y a un mètre de neige.' }
        ],
        beats: [
          { w: null, t: 'caption', fr: '1858. Un camp de bûcherons, loin dans la forêt.', pt: '1858. Um acampamento de lenhadores, longe na floresta.' },
          { w: null, t: 'caption', fr: "C'est la veille du jour de l'An. Les hommes sont seuls.", pt: 'É véspera de Ano-Novo. Os homens estão sozinhos.' },
          { w: 'JOE', t: 'say', fr: "Je m'appelle Joe. Je suis le cuisinier du camp.", pt: 'Eu me chamo Joe. Sou o cozinheiro do acampamento.', cam: [540, 1120, 1.5] },
          { w: 'JOE', t: 'think', fr: 'Ma blonde, Lise, danse ce soir. Sans moi.', pt: 'Minha namorada, Lise, dança esta noite. Sem mim.' },
          { w: null, t: 'caption', fr: 'Lise habite à Lavaltrie. À cinq cents kilomètres.', pt: 'Lise mora em Lavaltrie. A quinhentos quilômetros.' },
          { w: 'BAPTISTE', t: 'say', fr: 'Joe ! Tu veux voir ta blonde ce soir ?', pt: 'Joe! Quer ver sua namorada esta noite?' },
          { w: 'JOE', t: 'say', fr: "Ce soir ? C'est impossible, Baptiste !", pt: 'Esta noite? É impossível, Baptiste!' },
          { w: 'BAPTISTE', t: 'say', fr: 'À pied, oui. Pas en canot.', pt: 'A pé, sim. De canoa, não.' },
          { w: 'JOE', t: 'say', fr: 'En canot ? Sur la neige ?', pt: 'De canoa? Na neve?' },
          { w: 'BAPTISTE', t: 'whisper', fr: 'Non. Dans le ciel.', pt: 'Não. No céu.' }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'Le pacte', title_pt: 'O pacto', snow: true, tone: 'rouge',
        cam: [560, 760, 1.5], heads: { JOE: 'R', BAPTISTE: 'L', HOMMES: 'R', DIABLE: [400, 150, 70] },
        mot: { fr: 'le pacte', pt: 'o pacto' },
        words: [
          { x: 195, y: 235, fr: 'la lune', pt: 'a lua', ex: 'La lune est pleine ce soir.' },
          { x: 620, y: 760, fr: 'les sapins', pt: 'os pinheiros', ex: 'Les sapins sont tout blancs.' },
          { x: 430, y: 420, fr: 'le canot', pt: 'a canoa', ex: 'Huit hommes montent dans le canot.' }
        ],
        beats: [
          { w: null, t: 'caption', fr: 'Dehors, sept hommes attendent près du canot.', pt: 'Lá fora, sete homens esperam perto da canoa.' },
          { w: 'BAPTISTE', t: 'say', fr: 'Écoutez bien. Il y a trois règles.', pt: 'Escutem bem. Há três regras.' },
          { w: 'BAPTISTE', t: 'say', fr: 'Un : ne dites jamais le nom de Dieu.', pt: 'Um: nunca digam o nome de Deus.' },
          { w: 'BAPTISTE', t: 'say', fr: "Deux : ne touchez pas une croix d'église.", pt: 'Dois: não toquem numa cruz de igreja.' },
          { w: 'BAPTISTE', t: 'say', fr: 'Trois : retour avant six heures du matin.', pt: 'Três: volta antes das seis da manhã.' },
          { w: 'JOE', t: 'say', fr: 'Et si on oublie une règle ?', pt: 'E se a gente esquecer uma regra?' },
          { w: 'DIABLE', t: 'devil', fr: 'Alors vos âmes sont à moi.', pt: 'Então as almas de vocês são minhas.', cam: [400, 300, 1.25], prop: 'yeux', fx: 'rouge' },
          { w: null, t: 'caption', fr: 'Joe a peur. Mais il pense à Lise.', pt: 'Joe tem medo. Mas pensa em Lise.', cam: [400, 300, 1.25] },
          { w: 'HOMMES', t: 'shout', fr: 'Acabris ! Acabras ! Acabram !', pt: '(as palavras mágicas do pacto)', cam: [400, 430, 1.3], fx: 'shake' }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'Le vol', title_pt: 'O voo', snow: true, tone: 'nuit',
        cam: [400, 440, 1.4], heads: { JOE: [195, 505, 45], BAPTISTE: [535, 258, 60], HOMMES: [385, 392, 50] },
        mot: { fr: 'voler', pt: 'voar' },
        words: [
          { x: 195, y: 235, fr: 'la lune', pt: 'a lua', ex: 'Le canot passe devant la lune.' },
          { x: 500, y: 150, fr: "l'aurore boréale", pt: 'a aurora boreal', ex: "L'aurore boréale danse dans le ciel." },
          { x: 240, y: 660, fr: 'la rame', pt: 'o remo', ex: 'Chaque homme a une rame.' },
          { x: 560, y: 470, fr: 'le canot', pt: 'a canoa', ex: 'Le canot vole au-dessus de la forêt.' }
        ],
        beats: [
          { w: null, t: 'sfx', fr: 'WOUUUSH !', pt: '(a canoa sai do chão)', fx: 'shake' },
          { w: null, t: 'caption', fr: 'Le canot monte. Plus haut que les sapins.', pt: 'A canoa sobe. Mais alto que os pinheiros.' },
          { w: 'JOE', t: 'say', fr: 'On vole ! On vole vraiment !', pt: 'Estamos voando! Voando de verdade!' },
          { w: 'BAPTISTE', t: 'shout', fr: 'Ramez, les gars ! Ramez !', pt: 'Remem, rapazes! Remem!' },
          { w: null, t: 'caption', fr: 'Sous la lune : des villages, des rivières… Montréal.', pt: 'Sob a lua: vilarejos, rios… Montreal.', cam: [260, 300, 1.5] },
          { w: 'JOE', t: 'think', fr: "Tout est si petit, vu d'en haut…", pt: 'Tudo é tão pequeno, visto de cima…', cam: [260, 420, 1.5] },
          { w: 'BAPTISTE', t: 'shout', fr: 'Attention ! Un clocher ! À gauche !', pt: 'Cuidado! Uma torre de igreja! À esquerda!', prop: 'clocher', fx: 'shake' },
          { w: null, t: 'caption', fr: 'La croix passe à un mètre du canot.', pt: 'A cruz passa a um metro da canoa.', prop: 'clocher' },
          { w: 'JOE', t: 'whisper', fr: 'Mon cœur bat trop fort…', pt: 'Meu coração está batendo forte demais…' }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'Le bal', title_pt: 'O baile', tone: 'feu',
        cam: [250, 1090, 1.65], heads: { LISE: [320, 1075, 60], JOE: 'R', BAPTISTE: 'L' },
        mot: { fr: 'danser', pt: 'dançar' },
        words: [
          { x: 190, y: 990, fr: 'la maison', pt: 'a casa', ex: 'La maison est pleine de musique.' },
          { x: 320, y: 1130, fr: 'la lumière', pt: 'a luz', ex: 'Il y a de la lumière à la fenêtre.' },
          { x: 150, y: 1150, fr: 'la porte', pt: 'a porta', ex: 'Joe frappe à la porte.' }
        ],
        beats: [
          { w: null, t: 'caption', fr: 'Lavaltrie. On entend des violons.', pt: 'Lavaltrie. Ouvem-se violinos.' },
          { w: null, t: 'sfx', fr: '♪ ♫ ♪', pt: '(música de baile)' },
          { w: 'LISE', t: 'say', fr: 'Joe ?! Toi, ici ? Mais comment ?', pt: 'Joe?! Você, aqui? Mas como?' },
          { w: 'JOE', t: 'say', fr: "C'est un secret. Tu danses avec moi ?", pt: 'É segredo. Dança comigo?' },
          { w: null, t: 'caption', fr: 'Ils dansent. Une heure. Deux heures. Trois heures.', pt: 'Eles dançam. Uma hora. Duas horas. Três horas.' },
          { w: 'LISE', t: 'say', fr: 'Tu repars déjà ? Reste encore !', pt: 'Já vai embora? Fica mais!' },
          { w: 'JOE', t: 'say', fr: 'Je ne peux pas. Je reviens au printemps. Promis.', pt: 'Não posso. Volto na primavera. Prometo.' },
          { w: null, t: 'caption', fr: "Mais Baptiste, lui, n'a pas dansé. Il a bu.", pt: 'Mas Baptiste não dançou. Ele bebeu.' },
          { w: 'BAPTISTE', t: 'shout', fr: 'Encore un verre !', pt: 'Mais um copo!' },
          { w: 'JOE', t: 'think', fr: 'Quatre heures du matin. Et notre pilote est ivre.', pt: 'Quatro da manhã. E o nosso piloto está bêbado.' }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'Le retour', title_pt: 'A volta', snow: true, tone: 'rouge',
        cam: [420, 420, 1.45], heads: { JOE: [195, 505, 45], BAPTISTE: [535, 258, 60], HOMMES: [385, 392, 50], DIABLE: [330, 120, 70] },
        mot: { fr: 'ivre', pt: 'bêbado' },
        words: [
          { x: 535, y: 300, fr: 'le pilote', pt: 'o piloto', ex: 'Le pilote est debout, à l’arrière.' },
          { x: 300, y: 560, fr: 'les hommes', pt: 'os homens', ex: 'Les hommes ont peur.' },
          { x: 700, y: 640, fr: 'le sapin', pt: 'o pinheiro', ex: 'Le canot touche un grand sapin.' }
        ],
        beats: [
          { w: null, t: 'caption', fr: 'Le canot repart. Il zigzague dans la nuit.', pt: 'A canoa parte de novo. Ziguezagueia na noite.', fx: 'shake' },
          { w: 'BAPTISTE', t: 'shout', fr: 'Plus vite ! Je suis le roi du ciel !', pt: 'Mais rápido! Eu sou o rei do céu!' },
          { w: 'JOE', t: 'say', fr: 'Baptiste, tais-toi ! Regarde devant !', pt: 'Baptiste, cala a boca! Olha para a frente!' },
          { w: 'BAPTISTE', t: 'say', fr: 'Nom de D…', pt: 'Em nome de D…' },
          { w: 'JOE', t: 'shout', fr: 'NON ! Ne dis pas ce mot !', pt: 'NÃO! Não diga essa palavra!', fx: 'shake' },
          { w: null, t: 'caption', fr: 'Les hommes attachent Baptiste. Joe prend la rame.', pt: 'Os homens amarram Baptiste. Joe pega o remo.', cam: [500, 330, 1.6] },
          { w: 'DIABLE', t: 'devil', fr: 'Cinq heures et demie, Joe…', pt: 'Cinco e meia, Joe…', cam: [380, 300, 1.25], prop: 'yeux', fx: 'rouge' },
          { w: 'JOE', t: 'think', fr: 'Je vois le camp ! Encore un peu…', pt: 'Estou vendo o acampamento! Só mais um pouco…', cam: [300, 520, 1.5] },
          { w: null, t: 'caption', fr: 'Mais le canot est trop bas. Un grand sapin…', pt: 'Mas a canoa está baixa demais. Um pinheiro enorme…', cam: [640, 620, 1.5] },
          { w: null, t: 'sfx', fr: 'CRAC !', pt: '(a canoa bate na árvore)', cam: [640, 620, 1.5], fx: 'flash' }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'Le matin', title_pt: 'A manhã', tone: 'aube',
        cam: [250, 1090, 1.45], heads: { JOE: [600, 1035, 130] },
        mot: { fr: 'le rêve', pt: 'o sonho' },
        words: [
          { x: 190, y: 990, fr: 'le toit', pt: 'o telhado', ex: 'Le toit est blanc de neige.' },
          { x: 600, y: 1090, fr: 'le bonnet', pt: 'o gorro', ex: 'Joe porte un bonnet rouge.' },
          { x: 450, y: 1160, fr: 'le feu', pt: 'o fogo', ex: 'Le feu réchauffe la cabane.' }
        ],
        beats: [
          { w: null, t: 'caption', fr: 'Six heures. Le soleil se lève sur le camp.', pt: 'Seis horas. O sol nasce sobre o acampamento.' },
          { w: null, t: 'caption', fr: 'Les hommes dorment dans la neige. Vivants.', pt: 'Os homens dormem na neve. Vivos.' },
          { w: 'JOE', t: 'think', fr: "J'ai rêvé ?", pt: 'Eu sonhei?', cam: [540, 1120, 1.5] },
          { w: 'JOE', t: 'say', fr: "Non. J'ai encore le ruban de Lise dans ma poche.", pt: 'Não. Ainda tenho a fita da Lise no bolso.' },
          { w: null, t: 'caption', fr: 'Baptiste ne parle plus jamais de cette nuit.', pt: 'Baptiste nunca mais fala daquela noite.' },
          { w: null, t: 'caption', fr: 'Au printemps, Joe retourne à Lavaltrie. À pied.', pt: 'Na primavera, Joe volta a Lavaltrie. A pé.' }
        ]
      },
      {
        set: 'quebec_frontenac', title: 'Minuit', title_pt: 'Meia-noite', snow: true,
        mot: { fr: 'Bonne année !', pt: 'Feliz Ano-Novo!' },
        beats: [
          { w: 'MATHIEU', t: 'say', fr: "Voilà. C'est la Chasse-galerie.", pt: 'Pronto. Essa é a Chasse-galerie.' },
          { w: 'PEDRO', t: 'say', fr: 'Et Joe ? Il a épousé Lise ?', pt: 'E o Joe? Casou com a Lise?' },
          { w: 'MATHIEU', t: 'say', fr: "Oui. Et il a raconté l'histoire toute sa vie.", pt: 'Sim. E contou a história a vida inteira.' },
          { w: 'PEDRO', t: 'say', fr: "C'est vrai, tout ça ?", pt: 'É verdade, tudo isso?' },
          { w: 'MATHIEU', t: 'say', fr: 'Ici, on dit : si tu vois un canot dans le ciel…', pt: 'Aqui se diz: se você vir uma canoa no céu…', cam: [560, 690, 1.45] },
          { w: 'MATHIEU', t: 'whisper', fr: '…ne dis rien. Et regarde ta montre.', pt: '…não diga nada. E olhe o relógio.', cam: [560, 690, 1.6] },
          { w: null, t: 'sfx', fr: 'DING ! DONG !', pt: '(os sinos da meia-noite)', cam: [300, 300, 1.3] },
          { w: 'MATHIEU', t: 'shout', fr: 'Bonne année, Pedro !', pt: 'Feliz Ano-Novo, Pedro!' },
          { w: 'PEDRO', t: 'think', fr: "Attends… c'est quoi, là-haut ?", pt: 'Espera… o que é aquilo lá em cima?', cam: [250, 480, 1.35] }
        ]
      }
    ]
  },
  {
    id: 'le_signal',
    title: 'Le Signal',
    title_pt: 'O Sinal',
    place: 'Recife → francofonia', kind: 'Ficção · Pedro e a IA Lumi', cover: 'recife_studio', minutes: 20,
    pitch_pt: 'Uma frase incompleta em francês aparece nos hologramas de Pedro. Para completá-la, ele e a IA Lumi atravessam o mundo francófono.',
    scenes: [
      {
        set: 'recife_studio', title: 'Le signal', title_pt: 'O sinal',
        mot: { fr: 'le message', pt: 'a mensagem' },
        beats: [
          { w: null, t: 'caption', fr: 'Recife. Le soir.', pt: 'Recife. À noite.' },
          { w: 'PEDRO', t: 'say', fr: 'Encore une ligne de code…', pt: 'Mais uma linha de código…' },
          { w: null, t: 'sfx', fr: 'BIP ! BIP !', pt: '(um alerta toca)' },
          { w: 'LUMI', t: 'robot', fr: "Pedro ! J'ai reçu un message.", pt: 'Pedro! Recebi uma mensagem.' },
          { w: 'PEDRO', t: 'say', fr: 'Un message ? De qui ?', pt: 'Uma mensagem? De quem?' },
          { w: 'LUMI', t: 'robot', fr: 'Je ne sais pas. Il est en français.', pt: 'Não sei. Está em francês.' },
          { w: 'LUMI', t: 'robot', fr: '« Le monde parle… » Et puis, plus rien.', pt: '"O mundo fala…" E depois, mais nada.' },
          { w: 'PEDRO', t: 'think', fr: 'Il manque la fin de la phrase.', pt: 'Falta o fim da frase.' },
          { w: 'PEDRO', t: 'shout', fr: 'Alors, on va la chercher !', pt: 'Então vamos buscá-la!' }
        ]
      },
      {
        set: 'paris_cdg', title: 'La frontière', title_pt: 'A fronteira',
        mot: { fr: 'bienvenue', pt: 'bem-vindo' },
        beats: [
          { w: null, t: 'caption', fr: "Paris. L'aéroport.", pt: 'Paris. O aeroporto.' },
          { w: 'DOUANIER', t: 'say', fr: "Bonjour. Votre passeport, s'il vous plaît.", pt: 'Bom dia. Seu passaporte, por favor.' },
          { w: 'PEDRO', t: 'say', fr: 'Voilà, monsieur.', pt: 'Aqui está, senhor.' },
          { w: 'DOUANIER', t: 'say', fr: "Vous venez d'où ?", pt: 'De onde o senhor vem?' },
          { w: 'PEDRO', t: 'say', fr: 'Je viens du Brésil. De Recife.', pt: 'Venho do Brasil. De Recife.' },
          { w: 'DOUANIER', t: 'say', fr: 'Et pourquoi la France ?', pt: 'E por que a França?' },
          { w: 'PEDRO', t: 'say', fr: 'Je cherche une phrase.', pt: 'Estou procurando uma frase.' },
          { w: 'DOUANIER', t: 'think', fr: 'Une phrase ? Drôle de voyageur…', pt: 'Uma frase? Que viajante esquisito…' },
          { w: 'DOUANIER', t: 'shout', fr: 'Bienvenue en France !', pt: 'Bem-vindo à França!' }
        ]
      },
      {
        set: 'paris_bureau', title: 'Claire', title_pt: 'Claire',
        mot: { fr: 'partout', pt: 'em todo lugar' },
        beats: [
          { w: null, t: 'caption', fr: 'Paris. Un laboratoire.', pt: 'Paris. Um laboratório.' },
          { w: 'CLAIRE', t: 'shout', fr: 'Pedro ! Enfin !', pt: 'Pedro! Finalmente!' },
          { w: 'CLAIRE', t: 'say', fr: 'Je suis Claire. Regarde.', pt: 'Eu sou a Claire. Olhe.' },
          { w: 'CLAIRE', t: 'say', fr: "Ton message vient d'ici.", pt: 'Sua mensagem vem daqui.' },
          { w: 'PEDRO', t: 'say', fr: "D'ici ? De Paris ?", pt: 'Daqui? De Paris?' },
          { w: 'CLAIRE', t: 'say', fr: "Non. De partout où l'on parle français.", pt: 'Não. De todo lugar onde se fala francês.' },
          { w: 'CLAIRE', t: 'say', fr: 'Chaque lieu garde un mot.', pt: 'Cada lugar guarda uma palavra.' },
          { w: 'PEDRO', t: 'shout', fr: 'Alors je dois voyager !', pt: 'Então preciso viajar!' },
          { w: 'CLAIRE', t: 'say', fr: 'Commence par Bruxelles. Bonne route !', pt: 'Comece por Bruxelas. Boa viagem!' }
        ]
      },
      {
        set: 'bruxelles_grand_place', title: 'La Grand-Place', title_pt: 'A Grand-Place',
        mot: { fr: "l'histoire", pt: 'a história' },
        beats: [
          { w: null, t: 'caption', fr: 'Bruxelles. La Grand-Place.', pt: 'Bruxelas. A Grand-Place.' },
          { w: 'PEDRO', t: 'shout', fr: "Que c'est beau !", pt: 'Que lindo!' },
          { w: 'LUMI', t: 'robot', fr: 'Je détecte un mot… tout près.', pt: 'Detecto uma palavra… bem perto.' },
          { w: 'PEDRO', t: 'say', fr: 'Où ça ? Sur la tour ?', pt: 'Onde? Na torre?' },
          { w: 'LUMI', t: 'robot', fr: 'Non. Sur le mur. Regarde la fresque.', pt: 'Não. No muro. Olhe o mural.' },
          { w: 'PEDRO', t: 'think', fr: 'Des héros de bande dessinée…', pt: 'Heróis de história em quadrinhos…' },
          { w: 'LUMI', t: 'robot', fr: 'Le mot est « histoire ».', pt: 'A palavra é "história".' }
        ]
      },
      {
        set: 'bruxelles_cbbd', title: 'Le musée', title_pt: 'O museu',
        mot: { fr: "l'image", pt: 'a imagem' },
        beats: [
          { w: null, t: 'caption', fr: 'Le musée de la bande dessinée.', pt: 'O museu dos quadrinhos.' },
          { w: 'PEDRO', t: 'whisper', fr: "Chut… c'est un musée.", pt: 'Psiu… é um museu.' },
          { w: 'LUMI', t: 'robot', fr: 'Une fusée ! On part sur la Lune ?', pt: 'Um foguete! Vamos para a Lua?' },
          { w: 'PEDRO', t: 'say', fr: "Pas aujourd'hui, Lumi.", pt: 'Hoje não, Lumi.' },
          { w: 'PEDRO', t: 'say', fr: 'Ici, les images parlent.', pt: 'Aqui, as imagens falam.' },
          { w: 'LUMI', t: 'robot', fr: 'Comme nous, alors !', pt: 'Como nós, então!' },
          { w: null, t: 'sfx', fr: 'CLIC !', pt: '(uma foto)' }
        ]
      },
      {
        set: 'bruxelles_sablon', title: 'Le chocolat', title_pt: 'O chocolate',
        mot: { fr: 'le cadeau', pt: 'o presente' },
        beats: [
          { w: null, t: 'caption', fr: 'Le soir, au Sablon.', pt: 'À noite, no Sablon.' },
          { w: 'PEDRO', t: 'say', fr: 'Hmm… Ça sent le chocolat.', pt: 'Hmm… Cheira a chocolate.' },
          { w: 'LUMI', t: 'robot', fr: "Je ne peux pas sentir. C'est injuste !", pt: 'Eu não consigo sentir cheiro. É injusto!' },
          { w: 'PEDRO', t: 'say', fr: "Je t'achète un cadeau quand même.", pt: 'Vou te comprar um presente mesmo assim.' },
          { w: 'LUMI', t: 'robot', fr: 'Pour moi ? Je suis un hologramme !', pt: 'Para mim? Eu sou um holograma!' },
          { w: 'PEDRO', t: 'say', fr: "Alors c'est moi qui le mange.", pt: 'Então quem come sou eu.' },
          { w: null, t: 'sfx', fr: 'MIAM !', pt: '(nham!)' }
        ]
      },
      {
        set: 'geneve_lac', title: 'Le parchemin', title_pt: 'O pergaminho',
        mot: { fr: 'écouter', pt: 'escutar' },
        beats: [
          { w: null, t: 'caption', fr: 'Genève. Le lac Léman.', pt: 'Genebra. O lago Léman.' },
          { w: 'PEDRO', t: 'say', fr: 'Un vieux parchemin…', pt: 'Um velho pergaminho…' },
          { w: 'PEDRO', t: 'say', fr: '« Celui qui écoute apprend deux fois. »', pt: '"Quem escuta aprende duas vezes."' },
          { w: 'LUMI', t: 'robot', fr: "Écouter ! C'est un mot de la phrase.", pt: 'Escutar! É uma palavra da frase.' },
          { w: 'PEDRO', t: 'shout', fr: 'On avance !', pt: 'Estamos avançando!' },
          { w: 'LUMI', t: 'robot', fr: 'Prochain signal : Dakar.', pt: 'Próximo sinal: Dacar.' }
        ]
      },
      {
        set: 'dakar_goree', title: 'Gorée', title_pt: 'Gorée',
        mot: { fr: 'la mémoire', pt: 'a memória' },
        beats: [
          { w: null, t: 'caption', fr: "Dakar. L'île de Gorée.", pt: 'Dacar. A ilha de Gorée.' },
          { w: 'AWA', t: 'say', fr: 'Bienvenue à Gorée, Pedro.', pt: 'Bem-vindo a Gorée, Pedro.' },
          { w: 'AWA', t: 'say', fr: "Je m'appelle Awa.", pt: 'Eu me chamo Awa.' },
          { w: 'PEDRO', t: 'say', fr: 'Merci, Awa. La mer est magnifique.', pt: 'Obrigado, Awa. O mar é magnífico.' },
          { w: 'AWA', t: 'say', fr: 'Ici, chaque pierre a une mémoire.', pt: 'Aqui, cada pedra tem uma memória.' },
          { w: 'PEDRO', t: 'think', fr: 'Une mémoire… comme une machine ?', pt: 'Uma memória… como uma máquina?' },
          { w: 'AWA', t: 'say', fr: 'Non. Comme un cœur.', pt: 'Não. Como um coração.' }
        ]
      },
      {
        set: 'dakar_baobab', title: 'Le griot', title_pt: 'O griô',
        mot: { fr: 'la parole', pt: 'a palavra falada' },
        beats: [
          { w: null, t: 'caption', fr: 'Sous le grand baobab.', pt: 'Sob o grande baobá.' },
          { w: 'GRIOT', t: 'say', fr: 'Assieds-toi, mon fils.', pt: 'Sente-se, meu filho.' },
          { w: 'GRIOT', t: 'say', fr: 'Tu cherches des mots ?', pt: 'Você procura palavras?' },
          { w: 'PEDRO', t: 'say', fr: "Oui. Je cherche la fin d'une phrase.", pt: 'Sim. Procuro o fim de uma frase.' },
          { w: 'GRIOT', t: 'say', fr: 'Les mots ne se cherchent pas. Ils se donnent.', pt: 'Palavras não se procuram. Elas se dão.' },
          { w: null, t: 'sfx', fr: 'DING… DONG…', pt: '(a kora toca)' },
          { w: 'GRIOT', t: 'say', fr: 'Écoute la kora. Elle parle aussi.', pt: 'Escute a kora. Ela também fala.' },
          { w: 'PEDRO', t: 'whisper', fr: "J'écoute.", pt: 'Estou escutando.' }
        ]
      },
      {
        set: 'abidjan_plateau', title: 'La lagune', title_pt: 'A laguna',
        mot: { fr: 'ensemble', pt: 'juntos' },
        beats: [
          { w: null, t: 'caption', fr: 'Abidjan. Le Plateau.', pt: 'Abidjã. O Plateau.' },
          { w: 'PEDRO', t: 'shout', fr: 'Quelle chaleur !', pt: 'Que calor!' },
          { w: 'LUMI', t: 'robot', fr: "Trente-deux degrés. Bois de l'eau !", pt: 'Trinta e dois graus. Beba água!' },
          { w: 'PEDRO', t: 'say', fr: 'Oui, chef !', pt: 'Sim, chefe!' },
          { w: 'PEDRO', t: 'say', fr: 'Regarde la lagune. Tout est calme.', pt: 'Olhe a laguna. Tudo está calmo.' },
          { w: 'LUMI', t: 'robot', fr: 'Nouveau mot : « ensemble ».', pt: 'Nova palavra: "juntos".' },
          { w: 'PEDRO', t: 'say', fr: 'Ensemble… Ça me plaît.', pt: 'Juntos… Gosto disso.' }
        ]
      },
      {
        set: 'madagascar_baobab', title: 'Les géants', title_pt: 'Os gigantes',
        mot: { fr: 'le géant', pt: 'o gigante' },
        beats: [
          { w: null, t: 'caption', fr: "Madagascar. L'allée des baobabs.", pt: 'Madagascar. A alameda dos baobás.' },
          { w: 'PEDRO', t: 'say', fr: 'Ces arbres sont des géants.', pt: 'Essas árvores são gigantes.' },
          { w: 'LUMI', t: 'robot', fr: 'Ils ont huit cents ans !', pt: 'Elas têm oitocentos anos!' },
          { w: 'PEDRO', t: 'think', fr: 'Ils ont tout vu. Tout entendu.', pt: 'Viram tudo. Ouviram tudo.' },
          { w: 'PEDRO', t: 'shout', fr: 'Bonjour, les géants !', pt: 'Bom dia, gigantes!' },
          { w: null, t: 'sfx', fr: '…GÉANTS… GÉANTS…', pt: '(o eco responde)' },
          { w: 'LUMI', t: 'robot', fr: 'Ils répondent ! Enfin… presque.', pt: 'Eles respondem! Bom… quase.' }
        ]
      },
      {
        set: 'quebec_frontenac', title: "L'hiver", title_pt: 'O inverno',
        mot: { fr: "l'hiver", pt: 'o inverno' },
        beats: [
          { w: null, t: 'caption', fr: 'Québec. Il neige.', pt: 'Quebec. Está nevando.' },
          { w: 'MATHIEU', t: 'shout', fr: 'Salut, Pedro !', pt: 'Oi, Pedro!' },
          { w: 'MATHIEU', t: 'say', fr: 'Bienvenue au Québec !', pt: 'Bem-vindo ao Quebec!' },
          { w: 'PEDRO', t: 'say', fr: 'Merci, Mathieu ! Mais… il fait froid !', pt: 'Obrigado, Mathieu! Mas… está frio!' },
          { w: 'MATHIEU', t: 'say', fr: "Froid ? Non, c'est doux aujourd'hui !", pt: 'Frio? Não, hoje está ameno!' },
          { w: 'PEDRO', t: 'think', fr: 'Doux ?! Il fait moins dix !', pt: 'Ameno?! Está fazendo dez negativos!' },
          { w: 'MATHIEU', t: 'say', fr: 'Viens. Je te raconte une légende.', pt: 'Venha. Vou te contar uma lenda.' }
        ]
      },
      {
        set: 'quebec_chasse_galerie', title: 'La légende', title_pt: 'A lenda',
        mot: { fr: 'la légende', pt: 'a lenda' },
        beats: [
          { w: null, t: 'caption', fr: 'La nuit. Une vieille légende.', pt: 'À noite. Uma velha lenda.' },
          { w: 'MATHIEU', t: 'say', fr: 'Regarde le ciel !', pt: 'Olhe o céu!' },
          { w: 'BUCHERON', t: 'shout', fr: 'Un canot qui vole !', pt: 'Uma canoa voando!' },
          { w: 'PEDRO', t: 'say', fr: "C'est impossible !", pt: 'É impossível!' },
          { w: 'CANOT', t: 'shout', fr: 'Ohé ! Ohé !', pt: 'Ôôô! Ôôô!' },
          { w: 'MATHIEU', t: 'say', fr: "C'est la Chasse-galerie.", pt: 'É a Chasse-galerie.' },
          { w: null, t: 'sfx', fr: 'WOUSH !', pt: '(a canoa passa)' },
          { w: 'LUMI', t: 'robot', fr: "J'enregistre. Personne ne va me croire.", pt: 'Estou gravando. Ninguém vai acreditar em mim.' }
        ]
      },
      {
        set: 'haiti_citadelle', title: 'La Citadelle', title_pt: 'A Cidadela',
        mot: { fr: 'la liberté', pt: 'a liberdade' },
        beats: [
          { w: null, t: 'caption', fr: 'Haïti. La Citadelle.', pt: 'Haiti. A Cidadela.' },
          { w: 'PEDRO', t: 'say', fr: 'Encore cent marches…', pt: 'Mais cem degraus…' },
          { w: 'LUMI', t: 'robot', fr: 'Courage ! Moi, je ne suis pas fatiguée.', pt: 'Coragem! Eu não estou cansada.' },
          { w: 'PEDRO', t: 'say', fr: "Évidemment. Tu n'as pas de jambes !", pt: 'Claro. Você não tem pernas!' },
          { w: 'PEDRO', t: 'shout', fr: 'La Citadelle ! Enfin !', pt: 'A Cidadela! Finalmente!' },
          { w: 'LUMI', t: 'robot', fr: 'Symbole de liberté. Dernier mot trouvé.', pt: 'Símbolo de liberdade. Última palavra encontrada.' }
        ]
      },
      {
        set: 'monaco_hercule', title: 'Le dernier soir', title_pt: 'A última noite',
        mot: { fr: 'jamais seul', pt: 'nunca sozinho' },
        beats: [
          { w: null, t: 'caption', fr: 'Monaco. Le dernier soir.', pt: 'Mônaco. A última noite.' },
          { w: 'LUMI', t: 'robot', fr: 'Pedro. La phrase est complète.', pt: 'Pedro. A frase está completa.' },
          { w: 'PEDRO', t: 'say', fr: 'Lis-la, Lumi.', pt: 'Leia, Lumi.' },
          { w: 'LUMI', t: 'robot', fr: '« Le monde parle…', pt: '"O mundo fala…' },
          { w: 'LUMI', t: 'robot', fr: "…et celui qui écoute n'est jamais seul. »", pt: '…e quem escuta nunca está só."' },
          { w: 'PEDRO', t: 'think', fr: 'Qui a envoyé ce message ?', pt: 'Quem mandou essa mensagem?' },
          { w: 'LUMI', t: 'robot', fr: "Regarde la signature. C'est toi.", pt: 'Olhe a assinatura. É você.' },
          { w: 'LUMI', t: 'robot', fr: 'Dans dix ans.', pt: 'Daqui a dez anos.' },
          { w: 'PEDRO', t: 'shout', fr: 'Quoi ?!', pt: 'O quê?!' },
          { w: null, t: 'caption', fr: 'À suivre…', pt: 'Continua…' }
        ]
      }
    ]
  }
];
