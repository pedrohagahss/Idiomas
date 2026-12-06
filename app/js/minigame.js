/**
 * DÉFI — treino em formato de jogo (interface)
 * Abertura (verbo do capítulo, para consultar) → 7 rodadas variadas com pontos e combo →
 * resultado com estrelas e recorde. As rodadas vêm de games.js (geradas do capítulo).
 * API mantida: frenchMiniGame.show(cena, aoConcluir, chapterId) / hide() / close().
 */

import { massiveEngine } from './story_engine.js';
import { naturalVoice } from './audio.js';
import { speechEngine } from './speech.js';
import { ambientEngine } from './ambient.js';
import { masteryEngine } from './progress.js';
import { buildRounds, summarize, shuffle } from './games.js';

const esc = (t) => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TENSE_ROWS = [
  ['present', 'Présent', 'presente'],
  ['passe_compose', 'Passé composé', 'passado pontual'],
  ['imparfait', 'Imparfait', 'passado contínuo'],
  ['futur_simple', 'Futur simple', 'futuro']
];
const ROUND_TITLE = {
  tense: '⚡ VERBO', cloze: '🧩 PALAVRA QUE FALTA', listen: '👂 OUVIDO',
  match: '🔗 PARES', build: '🧱 MONTE A FRASE', speak: '🎙️ FALE'
};

export class FrenchMiniGame {
  constructor() {
    this.container = null;
    this.chapter = null;
    this.chapterId = null;
    this.verb = null;
    this.rounds = [];
    this.index = 0;
    this.results = [];
    this.combo = 0;
    this.points = 0;
    this.onCompleteCallback = null;
    this.advanceTimer = null;
  }

  init() {
    if (this.container) return;
    const overlay = document.createElement('div');
    overlay.id = 'french-minigame-overlay';
    overlay.className = 'game-overlay';
    overlay.style.display = 'none';
    overlay.innerHTML = `
      <div class="game-shell">
        <header class="game-header">
          <span class="game-title" id="game-title">DÉFI</span>
          <span class="game-combo" id="game-combo"></span>
          <span class="game-points" id="game-points">0 pts</span>
          <button class="game-close" id="btn-close-minigame" aria-label="Fechar o treino">✕</button>
        </header>
        <div class="game-dots" id="game-dots"></div>
        <div class="game-body" id="game-body"></div>
        <footer class="game-footer" id="game-footer"></footer>
      </div>`;
    document.body.appendChild(overlay);
    this.container = overlay;
    overlay.querySelector('#btn-close-minigame').onclick = () => this.hide();
  }

  $(sel) { return this.container.querySelector(sel); }

  findChapter(chapterId) {
    for (const w of massiveEngine.works) {
      const c = w.chapters.find(ch => ch.id === chapterId);
      if (c) return c;
    }
    return null;
  }

  show(scene, onComplete = null, chapterId = null) {
    this.init();
    this.chapterId = chapterId || (scene && scene.chapterId) || null;
    this.chapter = this.findChapter(this.chapterId) || massiveEngine.activeChapters[0];
    this.chapterId = this.chapter.id;
    this.verb = massiveEngine.getVerbChallenge(this.chapterId);
    this.onCompleteCallback = onComplete;
    naturalVoice.stop();
    this.container.style.display = 'flex';
    this.renderIntro();
  }

  close() { this.hide(); }

  async hide() {
    clearTimeout(this.advanceTimer);
    if (speechEngine.isRecording) {
      await speechEngine.stopRecording();
      ambientEngine.resumeAfterRecording();
    }
    naturalVoice.stop();
    if (this.container) this.container.style.display = 'none';
  }

  finish() {
    const cb = this.onCompleteCallback;
    this.onCompleteCallback = null;
    this.hide();
    if (cb) cb();
  }

  setFooter(html) { this.$('#game-footer').innerHTML = html || ''; }

  updateHud() {
    this.$('#game-points').textContent = `${this.points} pts`;
    this.$('#game-combo').textContent = this.combo >= 2 ? `🔥 x${this.combo}` : '';
    const dots = this.rounds.map((_, i) => {
      const r = this.results[i];
      const cls = r ? (r.skipped ? 'skip' : (r.pct >= 80 ? 'ok' : (r.pct >= 40 ? 'mid' : 'bad'))) : (i === this.index ? 'now' : '');
      return `<span class="game-dot ${cls}"></span>`;
    }).join('');
    this.$('#game-dots').innerHTML = dots;
  }

  // ---------- Abertura ----------
  renderIntro() {
    const v = this.verb;
    const best = masteryEngine.getGame(this.chapterId);
    this.rounds = [];
    this.results = [];
    this.index = 0;
    this.combo = 0;
    this.points = 0;
    this.$('#game-title').textContent = 'DÉFI DO CAPÍTULO';
    this.$('#game-dots').innerHTML = '';
    this.$('#game-points').textContent = '';
    this.$('#game-combo').textContent = '';

    const rows = v && v.tenses ? TENSE_ROWS.filter(([k]) => v.tenses[k]).map(([k, label, pt]) => `
      <div class="game-tense" data-fr="${esc(v.tenses[k].fr)}">
        <div class="game-tense-text">
          <small>${label} · ${pt}</small>
          <strong>${esc(v.tenses[k].fr)}</strong>
          <em>${esc(v.tenses[k].pt)}</em>
        </div>
        <button class="game-icon-btn" data-rate="1" aria-label="Ouvir">🔊</button>
        <button class="game-icon-btn" data-rate="0.75" aria-label="Ouvir devagar">🐢</button>
      </div>`).join('') : '';

    this.$('#game-body').innerHTML = `
      <div class="game-card intro">
        <p class="game-chapter">${esc(this.chapter.title)}</p>
        ${v ? `<span class="game-badge">VERBO DO CAPÍTULO</span>
        <h3 class="game-verb">${esc(v.verb)}</h3>
        <p class="game-verb-pt">${esc(v.verb_pt)}</p>
        <div class="game-tenses">${rows}</div>` : ''}
        <p class="game-record">${best ? `Seu recorde: ${'⭐'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)} · ${best.best} pts` : 'Dê uma olhada no verbo e comece: são 7 rodadas rápidas.'}</p>
      </div>`;
    this.$('#game-body').querySelectorAll('.game-icon-btn').forEach(btn => {
      btn.onclick = () => {
        const fr = btn.parentElement.getAttribute('data-fr');
        naturalVoice.speak(fr, 'PEDRO', parseFloat(btn.getAttribute('data-rate')));
      };
    });
    this.setFooter(`<button class="game-cta" id="game-start">▶ Começar o desafio</button>`);
    this.$('#game-start').onclick = () => this.start();
  }

  start() {
    naturalVoice.stop();
    this.rounds = buildRounds(this.chapter, this.verb);
    this.results = [];
    this.index = 0;
    this.combo = 0;
    this.points = 0;
    this.$('#game-title').textContent = 'DÉFI';
    this.renderRound();
  }

  // ---------- Rodadas ----------
  renderRound() {
    clearTimeout(this.advanceTimer);
    const r = this.rounds[this.index];
    if (!r) return this.renderSummary();
    this.updateHud();
    this.setFooter('');
    this.errors = 0;
    this[`round_${r.type}`](r);
  }

  frame(r, inner) {
    this.$('#game-body').innerHTML = `
      <div class="game-card round">
        <span class="game-badge">${ROUND_TITLE[r.type]}</span>
        ${inner}
        <p class="game-feedback" id="game-feedback"></p>
      </div>`;
  }

  /** Fecha a rodada: pontua, mostra o retorno e libera o avanço. */
  complete(pct, { skipped = false, message = '' } = {}) {
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    this.results[this.index] = { pct, skipped };
    if (!skipped) {
      this.combo = pct >= 80 ? this.combo + 1 : 0;
      this.points += pct + (pct >= 80 ? (this.combo - 1) * 10 : 0);
      naturalVoice.chime(pct >= 80);
    }
    this.updateHud();
    const fb = this.$('#game-feedback');
    if (fb) {
      fb.className = `game-feedback ${skipped ? '' : (pct >= 80 ? 'ok' : 'bad')}`;
      fb.textContent = message;
    }
    const last = this.index >= this.rounds.length - 1;
    this.setFooter(`<button class="game-cta" id="game-next">${last ? 'Ver resultado 🏁' : 'Continuar ▶'}</button>`);
    this.$('#game-next').onclick = () => this.next();
    // Acertou: segue sozinho, sem precisar tocar
    if (!skipped && pct >= 80 && !last) this.advanceTimer = setTimeout(() => this.next(), 1100);
  }

  next() {
    clearTimeout(this.advanceTimer);
    naturalVoice.stop();
    this.index++;
    this.renderRound();
  }

  choiceRound(r, inner, optionClass = '') {
    this.frame(r, `${inner}<div class="game-options ${optionClass}">${r.options.map(o => `<button class="game-option">${esc(o)}</button>`).join('')}</div>`);
    const buttons = [...this.$('#game-body').querySelectorAll('.game-option')];
    buttons.forEach((btn, i) => {
      btn.onclick = () => {
        const right = r.options[i] === r.answer;
        buttons.forEach((b, k) => {
          b.disabled = true;
          if (r.options[k] === r.answer) b.classList.add('correct');
        });
        if (!right) btn.classList.add('wrong');
        this.complete(right ? 100 : 0, { message: right ? 'Isso! ✓' : `A resposta era: ${r.answer}` });
      };
    });
  }

  round_tense(r) {
    this.choiceRound(r, `
      <p class="game-sub">${esc(r.verb)} · ${esc(r.tense)}</p>
      <p class="game-question">Como se diz <strong>«${esc(r.prompt)}»</strong>?</p>`);
  }

  round_cloze(r) {
    this.choiceRound(r, `
      <p class="game-question fr">${esc(r.masked)}</p>
      <p class="game-hint">${esc(r.hint)}</p>`, 'grid');
  }

  round_listen(r) {
    this.choiceRound(r, `
      <button class="game-audio" id="game-audio">🔊 Ouvir de novo</button>
      <p class="game-question small">O que essa fala quer dizer?</p>`, 'long');
    const play = () => naturalVoice.speak(r.audioText, r.speaker);
    this.$('#game-audio').onclick = play;
    play();
  }

  round_match(r) {
    const left = shuffle(r.pairs.map((p, i) => ({ i, text: p.fr })));
    const right = shuffle(r.pairs.map((p, i) => ({ i, text: p.pt })));
    const col = (items, side) => items.map(it => `<button class="game-pair ${side}" data-i="${it.i}">${esc(it.text)}</button>`).join('');
    this.frame(r, `
      <p class="game-question small">Toque no francês e depois na tradução.</p>
      <div class="game-match"><div>${col(left, 'fr')}</div><div>${col(right, 'pt')}</div></div>`);
    let picked = null;
    let done = 0;
    this.$('#game-body').querySelectorAll('.game-pair').forEach(btn => {
      btn.onclick = () => {
        if (btn.classList.contains('done')) return;
        const side = btn.classList.contains('fr') ? 'fr' : 'pt';
        if (!picked || picked.side === side) {
          if (picked) picked.btn.classList.remove('picked');
          picked = { btn, side };
          btn.classList.add('picked');
          return;
        }
        const a = picked.btn;
        picked = null;
        a.classList.remove('picked');
        if (a.getAttribute('data-i') === btn.getAttribute('data-i')) {
          [a, btn].forEach(b => b.classList.add('done'));
          done++;
          if (done === r.pairs.length) this.complete(100 - this.errors * 20 < 20 ? 20 : 100 - this.errors * 20, { message: this.errors ? `Completo, com ${this.errors} tropeço(s).` : 'Todos os pares de primeira! ✓' });
        } else {
          this.errors++;
          [a, btn].forEach(b => { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); });
          naturalVoice.chime(false);
        }
      };
    });
  }

  round_build(r) {
    const target = r.answer.split(/\s+/);
    this.frame(r, `
      <p class="game-hint big">${esc(r.hint)}</p>
      <div class="game-slot" id="game-slot"></div>
      <div class="game-tiles">${r.tiles.map(t => `<button class="game-tile">${esc(t)}</button>`).join('')}</div>`);
    const slot = this.$('#game-slot');
    let pos = 0;
    this.$('#game-body').querySelectorAll('.game-tile').forEach(btn => {
      btn.onclick = () => {
        if (btn.textContent === target[pos]) {
          btn.classList.add('used');
          btn.disabled = true;
          const w = document.createElement('span');
          w.className = 'game-placed';
          w.textContent = target[pos];
          slot.appendChild(w);
          pos++;
          if (pos === target.length) {
            const pct = Math.max(25, 100 - this.errors * 15);
            this.complete(pct, { message: this.errors ? `Montada, com ${this.errors} tropeço(s).` : 'Frase montada de primeira! ✓' });
          }
        } else {
          this.errors++;
          btn.classList.add('shake');
          setTimeout(() => btn.classList.remove('shake'), 400);
          naturalVoice.chime(false);
        }
      };
    });
  }

  round_speak(r) {
    this.frame(r, `
      <p class="game-question fr">${esc(r.text)}</p>
      <p class="game-hint">${esc(r.hint)}</p>
      <div class="game-speak-row">
        <button class="game-audio" id="game-audio">🔊 Ouvir</button>
        <button class="game-mic" id="game-mic">🎙️ Falar</button>
      </div>`);
    this.setFooter(`<button class="game-cta ghost" id="game-skip">Pular esta rodada</button>`);
    this.$('#game-audio').onclick = () => naturalVoice.speak(r.fullFr, r.speaker);
    this.$('#game-skip').onclick = async () => {
      if (speechEngine.isRecording) { await speechEngine.stopRecording(); ambientEngine.resumeAfterRecording(); }
      this.complete(0, { skipped: true, message: 'Rodada pulada (não conta na nota).' });
      this.next();
    };
    const mic = this.$('#game-mic');
    let best = -1;
    const round = this.index;
    const finish = async () => {
      if (!speechEngine.isRecording) return;
      const res = await speechEngine.stopRecording(r.text);
      ambientEngine.resumeAfterRecording();
      if (round !== this.index || this.container.style.display === 'none') return;
      mic.classList.remove('recording');
      mic.textContent = '🎙️ Falar de novo';
      const fb = this.$('#game-feedback');
      if (!res || !res.evaluation) {
        if (fb) { fb.className = 'game-feedback bad'; fb.textContent = speechEngine.describeReason(res ? res.reason : 'not-heard', false); }
        return;
      }
      best = Math.max(best, res.evaluation.score);
      const msg = `${res.evaluation.score}% — entendi: « ${res.transcript} »`;
      if (res.evaluation.score >= 75) {
        mic.disabled = true;
        this.complete(best, { message: msg });
      } else {
        if (fb) { fb.className = 'game-feedback bad'; fb.textContent = `${msg}. Tente de novo ou siga em frente.`; }
        naturalVoice.chime(false);
        this.setFooter(`<button class="game-cta ghost" id="game-accept">Seguir com ${best}%</button>`);
        this.$('#game-accept').onclick = () => { this.complete(best, { message: msg }); this.next(); };
      }
    };
    mic.onclick = async () => {
      if (speechEngine.isRecording) return finish();
      naturalVoice.stop();
      ambientEngine.pauseForRecording();
      mic.classList.add('recording');
      mic.textContent = '⏹️ Ouvindo…';
      const ok = await speechEngine.startRecording({
        targetText: r.text,
        onAutoStop: finish,
        onLevel: (l) => mic.style.setProperty('--mic-level', l.toFixed(2))
      });
      if (!ok) {
        ambientEngine.resumeAfterRecording();
        mic.classList.remove('recording');
        mic.textContent = '🎙️ Falar';
        const fb = this.$('#game-feedback');
        if (fb) { fb.className = 'game-feedback bad'; fb.textContent = 'Não consegui abrir o microfone. Você pode pular esta rodada.'; }
      }
    };
  }

  // ---------- Resultado ----------
  renderSummary() {
    const s = summarize(this.results);
    const before = masteryEngine.getGame(this.chapterId);
    const record = !before || s.points > before.best;
    masteryEngine.recordGame(this.chapterId, s);
    this.index = this.rounds.length;
    this.updateHud();
    this.$('#game-title').textContent = 'RESULTADO';
    const title = s.stars === 3 ? 'Magnifique !' : s.stars === 2 ? 'Très bien !' : 'Bon début !';
    const confetti = s.stars >= 2 ? `<div class="game-confetti">${['🎉', '⭐', '✨', '🎊', '⭐', '✨', '🎉', '⭐', '✨', '🎊'].map((e, i) => `<span style="left:${5 + i * 10}%;animation-delay:${(i % 5) * 0.12}s">${e}</span>`).join('')}</div>` : '';
    this.$('#game-body').innerHTML = `
      <div class="game-card summary">
        ${confetti}
        <div class="game-stars">${[1, 2, 3].map(n => `<span class="${n <= s.stars ? 'on' : ''}" style="animation-delay:${n * 0.18}s">★</span>`).join('')}</div>
        <h3 class="game-verb">${title}</h3>
        <div class="game-stats">
          <div><strong>${s.accuracy}%</strong><small>acerto</small></div>
          <div><strong>${s.points}</strong><small>pontos</small></div>
          <div><strong>🔥 ${s.bestCombo}</strong><small>melhor sequência</small></div>
        </div>
        <p class="game-record">${record ? '🏆 Novo recorde neste capítulo!' : `Seu recorde: ${before.best} pts`}</p>
      </div>`;
    this.setFooter(`
      <button class="game-cta ghost" id="game-again">↻ Jogar de novo</button>
      <button class="game-cta" id="game-done">${this.onCompleteCallback ? 'Continuar a história ▶' : 'Voltar à história'}</button>`);
    this.$('#game-again').onclick = () => this.start();
    this.$('#game-done').onclick = () => this.finish();
    if (s.stars >= 2) naturalVoice.chime(true);
  }
}

export const frenchMiniGame = new FrenchMiniGame();
