/**
 * PARALLAX 3D das ilustrações
 * Duas camadas (fundo reconstruído + personagem recortado) que se movem em velocidades
 * diferentes: inclinação do celular, movimento do mouse ou, sem nenhum dos dois, um
 * balanço lento automático. Respeita "reduzir movimento" do aparelho.
 */

import { PARALLAX_LAYERS } from './parallax_manifest.js';

const BG_SHIFT = 10;   // px — o fundo vai para um lado…
const FG_SHIFT = 16;   // px — …e o personagem para o outro, mais longe

export class ParallaxEngine {
  constructor() {
    this.wrap = null;
    this.bg = null;
    this.fg = null;
    this.active = false;
    this.current = '';
    this.x = 0; this.y = 0;      // posição atual (suavizada)
    this.tx = 0; this.ty = 0;    // alvo
    this.lastInput = 0;
    this.base = null;            // inclinação de referência do aparelho
    this.raf = 0;
    this.reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.listening = false;
  }

  hasLayers(image) { return !!PARALLAX_LAYERS[image]; }

  ensureDom(baseImg) {
    if (this.wrap) return;
    const wrap = document.createElement('div');
    wrap.className = 'parallax-wrap';
    wrap.innerHTML = '<img class="parallax-layer parallax-bg" alt=""><img class="parallax-layer parallax-fg" alt="">';
    baseImg.insertAdjacentElement('afterend', wrap);
    this.wrap = wrap;
    this.bg = wrap.querySelector('.parallax-bg');
    this.fg = wrap.querySelector('.parallax-fg');
  }

  /** Chamado a cada troca de cena com a imagem dela. */
  apply(image, baseImg) {
    const layers = PARALLAX_LAYERS[image];
    if (!layers || !baseImg) {
      this.stop();
      return;
    }
    this.ensureDom(baseImg);
    if (this.current !== image) {
      this.current = image;
      this.wrap.classList.remove('ready');
      let pending = 2;
      const done = () => { if (--pending === 0 && this.current === image) this.wrap.classList.add('ready'); };
      // Se uma camada falhar, a ilustração plana continua visível por baixo
      this.bg.onload = done;
      this.fg.onload = done;
      this.bg.onerror = this.fg.onerror = () => this.stop();
      this.bg.src = layers.bg;
      this.fg.src = layers.fg;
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
      if (!this.base) this.base = { g: e.gamma, b: e.beta };
      // A referência acompanha devagar a postura de quem segura o celular
      this.base.g += (e.gamma - this.base.g) * 0.01;
      this.base.b += (e.beta - this.base.b) * 0.01;
      this.tx = Math.max(-1, Math.min(1, (e.gamma - this.base.g) / 18));
      this.ty = Math.max(-1, Math.min(1, (e.beta - this.base.b) / 18));
      this.lastInput = performance.now();
    }, { passive: true });
  }

  /** iOS exige um toque do usuário para liberar o sensor de movimento. */
  requestMotionPermission() {
    try {
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function' && !this.asked) {
        this.asked = true;
        D.requestPermission().catch(() => {});
      }
    } catch (_) {}
  }

  tick(t) {
    this.raf = 0;
    if (!this.active) return;
    // Sem sensor nem mouse há 2,5 s: balanço lento automático
    if (t - this.lastInput > 2500) {
      this.tx = Math.sin(t / 2600) * 0.75;
      this.ty = Math.cos(t / 3400) * 0.45;
    }
    this.x += (this.tx - this.x) * 0.06;
    this.y += (this.ty - this.y) * 0.06;
    this.bg.style.transform = `translate3d(${(-this.x * BG_SHIFT).toFixed(2)}px, ${(-this.y * BG_SHIFT * 0.6).toFixed(2)}px, 0) scale(1.07)`;
    this.fg.style.transform = `translate3d(${(this.x * FG_SHIFT).toFixed(2)}px, ${(this.y * FG_SHIFT * 0.5).toFixed(2)}px, 0) scale(1.1)`;
    this.raf = requestAnimationFrame((n) => this.tick(n));
  }
}

export const parallaxEngine = new ParallaxEngine();
