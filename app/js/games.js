/**
 * DÉFI — gerador das rodadas do treino (funções puras; teste: node tools/test_games.mjs)
 *
 * Um desafio = 7 rodadas variadas montadas com o capítulo inteiro (frases, traduções,
 * verbo do capítulo). Nenhum conteúdo novo é escrito à mão.
 *   tense  – "Como se diz «eu me chamava»?"            (4 opções: os tempos do verbo)
 *   cloze  – frase com lacuna, escolher a palavra       (4 opções)
 *   listen – ouvir a fala e escolher o que ela significa (3 opções)
 *   match  – ligar 4 trechos em francês às traduções
 *   build  – montar o trecho palavra por palavra, na ordem
 *   speak  – falar o trecho (pode pular; não conta se pular)
 */

import { splitAligned, makeCloze } from './flashcards.js';

const TENSES = [
  ['present', 'Présent'],
  ['passe_compose', 'Passé composé'],
  ['imparfait', 'Imparfait'],
  ['futur_simple', 'Futur simple']
];

const bare = (w) => w.replace(/[.,;:!?…«»"()]/g, '').trim();
const words = (t) => t.split(/\s+/).filter(Boolean);

export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Trechos (FR/PT alinhados) de todas as cenas do capítulo. */
export function chapterChunks(chapter) {
  const out = [];
  (chapter.scenes || []).forEach((sc, i) => {
    if (!sc.dialogue_fr || !sc.dialogue_pt) return;
    splitAligned(sc.dialogue_fr, sc.dialogue_pt).forEach(ch => {
      out.push({ fr: ch.fr, pt: ch.pt, sceneIdx: i, fullFr: sc.dialogue_fr, speaker: sc.speaker || 'PEDRO', n: words(ch.fr).length });
    });
  });
  return out;
}

export function buildRounds(chapter, verb, rng = Math.random) {
  const chunks = chapterChunks(chapter);
  const scenes = (chapter.scenes || []).filter(s => s.dialogue_fr && s.dialogue_pt);
  const pool = shuffle(chunks, rng);
  const used = new Set();
  const take = (pred) => {
    const c = pool.find(x => !used.has(x) && pred(x)) || pool.find(x => pred(x)) || pool[0];
    used.add(c);
    return c;
  };
  const rounds = [];

  // Verbo: duas perguntas com tempos diferentes
  const tenseRounds = [];
  if (verb && verb.tenses) {
    const avail = TENSES.filter(([k]) => verb.tenses[k] && verb.tenses[k].fr);
    if (avail.length >= 3) {
      shuffle(avail, rng).slice(0, 2).forEach(([key, label]) => {
        tenseRounds.push({
          type: 'tense', verb: verb.verb, tense: label,
          prompt: verb.tenses[key].pt,
          options: shuffle(avail.map(([k]) => verb.tenses[k].fr), rng),
          answer: verb.tenses[key].fr
        });
      });
    }
  }

  // Lacuna com distratores tirados do próprio capítulo
  const allWords = [...new Set(chunks.flatMap(c => words(c.fr).map(bare)).filter(w => w.length >= 4 && !/\d/.test(w)))];
  let cloze = null;
  for (const c of pool) {
    const cz = makeCloze(c.fr);
    if (!cz) continue;
    const hidden = bare(cz.hidden);
    const distractors = shuffle(allWords.filter(w => w.toLowerCase() !== hidden.toLowerCase() && !c.fr.includes(w)), rng).slice(0, 3);
    if (distractors.length < 2) continue;
    used.add(c);
    cloze = { type: 'cloze', masked: cz.masked, hint: c.pt, options: shuffle([hidden, ...distractors], rng), answer: hidden, full: c.fr };
    break;
  }

  // Ouvir: qual é o significado da fala?
  let listen = null;
  if (scenes.length >= 3) {
    const picks = shuffle(scenes, rng).slice(0, 3);
    listen = {
      type: 'listen', audioText: picks[0].dialogue_fr, speaker: picks[0].speaker || 'PEDRO',
      options: shuffle(picks.map(s => s.dialogue_pt), rng), answer: picks[0].dialogue_pt
    };
  }

  // Pares: trechos curtos e distintos
  let match = null;
  const short = shuffle(chunks.filter(c => c.n <= 9), rng);
  const pairs = [];
  short.forEach(c => { if (pairs.length < 4 && !pairs.some(p => p.fr === c.fr || p.pt === c.pt)) pairs.push({ fr: c.fr, pt: c.pt }); });
  if (pairs.length >= 3) match = { type: 'match', pairs };

  // Montar e falar
  const b = take(c => c.n >= 4 && c.n <= 9);
  const build = { type: 'build', answer: b.fr, hint: b.pt, tiles: shuffle(words(b.fr), rng) };
  if (build.tiles.join(' ') === b.fr && build.tiles.length > 1) build.tiles.reverse();
  const s = take(c => c.n >= 3 && c.n <= 10);
  const speak = { type: 'speak', text: s.fr, hint: s.pt, fullFr: s.fullFr, speaker: s.speaker };

  [tenseRounds[0], cloze, listen, match, build, tenseRounds[1], speak].forEach(r => { if (r) rounds.push(r); });
  return rounds;
}

/** Resultado final: média de acerto das rodadas jogadas, estrelas e pontos. */
export function summarize(results) {
  const played = results.filter(r => !r.skipped);
  const accuracy = played.length ? Math.round(played.reduce((a, r) => a + r.pct, 0) / played.length) : 0;
  let combo = 0, bestCombo = 0, points = 0;
  played.forEach(r => {
    combo = r.pct >= 80 ? combo + 1 : 0;
    bestCombo = Math.max(bestCombo, combo);
    points += r.pct + (r.pct >= 80 ? (combo - 1) * 10 : 0);
  });
  const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : (played.length ? 1 : 0);
  return { accuracy, stars, points, bestCombo, played: played.length };
}
