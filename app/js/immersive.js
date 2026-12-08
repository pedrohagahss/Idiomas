/**
 * MODO IMERSIVO (experimental) — HQ dentro de um cenário 3D.
 *  - Palco 3D de verdade: os planos da ilustração ficam em profundidades diferentes (translateZ)
 *    dentro de uma cena com perspectiva; girar o celular (ou arrastar) gira a câmera.
 *  - Primeiro a imagem, depois as falas: cada toque traz UM balão curto, dentro do cenário,
 *    posicionado junto de quem fala sem cobrir o rosto (fala, explosão, pensamento, sussurro,
 *    voz da IA, legenda, onomatopeia).
 *  - No fim da cena: palavras do cenário flutuando no espaço + a "palavra encontrada".
 * Dados em immersive_data.js. O modo clássico não é alterado.
 */

import { IM_CAST, IM_SETS, IM_STORIES } from './immersive_data.js';
import { PARALLAX_LAYERS } from './parallax_manifest.js';
import { ENV_SIZE, environmentFor } from './environments_data.js';
import { naturalVoice } from './audio.js';
import { speechEngine } from './speech.js';
import { masteryEngine } from './progress.js';

const [IW, IH] = ENV_SIZE;
const R = IW / IH;
const ZOOM = 1.2;          // sobra de imagem para a câmera poder girar
const PERSPECTIVE = 900;   // px
const Z_FAR = -520, Z_SPAN = 640;   // z do manifesto (0…1) → translateZ
const Z_FX = 150;          // plano dos balões (à frente de tudo)
const YAW = 17, PITCH = 7; // graus máximos de giro
const esc = (t) => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const kFor = (z) => (PERSPECTIVE - z) / PERSPECTIVE;   // compensa a perspectiva: em repouso tudo se alinha

let motionAsked = false;

// ============ Escolha de modo na abertura ============
export function showModeChooser(onClassic) {
  let el = document.getElementById('mode-chooser');
  if (!el) {
    el = document.createElement('div');
    el.id = 'mode-chooser';
    el.className = 'mode-chooser';
    el.innerHTML = `
      <div class="mode-box">
        <div class="mode-kicker">HQ DE FRANCÊS · PEDRO HAGAH</div>
        <h1 class="mode-title">Como você quer ler hoje&nbsp;?</h1>
        <button class="mode-card" id="mode-classic">
          <span class="mode-emoji">📖</span>
          <span class="mode-text"><b>Modo clássico</b><small>A versão atual: 10 livros, caixa de texto, gravação com nota, flashcards, défi e explorar.</small></span>
        </button>
        <button class="mode-card mode-new" id="mode-immersive">
          <span class="mode-emoji">🌀</span>
          <span class="mode-text"><b>Modo imersivo 3D <em>novo · experimental</em></b><small>Você entra no cenário: gire o celular para olhar em volta, os balões de HQ aparecem um a um. História inédita «&nbsp;Le Signal&nbsp;».</small></span>
        </button>
        <p class="mode-foot">Dá para trocar de modo a qualquer momento.</p>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('#mode-classic').onclick = () => { el.style.display = 'none'; if (onClassic) onClassic(); };
    el.querySelector('#mode-immersive').onclick = () => { el.style.display = 'none'; immersive.open(); };
  }
  el.style.display = 'flex';
}

// ============ Formas dos balões (SVG) ============
function burstSvg(w, h, fill) {
  const n = 20, pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 ? 0.76 + 0.05 * Math.sin(i * 2.3) : 1;
    pts.push(`${(w / 2 + (w / 2 - 3) * r * Math.cos(a)).toFixed(1)},${(h / 2 + (h / 2 - 3) * r * Math.sin(a)).toFixed(1)}`);
  }
  return `<svg class="im-shape" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
}

function cloudSvg(w, h) {
  const r = Math.min(h * 0.3, 26), n = Math.max(8, Math.round((w + h) / 34));
  let c = '';
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    c += `<circle cx="${(w / 2 + (w / 2 - r - 2) * Math.cos(a)).toFixed(1)}" cy="${(h / 2 + (h / 2 - r - 2) * Math.sin(a)).toFixed(1)}" r="${r}"/>`;
  }
  const core = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - r - 2}" ry="${h / 2 - r - 2}"/>`;
  return `<svg class="im-shape" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="#000" stroke="#000" stroke-width="6">${c}${core}</g><g fill="#fff">${c}${core}</g></svg>`;
}

/** Rabicho do balão: de `from` (dentro do balão) até `to` (perto da boca de quem fala). */
function tailSvg(from, to, kind) {
  const pad = 14;
  const x0 = Math.min(from.x, to.x) - pad, y0 = Math.min(from.y, to.y) - pad;
  const w = Math.abs(from.x - to.x) + pad * 2, h = Math.abs(from.y - to.y) + pad * 2;
  const fx = from.x - x0, fy = from.y - y0, tx = to.x - x0, ty = to.y - y0;
  const len = Math.hypot(tx - fx, ty - fy) || 1;
  const nx = -(ty - fy) / len, ny = (tx - fx) / len;
  const fill = kind === 'shout' ? '#ffee32' : kind === 'robot' ? '#06222b' : '#fff';
  const stroke = kind === 'robot' ? '#4fe3ff' : '#000';
  let body;
  if (kind === 'think') {
    body = [0.3, 0.62, 0.9].map((t, i) => `<circle cx="${(fx + (tx - fx) * t).toFixed(1)}" cy="${(fy + (ty - fy) * t).toFixed(1)}" r="${7 - i * 2}" fill="#fff" stroke="#000" stroke-width="2.5"/>`).join('');
  } else {
    const b = 9;
    body = `<path d="M${(fx + nx * b).toFixed(1)} ${(fy + ny * b).toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(fx - nx * b).toFixed(1)} ${(fy - ny * b).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"${kind === 'whisper' ? ' stroke-dasharray="5 4"' : ''}/>`;
  }
  return { html: `<svg class="im-tail" width="${w}" height="${h}" style="left:${x0}px;top:${y0}px">${body}</svg>` };
}

// ============ Motor ============
export class ImmersiveMode {
  constructor() {
    this.el = null;
    this.story = IM_STORIES[0];
    this.sceneIdx = 0;
    this.beatIdx = -1;      // -1 = só a imagem (plano de abertura)
    this.phase = 'intro';   // intro | beats | words
    this.F = { w: 0, h: 0, ox: 0, oy: 0, vw: 0, vh: 0 };
    this.cam = { x: 0, y: 0, tx: 0, ty: 0, dx: 0, dy: 0, dragging: false, base: null, sensor: false, last: 0 };
    this.raf = 0;
    this.showPt = true;
    this.recording = false;
    this.voiceToken = 0;
    this.reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  isOpen() { return !!(this.el && this.el.style.display !== 'none'); }

  ensureDom() {
    if (this.el) return;
    const el = document.createElement('div');
    el.id = 'immersive';
    el.className = 'im-root';
    el.style.display = 'none';
    el.innerHTML = `
      <div class="im-view" id="im-view"><div class="im-world" id="im-world"></div></div>
      <div class="im-vignette"></div>
      <header class="im-top">
        <button class="im-chip" id="im-exit" aria-label="Sair do modo imersivo">✕ Modos</button>
        <div class="im-head"><b id="im-story"></b><span id="im-scene"></span></div>
        <button class="im-chip" id="im-pt" aria-label="Mostrar ou ocultar a tradução">🇧🇷 ON</button>
      </header>
      <div class="im-bar"><i id="im-bar-fill"></i></div>
      <div class="im-card" id="im-card"></div>
      <footer class="im-bottom">
        <div class="im-sub" id="im-sub"></div>
        <nav class="im-controls">
          <button class="im-btn" id="im-prev" aria-label="Fala anterior">‹</button>
          <button class="im-btn" id="im-say" aria-label="Ouvir de novo">🔊</button>
          <button class="im-btn im-mic" id="im-mic" aria-label="Repetir a fala no microfone">🎙️</button>
          <button class="im-btn im-next" id="im-next" aria-label="Próxima fala">▶</button>
        </nav>
      </footer>`;
    document.body.appendChild(el);
    this.el = el;
    this.world = el.querySelector('#im-world');
    const $ = (id) => el.querySelector(id);
    $('#im-exit').onclick = () => this.close();
    $('#im-pt').onclick = () => {
      this.showPt = !this.showPt;
      $('#im-pt').textContent = this.showPt ? '🇧🇷 ON' : '🇧🇷 OFF';
      masteryEngine.setSetting('imPt', this.showPt);
      this.renderSub();
    };
    $('#im-prev').onclick = () => this.prev();
    $('#im-next').onclick = () => this.next();
    $('#im-say').onclick = () => this.speakCurrent();
    $('#im-mic').onclick = () => this.toggleMic();
    this.bindCamera($('#im-view'));
    window.addEventListener('resize', () => { if (this.isOpen()) this.buildScene(true); });
    window.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); this.next(); }
      if (e.key === 'ArrowLeft') this.prev();
    });
  }

  // ---------- Abrir / fechar ----------
  open() {
    this.ensureDom();
    this.requestMotion();
    naturalVoice.unlock();
    const saved = masteryEngine.getSetting('imPos', null);
    this.showPt = masteryEngine.getSetting('imPt', true);
    this.el.querySelector('#im-pt').textContent = this.showPt ? '🇧🇷 ON' : '🇧🇷 OFF';
    this.sceneIdx = saved && saved.story === this.story.id ? clamp(saved.scene || 0, 0, this.story.scenes.length - 1) : 0;
    this.el.style.display = 'block';
    this.buildScene(false);
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  close() {
    if (!this.isOpen()) return;
    this.stopMic();
    this.voiceToken++;
    naturalVoice.stop();
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
    this.el.style.display = 'none';
    showModeChooser();
  }

  get scene() { return this.story.scenes[this.sceneIdx]; }
  get set() { return IM_SETS[this.scene.set]; }
  get beat() { return this.beatIdx >= 0 ? this.scene.beats[this.beatIdx] : null; }

  // ---------- Palco 3D ----------
  /** Monta os planos da cena. keep=true (girou a tela/redimensionou) mantém a fala atual. */
  buildScene(keep) {
    const view = this.el.querySelector('#im-view');
    const vw = view.clientWidth, vh = view.clientHeight;
    const w = Math.max(vw, vh * R) * ZOOM, h = w / R;
    this.F = { w, h, ox: (w - vw) / 2, oy: (h - vh) / 2, vw, vh };
    const world = this.world;
    world.style.width = `${w}px`;
    world.style.height = `${h}px`;
    world.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
    world.textContent = '';

    const layers = PARALLAX_LAYERS[this.set.image];
    const list = Array.isArray(layers) ? layers : [{ kind: 'bg', src: this.set.image, z: 0.5 }];
    list.forEach((l, i) => {
      const z = Array.isArray(layers) ? Z_FAR + Z_SPAN * l.z : 0;
      const plane = document.createElement('div');
      plane.className = `im-plane im-${l.kind}`;
      plane.style.transform = `translateZ(${z.toFixed(0)}px) scale(${kFor(z).toFixed(4)})`;
      // O plano do fundo ganha cópias espelhadas dos lados: o mundo continua quando a câmera gira
      const sides = i === 0 ? `<img class="im-mirror im-ml" src="${l.src}" alt="" draggable="false"><img class="im-mirror im-mr" src="${l.src}" alt="" draggable="false">` : '';
      plane.innerHTML = `${sides}<img src="${l.src}" alt="" draggable="false">`;
      if (l.kind === 'holo') plane.style.animationDelay = `${-i * 0.9}s`;
      world.appendChild(plane);
    });

    // Palavras do cenário (plano do meio) e balões (plano da frente)
    this.wordsPlane = this.addPlane('im-words', 70);
    this.fx = this.addPlane('im-fx', Z_FX);
    if (this.set.orb && Array.isArray(this.set.heads.LUMI)) {
      const [x, y] = this.set.heads.LUMI;
      const orb = document.createElement('div');
      orb.className = 'im-orb';
      orb.style.left = `${this.px(x)}px`;
      orb.style.top = `${this.py(y) + 26}px`;
      this.addPlane('im-orb-plane', 60).appendChild(orb);
    }

    if (!keep) { this.beatIdx = -1; this.phase = 'intro'; }
    this.renderHud();
    if (this.phase === 'intro') this.showIntroCard();
    else if (this.phase === 'beats') this.showBeat(false);
    else this.showWords();
    masteryEngine.setSetting('imPos', { story: this.story.id, scene: this.sceneIdx });
    // pré-carrega a próxima ilustração
    const nextScene = this.story.scenes[this.sceneIdx + 1];
    if (nextScene) (PARALLAX_LAYERS[IM_SETS[nextScene.set].image] || []).forEach(l => { const im = new Image(); im.src = l.src; });
  }

  addPlane(cls, z) {
    const p = document.createElement('div');
    p.className = `im-plane ${cls}`;
    p.style.transform = `translateZ(${z}px) scale(${kFor(z).toFixed(4)})`;
    this.world.appendChild(p);
    return p;
  }

  px(x) { return (x / IW) * this.F.w; }
  py(y) { return (y / IH) * this.F.h; }

  // ---------- Câmera: sensor do celular, arrasto, mouse ----------
  bindCamera(view) {
    const c = this.cam;
    let start = null;
    view.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY, moved: false }; });
    view.addEventListener('pointermove', (e) => {
      if (!start) {
        if (e.pointerType === 'mouse' && !c.sensor) {
          c.tx = (e.clientX / window.innerWidth) * 2 - 1;
          c.ty = (e.clientY / window.innerHeight) * 2 - 1;
          c.last = performance.now();
        }
        return;
      }
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 10) return;
      start.moved = true;
      c.dragging = true;
      c.dx = clamp(-dx / (view.clientWidth * 0.45), -1.2, 1.2);
      c.dy = clamp(-dy / (view.clientHeight * 0.45), -1.2, 1.2);
      c.last = performance.now();
    });
    const end = (e) => {
      const wasTap = start && !start.moved;
      start = null; c.dragging = false; c.dx = c.dy = 0;
      // toque simples no cenário (fora de balões/palavras) = próxima fala
      if (wasTap && e.type === 'pointerup' && !e.target.closest('.im-balloon, .im-word, .im-orb')) this.next();
    };
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    view.addEventListener('pointerleave', end);
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      c.sensor = true;
      if (!c.base) c.base = { g: e.gamma, b: e.beta };
      // referência quase fixa: dá para "segurar o olhar" para um lado
      c.base.g += (e.gamma - c.base.g) * 0.0015;
      c.base.b += (e.beta - c.base.b) * 0.0015;
      c.tx = clamp((e.gamma - c.base.g) / 22, -1, 1);
      c.ty = clamp((e.beta - c.base.b) / 22, -1, 1);
      c.last = performance.now();
    }, { passive: true });
  }

  requestMotion() {
    try {
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function' && !motionAsked) {
        motionAsked = true;
        D.requestPermission().catch(() => {});
      }
    } catch (_) {}
  }

  tick(t) {
    this.raf = 0;
    if (!this.isOpen()) return;
    const c = this.cam;
    if (!this.reduced) {
      // sem sensor nem gesto: a câmera respira bem devagar, só para o 3D ficar visível
      if (!c.sensor && !c.dragging && t - c.last > 3000) {
        c.tx = Math.sin(t / 3200) * 0.45;
        c.ty = Math.cos(t / 4300) * 0.25;
      }
      const ease = c.sensor || c.dragging ? 0.14 : 0.05;
      c.x += (clamp(c.tx + c.dx, -1.15, 1.15) - c.x) * ease;
      c.y += (clamp(c.ty + c.dy, -1.15, 1.15) - c.y) * ease;
      this.world.style.transform = `rotateX(${(-c.y * PITCH).toFixed(2)}deg) rotateY(${(c.x * YAW).toFixed(2)}deg)`;
    }
    this.raf = requestAnimationFrame((n) => this.tick(n));
  }

  // ---------- HUD ----------
  renderHud() {
    const s = this.scene;
    this.el.querySelector('#im-story').textContent = this.story.title.toUpperCase();
    this.el.querySelector('#im-scene').textContent = `Scène ${this.sceneIdx + 1}/${this.story.scenes.length} · ${s.title}`;
    const total = s.beats.length + 1;
    const done = this.phase === 'words' ? total : this.beatIdx + 1;
    this.el.querySelector('#im-bar-fill').style.width = `${(100 * done) / total}%`;
    this.el.querySelector('#im-prev').disabled = this.phase === 'intro' && this.sceneIdx === 0;
    this.el.querySelector('#im-say').disabled = !this.beat;
    this.el.querySelector('#im-mic').disabled = !this.beat || this.beat.t === 'sfx' || this.phase !== 'beats';
    this.renderSub();
  }

  renderSub(text = null) {
    const sub = this.el.querySelector('#im-sub');
    const b = this.beat;
    const t = text !== null ? text : (this.phase === 'beats' && b && this.showPt ? b.pt : '');
    sub.textContent = t;
    sub.classList.toggle('on', !!t);
  }

  setCard(html) {
    const card = this.el.querySelector('#im-card');
    card.innerHTML = html;
    card.classList.toggle('on', !!html);
  }

  showIntroCard() {
    this.fx.textContent = '';
    this.wordsPlane.textContent = '';
    const s = this.scene;
    this.setCard(`
      <div class="im-intro">
        <span class="im-intro-n">SCÈNE ${this.sceneIdx + 1}</span>
        <b>${esc(s.title)}</b><i>${esc(s.title_pt)}</i>
        <small>↔ Gire o celular ou arraste para olhar o cenário · toque para começar</small>
      </div>`);
  }

  // ---------- Navegação ----------
  next() {
    this.stopMic();
    const s = this.scene;
    if (this.phase === 'intro') { this.phase = 'beats'; this.beatIdx = 0; this.setCard(''); return this.showBeat(true); }
    if (this.phase === 'beats') {
      if (this.beatIdx < s.beats.length - 1) { this.beatIdx++; return this.showBeat(true); }
      this.phase = 'words';
      return this.showWords();
    }
    if (this.sceneIdx < this.story.scenes.length - 1) { this.sceneIdx++; this.buildScene(false); } else this.showEnd();
  }

  prev() {
    this.stopMic();
    if (this.phase === 'words') { this.phase = 'beats'; this.setCard(''); this.wordsPlane.textContent = ''; return this.showBeat(false, true); }
    if (this.phase === 'beats' && this.beatIdx > 0) { this.beatIdx--; return this.showBeat(false, true); }
    if (this.phase === 'beats') { this.phase = 'intro'; this.beatIdx = -1; this.renderHud(); return this.showIntroCard(); }
    if (this.sceneIdx > 0) { this.sceneIdx--; this.buildScene(false); }
  }

  // ---------- Balões ----------
  showBeat(speak, rebuild = false) {
    const b = this.beat;
    if (!b) return;
    if (rebuild || !this.fx.children.length) {
      // voltando: remonta o quadro só com a fala atual
      this.fx.textContent = '';
    }
    const rect = this.placeBalloon(b);
    // tira balões antigos: o do mesmo personagem e os que ficariam por baixo do novo
    [...this.fx.querySelectorAll('.im-balloon, .im-tail')].forEach(old => {
      if (old.dataset.beat === String(this.beatIdx)) return;
      const o = old._rect;
      const hit = o && !(o.x + o.w < rect.x - 6 || rect.x + rect.w < o.x - 6 || o.y + o.h < rect.y - 6 || rect.y + rect.h < o.y - 6);
      const stale = Number(old.dataset.beat) < this.beatIdx - 1 && old.dataset.who !== 'caption';
      if (hit || stale || old.dataset.who === (b.w || b.t) || old.dataset.kind === 'sfx') old.remove();
      else old.classList.add('old');
    });
    this.renderHud();
    if (speak) this.speakCurrent();
  }

  /** Cria o balão da fala e o posiciona junto de quem fala, sem cobrir o rosto nem sair da tela. */
  placeBalloon(b) {
    const F = this.F;
    const safe = { l: F.ox + 10, r: F.ox + F.vw - 10, t: F.oy + 64, b: F.oy + F.vh - 190 };
    const el = document.createElement('div');
    el.className = `im-balloon im-b-${b.t}`;
    el.dataset.beat = String(this.beatIdx);
    el.dataset.who = b.w || b.t;
    el.dataset.kind = b.t;
    el.style.maxWidth = `${Math.min(F.vw * (b.t === 'caption' ? 0.62 : 0.7), 330)}px`;
    const name = b.w && b.t !== 'sfx' ? `<span class="im-who">${esc(IM_CAST[b.w].name)}</span>` : '';
    el.innerHTML = `${name}<span class="im-text">${esc(b.fr)}</span>`;
    el.onclick = (e) => { e.stopPropagation(); this.speakCurrent(); };
    this.fx.appendChild(el);
    let w = el.offsetWidth, h = el.offsetHeight;
    if (b.t === 'shout' || b.t === 'think') {
      el.insertAdjacentHTML('afterbegin', b.t === 'shout' ? burstSvg(w, h, '#ffee32') : cloudSvg(w, h));
    }

    const head = b.w ? this.set.heads[b.w] : null;
    let x, y, tail = null;
    if (b.t === 'caption') {
      x = safe.l; y = safe.t;
    } else if (b.t === 'sfx') {
      x = F.ox + F.vw / 2 - w / 2 + (this.beatIdx % 2 ? 30 : -30);
      y = safe.t + (safe.b - safe.t) * 0.22;
    } else if (!Array.isArray(head)) {
      // quem fala está fora do quadro: balão no canto, rabicho saindo pela borda
      const left = head !== 'R';
      x = left ? safe.l : safe.r - w;
      y = safe.b - h - 6;
      tail = { from: { x: left ? x + w * 0.3 : x + w * 0.7, y: y + h - 8 }, to: { x: left ? safe.l - 4 : safe.r + 4, y: y + h + 46 } };
    } else {
      const T = { x: this.px(head[0]), y: this.py(head[1]) };
      const hh = this.py(head[2] || 170);              // altura do rosto na tela
      const gap = b.t === 'think' ? 34 : 26;
      const cx = F.ox + F.vw / 2;
      if (T.y - gap - h >= safe.t) {
        // acima da cabeça, puxado um pouco para o centro da tela
        x = clamp(T.x - w / 2 + (T.x < cx ? w * 0.16 : -w * 0.16), safe.l, safe.r - w);
        y = T.y - gap - h;
        tail = { from: { x: clamp(T.x, x + w * 0.28, x + w * 0.72), y: y + h - 8 }, to: { x: T.x, y: T.y - 3 } };
      } else {
        // sem espaço em cima: ao lado do rosto (o lado com mais espaço) ou, se não couber, abaixo
        const right = T.x < cx;
        const sideX = right ? T.x + hh * 0.46 + 16 : T.x - hh * 0.46 - 16 - w;
        if (sideX >= safe.l && sideX + w <= safe.r) {
          x = sideX;
          y = clamp(T.y + hh * 0.2, safe.t, safe.b - h);
          tail = { from: { x: right ? x + 10 : x + w - 10, y: y + h * 0.55 }, to: { x: right ? T.x + hh * 0.3 : T.x - hh * 0.3, y: T.y + hh * 0.72 } };
        } else {
          x = clamp(T.x - w / 2, safe.l, safe.r - w);
          y = Math.min(T.y + hh + 30, safe.b - h);
          tail = { from: { x: clamp(T.x, x + w * 0.28, x + w * 0.72), y: y + 8 }, to: { x: T.x, y: T.y + hh + 2 } };
        }
      }
    }
    y = clamp(y, safe.t, Math.max(safe.t, safe.b - h));
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el._rect = { x, y, w, h };
    if (tail) {
      this.fx.insertAdjacentHTML('beforeend', tailSvg(tail.from, tail.to, b.t).html);
      const t = this.fx.lastElementChild;
      t.dataset.beat = String(this.beatIdx);
      t.dataset.who = b.w || b.t;
      t._rect = el._rect;
      t.classList.add(`im-t-${b.t}`);
    }
    return el._rect;
  }

  speakCurrent() {
    const b = this.beat;
    if (!b || this.phase !== 'beats') return;
    const token = ++this.voiceToken;
    if (b.t === 'sfx') { naturalVoice.chime(true); return; }
    const voice = b.w ? IM_CAST[b.w].voice : 'NARRATEUR';
    naturalVoice.speak(b.fr.replace(/[«»…]/g, ' '), voice, b.t === 'whisper' ? 0.9 : 1.0, () => { if (token !== this.voiceToken) return; });
  }

  // ---------- Microfone: repetir a fala ----------
  async toggleMic() {
    const b = this.beat;
    if (!b || this.phase !== 'beats') return;
    if (this.recording) return this.finishMic();
    naturalVoice.stop();
    const ok = await speechEngine.startRecording({ targetText: b.fr, onAutoStop: () => this.finishMic() });
    if (!ok) { this.toast('Microfone indisponível', false); return; }
    this.recording = true;
    this.el.querySelector('#im-mic').classList.add('rec');
    this.renderSub('🎙️ Fale a frase do balão…');
  }

  async finishMic() {
    if (!this.recording) return;
    this.recording = false;
    this.el.querySelector('#im-mic').classList.remove('rec');
    const b = this.beat;
    const res = await speechEngine.stopRecording(b ? b.fr : '');
    this.renderSub();
    if (res && res.evaluation) {
      const s = res.evaluation.score;
      this.toast(s >= 85 ? `BRAVO ! ${s}%` : s >= 60 ? `PAS MAL ! ${s}%` : `ENCORE ! ${s}%`, s >= 60);
      naturalVoice.chime(s >= 60);
    } else {
      this.toast(res ? speechEngine.describeReason(res.reason, !!res.audioUrl) : 'Não ouvi nada', false);
    }
  }

  stopMic() {
    if (!this.recording) return;
    this.recording = false;
    this.el.querySelector('#im-mic').classList.remove('rec');
    speechEngine.stopRecording('').catch(() => {});
  }

  toast(text, good) {
    const t = document.createElement('div');
    t.className = `im-toast ${good ? 'good' : 'bad'}`;
    t.textContent = text;
    this.el.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  // ---------- Fim da cena: palavras no cenário ----------
  showWords() {
    this.fx.textContent = '';
    this.renderHud();
    const env = environmentFor(this.set.image);
    this.wordsPlane.textContent = '';
    (env ? env.spots : []).forEach((s, i) => {
      const tag = document.createElement('button');
      tag.className = 'im-word';
      tag.style.left = `${clamp(this.px(s.x), this.F.ox + 50, this.F.ox + this.F.vw - 50)}px`;
      tag.style.top = `${clamp(this.py(s.y), this.F.oy + 70, this.F.oy + this.F.vh - 250)}px`;
      tag.style.animationDelay = `${i * 0.12}s`;
      tag.textContent = s.fr;
      tag.onclick = (e) => {
        e.stopPropagation();
        this.wordsPlane.querySelectorAll('.on').forEach(o => o.classList.remove('on'));
        tag.classList.add('on');
        this.voiceToken++;
        naturalVoice.speak(s.fr, 'PEDRO', 1.0, null);
        this.renderSub(`${s.fr} = ${s.pt} · « ${s.ex} »`);
      };
      this.wordsPlane.appendChild(tag);
    });
    const m = this.scene.mot;
    const last = this.sceneIdx === this.story.scenes.length - 1;
    this.setCard(`
      <div class="im-mot">
        <span class="im-intro-n">MOT TROUVÉ</span>
        <button class="im-mot-word" id="im-mot-say">🔊 ${esc(m.fr)}</button>
        <i>${esc(m.pt)}</i>
        <small>Toque nas palavras do cenário para ouvir · gire para ver todas</small>
        <button class="im-cta" id="im-next-scene">${last ? 'Fin · recommencer ↻' : 'Scène suivante ▶'}</button>
      </div>`);
    this.el.querySelector('#im-mot-say').onclick = (e) => { e.stopPropagation(); naturalVoice.speak(m.fr, 'PEDRO', 1.0, null); };
    this.el.querySelector('#im-next-scene').onclick = (e) => { e.stopPropagation(); this.next(); };
    this.renderSub('');
  }

  showEnd() {
    this.sceneIdx = 0;
    this.buildScene(false);
  }
}

export const immersive = new ImmersiveMode();
