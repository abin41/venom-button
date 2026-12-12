/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 3. Focus Hourglass — Twin Vertical Smoked-Glass Chambers Draining Amber Light Through Pinched Waist
// Clicking morphs a Focus pill into twin vertical optical chambers joined by a narrow SDF neck ->
// luminous amber fluid drains top-to-bottom with glowing droplet pulses -> settles into Focus · 25m!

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
  sdCircle,
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

export class PillTimer extends GooStageBase {
  constructor() {
    super('Click to start 25m focus hourglass');
    this.mode = 'idle'; // idle | running | done
    this.t = 0;
    this.morphSpr = new Spring(0, 140, 17);
    this.wSpr = new Spring(186, 155, 19);
    this.flags = {};
  }

  defs(u) {
    return `
      <clipPath id="${u}-top-clip"><rect class="top-clip-r" x="${CX - 70}" y="40" width="140" height="0"/></clipPath>
      <clipPath id="${u}-bot-clip"><rect class="bot-clip-r" x="${CX - 70}" y="220" width="140" height="0"/></clipPath>
      <clipPath id="${u}-done-clip"><rect class="done-clip-rect" x="0" y="${CY - 35}" width="0" height="70"/></clipPath>
      <linearGradient id="${u}-amber-fluid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FDE047" stop-opacity="0.88"/>
        <stop offset="55%" stop-color="#F59E0B" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="#B45309" stop-opacity="0.92"/>
      </linearGradient>
      <radialGradient id="${u}-waist-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.88"/>
        <stop offset="55%" stop-color="#F59E0B" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
      </radialGradient>
    `;
  }

  markup(u) {
    const inner = `
      <!-- Top & bottom draining amber fluid levels -->
      <g clip-path="url(#${u}-top-clip)" pointer-events="none">
        <rect x="${CX - 70}" y="40" width="140" height="100" fill="url(#${u}-amber-fluid)"/>
      </g>
      <g clip-path="url(#${u}-bot-clip)" pointer-events="none">
        <rect x="${CX - 70}" y="135" width="140" height="100" fill="url(#${u}-amber-fluid)"/>
      </g>

      <!-- Glowing amber filament dripping through pinched waist -->
      <g class="drip-g" opacity="0" pointer-events="none">
        <ellipse cx="${CX}" cy="${CY}" rx="22" ry="26" fill="url(#${u}-waist-glow)"/>
        <line x1="${CX}" y1="${CY - 22}" x2="${CX}" y2="${CY + 24}" stroke="#FEF08A" stroke-width="2" stroke-linecap="round" filter="url(#${u}-bloom)"/>
        <circle class="drip-dot" cx="${CX}" cy="${CY}" r="3.2" fill="#FFFFFF"/>
      </g>

      <!-- Live focus timer readout floats cleanly above the upper hourglass chamber -->

      <!-- Idle Focus button -->
      <g class="idle-g" transform="translate(${CX}, ${CY})">
        <g transform="translate(-52, 0)" fill="none" stroke="#FBBF24" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-5 -7.5 H5 M-5 7.5 H5 M-4 -7.5 C-4 -2 0 -1 0 0 C0 1 -4 2 -4 7.5 M4 -7.5 C4 -2 0 -1 0 0 C0 1 4 2 4 7.5"/>
        </g>
        <text class="t-main" x="12" y="5" text-anchor="middle">Focus · 25m</text>
      </g>

      <!-- Settled Done -->
      <rect class="done-bg" x="60" y="${CY - 45}" width="300" height="90" fill="url(#${u}-amber-fluid)" opacity="0" pointer-events="none"/>
      <g class="done-icon" transform="translate(${CX - 46}, ${CY})" opacity="0">
        <path class="chk" d="M-6.5 0.4 L-2 4.9 L7 -4.6" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g clip-path="url(#${u}-done-clip)">
        <text class="t-done lbl-done" x="${CX - 26}" y="${CY + 5}" text-anchor="start" opacity="0">Session done</text>
      </g>
    `;

    return `
      ${glassShellMarkup(u, inner)}
      <text class="t-meta tel" x="${CX}" y="38" opacity="0" style="fill:#FCD34D; font-size:13px">25:00</text>
      <g class="sparkles">${sparklesMarkup('#FBBF24', '#FEF08A', 4)}</g>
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
    if (this.mode === 'running') return;
    if (this.mode === 'done') { this.reset(); setTimeout(() => this.play(), 220); return; }
    this.mode = 'running';
    this.t = 0;
    this.flags = {};
    this.morphSpr.target = 1;
    foley.pop(500, 0.09, 0.048);
    this.setHint(null, false);
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.t = 0;
    this.flags = {};
    this.morphSpr.set(0);
    this.wSpr.set(186);
    this.q('.idle-g').setAttribute('opacity', '1');
    this.q('.drip-g').setAttribute('opacity', '0');
    this.q('.top-clip-r').setAttribute('height', '0');
    this.q('.bot-clip-r').setAttribute('height', '0');
    this.q('.done-bg').setAttribute('opacity', '0');
    this.q('.done-icon').setAttribute('opacity', '0');
    this.q('.lbl-done').setAttribute('opacity', '0');
    this.q('.done-clip-rect').setAttribute('width', '0');
    this.q('.tel').setAttribute('opacity', '0');
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click to start 25m focus hourglass', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;
    const t = this.t;

    if (this.mode === 'running' && t >= 2.05 && !this.flags.done) {
      this.flags.done = true;
      this.mode = 'done';
      this.t = 0;
      this.morphSpr.target = 0;
      this.wSpr.target = 166;
      foley.pop(680, 0.1, 0.055);
      foley.chime(659.25);
      this.setHint('Click to replay', true);
    }

    const m = clamp(this.morphSpr.step(dt), 0, 1.1);
    const w = this.wSpr.step(dt);

    // Twin vertical chambers separated by a pinched refractive hourglass waist!
    const sepY = lerp(0, 46, ease.inOutCubic(clamp(m)));
    const chW = lerp(w * 0.5, 48, smoothstep(clamp(m)));
    const chH = lerp(27, 34, smoothstep(clamp(m)));
    const chR = lerp(27, 24, smoothstep(clamp(m)));
    const k = lerp(34, 15, smoothstep(clamp(m)));

    const sdf = (px, py) => {
      if (m < 0.02) return sdCapsuleH(px, py, CX, CY, w, 54);
      const top = sdRoundBox(px, py, CX, CY - sepY, chW, chH, chR);
      const bot = sdRoundBox(px, py, CX, CY + sepY, chW, chH, chR);
      const waist = sdCircle(px, py, CX, CY, 11.5);
      return smin(smin(top, bot, k), waist, 14);
    };
    this.applyGlass(sdf, { x0: CX - 116, x1: CX + 116, y0: 44, y1: 236 });

    if (this.mode === 'running') {
      const drain = ease.inOutCubic(seg(t, 0.30, 1.92));
      this.q('.idle-g').setAttribute('opacity', (1 - ease.outCubic(seg(t, 0, 0.24))).toFixed(3));
      const uiIn = ease.outCubic(seg(t, 0.22, 0.48));
      const mins = Math.max(0, Math.round(lerp(25, 0, drain)));
      const secs = mins === 0 ? '00' : String(Math.floor((1 - drain) * 59) % 60).padStart(2, '0');
      this.q('.tel').textContent = `Focus · ${String(mins).padStart(2, '0')}:${secs}`;
      this.q('.tel').setAttribute('opacity', uiIn.toFixed(3));

      // Top chamber drains downward; bottom chamber fills upward
      const topH = (1 - drain) * 62;
      this.q('.top-clip-r').setAttribute('y', (CY - 14 - topH).toFixed(1));
      this.q('.top-clip-r').setAttribute('height', topH.toFixed(1));

      const botH = drain * 66;
      this.q('.bot-clip-r').setAttribute('y', (CY + 78 - botH).toFixed(1));
      this.q('.bot-clip-r').setAttribute('height', botH.toFixed(1));

      const dripOp = uiIn * (1 - seg(drain, 0.90, 1.0));
      this.q('.drip-g').setAttribute('opacity', dripOp.toFixed(3));
      const dropPos = CY - 16 + ((t * 3.2) % 1) * 44;
      this.q('.drip-dot').setAttribute('cy', dropPos.toFixed(1));
    } else if (this.mode === 'done') {
      const dtDone = this.t;
      this.q('.drip-g').setAttribute('opacity', '0');
      this.q('.tel').setAttribute('opacity', (1 - ease.outCubic(seg(dtDone, 0, 0.22))).toFixed(3));
      this.q('.top-clip-r').setAttribute('height', '0');
      this.q('.bot-clip-r').setAttribute('height', '0');
      this.q('.done-bg').setAttribute('opacity', (ease.outCubic(seg(dtDone, 0.08, 0.38)) * 0.85).toFixed(3));

      const lbl = this.q('.lbl-done');
      let tw = 82;
      try { const mLen = lbl.getComputedTextLength(); if (mLen > 4) tw = mLen; } catch {}
      const total = 15 + 7 + tw;
      const startX = CX - total * 0.5;
      const iconX = startX + 7.5;
      const textX = startX + 22;

      const dIcon = this.q('.done-icon');
      dIcon.setAttribute('opacity', ease.outCubic(seg(dtDone, 0.20, 0.40)).toFixed(3));
      dIcon.setAttribute('transform', `translate(${iconX.toFixed(2)}, ${CY}) scale(${lerp(0.75, 1, ease.outBack(seg(dtDone, 0.20, 0.50), 1.5)).toFixed(3)})`);
      const chk = this.q('.chk');
      chk.setAttribute('stroke-dasharray', '25');
      chk.setAttribute('stroke-dashoffset', (25 * (1 - ease.outCubic(seg(dtDone, 0.22, 0.52)))).toFixed(2));

      const tp = ease.outQuart(seg(dtDone, 0.30, 0.68));
      this.q('.done-clip-rect').setAttribute('x', (textX - 2).toFixed(2));
      this.q('.done-clip-rect').setAttribute('width', (tp * (tw + 14)).toFixed(2));
      lbl.setAttribute('x', textX.toFixed(2));
      lbl.setAttribute('opacity', clamp(tp * 1.4).toFixed(3));
      const blur = (1 - tp) * 2;
      lbl.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';

      animateSparkles(this.sparks, dtDone - 0.34, CX + 76, CY - 24);
    }

    return (
      this.mode === 'running' ||
      (this.mode === 'done' && this.t < 1.9) ||
      !this.morphSpr.settled(0.004) ||
      !this.wSpr.settled(0.1)
    );
  }
}

customElements.define('pill-timer', PillTimer);
