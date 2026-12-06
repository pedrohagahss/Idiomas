/**
 * PARALLAX 3D das ilustrações
 * Várias camadas (fundo reconstruído, hologramas, personagem recortado…) que se movem em
 * velocidades diferentes conforme a profundidade, ACOMPANHANDO O MOVIMENTO DO CELULAR
 * (sensor de inclinação). No computador segue o mouse. O balanço automático só existe como
 * reserva, quando o aparelho não entrega nem sensor nem mouse. Os hologramas ainda flutuam.
 * Respeita "reduzir movimento" do aparelho.
 */

import { PARALLAX_LAYERS } from './parallax_manifest.js';

let motionAsked = false;

export class ParallaxEngine {
  /** zoom/depth < 1 suavizam o efeito (usado no ambiente interativo, onde há pontos sobre a imagem). */
  constructor({ zoom = 1, depth = 1 } = {}) {
    this.zoomK = zoom;
    this.depthK = depth;
    this.wrap = null;
    this.layers = [];            // [{ el, depth, float, scale, phase }]
    this.active = false;
    this.current = '';
    this.x = 0; this.y = 0;      // posição atual (suavizada)
    this.tx = 0; this.ty = 0;    // alvo
    this.lastInput = 0;
    this.base = null;            // inclinação de referência do aparelho
    this.raf = 0;
    this.reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.listening = false;
    this.sensor = false;         // o aparelho entrega inclinação?
  }

  hasLayers(image) { return !!PARALLAX_LAYERS[image]; }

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
        el.className = `parallax-layer parallax-${l.kind}` + (l.front ? ' parallax-front' : '');
        el.style.animationDelay = `${-i * 0.9}s`;
        el.onload = () => { if (--pending === 0 && this.current === image) this.wrap.classList.add('ready'); };
        // Se uma camada falhar, a ilustração plana continua visível por baixo
        el.onerror = () => this.stop();
        el.src = l.src;
        this.wrap.appendChild(el);
        const front = l.kind === 'fg' || l.front;
        const scale = 1 + ((front ? 1.1 : 1.07) - 1) * this.zoomK;
        el.style.transform = `scale(${scale})`;
        return { el, depth: l.depth * this.depthK, float: l.float || 0, scale, phase: i * 1.7 };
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
    if (this.wrap) { this.wrap.style.display = 'none'; this.wrap.classList.remove('ready'); }
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
  }

  listen() {
    if (this.listening) return;
    this.listening = true;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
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
      this.tx = Math.max(-1, Math.min(1, (e.gamma - this.base.g) / 12));
      this.ty = Math.max(-1, Math.min(1, (e.beta - this.base.b) / 12));
      this.lastInput = performance.now();
    }, { passive: true });
    // iOS só libera o sensor depois de um toque: aproveita o primeiro
    window.addEventListener('click', () => this.requestMotionPermission(), { passive: true });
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

  tick(t) {
    this.raf = 0;
    if (!this.active) return;
    // O movimento vem do celular. Só sem sensor (e sem mouse há 2,5 s) entra o balanço de reserva.
    if (!this.sensor && t - this.lastInput > 2500) {
      this.tx = Math.sin(t / 2600) * 0.75;
      this.ty = Math.cos(t / 3400) * 0.45;
    }
    const ease = this.sensor ? 0.14 : 0.06;   // com sensor responde mais rápido ao gesto
    this.x += (this.tx - this.x) * ease;
    this.y += (this.ty - this.y) * ease;
    for (const l of this.layers) {
      const bob = l.float ? Math.sin(t / 1700 + l.phase) * l.float : 0;
      const dx = this.x * l.depth;
      const dy = this.y * l.depth * 0.55 + bob;
      l.el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${l.scale})`;
    }
    this.raf = requestAnimationFrame((n) => this.tick(n));
  }
}

export const parallaxEngine = new ParallaxEngine();
