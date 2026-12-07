/**
 * PARALLAX 3D das ilustrações
 * Cada ilustração é fatiada em planos por profundidade (fundo, planos do cenário, personagem,
 * hologramas…). Os planos se deslocam conforme a profundidade, ACOMPANHANDO O MOVIMENTO DO
 * CELULAR (sensor de inclinação); no computador seguem o mouse. Também dá para arrastar com o
 * dedo (enableDrag). O balanço automático só existe como reserva, quando não há sensor nem
 * mouse. Respeita "reduzir movimento" do aparelho.
 */

import { PARALLAX_LAYERS } from './parallax_manifest.js';

let motionAsked = false;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class ParallaxEngine {
  /**
   * zoom/depth: intensidade do efeito (1 = padrão).
   * onReady(): camadas carregadas. onFrame(x, y): a cada quadro, com a posição da "câmera".
   */
  constructor({ zoom = 1, depth = 1, onReady = null, onFrame = null } = {}) {
    this.zoomK = zoom;
    this.depthK = depth;
    this.onReady = onReady;
    this.onFrame = onFrame;
    this.wrap = null;
    this.layers = [];            // [{ el, depth, float, scale, phase, dx, dy }]
    this.active = false;
    this.current = '';
    this.x = 0; this.y = 0;      // posição atual (suavizada)
    this.tx = 0; this.ty = 0;    // alvo vindo do sensor / mouse
    this.dragX = 0; this.dragY = 0;
    this.dragging = false;
    this.lastInput = 0;
    this.base = null;            // inclinação de referência do aparelho
    this.raf = 0;
    this.reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.listening = false;
    this.sensor = false;         // o aparelho entrega inclinação?
  }

  hasLayers(image) { return Array.isArray(PARALLAX_LAYERS[image]); }

  ensureDom(baseImg) {
    if (this.wrap) return;
    const wrap = document.createElement('div');
    wrap.className = 'parallax-wrap';
    baseImg.insertAdjacentElement('afterend', wrap);
    this.wrap = wrap;
  }

  /** Chamado a cada troca de cena com a imagem dela. */
  apply(image, baseImg) {
    const spec = PARALLAX_LAYERS[image];
    if (!Array.isArray(spec) || !baseImg) {
      this.stop();
      return;
    }
    this.ensureDom(baseImg);
    if (this.current !== image) {
      this.current = image;
      this.wrap.classList.remove('ready');
      this.wrap.textContent = '';
      let pending = spec.length;
      this.layers = spec.map((l, i) => {
        const el = document.createElement('img');
        el.alt = '';
        el.draggable = false;
        el.className = `parallax-layer parallax-${l.kind}`;
        el.style.animationDelay = `${-i * 0.9}s`;
        el.onload = () => {
          if (--pending === 0 && this.current === image) {
            this.wrap.classList.add('ready');
            if (this.onReady) this.onReady();
          }
        };
        // Se uma camada falhar, a ilustração plana continua visível por baixo
        el.onerror = () => this.stop();
        el.src = l.src;
        this.wrap.appendChild(el);
        const z = typeof l.z === 'number' ? l.z : 0.5;
        // longe (z≈0) vai contra o movimento; perto (z≈1) acompanha e é levemente ampliado
        const scale = 1 + (0.06 + 0.05 * z) * this.zoomK;
        el.style.transform = `scale(${scale})`;
        return {
          el, scale, dx: 0, dy: 0, phase: i * 1.7,
          depth: (-10 + 36 * z) * this.depthK,
          float: l.kind === 'holo' ? 3 + (i % 3) : 0
        };
      });
    }
    this.wrap.style.display = 'block';
    this.active = true;
    this.listen();
    if (!this.raf && !this.reduced) this.raf = requestAnimationFrame((t) => this.tick(t));
  }

  stop() {
    this.active = false;
    this.current = '';
    this.dragX = this.dragY = 0;
    if (this.wrap) { this.wrap.style.display = 'none'; this.wrap.classList.remove('ready'); }
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
  }

  listen() {
    if (this.listening) return;
    this.listening = true;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || this.dragging) return;
      this.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.ty = (e.clientY / window.innerHeight) * 2 - 1;
      this.lastInput = performance.now();
    }, { passive: true });
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      this.sensor = true;
      if (!this.base) this.base = { g: e.gamma, b: e.beta };
      // A referência acompanha bem devagar a postura de quem segura o celular
      this.base.g += (e.gamma - this.base.g) * 0.004;
      this.base.b += (e.beta - this.base.b) * 0.004;
      this.tx = clamp((e.gamma - this.base.g) / 12, -1, 1);
      this.ty = clamp((e.beta - this.base.b) / 12, -1, 1);
      this.lastInput = performance.now();
    }, { passive: true });
    // iOS só libera o sensor depois de um toque: aproveita o primeiro
    window.addEventListener('click', () => this.requestMotionPermission(), { passive: true });
  }

  /** Arrastar com o dedo/mouse sobre `el` gira a "câmera"; ao soltar, ela volta ao centro. */
  enableDrag(el) {
    let start = null;
    el.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY, moved: false };
    });
    el.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 8) return;   // toque curto continua sendo toque
      start.moved = true;
      this.dragging = true;
      this.dragX = clamp(dx / (el.clientWidth * 0.4), -1.4, 1.4);
      this.dragY = clamp(dy / (el.clientHeight * 0.4), -1.4, 1.4);
      this.lastInput = performance.now();
    });
    const end = () => { start = null; this.dragging = false; this.dragX = this.dragY = 0; };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  }

  /** iOS exige um toque do usuário para liberar o sensor de movimento. */
  requestMotionPermission() {
    try {
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function' && !motionAsked) {
        motionAsked = true;
        D.requestPermission().catch(() => {});
      }
    } catch (_) {}
  }

  /**
   * Índice do plano visível no ponto (nx, ny em 0–1 da ilustração): o mais à frente que não é
   * transparente ali. Usado para prender os pontos do ambiente ao objeto certo.
   */
  layerAt(nx, ny) {
    const W = 96, H = 172;
    for (let i = this.layers.length - 1; i > 0; i--) {
      const l = this.layers[i];
      try {
        if (!l.alpha) {
          const c = document.createElement('canvas');
          c.width = W; c.height = H;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(l.el, 0, 0, W, H);
          l.alpha = ctx.getImageData(0, 0, W, H).data;
        }
        const px = clamp(Math.round(nx * W), 0, W - 1);
        const py = clamp(Math.round(ny * H), 0, H - 1);
        if (l.alpha[(py * W + px) * 4 + 3] > 140) return i;
      } catch (_) { return 0; }
    }
    return 0;
  }

  tick(t) {
    this.raf = 0;
    if (!this.active) return;
    // O movimento vem do celular. Só sem sensor (e sem mouse/arrasto há 2,5 s) entra o balanço de reserva.
    if (!this.sensor && t - this.lastInput > 2500) {
      this.tx = Math.sin(t / 2600) * 0.75;
      this.ty = Math.cos(t / 3400) * 0.45;
    }
    const ease = this.sensor || this.dragging ? 0.14 : 0.06;   // responde mais rápido ao gesto
    this.x += (clamp(this.tx + this.dragX, -1.5, 1.5) - this.x) * ease;
    this.y += (clamp(this.ty + this.dragY, -1.5, 1.5) - this.y) * ease;
    for (const l of this.layers) {
      const bob = l.float ? Math.sin(t / 1700 + l.phase) * l.float : 0;
      l.dx = this.x * l.depth;
      l.dy = this.y * l.depth * 0.55 + bob;
      l.el.style.transform = `translate3d(${l.dx.toFixed(2)}px, ${l.dy.toFixed(2)}px, 0) scale(${l.scale})`;
    }
    if (this.onFrame) this.onFrame(this.x, this.y);
    this.raf = requestAnimationFrame((n) => this.tick(n));
  }
}

export const parallaxEngine = new ParallaxEngine();
