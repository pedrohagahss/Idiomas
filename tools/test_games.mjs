// Teste do gerador de rodadas do Défi. Uso: node tools/test_games.mjs
import { massiveEngine } from '../app/js/story_engine.js';
import { buildRounds, summarize } from '../app/js/games.js';
let fail = 0;
const check = (name, ok, extra = '') => { if (!ok) fail++; console.log(`${ok ? '✓' : '✗'} ${name} ${extra}`); };
let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const counts = {}; let min = 99, bad = [];
for (const w of massiveEngine.works) for (const ch of w.chapters) for (let rep = 0; rep < 5; rep++) {
  const rounds = buildRounds(ch, massiveEngine.getVerbChallenge(ch.id), rng);
  min = Math.min(min, rounds.length);
  rounds.forEach(r => {
    counts[r.type] = (counts[r.type] || 0) + 1;
    if (['tense', 'cloze', 'listen'].includes(r.type)) {
      if (!r.options.includes(r.answer) || new Set(r.options).size !== r.options.length || r.options.length < 3) bad.push(`${ch.id}:${r.type}`);
    }
    if (r.type === 'build' && (r.tiles.slice().sort().join(' ') !== r.answer.split(/\s+/).sort().join(' ') || r.tiles.length < 2)) bad.push(`${ch.id}:build`);
    if (r.type === 'match' && (r.pairs.length < 3 || new Set(r.pairs.map(p => p.pt)).size !== r.pairs.length)) bad.push(`${ch.id}:match`);
    if (r.type === 'speak' && !r.text) bad.push(`${ch.id}:speak`);
  });
}
check('toda rodada é válida em todos os capítulos (5 sorteios cada)', bad.length === 0, bad.slice(0, 5).join(' '));
check('mínimo de 5 rodadas por desafio', min >= 5, `(mín ${min})`);
console.log('  rodadas:', JSON.stringify(counts));
const s = summarize([{ pct: 100 }, { pct: 100 }, { pct: 0 }, { pct: 80 }, { pct: 0, skipped: true }]);
check('resumo: média, combo e pulo fora da conta', s.accuracy === 70 && s.bestCombo === 2 && s.played === 4 && s.stars === 2 && s.points === 290, JSON.stringify(s));
check('3 estrelas com 90%+', summarize([{ pct: 100 }, { pct: 85 }]).stars === 3);
console.log(fail ? `\n${fail} falha(s)` : '\nTodos os testes passaram');
process.exit(fail ? 1 : 0);
