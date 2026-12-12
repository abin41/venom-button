/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 7. MagSafe Charge — Floating Magnetic Charger Puck Snapping Into 18% Ruby Cell -> Surging Emerald 100%
// Separate floating circular charger orb snaps magnetically into the left terminal via smin ->
// liquid shockwave flash turns low ruby 18% into a rising emerald caustic wave up to 100%!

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

const CELL_W = 204;
const CELL_H = 56;
const CELL_CX = CX + 28;
const PUCK_IDLE_X = CX - 122;

export class PillCharge extends GooStageBase {
  constructor() {
    super('Click puck to magnetically charge');
    this.mode = 'idle'; // idle | charging | done
    this.t = 0;
    this.dockSpr = new Spring(0, 155, 16);
    this.lvlSpr = new Spring(0.18, 95, 16);
    this.cxSpr = new Spring(CELL_CX, 145, 18);
    this.flags = {};
  }

  defs(u) {
    return `
      <clipPath id="${u}-batt-clip"><rect class="batt-clip-r" x="0" y="${CY - 45}" width="0" height="90"/></clipPath>
      <linearGradient id="${u}-ruby-low" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#991B1B" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="#EF4444" stop-opacity="0.92"/>
      </linearGradient>
      <linearGradient id="${u}-em-surge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#065F46" stop-opacity="0.78"/>
        <stop offset="78%" stop-color="#10B981" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#6EE7B7" stop-opacity="0.98"/>
      </linearGradient>
      <radialGradient id="${u}-dock-flash" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#6EE7B7" stop-opacity="0.88"/>
        <stop offset="55%" stop-color="#10B981" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
      </radialGradient>
    `;
  }

  markup(u) {
    const inner = `
      <!-- Dock impact glow at left battery terminal -->
      <ellipse class="dock-glow" cx="${CELL_CX - 86}" cy="${CY}" rx="42" ry="34" fill="url(#${u}-dock-flash)" opacity="0" pointer-events="none"/>

      <!-- Battery fluid clipped left-to-right -->
      <g clip-path="url(#${u}-batt-clip)" pointer-events="none">
        <rect class="batt-fluid" x="60" y="${CY - 45}" width="300" height="90" fill="url(#${u}-ruby-low)"/>
      </g>

      <!-- Leading luminous meniscus edge -->
      <line class="men-line" x1="0" y1="${CY - 30}" x2="0" y2="${CY + 30}" stroke="#D1FAE5" stroke-width="1.6" stroke-opacity="0" pointer-events="none"/>

      <!-- Battery cell labels -->
      <g class="cell-ui" transform="translate(${CELL_CX}, ${CY})">
        <g class="bolt-ic" transform="translate(-66, 0)" fill="#F87171">
          <polygon points="1,-8 -5.5,1 -0.5,1 -1.5,8 5.5,-1 0.5,-1"/>
        </g>
        <text class="t-main lbl-state" x="-44" y="5" text-anchor="start" style="font-size:13.5px">Low battery</text>
        <text class="t-done lbl-pct" x="82" y="5" text-anchor="end" style="font-variant-numeric:tabular-nums">18%</text>
      </g>

      <!-- Floating MagSafe puck icon -->
      <g class="puck-ic" transform="translate(${PUCK_IDLE_X}, ${CY})" fill="none" stroke="#34D399" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="1,-7 -5,1 -0.5,1 -1.4,7 5,-1 0.5,-1" fill="#34D399" fill-opacity="0.28"/>
      </g>
    `;

    return `
      ${glassShellMarkup(u, inner)}
      <text class="t-meta tel" x="${CX}" y="${CY - 48}" opacity="0" style="fill:#6EE7B7">MagSafe connected</text>
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>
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
    if (this.mode === 'charging') return;
    if (this.mode === 'done') { this.reset(); setTimeout(() => this.play(), 220); return; }
    this.mode = 'charging';
    this.t = 0;
    this.flags = {};
    this.dockSpr.target = 1;
    this.cxSpr.target = CX;
    foley.pop(480, 0.085, 0.048);
    this.setHint(null, false);
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.t = 0;
    this.flags = {};
    this.dockSpr.set(0);
    this.lvlSpr.set(0.18);
    this.cxSpr.set(CELL_CX);
    this.q('.batt-fluid').setAttribute('fill', `url(#${this.uid}-ruby-low)`);
    this.q('.bolt-ic').setAttribute('fill', '#F87171');
    this.q('.lbl-state').textContent = 'Low battery';
    this.q('.lbl-pct').textContent = '18%';
    this.q('.puck-ic').setAttribute('opacity', '1');
    this.q('.dock-glow').setAttribute('opacity', '0');
    this.q('.men-line').setAttribute('stroke-opacity', '0');
    this.q('.tel').setAttribute('opacity', '0');
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click puck to magnetically charge', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;
    const t = this.t;

    const dock = clamp(this.dockSpr.step(dt), 0, 1.08);
    const cellCx = this.cxSpr.step(dt);

    if (this.mode === 'charging' && dock >= 0.72 && !this.flags.snap) {
      this.flags.snap = true;
      this.lvlSpr.target = 1.0;
      this.q('.batt-fluid').setAttribute('fill', `url(#${this.uid}-em-surge)`);
      this.q('.bolt-ic').setAttribute('fill', '#A7F3D0');
      this.q('.lbl-state').textContent = 'Charging';
      foley.pop(700, 0.1, 0.055);
    }

    const lvl = clamp(this.lvlSpr.step(dt));
    if (this.mode === 'charging' && lvl >= 0.992 && !this.flags.full) {
      this.flags.full = true;
      this.mode = 'done';
      this.t = 0;
      this.q('.lbl-state').textContent = 'Charged';
      foley.chime(659.25);
      this.setHint('Click to replay', true);
    }

    const leftEdge = cellCx - CELL_W * 0.5;
    const puckX = lerp(PUCK_IDLE_X, leftEdge + 26, ease.inOutCubic(clamp(dock)));
    const puckR = lerp(22, 16, smoothstep(seg(dock, 0.55, 1.0)));
    const dockK = lerp(0, 32, smoothstep(seg(dock, 0.18, 0.85)));
    const waveX = leftEdge + CELL_W * lvl;
    const waveBump = this.mode === 'charging' && this.flags.snap ? Math.sin(lvl * Math.PI) * 5.2 : 0;

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, cellCx, CY, CELL_W, CELL_H);
      if (dock < 0.96) d = smin(d, sdCircle(px, py, puckX, CY, puckR), dockK);
      if (waveBump > 0.2) d = smin(d, sdCircle(px, py, waveX, CY, 25 + waveBump), 24);
      return d;
    };
    this.applyGlass(sdf, { x0: 46, x1: 374, y0: CY - 50, y1: CY + 50 });

    this.q('.cell-ui').setAttribute('transform', `translate(${cellCx.toFixed(2)}, ${CY})`);
    this.q('.puck-ic').setAttribute('transform', `translate(${puckX.toFixed(2)}, ${CY})`);
    this.q('.puck-ic').setAttribute('opacity', (1 - ease.outCubic(seg(dock, 0.62, 0.95))).toFixed(3));

    this.q('.batt-clip-r').setAttribute('x', (leftEdge - 6).toFixed(2));
    this.q('.batt-clip-r').setAttribute('width', ((CELL_W + 12) * lvl).toFixed(2));
    this.q('.lbl-pct').textContent = `${Math.round(lvl * 100)}%`;

    const ml = this.q('.men-line');
    ml.setAttribute('x1', waveX.toFixed(1));
    ml.setAttribute('x2', waveX.toFixed(1));
    ml.setAttribute('stroke-opacity', (this.flags.snap && lvl < 0.98 ? 0.85 : 0).toFixed(3));

    const dg = this.q('.dock-glow');
    dg.setAttribute('cx', (leftEdge + 22).toFixed(1));
    dg.setAttribute('opacity', (Math.sin(clamp(dock) * Math.PI) * 0.95).toFixed(3));

    const tel = this.q('.tel');
    if (this.mode !== 'idle') {
      const telOp = this.flags.snap ? (this.mode === 'done' ? 1 - ease.outCubic(seg(this.t, 0.6, 1.1)) : 0.92) : 0;
      tel.setAttribute('opacity', clamp(telOp).toFixed(3));
    }

    if (this.mode === 'done') {
      animateSparkles(this.sparks, this.t, cellCx + CELL_W * 0.5 - 8, CY - CELL_H * 0.5 + 2);
    }

    return (
      this.mode === 'charging' ||
      (this.mode === 'done' && this.t < 1.6) ||
      !this.dockSpr.settled(0.004) ||
      !this.lvlSpr.settled(0.003) ||
      !this.cxSpr.settled(0.1)
    );
  }
}

customElements.define('pill-charge', PillCharge);
