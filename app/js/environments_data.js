/**
 * AMBIENTES INTERATIVOS — dados (um por ilustração).
 * x,y = posição do objeto em pixels da ilustração original (768 × 1376).
 * fr/pt = palavra com artigo; ex/ex_pt = frase curta de exemplo.
 * Novo ambiente = só um novo bloco aqui (o motor está em environment.js).
 */

export const ENV_SIZE = [768, 1376];
const I = '../assets/img/';

export const ENVIRONMENTS = [
  {
    id: 'recife_studio', images: [I + 'p1_1.png', I + 'p1_1.jpg'],
    fr: 'Le studio de Pedro, à Recife', pt: 'O estúdio do Pedro, no Recife',
    spots: [
      { x: 330, y: 535, fr: 'les lunettes', pt: 'os óculos', ex: 'Pedro porte des lunettes.', ex_pt: 'Pedro usa óculos.' },
      { x: 70, y: 615, fr: 'le pont', pt: 'a ponte', ex: 'Le pont traverse le fleuve.', ex_pt: 'A ponte atravessa o rio.' },
      { x: 700, y: 420, fr: 'le palmier', pt: 'a palmeira', ex: 'Il y a un palmier devant la fenêtre.', ex_pt: 'Há uma palmeira diante da janela.' },
      { x: 595, y: 300, fr: "l'hologramme", pt: 'o holograma', ex: "L'hologramme flotte dans l'air.", ex_pt: 'O holograma flutua no ar.' },
      { x: 610, y: 625, fr: 'la ville', pt: 'a cidade', ex: 'La ville brille le soir.', ex_pt: 'A cidade brilha à noite.' },
      { x: 110, y: 790, fr: "l'écran", pt: 'a tela', ex: "L'écran affiche du code.", ex_pt: 'A tela mostra código.' },
      { x: 390, y: 1220, fr: 'la veste', pt: 'a jaqueta', ex: 'Sa veste est noire.', ex_pt: 'A jaqueta dele é preta.' }
    ]
  },
  {
    id: 'paris_bureau', images: [I + 'p1_2.png', I + 'p1_2.jpg', I + 'paris_pantheon.jpg'],
    fr: 'Le bureau à Paris', pt: 'O escritório em Paris',
    spots: [
      { x: 190, y: 400, fr: 'la tour Eiffel', pt: 'a torre Eiffel', ex: 'On voit la tour Eiffel par la fenêtre.', ex_pt: 'Vê-se a torre Eiffel pela janela.' },
      { x: 110, y: 640, fr: 'les toits', pt: 'os telhados', ex: 'Les toits de Paris sont gris.', ex_pt: 'Os telhados de Paris são cinza.' },
      { x: 150, y: 880, fr: 'le cerveau', pt: 'o cérebro', ex: "L'IA imite le cerveau humain.", ex_pt: 'A IA imita o cérebro humano.' },
      { x: 560, y: 630, fr: 'la plante', pt: 'a planta', ex: 'La plante est sur le bureau.', ex_pt: 'A planta está sobre a mesa.' },
      { x: 470, y: 330, fr: 'le chignon', pt: 'o coque', ex: 'Elle porte un chignon.', ex_pt: 'Ela usa um coque.' },
      { x: 600, y: 990, fr: 'le graphique', pt: 'o gráfico', ex: 'Le graphique montre les résultats.', ex_pt: 'O gráfico mostra os resultados.' },
      { x: 520, y: 180, fr: 'la baie vitrée', pt: 'a parede de vidro', ex: 'La baie vitrée laisse entrer la lumière.', ex_pt: 'A parede de vidro deixa a luz entrar.' }
    ]
  },
  {
    id: 'paris_cdg', images: [I + 'paris_cdg.jpg', I + 'p2_1.png', I + 'p2_2.png'],
    fr: "L'aéroport de Paris", pt: 'O aeroporto de Paris',
    spots: [
      { x: 310, y: 265, fr: 'le panneau', pt: 'a placa', ex: 'Le panneau indique le contrôle des passeports.', ex_pt: 'A placa indica o controle de passaportes.' },
      { x: 410, y: 372, fr: 'le drapeau', pt: 'a bandeira', ex: 'Le drapeau français est bleu, blanc, rouge.', ex_pt: 'A bandeira francesa é azul, branca e vermelha.' },
      { x: 420, y: 880, fr: 'le passeport', pt: 'o passaporte', ex: 'Voici mon passeport.', ex_pt: 'Aqui está meu passaporte.' },
      { x: 665, y: 790, fr: 'le douanier', pt: 'o agente da alfândega', ex: 'Le douanier vérifie les papiers.', ex_pt: 'O agente verifica os documentos.' },
      { x: 500, y: 665, fr: "l'avion", pt: 'o avião', ex: "L'avion vient d'atterrir.", ex_pt: 'O avião acabou de pousar.' },
      { x: 470, y: 1030, fr: 'le guichet', pt: 'o guichê', ex: 'Avancez jusqu’au guichet, s’il vous plaît.', ex_pt: 'Avance até o guichê, por favor.' }
    ]
  },
  {
    id: 'geneve_lac', images: [I + 'geneve_lac_leman.jpg', I + 'geneve_jetdeau.jpg', I + 'geneve_jetdeau.png'],
    fr: 'Le lac Léman, à Genève', pt: 'O lago Léman, em Genebra',
    spots: [
      { x: 255, y: 300, fr: "le jet d'eau", pt: 'o jato d’água', ex: "Le jet d'eau est le symbole de Genève.", ex_pt: 'O jato d’água é o símbolo de Genebra.' },
      { x: 660, y: 500, fr: 'les montagnes', pt: 'as montanhas', ex: 'Les montagnes sont couvertes de neige.', ex_pt: 'As montanhas estão cobertas de neve.' },
      { x: 70, y: 770, fr: 'le lac', pt: 'o lago', ex: 'Le lac est calme ce matin.', ex_pt: 'O lago está calmo esta manhã.' },
      { x: 200, y: 930, fr: 'le manteau', pt: 'o casaco', ex: 'Il porte un manteau bleu.', ex_pt: 'Ele veste um casaco azul.' },
      { x: 650, y: 1110, fr: 'le parchemin', pt: 'o pergaminho', ex: 'Il lit un vieux parchemin.', ex_pt: 'Ele lê um velho pergaminho.' },
      { x: 680, y: 830, fr: 'la rambarde', pt: 'o guarda-corpo', ex: 'Ne te penche pas sur la rambarde.', ex_pt: 'Não se debruce no guarda-corpo.' }
    ]
  },
  {
    id: 'bruxelles_grand_place', images: [I + 'bruxelles_grand_place.jpg'],
    fr: 'La Grand-Place de Bruxelles', pt: 'A Grand-Place de Bruxelas',
    spots: [
      { x: 660, y: 170, fr: 'la tour', pt: 'a torre', ex: "La tour de l'hôtel de ville est très haute.", ex_pt: 'A torre da prefeitura é muito alta.' },
      { x: 230, y: 900, fr: 'la tablette', pt: 'o tablet', ex: 'Il travaille sur sa tablette.', ex_pt: 'Ele trabalha no tablet.' },
      { x: 55, y: 720, fr: 'la fresque', pt: 'o mural', ex: 'La fresque montre des héros de bande dessinée.', ex_pt: 'O mural mostra heróis de quadrinhos.' },
      { x: 300, y: 1250, fr: 'les pavés', pt: 'os paralelepípedos', ex: 'La place est couverte de pavés.', ex_pt: 'A praça é coberta de paralelepípedos.' },
      { x: 320, y: 360, fr: 'la façade', pt: 'a fachada', ex: 'La façade est décorée d’or.', ex_pt: 'A fachada é decorada com ouro.' },
      { x: 430, y: 560, fr: 'le sourire', pt: 'o sorriso', ex: 'Il a un grand sourire.', ex_pt: 'Ele tem um grande sorriso.' }
    ]
  },
  {
    id: 'bruxelles_cbbd', images: [I + 'bruxelles_cbbd.jpg'],
    fr: 'Le musée de la bande dessinée', pt: 'O museu dos quadrinhos',
    spots: [
      { x: 690, y: 770, fr: 'la fusée', pt: 'o foguete', ex: 'La fusée est rouge et blanche.', ex_pt: 'O foguete é vermelho e branco.' },
      { x: 500, y: 140, fr: 'la verrière', pt: 'a claraboia', ex: 'La lumière entre par la verrière.', ex_pt: 'A luz entra pela claraboia.' },
      { x: 560, y: 640, fr: "l'escalier", pt: 'a escada', ex: "Prenez l'escalier pour monter.", ex_pt: 'Pegue a escada para subir.' },
      { x: 110, y: 740, fr: 'la bande dessinée', pt: 'a história em quadrinhos', ex: "J'adore la bande dessinée belge.", ex_pt: 'Adoro os quadrinhos belgas.' },
      { x: 130, y: 1060, fr: 'la vitrine', pt: 'a vitrine', ex: 'Les planches sont dans la vitrine.', ex_pt: 'As pranchas estão na vitrine.' },
      { x: 440, y: 1065, fr: 'le livre', pt: 'o livro', ex: 'Il tient un livre à la main.', ex_pt: 'Ele segura um livro na mão.' }
    ]
  },
  {
    id: 'bruxelles_sablon', images: [I + 'bruxelles_sablon.jpg'],
    fr: 'Le quartier du Sablon, le soir', pt: 'O bairro do Sablon, à noite',
    spots: [
      { x: 565, y: 290, fr: "l'église", pt: 'a igreja', ex: "L'église est illuminée la nuit.", ex_pt: 'A igreja fica iluminada à noite.' },
      { x: 110, y: 640, fr: 'la chocolaterie', pt: 'a chocolateria', ex: 'La chocolaterie sent très bon.', ex_pt: 'A chocolateria cheira muito bem.' },
      { x: 228, y: 530, fr: 'le réverbère', pt: 'o poste de luz', ex: 'Le réverbère éclaire la rue.', ex_pt: 'O poste ilumina a rua.' },
      { x: 190, y: 950, fr: 'les gaufres', pt: 'os waffles', ex: 'Je voudrais deux gaufres, s’il vous plaît.', ex_pt: 'Eu queria dois waffles, por favor.' },
      { x: 530, y: 1080, fr: 'le cadeau', pt: 'o presente', ex: "C'est un cadeau pour toi.", ex_pt: 'É um presente para você.' },
      { x: 720, y: 760, fr: 'le parapluie', pt: 'o guarda-chuva', ex: "Prends ton parapluie, il pleut.", ex_pt: 'Pegue o guarda-chuva, está chovendo.' }
    ]
  },
  {
    id: 'dakar_goree', images: [I + 'dakar_goree.jpg', I + 'dakar_goree.png'],
    fr: "L'île de Gorée, à Dakar", pt: 'A ilha de Gorée, em Dacar',
    spots: [
      { x: 300, y: 240, fr: "l'arche", pt: 'o arco', ex: "L'arche est en pierre.", ex_pt: 'O arco é de pedra.' },
      { x: 650, y: 720, fr: 'la mer', pt: 'o mar', ex: 'La mer est très bleue.', ex_pt: 'O mar é muito azul.' },
      { x: 520, y: 560, fr: 'la ville', pt: 'a cidade', ex: 'On voit la ville au loin.', ex_pt: 'Vê-se a cidade ao longe.' },
      { x: 235, y: 930, fr: 'le badge', pt: 'o crachá', ex: 'Il porte un badge autour du cou.', ex_pt: 'Ele usa um crachá no pescoço.' },
      { x: 560, y: 1045, fr: 'la tablette', pt: 'o tablet', ex: 'La tablette est posée sur le mur.', ex_pt: 'O tablet está apoiado no muro.' },
      { x: 420, y: 650, fr: 'la collègue', pt: 'a colega', ex: 'Sa collègue regarde la mer.', ex_pt: 'A colega dele olha o mar.' },
      { x: 480, y: 1200, fr: 'le mur', pt: 'o muro', ex: 'Le mur est très ancien.', ex_pt: 'O muro é muito antigo.' }
    ]
  },
  {
    id: 'dakar_baobab', images: [I + 'dakar_griot_baobab.jpg'],
    fr: 'Sous le baobab, avec le griot', pt: 'Sob o baobá, com o griô',
    spots: [
      { x: 560, y: 300, fr: 'le baobab', pt: 'o baobá', ex: 'Le baobab a plus de mille ans.', ex_pt: 'O baobá tem mais de mil anos.' },
      { x: 95, y: 600, fr: 'le coucher de soleil', pt: 'o pôr do sol', ex: 'Le coucher de soleil est magnifique.', ex_pt: 'O pôr do sol é magnífico.' },
      { x: 560, y: 800, fr: 'le griot', pt: 'o griô (contador de histórias)', ex: 'Le griot raconte une histoire.', ex_pt: 'O griô conta uma história.' },
      { x: 590, y: 1150, fr: 'la kora', pt: 'a kora (instrumento)', ex: 'La kora est un instrument à cordes.', ex_pt: 'A kora é um instrumento de cordas.' },
      { x: 190, y: 1120, fr: 'le tapis', pt: 'o tapete', ex: 'Ils sont assis sur le tapis.', ex_pt: 'Eles estão sentados no tapete.' },
      { x: 105, y: 1040, fr: 'la bouteille', pt: 'a garrafa', ex: "Il y a une bouteille d'eau.", ex_pt: 'Há uma garrafa d’água.' },
      { x: 250, y: 250, fr: 'la branche', pt: 'o galho', ex: 'La branche du baobab est très longue.', ex_pt: 'O galho do baobá é muito comprido.' }
    ]
  },
  {
    id: 'abidjan_plateau', images: [I + 'abidjan_plateau.jpg'],
    fr: 'Le Plateau, à Abidjan', pt: 'O Plateau, em Abidjã',
    spots: [
      { x: 110, y: 150, fr: 'le palmier', pt: 'a palmeira', ex: 'Le palmier donne de l’ombre.', ex_pt: 'A palmeira dá sombra.' },
      { x: 565, y: 400, fr: 'le gratte-ciel', pt: 'o arranha-céu', ex: 'Le gratte-ciel domine la ville.', ex_pt: 'O arranha-céu domina a cidade.' },
      { x: 480, y: 880, fr: 'la lagune', pt: 'a laguna', ex: 'La lagune est turquoise.', ex_pt: 'A laguna é turquesa.' },
      { x: 610, y: 745, fr: 'la pirogue', pt: 'a piroga (canoa)', ex: 'Une pirogue glisse sur l’eau.', ex_pt: 'Uma piroga desliza sobre a água.' },
      { x: 40, y: 950, fr: 'les fleurs', pt: 'as flores', ex: 'Les fleurs sont roses.', ex_pt: 'As flores são cor-de-rosa.' },
      { x: 240, y: 700, fr: 'la chemise', pt: 'a camisa', ex: 'Il porte une chemise claire.', ex_pt: 'Ele usa uma camisa clara.' }
    ]
  },
  {
    id: 'haiti_citadelle', images: [I + 'haiti_citadelle.jpg'],
    fr: 'La Citadelle, en Haïti', pt: 'A Cidadela, no Haiti',
    spots: [
      { x: 400, y: 400, fr: 'la citadelle', pt: 'a cidadela', ex: 'La citadelle est au sommet de la montagne.', ex_pt: 'A cidadela fica no topo da montanha.' },
      { x: 330, y: 150, fr: 'les nuages', pt: 'as nuvens', ex: 'Les nuages entourent la forteresse.', ex_pt: 'As nuvens cercam a fortaleza.' },
      { x: 600, y: 230, fr: 'le soleil', pt: 'o sol', ex: 'Le soleil perce les nuages.', ex_pt: 'O sol atravessa as nuvens.' },
      { x: 165, y: 1010, fr: 'le sac à dos', pt: 'a mochila', ex: 'Son sac à dos est lourd.', ex_pt: 'A mochila dele é pesada.' },
      { x: 545, y: 1040, fr: 'le sentier', pt: 'a trilha', ex: 'Le sentier monte vers la citadelle.', ex_pt: 'A trilha sobe até a cidadela.' },
      { x: 640, y: 900, fr: 'la forêt', pt: 'a floresta', ex: 'La forêt est dense et verte.', ex_pt: 'A floresta é densa e verde.' }
    ]
  },
  {
    id: 'madagascar_baobab', images: [I + 'madagascar_baobab.jpg'],
    fr: "L'allée des baobabs, à Madagascar", pt: 'A alameda dos baobás, em Madagascar',
    spots: [
      { x: 640, y: 420, fr: 'le baobab', pt: 'o baobá', ex: 'Le baobab est un arbre géant.', ex_pt: 'O baobá é uma árvore gigante.' },
      { x: 280, y: 1150, fr: 'le chemin', pt: 'o caminho', ex: 'Le chemin est en terre rouge.', ex_pt: 'O caminho é de terra vermelha.' },
      { x: 330, y: 300, fr: 'le ciel', pt: 'o céu', ex: 'Le ciel devient violet.', ex_pt: 'O céu fica roxo.' },
      { x: 545, y: 800, fr: "l'explorateur", pt: 'o explorador', ex: "L'explorateur marche depuis ce matin.", ex_pt: 'O explorador caminha desde hoje cedo.' },
      { x: 560, y: 1230, fr: 'les bottes', pt: 'as botas', ex: 'Ses bottes sont pleines de poussière.', ex_pt: 'As botas dele estão cheias de poeira.' },
      { x: 230, y: 770, fr: "l'horizon", pt: 'o horizonte', ex: "Le soleil descend à l'horizon.", ex_pt: 'O sol desce no horizonte.' }
    ]
  },
  {
    id: 'monaco_hercule', images: [I + 'monaco_hercule.jpg'],
    fr: 'Le port Hercule, à Monaco', pt: 'O porto Hércules, em Mônaco',
    spots: [
      { x: 380, y: 420, fr: 'le rocher', pt: 'o rochedo', ex: 'Le palais est sur le rocher.', ex_pt: 'O palácio fica sobre o rochedo.' },
      { x: 620, y: 660, fr: 'le port', pt: 'o porto', ex: 'Le port est plein de bateaux.', ex_pt: 'O porto está cheio de barcos.' },
      { x: 610, y: 850, fr: 'le yacht', pt: 'o iate', ex: 'Ce yacht coûte une fortune.', ex_pt: 'Esse iate custa uma fortuna.' },
      { x: 120, y: 1240, fr: 'le balcon', pt: 'a sacada', ex: 'Il regarde la mer depuis le balcon.', ex_pt: 'Ele olha o mar da sacada.' },
      { x: 640, y: 1140, fr: 'la plante', pt: 'a planta', ex: 'La plante est dans un pot.', ex_pt: 'A planta está num vaso.' },
      { x: 215, y: 880, fr: 'le costume', pt: 'o terno', ex: 'Il porte un costume bleu.', ex_pt: 'Ele usa um terno azul.' }
    ]
  },
  {
    id: 'quebec_chasse_galerie', images: [I + 'quebec_chasse_galerie.jpg'],
    fr: 'La Chasse-galerie, légende du Québec', pt: 'A Chasse-galerie, lenda do Quebec',
    spots: [
      { x: 190, y: 230, fr: 'la lune', pt: 'a lua', ex: 'La lune est pleine ce soir.', ex_pt: 'A lua está cheia esta noite.' },
      { x: 520, y: 190, fr: "l'aurore boréale", pt: 'a aurora boreal', ex: "L'aurore boréale danse dans le ciel.", ex_pt: 'A aurora boreal dança no céu.' },
      { x: 500, y: 530, fr: 'le canot', pt: 'a canoa', ex: 'Le canot vole au-dessus de la forêt.', ex_pt: 'A canoa voa por cima da floresta.' },
      { x: 180, y: 1010, fr: 'la cabane', pt: 'a cabana', ex: 'La cabane est couverte de neige.', ex_pt: 'A cabana está coberta de neve.' },
      { x: 620, y: 800, fr: 'les sapins', pt: 'os pinheiros', ex: 'Les sapins sont tout blancs.', ex_pt: 'Os pinheiros estão todos brancos.' },
      { x: 590, y: 1150, fr: 'la fenêtre', pt: 'a janela', ex: 'Il regarde par la fenêtre.', ex_pt: 'Ele olha pela janela.' }
    ]
  },
  {
    id: 'quebec_frontenac', images: [I + 'quebec_frontenac.jpg', I + 'quebec_frontenac.png'],
    fr: 'Le château Frontenac, à Québec', pt: 'O castelo Frontenac, em Quebec',
    spots: [
      { x: 260, y: 290, fr: 'le château', pt: 'o castelo', ex: 'Le château domine la vieille ville.', ex_pt: 'O castelo domina a cidade velha.' },
      { x: 60, y: 700, fr: 'la neige', pt: 'a neve', ex: 'Il y a beaucoup de neige en hiver.', ex_pt: 'Há muita neve no inverno.' },
      { x: 415, y: 590, fr: 'le lampadaire', pt: 'o poste de luz', ex: 'Le lampadaire est allumé.', ex_pt: 'O poste está aceso.' },
      { x: 240, y: 770, fr: "l'écharpe", pt: 'o cachecol', ex: 'Mets ton écharpe, il fait froid.', ex_pt: 'Ponha o cachecol, está frio.' },
      { x: 700, y: 1030, fr: 'la promenade', pt: 'o calçadão', ex: 'On marche sur la promenade en bois.', ex_pt: 'Caminhamos pelo calçadão de madeira.' },
      { x: 735, y: 705, fr: 'le fleuve', pt: 'o rio', ex: 'Le fleuve Saint-Laurent est gelé.', ex_pt: 'O rio São Lourenço está congelado.' }
    ]
  }
];

const BY_IMAGE = {};
ENVIRONMENTS.forEach(e => e.images.forEach(i => { BY_IMAGE[i] = e; }));

export function environmentFor(image) { return BY_IMAGE[image] || null; }
