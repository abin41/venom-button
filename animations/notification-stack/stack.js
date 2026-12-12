/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 1. Notification Stack — Vertical Accordion Unfurl (1 Alert Pill -> 3 Stacked Smoked-Glass Cards)
// Clicking unspools 3 floating optical cards vertically downward with viscous liquid glass bridges,
// then vacuums cleanly back into an emerald 'All caught up' confirmation capsule!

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
  sdRoundBox,
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

const HEAD_Y = 72;
const CARDS = [
  { title: 'PR #418 merged',   sub: '2m',  dot: '#818CF8', y: 72 },
  { title: 'Build passed',     sub: '5m',  dot: '#34D399', y: 132 },
  { title: 'New comment',      sub: '9m',  dot: '#38BDF8', y: 192 },
];

export class PillStack extends GooStageBase {
  constructor() {
    super('Click alerts to unfurl stack');
    this.mode = 'idle'; // idle | open | clearing | done
    this.autoDemo = false;
    this.t = 0;
    this.openSprs = [
      new Spring(0, 140, 17),
      new Spring(0, 132, 16.5),
      new Spring(0, 124, 16),
    ];
    this.centerYSpr = new Spring(CY, 145, 18);
    this.wSpr = new Spring(196, 155, 19);
    this.flags = {};
  }

  defs(u) {
    return `
      <clipPath id="${u}-done-clip"><rect class="done-clip-rect" x="0" y="${CY - 35}" width="0" height="70"/></clipPath>
      <radialGradient id="${u}-bridge-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#818CF8" stop-opacity="0.62"/>
        <stop offset="60%" stop-color="#38BDF8" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${u}-em-done" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#065F46" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0.90"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const cardsMarkup = CARDS.map(
      (c, i) => `
        <g class="st-card" data-i="${i}" opacity="0" transform="translate(${CX}, ${CY})">
          <circle cx="-90" cy="0" r="4.2" fill="${c.dot}"/>
          <text class="t-main" x="-74" y="4.5" text-anchor="start" style="font-size:13.5px">${c.title}</text>
          <text class="t-muted" x="96" y="4.5" text-anchor="end" style="font-size:11.5px; fill:#7C8598">${c.sub}</text>
        </g>`
    ).join('');

    const inner = `
      <ellipse class="bridge-caustic" cx="${CX}" cy="${CY}" rx="48" ry="66" fill="url(#${u}-bridge-glow)" opacity="0" pointer-events="none"/>
      <rect class="done-bg" x="50" y="${CY - 46}" width="320" height="92" fill="url(#${u}-em-done)" opacity="0" pointer-events="none"/>

      <!-- Idle 3 new alerts capsule -->
      <g class="idle-g" transform="translate(${CX}, ${CY})">
        <g transform="translate(-62, 0)">
          <circle cx="0" cy="0" r="10.5" fill="#F43F5E" fill-opacity="0.24"/>
          <circle cx="0" cy="0" r="5" fill="#FB7185"/>
        </g>
        <text class="t-main" x="12" y="5" text-anchor="middle">3 new alerts</text>
      </g>

      <!-- Unfurled 3-card stack rows -->
      ${cardsMarkup}

      <!-- Settled All caught up -->
      <g class="done-icon" transform="translate(${CX - 54}, ${CY})" opacity="0">
        <path class="chk" d="M-6.5 0.4 L-2 4.9 L7 -4.6" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g clip-path="url(#${u}-done-clip)">
        <text class="t-done lbl-done" x="${CX - 34}" y="${CY + 5}" text-anchor="start" opacity="0">All caught up</text>
      </g>
    `;

    return `
      ${glassShellMarkup(u, inner)}
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>
    `;
  }

  setup() {
    this.cardEls = this.qa('.st-card');
    this.sparks = this.qa('.glass-spark');
    this.glassEls.body.addEventListener('pointerup', () => {
      if (this.mode === 'idle') this._open(false);
      else if (this.mode === 'open') this._clear();
      else if (this.mode === 'done') this.reset();
    });
  }

  _open(auto = false) {
    this.mode = 'open';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.centerYSpr.target = HEAD_Y;
    this.wSpr.target = 236;
    foley.pop(520, 0.09, 0.048);
    this.setHint('Click stack to clear all', true);
    this.kick();
  }

  _clear() {
    this.mode = 'clearing';
    this.t = 0;
    this.flags = {};
    this.openSprs.forEach((s) => { s.target = 0; });
    this.centerYSpr.target = CY;
    this.wSpr.target = 176;
    foley.pop(660, 0.1, 0.055);
    this.kick();
  }

  play() {
    if (this.mode === 'open') { this._clear(); return; }
    if (this.mode === 'clearing') return;
    if (this.mode === 'done') { this.reset(); setTimeout(() => this._open(true), 220); return; }
    this._open(true);
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.openSprs.forEach((s) => s.set(0));
    this.centerYSpr.set(CY);
    this.wSpr.set(196);
    this.q('.idle-g').setAttribute('opacity', '1');
    this.q('.idle-g').setAttribute('transform', `translate(${CX}, ${CY})`);
    this.q('.bridge-caustic').setAttribute('opacity', '0');
    this.q('.done-bg').setAttribute('opacity', '0');
    this.q('.done-icon').setAttribute('opacity', '0');
    this.q('.lbl-done').setAttribute('opacity', '0');
    this.q('.done-clip-rect').setAttribute('width', '0');
    this.cardEls.forEach((el) => el.setAttribute('opacity', '0'));
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click alerts to unfurl stack', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.mode === 'open') {
      for (let i = 0; i < 3; i++) {
        if (this.t >= i * 0.12) {
          if (this.openSprs[i].target < 0.5 && i > 0) foley.click(1250 + i * 210, 0.03);
          this.openSprs[i].target = 1;
        }
      }
      if (this.autoDemo && this.t >= 1.55) this._clear();
    } else if (this.mode === 'clearing') {
      if (this.t >= 0.56 && !this.flags.done) {
        this.flags.done = true;
        this.mode = 'done';
        this.t = 0;
        foley.chime(659.25);
        this.setHint('Click to replay', true);
      }
    }

    const headY = this.centerYSpr.step(dt);
    const w = this.wSpr.step(dt);
    const ps = this.openSprs.map((s) => clamp(s.step(dt), 0, 1.12));

    const ys = [
      headY,
      lerp(headY, CARDS[1].y, ps[1]),
      lerp(headY, CARDS[2].y, ps[2]),
    ];

    const sdf = (px, py) => {
      let d = sdRoundBox(px, py, CX, ys[0], w * 0.5, 24, 21);
      for (let i = 1; i < 3; i++) {
        const p = ps[i];
        if (p > 0.02) {
          const k = lerp(34, 8.5, smoothstep(seg(p, 0.35, 0.90)));
          const cw = lerp(w * 0.45, 118, clamp(p));
          d = smin(d, sdRoundBox(px, py, CX, ys[i], cw, 23, 20), k);
        }
      }
      return d;
    };
    this.applyGlass(sdf, { x0: CX - 144, x1: CX + 144, y0: 34, y1: 232 });

    const stretchEnergy = Math.sin(clamp(ps[2]) * Math.PI);
    this.q('.bridge-caustic').setAttribute('opacity', (stretchEnergy * 0.85).toFixed(3));

    const idleOp = this.mode === 'idle' ? 1 : (this.mode === 'open' ? 1 - ease.outCubic(seg(ps[0], 0.1, 0.55)) : 0);
    this.q('.idle-g').setAttribute('opacity', idleOp.toFixed(3));
    this.q('.idle-g').setAttribute('transform', `translate(${CX}, ${headY.toFixed(2)})`);

    this.cardEls.forEach((el, i) => {
      const p = ps[i];
      const op = this.mode === 'open' ? ease.outCubic(seg(p, 0.32, 0.80))
        : this.mode === 'clearing' ? ease.outCubic(seg(p, 0.45, 0.92)) : 0;
      el.setAttribute('opacity', op.toFixed(3));
      el.setAttribute('transform', `translate(${CX}, ${ys[i].toFixed(2)})`);
    });

    if (this.mode === 'done') {
      const dtDone = this.t;
      this.q('.done-bg').setAttribute('opacity', ease.outCubic(seg(dtDone, 0, 0.32)).toFixed(3));

      const lbl = this.q('.lbl-done');
      let tw = 86;
      try { const m = lbl.getComputedTextLength(); if (m > 4) tw = m; } catch {}
      const total = 15 + 7 + tw;
      const startX = CX - total * 0.5;
      const iconX = startX + 7.5;
      const textX = startX + 22;

      const dIcon = this.q('.done-icon');
      dIcon.setAttribute('opacity', ease.outCubic(seg(dtDone, 0.08, 0.28)).toFixed(3));
      dIcon.setAttribute('transform', `translate(${iconX.toFixed(2)}, ${CY}) scale(${lerp(0.75, 1, ease.outBack(seg(dtDone, 0.08, 0.38), 1.5)).toFixed(3)})`);
      const chk = this.q('.chk');
      chk.setAttribute('stroke-dasharray', '25');
      chk.setAttribute('stroke-dashoffset', (25 * (1 - ease.outCubic(seg(dtDone, 0.1, 0.40)))).toFixed(2));

      const tp = ease.outQuart(seg(dtDone, 0.18, 0.58));
      this.q('.done-clip-rect').setAttribute('x', (textX - 2).toFixed(2));
      this.q('.done-clip-rect').setAttribute('width', (tp * (tw + 14)).toFixed(2));
      lbl.setAttribute('x', textX.toFixed(2));
      lbl.setAttribute('opacity', clamp(tp * 1.4).toFixed(3));
      const blur = (1 - tp) * 2;
      lbl.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';

      animateSparkles(this.sparks, dtDone - 0.22, CX + 80, CY - 24);
    }

    return (
      this.mode === 'open' ||
      this.mode === 'clearing' ||
      (this.mode === 'done' && this.t < 1.8) ||
      !this.centerYSpr.settled(0.1) ||
      !this.wSpr.settled(0.1) ||
      this.openSprs.some((s) => !s.settled(0.004))
    );
  }
}

customElements.define('pill-stack', PillStack);
