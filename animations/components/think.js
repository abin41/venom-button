/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 6. AI Singularity — 3 Liquid-Glass Orbs Orbiting in Figure-8 smin Plasma Dance -> Response Capsule
// Clicking fractures an 'Ask AI' glass orb into 3 cyan-violet spheres orbiting and continuously
// melting through each other via smin -> coalesces cleanly into a wide 'Done · 3 steps' capsule!

import {
  GooStageBase,
  glassShellMarkup,
  CX,
  CY,
  clamp,
  lerp,
  seg,
  ease,
  smoothstep,
  sdCapsuleH,
  sdCircle,
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

export class PillThink extends GooStageBase {
  constructor() {
    super('Click Ask AI to launch singularity');
    this.mode = 'idle'; // idle | thinking | done
    this.t = 0;
    this.orbitSpr = new Spring(0, 145, 17);
    this.doneWSpr = new Spring(132, 155, 19);
    this.flags = {};
  }

  defs(u) {
    return `
      <clipPath id="${u}-done-clip"><rect class="done-clip-rect" x="0" y="${CY - 35}" width="0" height="70"/></clipPath>
      <radialGradient id="${u}-ai-plasma" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.72"/>
        <stop offset="48%" stop-color="#818CF8" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#C084FC" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${u}-ai-done" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#312E81" stop-opacity="0.80"/>
        <stop offset="100%" stop-color="#0284C7" stop-opacity="0.86"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const inner = `
      <!-- Glowing plasma cores moving inside all 3 orbiting spheres -->
      <ellipse class="plasma-a" cx="${CX}" cy="${CY}" rx="34" ry="34" fill="url(#${u}-ai-plasma)" opacity="0" pointer-events="none"/>
      <ellipse class="plasma-b" cx="${CX}" cy="${CY}" rx="28" ry="28" fill="url(#${u}-ai-plasma)" opacity="0" pointer-events="none"/>
      <ellipse class="plasma-c" cx="${CX}" cy="${CY}" rx="28" ry="28" fill="url(#${u}-ai-plasma)" opacity="0" pointer-events="none"/>

      <!-- Settled response fill -->
      <rect class="done-bg" x="50" y="${CY - 45}" width="320" height="90" fill="url(#${u}-ai-done)" opacity="0" pointer-events="none"/>

      <!-- Idle Ask AI sparkle pill -->
      <g class="idle-g" transform="translate(${CX}, ${CY})">
        <g transform="translate(-32, 0)" fill="#A5B4FC">
          <path d="M0 -8.5 L2.1 -2.1 L8.5 0 L2.1 2.1 L0 8.5 L-2.1 2.1 L-8.5 0 L-2.1 -2.1 Z"/>
        </g>
        <text class="t-main" x="12" y="5" text-anchor="middle">Ask AI</text>
      </g>

      <!-- Settled Done · 3 steps -->
      <g class="done-icon" transform="translate(${CX - 54}, ${CY})" opacity="0">
        <path d="M0 -7.5 L1.8 -1.8 L7.5 0 L1.8 1.8 L0 7.5 L-1.8 1.8 L-7.5 0 L-1.8 -1.8 Z" fill="#E0F2FE"/>
      </g>
      <g clip-path="url(#${u}-done-clip)">
        <text class="t-done lbl-done" x="${CX - 34}" y="${CY + 5}" text-anchor="start" opacity="0">Done · 3 steps</text>
      </g>
    `;

    return `
      ${glassShellMarkup(u, inner)}
      <text class="t-meta tel" x="${CX}" y="${CY - 56}" opacity="0" style="fill:#A5B4FC">Reasoning…</text>
      <g class="sparkles">${sparklesMarkup('#38BDF8', '#C4B5FD', 4)}</g>
    `;
  }

  setup() {
    this.sparks = this.qa('.glass-spark');
    this.glassEls.body.addEventListener('pointerup', () => {
      if (this.mode === 'idle') this.play();
      else if (this.mode === 'done') this.reset();
    });
  }

  play() {
    if (this.mode === 'thinking') return;
    if (this.mode === 'done') { this.reset(); setTimeout(() => this.play(), 220); return; }
    this.mode = 'thinking';
    this.t = 0;
    this.flags = {};
    this.orbitSpr.target = 1;
    foley.pop(580, 0.09, 0.05);
    this.setHint(null, false);
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.t = 0;
    this.flags = {};
    this.orbitSpr.set(0);
    this.doneWSpr.set(132);
    this.q('.idle-g').setAttribute('opacity', '1');
    this.q('.plasma-a').setAttribute('opacity', '0');
    this.q('.plasma-b').setAttribute('opacity', '0');
    this.q('.plasma-c').setAttribute('opacity', '0');
    this.q('.done-bg').setAttribute('opacity', '0');
    this.q('.done-icon').setAttribute('opacity', '0');
    this.q('.lbl-done').setAttribute('opacity', '0');
    this.q('.done-clip-rect').setAttribute('width', '0');
    this.q('.tel').setAttribute('opacity', '0');
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click Ask AI to launch singularity', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;
    const t = this.t;

    if (this.mode === 'thinking' && t >= 2.15 && !this.flags.done) {
      this.flags.done = true;
      this.mode = 'done';
      this.t = 0;
      this.orbitSpr.target = 0;
      this.doneWSpr.target = 176;
      foley.pop(720, 0.1, 0.055);
      foley.chime(698.46);
      this.setHint('Click to replay', true);
    }

    const orb = clamp(this.orbitSpr.step(dt), 0, 1.12);
    const w = this.doneWSpr.step(dt);

    // 3 liquid glass spheres orbiting in a Lissajous figure-8 dance!
    const phase = (this.mode === 'thinking' ? t : 2.15) * 3.1;
    const ampX = 56 * orb;
    const ampY = 24 * orb;
    const o1x = CX + Math.cos(phase) * ampX;
    const o1y = CY + Math.sin(phase * 2) * ampY;
    const o2x = CX + Math.cos(phase + 2.094) * ampX;
    const o2y = CY + Math.sin((phase + 2.094) * 2) * ampY;
    const o3x = CX + Math.cos(phase + 4.188) * ampX;
    const o3y = CY + Math.sin((phase + 4.188) * 2) * ampY;

    const sdf = (px, py) => {
      if (orb < 0.02) return sdCapsuleH(px, py, CX, CY, w, 52);
      const c1 = sdCircle(px, py, o1x, o1y, 24);
      const c2 = sdCircle(px, py, o2x, o2y, 21);
      const c3 = sdCircle(px, py, o3x, o3y, 21);
      let d = smin(smin(c1, c2, 26), c3, 26);
      if (orb < 0.65) {
        const cap = sdCapsuleH(px, py, CX, CY, w, 52);
        d = lerp(cap, d, smoothstep(orb / 0.65));
      }
      return d;
    };
    this.applyGlass(sdf, { x0: CX - 118, x1: CX + 118, y0: CY - 62, y1: CY + 62 });

    const pa = this.q('.plasma-a');
    const pb = this.q('.plasma-b');
    const pc = this.q('.plasma-c');
    if (this.mode === 'thinking') {
      const uiIn = ease.outCubic(seg(t, 0.14, 0.42));
      this.q('.idle-g').setAttribute('opacity', (1 - ease.outCubic(seg(t, 0, 0.22))).toFixed(3));
      pa.setAttribute('cx', o1x.toFixed(1));
      pa.setAttribute('cy', o1y.toFixed(1));
      pa.setAttribute('opacity', (uiIn * 0.92).toFixed(3));
      pb.setAttribute('cx', o2x.toFixed(1));
      pb.setAttribute('cy', o2y.toFixed(1));
      pb.setAttribute('opacity', (uiIn * 0.85).toFixed(3));
      pc.setAttribute('cx', o3x.toFixed(1));
      pc.setAttribute('cy', o3y.toFixed(1));
      pc.setAttribute('opacity', (uiIn * 0.88).toFixed(3));
      const tel = this.q('.tel');
      tel.setAttribute('opacity', uiIn.toFixed(3));
      tel.textContent = t < 0.85 ? 'Reasoning…' : t < 1.55 ? 'Synthesizing…' : 'Finalizing…';
    } else if (this.mode === 'done') {
      const dtDone = this.t;
      pa.setAttribute('opacity', (1 - ease.outCubic(seg(dtDone, 0, 0.25))).toFixed(3));
      pb.setAttribute('opacity', (1 - ease.outCubic(seg(dtDone, 0, 0.25))).toFixed(3));
      pc.setAttribute('opacity', (1 - ease.outCubic(seg(dtDone, 0, 0.25))).toFixed(3));
      this.q('.tel').setAttribute('opacity', (1 - ease.outCubic(seg(dtDone, 0, 0.22))).toFixed(3));
      this.q('.done-bg').setAttribute('opacity', ease.outCubic(seg(dtDone, 0.08, 0.38)).toFixed(3));

      const lbl = this.q('.lbl-done');
      let tw = 88;
      try { const mLen = lbl.getComputedTextLength(); if (mLen > 4) tw = mLen; } catch {}
      const total = 16 + 8 + tw;
      const startX = CX - total * 0.5;
      const iconX = startX + 8;
      const textX = startX + 24;

      const dIcon = this.q('.done-icon');
      dIcon.setAttribute('opacity', ease.outCubic(seg(dtDone, 0.20, 0.40)).toFixed(3));
      dIcon.setAttribute('transform', `translate(${iconX.toFixed(2)}, ${CY}) scale(${lerp(0.5, 1, ease.outBack(seg(dtDone, 0.20, 0.50), 1.6)).toFixed(3)})`);

      const tp = ease.outQuart(seg(dtDone, 0.28, 0.68));
      this.q('.done-clip-rect').setAttribute('x', (textX - 2).toFixed(2));
      this.q('.done-clip-rect').setAttribute('width', (tp * (tw + 14)).toFixed(2));
      lbl.setAttribute('x', textX.toFixed(2));
      lbl.setAttribute('opacity', clamp(tp * 1.4).toFixed(3));
      const blur = (1 - tp) * 2;
      lbl.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';

      animateSparkles(this.sparks, dtDone - 0.32, CX + 80, CY - 24);
    }

    return (
      this.mode === 'thinking' ||
      (this.mode === 'done' && this.t < 1.9) ||
      !this.orbitSpr.settled(0.004) ||
      !this.doneWSpr.settled(0.1)
    );
  }
}

customElements.define('pill-think', PillThink);
