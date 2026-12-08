/**
 * MODO IMERSIVO — dados (cenários 3D + histórias inéditas em falas curtas).
 * Nenhum código aqui. Coordenadas em pixels da ilustração original (768 × 1376).
 *
 * IM_SETS[id]:  image; heads[QUEM] = [x, yTopoDaCabeça, alturaDaCabeça?]  ou 'L' / 'R' (fora de quadro);
 *               orb = true → LUMI aparece como esfera holográfica desenhada pelo motor.
 * Cena:         set, title/title_pt, beats[], mot (palavra encontrada na cena).
 * Fala (beat):  w = quem fala (null = legenda/efeito); t = tipo de balão:
 *               say (fala) | shout (explosão) | think (pensamento) | whisper (sussurro) |
 *               robot (LUMI) | caption (legenda) | sfx (onomatopeia)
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
  CANOT: { name: 'Les voyageurs', voice: 'MATHIEU' }
};

export const IM_SETS = {
  recife_studio: { image: I + 'p1_1.png', heads: { PEDRO: [335, 315, 330], LUMI: [600, 235, 60] } },
  paris_cdg: { image: I + 'paris_cdg.jpg', heads: { PEDRO: [250, 505, 190], DOUANIER: [625, 545, 150] } },
  paris_bureau: { image: I + 'p1_2.png', heads: { CLAIRE: [450, 260, 330], PEDRO: 'L' } },
  bruxelles_grand_place: { image: I + 'bruxelles_grand_place.jpg', orb: true, heads: { PEDRO: [425, 365, 260], LUMI: [190, 760, 70] } },
  bruxelles_cbbd: { image: I + 'bruxelles_cbbd.jpg', orb: true, heads: { PEDRO: [410, 795, 90], LUMI: [290, 730, 70] } },
  bruxelles_sablon: { image: I + 'bruxelles_sablon.jpg', orb: true, heads: { PEDRO: [480, 575, 190], LUMI: [270, 520, 70] } },
  geneve_lac: { image: I + 'geneve_lac_leman.jpg', orb: true, heads: { PEDRO: [300, 420, 270], LUMI: [640, 640, 70] } },
  dakar_goree: { image: I + 'dakar_goree.jpg', heads: { PEDRO: [230, 490, 190], AWA: [425, 560, 170] } },
  dakar_baobab: { image: I + 'dakar_griot_baobab.jpg', heads: { PEDRO: [250, 715, 120], GRIOT: [555, 695, 130] } },
  abidjan_plateau: { image: I + 'abidjan_plateau.jpg', orb: true, heads: { PEDRO: [280, 430, 140], LUMI: [500, 560, 70] } },
  madagascar_baobab: { image: I + 'madagascar_baobab.jpg', orb: true, heads: { PEDRO: [545, 745, 90], LUMI: [400, 700, 70] } },
  quebec_frontenac: { image: I + 'quebec_frontenac.jpg', heads: { PEDRO: [250, 555, 220], MATHIEU: [560, 600, 200] } },
  quebec_chasse_galerie: { image: I + 'quebec_chasse_galerie.jpg', orb: true, heads: { BUCHERON: [590, 1020, 150], CANOT: [470, 330, 120], PEDRO: 'L', MATHIEU: 'R', LUMI: [170, 800, 70] } },
  haiti_citadelle: { image: I + 'haiti_citadelle.jpg', orb: true, heads: { PEDRO: [250, 835, 90], LUMI: [390, 770, 70] } },
  monaco_hercule: { image: I + 'monaco_hercule.jpg', orb: true, heads: { PEDRO: [300, 525, 150], LUMI: [530, 560, 70] } }
};

export const IM_STORIES = [
  {
    id: 'le_signal',
    title: 'Le Signal',
    title_pt: 'O Sinal',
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
