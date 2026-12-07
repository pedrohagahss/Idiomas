/**
 * AMBIENTE INTERATIVO — o cenário da cena vira um lugar para explorar em francês.
 *   1. Explorer : tocar os pontos luminosos → palavra + frase faladas em francês.
 *   2. Où est… ? : o app pede um objeto em francês e o aluno o encontra no cenário.
 * A ilustração usa as mesmas camadas de parallax (move com o celular). Sempre pulável.
 * Dados em environments_data.js; nada de conteúdo aqui.
 */

import { ENV_SIZE, environmentFor } from './environments_data.js';
import { naturalVoice } from './audio.js';
import { masteryEngine } from './progress.js';
import { ParallaxEngine } from './parallax.js';
import { shuffle } from './games.js';

const esc = (t) => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ask = (fr) => (/^les /i.test(fr) ? 'Où sont ' : 'Où est ') + fr + ' ?';

export class EnvironmentScene {
  constructor() {
    this.el = null;
    this.env = null;
    this.onClose = null;
    this.found = new Set();
    this.mode = 'explore';
    this.quiz = null;
    this.voiceToken = 0;
    // Cenário em planos 3D: inclina com o celular, gira ao arrastar; os pontos seguem seus planos
    this.px = new ParallaxEngine({
      zoom: 1, depth: 1.25,
      onReady: () => this.bindSpotsToLayers(),
      onFrame: (x, y) => this.frame(x, y)
    });
  }

  for(image) { return environmentFor(image); }
  isOpen() { return !!(this.el && this.el.style.display !== 'none'); }

  ensureDom() {
    if (this.el) return;
    const el = document.createElement('div');
    el.id = 'env-overlay';
    el.className = 'env-overlay';
    el.style.display = 'none';
    el.innerHTML = `
      <div class="env-shell">
        <header class="env-header">
          <div class="env-titles">
            <span class="env-kicker">🧭 EXPLORE LE DÉCOR</span>
            <strong class="env-title" id="env-title"></strong>
            <em class="env-sub" id="env-sub"></em>
          </div>
          <button class="review-skip" id="env-close">Pular ✕</button>
        </header>
        <div class="env-stage-wrap">
          <div class="env-stage" id="env-stage">
            <img class="env-img" id="env-img" alt="">
            <div class="env-spots" id="env-spots"></div>
            <div class="env-drag-hint" id="env-drag-hint">↔ Incline o celular ou arraste para olhar em volta</div>
          </div>
        </div>
        <footer class="env-panel" id="env-panel"></footer>
      </div>`;
    document.body.appendChild(el);
    this.el = el;
    el.querySelector('#env-close').onclick = () => this.close();
    const stage = el.querySelector('#env-stage');
    this.px.enableDrag(stage);
    stage.addEventListener('pointermove', () => { if (this.px.dragging) el.querySelector('#env-drag-hint').classList.add('gone'); });
  }

  open({ env, continueLabel = 'Continuar a história ▶', onClose = null }) {
    if (!env) { if (onClose) onClose(); return; }
    this.ensureDom();
    this.env = env;
    this.onClose = onClose;
    this.continueLabel = continueLabel;
    this.found = new Set();
    this.mode = 'explore';
    this.quiz = null;
    naturalVoice.stop();

    this.el.querySelector('#env-title').textContent = env.fr;
    this.el.querySelector('#env-sub').textContent = env.pt;
    const img = this.el.querySelector('#env-img');
    img.src = env.images[0];
    this.el.style.display = 'flex';
    this.el.querySelector('#env-drag-hint').classList.remove('gone');
    this.spotLayer = [];
    this.renderSpots();
    this.px.apply(env.images[0], img);
    this.renderExplore(null);
  }

  close() {
    if (!this.isOpen()) return;
    this.voiceToken++;
    naturalVoice.stop();
    this.px.stop();
    this.el.style.display = 'none';
    masteryEngine.recordEnv(this.env.id);
    const cb = this.onClose;
    this.onClose = null;
    if (cb) cb();
  }

  say(text, then = null) {
    const token = ++this.voiceToken;
    naturalVoice.speak(text, 'PEDRO', 1.0, () => { if (then && token === this.voiceToken) then(); });
  }

  // ---------- Pontos sobre a ilustração ----------
  renderSpots() {
    const box = this.el.querySelector('#env-spots');
    box.innerHTML = this.env.spots.map((s, i) => {
      const x = (100 * s.x / ENV_SIZE[0]).toFixed(2);
      const y = (100 * s.y / ENV_SIZE[1]).toFixed(2);
      return `<button class="env-spot${s.x > ENV_SIZE[0] * 0.58 ? ' left' : ''}" data-i="${i}" style="left:${x}%;top:${y}%" aria-label="Ponto ${i + 1}">
        <span class="env-dot"></span><span class="env-tag">${esc(s.fr)}</span></button>`;
    }).join('');
    box.querySelectorAll('.env-spot').forEach(b => {
      b.onclick = (e) => { e.stopPropagation(); this.tapSpot(Number(b.dataset.i)); };
    });
  }

  /** Descobre em qual plano 3D está cada objeto, para o ponto acompanhar o plano. */
  bindSpotsToLayers() {
    if (!this.env) return;
    this.spotLayer = this.env.spots.map(s => this.px.layerAt(s.x / ENV_SIZE[0], s.y / ENV_SIZE[1]));
    setTimeout(() => { const h = this.el.querySelector('#env-drag-hint'); if (h) h.classList.add('gone'); }, 5000);
  }

  /** A cada quadro: inclina o "cartão" do cenário e move cada ponto junto com o seu plano. */
  frame(x, y) {
    const stage = this.el.querySelector('#env-stage');
    stage.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
    const w = stage.clientWidth, h = stage.clientHeight;
    const spots = this.el.querySelectorAll('.env-spot');
    for (let i = 0; i < spots.length; i++) {
      const l = this.px.layers[this.spotLayer[i] || 0];
      if (!l) continue;
      const s = this.env.spots[i];
      const ox = (s.x / ENV_SIZE[0] - 0.5) * w * (l.scale - 1) + l.dx;
      const oy = (s.y / ENV_SIZE[1] - 0.5) * h * (l.scale - 1) + l.dy;
      spots[i].style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
    }
  }

  spotEl(i) { return this.el.querySelector(`.env-spot[data-i="${i}"]`); }

  tapSpot(i) {
    if (this.mode === 'quiz') return this.answer(i);
    if (this.mode !== 'explore') return;
    const s = this.env.spots[i];
    this.found.add(i);
    this.el.querySelectorAll('.env-spot.current').forEach(b => b.classList.remove('current'));
    this.spotEl(i).classList.add('found', 'current');
    this.renderExplore(s);
    this.say(s.fr, () => setTimeout(() => { if (this.mode === 'explore') this.say(s.ex); }, 250));
  }

  // ---------- 1. Explorer ----------
  renderExplore(s) {
    const total = this.env.spots.length;
    const n = this.found.size;
    const canPlay = n >= Math.ceil(total / 2);
    const panel = this.el.querySelector('#env-panel');
    panel.innerHTML = `
      ${s ? `
        <div class="env-word">
          <button class="env-audio" id="env-say-word" aria-label="Ouvir a palavra">🔊</button>
          <div><b>${esc(s.fr)}</b><i>${esc(s.pt)}</i></div>
        </div>
        <button class="env-ex" id="env-say-ex"><span>« ${esc(s.ex)} »</span><small>${esc(s.ex_pt)}</small></button>`
      : `<div class="env-hint"><b>Touche les points lumineux&nbsp;!</b><small>Toque nos pontos do cenário para ouvir cada coisa em francês.</small></div>`}
      <div class="env-foot">
        <span class="env-count">${n} / ${total} découverts</span>
        <button class="env-btn${n === total ? ' pulse' : ''}" id="env-play" ${canPlay ? '' : 'disabled'}>🎯 Jouer : Où est… ?</button>
      </div>`;
    if (s) {
      panel.querySelector('#env-say-word').onclick = () => this.say(s.fr);
      panel.querySelector('#env-say-ex').onclick = () => this.say(s.ex);
    }
    panel.querySelector('#env-play').onclick = () => this.startQuiz();
  }

  // ---------- 2. Où est… ? ----------
  startQuiz() {
    this.mode = 'quiz';
    this.quiz = { order: shuffle(this.env.spots.map((_, i) => i)), pos: 0, firstTry: 0, misses: 0 };
    this.el.querySelectorAll('.env-spot').forEach(b => { b.className = b.className.replace(/ (found|current|ok|bad|hint)/g, ''); });
    this.el.classList.add('quiz');
    this.nextQuestion();
  }

  nextQuestion(feedback = '') {
    const q = this.quiz;
    if (q.pos >= q.order.length) return this.finishQuiz();
    q.misses = 0;
    const s = this.env.spots[q.order[q.pos]];
    const panel = this.el.querySelector('#env-panel');
    panel.innerHTML = `
      <div class="env-word">
        <button class="env-audio" id="env-say-word" aria-label="Ouvir a pergunta">🔊</button>
        <div><b>${esc(ask(s.fr))}</b><i>Toque no lugar certo do cenário</i></div>
      </div>
      <div class="env-feedback" id="env-feedback">${feedback}</div>
      <div class="env-foot">
        <span class="env-count">${q.pos + 1} / ${q.order.length}</span>
        <button class="env-btn ghost" id="env-back">← Explorer</button>
      </div>`;
    panel.querySelector('#env-say-word').onclick = () => this.say(ask(s.fr));
    panel.querySelector('#env-back').onclick = () => this.backToExplore();
    this.say(ask(s.fr));
  }

  answer(i) {
    const q = this.quiz;
    if (!q || q.locked) return;
    const target = q.order[q.pos];
    const el = this.spotEl(i);
    if (el.classList.contains('ok')) return;
    const fb = this.el.querySelector('#env-feedback');
    if (i === target) {
      if (q.misses === 0) q.firstTry++;
      el.classList.remove('hint');
      el.classList.add('ok');
      naturalVoice.chime(true);
      fb.innerHTML = `<span class="good">✔ Oui&nbsp;! ${esc(this.env.spots[i].ex)}</span>`;
      q.locked = true;
      q.pos++;
      setTimeout(() => { q.locked = false; if (this.mode === 'quiz') this.nextQuestion(); }, 1100);
    } else {
      q.misses++;
      el.classList.add('bad');
      setTimeout(() => el.classList.remove('bad'), 500);
      naturalVoice.chime(false);
      fb.innerHTML = `<span class="bad">✘ Non, ça c'est «&nbsp;${esc(this.env.spots[i].fr)}&nbsp;».</span>`;
      if (q.misses >= 2) this.spotEl(target).classList.add('hint');
    }
  }

  backToExplore() {
    this.mode = 'explore';
    this.el.classList.remove('quiz');
    this.el.querySelectorAll('.env-spot').forEach((b, i) => {
      b.classList.remove('ok', 'bad', 'hint');
      if (this.found.has(i)) b.classList.add('found');
    });
    this.renderExplore(null);
  }

  finishQuiz() {
    const q = this.quiz;
    const total = q.order.length;
    const pct = Math.round(100 * q.firstTry / total);
    const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
    const rec = masteryEngine.recordEnv(this.env.id, pct);
    this.mode = 'done';
    this.el.classList.remove('quiz');
    this.env.spots.forEach((_, i) => this.found.add(i));
    const panel = this.el.querySelector('#env-panel');
    panel.innerHTML = `
      <div class="env-result">
        <div class="env-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <b>${pct >= 90 ? 'Bravo&nbsp;!' : pct >= 60 ? 'Bien joué&nbsp;!' : 'Pas mal&nbsp;!'} ${q.firstTry} / ${total} du premier coup</b>
        <small>Acertos de primeira: ${pct}% · seu recorde: ${rec.best}%</small>
      </div>
      <div class="env-foot">
        <button class="env-btn ghost" id="env-again">↻ Rejouer</button>
        <button class="env-btn" id="env-done">${esc(this.continueLabel)}</button>
      </div>`;
    panel.querySelector('#env-again').onclick = () => this.startQuiz();
    panel.querySelector('#env-done').onclick = () => this.close();
    naturalVoice.chime(true);
  }
}

export const environmentScene = new EnvironmentScene();
