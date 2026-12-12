/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 9. Command Sheet (Climax #9) — Tactile ⌘K Glass Keycap Blooming in 2D Into Multi-Row Command Palette
// Starts as a compact ⌘K obsidian glass keycap -> depresses with a cyan prism flash ->
// blooms smoothly in BOTH width and height (sdRoundBox) into a 3-row glass Command Sheet with gliding selector!

import {
  GooStageBase,
  glassShellMarkup,
  CX,
  CY,
  clamp,
  lerp,
  seg,
  ease,
  sdRoundBox,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

const ROWS = [
  { label: 'Export 60fps Master', shortcut: '⌘E', y: CY - 36 },
  { label: 'Copy SDF Contour',    shortcut: '⌘C', y: CY + 4 },
  { label: 'Deploy zerowing.in',  shortcut: '⌘↵', y: CY + 44 },
];

export class PillCmd extends GooStageBase {
  constructor() {
    super('Click ⌘K keycap to bloom palette');
    this.mode = 'idle'; // idle | open | done
    this.autoDemo = false;
    this.t = 0;
    this.activeRow = 0;
    this.hwSpr = new Spring(42, 145, 17);
    this.hhSpr = new Spring(28, 145, 17);
    this.rSpr = new Spring(16, 150, 18);
    this.rowYSpr = new Spring(ROWS[0].y, 180, 19);
    this.scaleSpr = new Spring(1, 320, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <clipPath id="${u}-done-clip"><rect class="done-clip-rect" x="0" y="${CY - 35}" width="0" height="70"/></clipPath>
      <linearGradient id="${u}-sel-fill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#818CF8" stop-opacity="0.18"/>
      </linearGradient>
      <linearGradient id="${u}-em-done" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#065F46" stop-opacity="0.80"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0.90"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const rowsMarkup = ROWS.map(
      (r, i) => `
        <g class="cmd-row clickable" data-i="${i}" transform="translate(${CX}, ${r.y})">
          <rect x="-112" y="-17" width="224" height="34" fill="transparent"/>
          <text class="r-lbl" x="-96" y="4.5" text-anchor="start" font-size="13" font-weight="520" fill="${i === 0 ? '#FFFFFF' : '#94A3B8'}">${r.label}</text>
          <text class="r-key" x="98" y="4.5" text-anchor="end" font-size="11.5" font-weight="550" fill="#64748B" style="font-family:ui-monospace,monospace">${r.shortcut}</text>
        </g>`
    ).join('');

    const inner = `
      <rect class="done-bg" x="50" y="${CY - 45}" width="320" height="90" fill="url(#${u}-em-done)" opacity="0" pointer-events="none"/>

      <!-- Idle ⌘K obsidian glass keycap -->
      <g class="idle-g" transform="translate(${CX}, ${CY})">
        <text x="0" y="6" text-anchor="middle" font-size="18" font-weight="650" fill="#E2E8F0" letter-spacing="0.06em">⌘ K</text>
      </g>

      <!-- Multi-row Command Sheet UI -->
      <g class="sheet-ui" opacity="0">
        <line x1="${CX - 114}" y1="${CY - 62}" x2="${CX + 114}" y2="${CY - 62}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
        <text x="${CX - 96}" y="${CY - 71}" text-anchor="start" font-size="11.5" font-weight="520" fill="#7DD3FC" style="font-family:ui-monospace,monospace">&gt; quartz_action</text>
        <text x="${CX + 98}" y="${CY - 71}" text-anchor="end" font-size="10.5" font-weight="550" fill="#64748B">ESC</text>

        <!-- Gliding frosted selection pill behind active command row -->
        <rect class="row-sel" x="${CX - 110}" y="${ROWS[0].y - 16}" width="220" height="32" rx="10"
          fill="url(#${u}-sel-fill)" stroke="rgba(125,211,252,0.34)" stroke-width="1" pointer-events="none"/>

        ${rowsMarkup}
      </g>

      <!-- Settled Deployed confirmation -->
      <g class="done-icon" transform="translate(${CX - 46}, ${CY})" opacity="0">
        <path class="chk" d="M-6.5 0.4 L-2 4.9 L7 -4.6" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g clip-path="url(#${u}-done-clip)">
        <text class="t-done lbl-done" x="${CX - 26}" y="${CY + 5}" text-anchor="start" opacity="0">Deployed live</text>
      </g>
    `;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>
    `;
  }

  setup() {
    this.rowEls = this.qa('.cmd-row');
    this.sparks = this.qa('.glass-spark');
    this.glassEls.body.addEventListener('pointerdown', () => {
      if (this.mode === 'idle') { this.scaleSpr.target = 0.93; this.kick(); }
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._open(false);
      else if (this.mode === 'done') this.reset();
      this.kick();
    });
    this.rowEls.forEach((el, i) => {
      el.addEventListener('pointerenter', () => {
        if (this.mode !== 'open') return;
        this._selectRow(i);
      });
      el.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        if (this.mode === 'open') this._runCommand();
      });
    });
  }

  _open(auto = false) {
    this.mode = 'open';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.activeRow = 0;
    this.rowYSpr.set(ROWS[0].y);
    this.hwSpr.target = 128;
    this.hhSpr.target = 88;
    this.rSpr.target = 22;
    foley.pop(540, 0.09, 0.05);
    this.setHint('Hover & click a command', true);
    this.kick();
  }

  _selectRow(i) {
    if (this.activeRow === i) return;
    this.activeRow = i;
    this.rowYSpr.target = ROWS[i].y;
    foley.click(1320 + i * 180, 0.03);
    this.kick();
  }

  _runCommand() {
    this.mode = 'done';
    this.t = 0;
    this.hwSpr.target = 86;
    this.hhSpr.target = 27;
    this.rSpr.target = 27;
    this.scaleSpr.bump(1.1);
    foley.pop(700, 0.1, 0.055);
    foley.chime(659.25);
    this.setHint('Click to replay', true);
    this.kick();
  }

  play() {
    if (this.mode === 'open') { this._runCommand(); return; }
    if (this.mode === 'done') { this.reset(); setTimeout(() => this._open(true), 220); return; }
    this._open(true);
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.activeRow = 0;
    this.hwSpr.set(42);
    this.hhSpr.set(28);
    this.rSpr.set(16);
    this.rowYSpr.set(ROWS[0].y);
    this.scaleSpr.set(1);
    this.q('.idle-g').setAttribute('opacity', '1');
    this.q('.sheet-ui').setAttribute('opacity', '0');
    this.q('.done-bg').setAttribute('opacity', '0');
    this.q('.done-icon').setAttribute('opacity', '0');
    this.q('.lbl-done').setAttribute('opacity', '0');
    this.q('.done-clip-rect').setAttribute('width', '0');
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click ⌘K keycap to bloom palette', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.mode === 'open' && this.autoDemo) {
      if (this.t >= 0.72 && !this.flags.r1) { this.flags.r1 = true; this._selectRow(1); }
      if (this.t >= 1.32 && !this.flags.r2) { this.flags.r2 = true; this._selectRow(2); }
      if (this.t >= 2.02 && !this.flags.exec) { this.flags.exec = true; this._runCommand(); }
    }

    const hw = this.hwSpr.step(dt);
    const hh = this.hhSpr.step(dt);
    const r = this.rSpr.step(dt);
    const rowY = this.rowYSpr.step(dt);
    const sc = this.scaleSpr.step(dt);
    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    const sdf = (px, py) => sdRoundBox(px, py, CX, CY, hw, hh, r);
    this.applyGlass(sdf, { x0: CX - hw - 24, x1: CX + hw + 24, y0: CY - hh - 24, y1: CY + hh + 24 });

    if (this.mode === 'open') {
      this.q('.idle-g').setAttribute('opacity', (1 - ease.outCubic(seg(this.t, 0, 0.2))).toFixed(3));
      const uiIn = ease.outCubic(seg(this.t, 0.16, 0.44));
      this.q('.sheet-ui').setAttribute('opacity', uiIn.toFixed(3));
      this.q('.row-sel').setAttribute('y', (rowY - 16).toFixed(2));
      this.rowEls.forEach((el, i) => {
        el.querySelector('.r-lbl').setAttribute('fill', i === this.activeRow ? '#FFFFFF' : '#94A3B8');
        el.querySelector('.r-key').setAttribute('fill', i === this.activeRow ? '#7DD3FC' : '#64748B');
      });
    } else if (this.mode === 'done') {
      const dtDone = this.t;
      this.q('.sheet-ui').setAttribute('opacity', (1 - ease.outCubic(seg(dtDone, 0, 0.22))).toFixed(3));
      this.q('.done-bg').setAttribute('opacity', ease.outCubic(seg(dtDone, 0.04, 0.34)).toFixed(3));

      const lbl = this.q('.lbl-done');
      let tw = 86;
      try { const m = lbl.getComputedTextLength(); if (m > 4) tw = m; } catch {}
      const total = 15 + 7 + tw;
      const startX = CX - total * 0.5;
      const iconX = startX + 7.5;
      const textX = startX + 22;

      const dIcon = this.q('.done-icon');
      dIcon.setAttribute('opacity', ease.outCubic(seg(dtDone, 0.16, 0.36)).toFixed(3));
      dIcon.setAttribute('transform', `translate(${iconX.toFixed(2)}, ${CY}) scale(${lerp(0.75, 1, ease.outBack(seg(dtDone, 0.16, 0.46), 1.5)).toFixed(3)})`);
      const chk = this.q('.chk');
      chk.setAttribute('stroke-dasharray', '25');
      chk.setAttribute('stroke-dashoffset', (25 * (1 - ease.outCubic(seg(dtDone, 0.18, 0.48)))).toFixed(2));

      const tp = ease.outQuart(seg(dtDone, 0.26, 0.64));
      this.q('.done-clip-rect').setAttribute('x', (textX - 2).toFixed(2));
      this.q('.done-clip-rect').setAttribute('width', (tp * (tw + 14)).toFixed(2));
      lbl.setAttribute('x', textX.toFixed(2));
      lbl.setAttribute('opacity', clamp(tp * 1.4).toFixed(3));
      const blur = (1 - tp) * 2;
      lbl.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';

      animateSparkles(this.sparks, dtDone - 0.30, CX + 78, CY - 24);
    }

    return (
      this.mode === 'open' ||
      (this.mode === 'done' && this.t < 1.9) ||
      !this.hwSpr.settled(0.1) ||
      !this.hhSpr.settled(0.1) ||
      !this.rSpr.settled(0.1) ||
      !this.rowYSpr.settled(0.1) ||
      !this.scaleSpr.settled(0.002)
    );
  }
}

customElements.define('pill-cmd', PillCmd);
