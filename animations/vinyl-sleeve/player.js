/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 8. Vinyl Sleeve — Spinning Circular Frosted Glass Vinyl Disc Sliding Out of Left Liquid Sleeve
// Clicking smoothly slides a spinning iridescent glass vinyl record halfway out of the left edge
// via smin while live mini equalizer bars pulse inside the right obsidian music chamber!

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
} from './goo-engine.js';

const SLEEVE_W = 216;
const SLEEVE_H = 56;
const EQ_COUNT = 5;

export class PillPlayer extends GooStageBase {
  constructor() {
    super('Click to spin vinyl sleeve');
    this.playing = false;
    this.spinT = 0;
    this.autoDemo = false;
    this.discSpr = new Spring(0, 140, 17);
    this.cxSpr = new Spring(CX, 140, 17);
  }

  defs(u) {
    return `
      <radialGradient id="${u}-vinyl-irid" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#C4B5FD" stop-opacity="0.45"/>
        <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#1E1B4B" stop-opacity="0.88"/>
      </radialGradient>
      <linearGradient id="${u}-vinyl-glint" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.45"/>
        <stop offset="50%" stop-color="#818CF8" stop-opacity="0"/>
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.38"/>
      </linearGradient>
    `;
  }

  markup(u) {
    let eq = '';
    for (let i = 0; i < EQ_COUNT; i++) {
      eq += `<rect class="eq-b" x="${(66 + i * 6.5).toFixed(1)}" y="-4" width="3.2" height="8" rx="1.6" fill="#A78BFA"/>`;
    }

    const inner = `
      <!-- Spinning frosted-glass vinyl record inside left circular pocket -->
      <g class="vinyl-g" opacity="0" transform="translate(${CX}, ${CY})" pointer-events="none">
        <circle cx="0" cy="0" r="30" fill="url(#${u}-vinyl-irid)"/>
        <g class="vinyl-spin">
          <circle cx="0" cy="0" r="24" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="0.9"/>
          <circle cx="0" cy="0" r="18" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="0.9"/>
          <circle cx="0" cy="0" r="12" fill="none" stroke="rgba(196,181,253,0.34)" stroke-width="1"/>
          <path d="M-21 -14 A25 25 0 0 1 18 -18" fill="none" stroke="url(#${u}-vinyl-glint)" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M21 14 A25 25 0 0 1 -18 18" fill="none" stroke="url(#${u}-vinyl-glint)" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="6.5" fill="#818CF8"/>
          <circle cx="0" cy="0" r="2.2" fill="#08090C"/>
        </g>
      </g>

      <!-- Track info & play/EQ controls inside main smoked sleeve -->
      <g class="sleeve-ui" transform="translate(${CX}, ${CY})">
        <g class="play-ic" transform="translate(-74, 0)">
          <circle cx="0" cy="0" r="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
          <polygon points="-2.5,-5 6,0 -2.5,5" fill="#F8FAFC"/>
        </g>
        <g class="track-txt" transform="translate(-48, 0)">
          <text class="t-main" x="0" y="-1" text-anchor="start" style="font-size:13.5px">Midnight Glass</text>
          <text class="t-muted t-dur" x="0" y="13.5" text-anchor="start" style="font-size:11px">02:14 · Playing</text>
        </g>
        <g class="eq-g" opacity="0" filter="url(#${u}-bloom)">${eq}</g>
      </g>
    `;

    return `
      ${glassShellMarkup(u, inner)}
      <text class="t-meta tel" x="${CX}" y="${CY - 52}" opacity="0" style="fill:#C4B5FD">Now playing · Vinyl</text>
    `;
  }

  setup() {
    this.eqBars = this.qa('.eq-b');
    this.glassEls.body.addEventListener('pointerup', () => {
      this.autoDemo = false;
      this._setPlaying(!this.playing);
    });
  }

  _setPlaying(on) {
    this.playing = on;
    this.discSpr.target = on ? 1 : 0;
    this.cxSpr.target = on ? CX + 28 : CX;
    foley.pop(on ? 580 : 420, 0.09, 0.048);
    this.setHint(on ? 'Click sleeve to pause' : 'Click to spin vinyl sleeve', true);
    this.kick();
  }

  play() {
    this.autoDemo = true;
    this.spinT = 0;
    this._setPlaying(true);
    this.setHint(null, false);
  }

  reset() {
    this.playing = false;
    this.autoDemo = false;
    this.spinT = 0;
    this.discSpr.set(0);
    this.cxSpr.set(CX);
    this.q('.vinyl-g').setAttribute('opacity', '0');
    this.q('.eq-g').setAttribute('opacity', '0');
    this.q('.play-ic').setAttribute('opacity', '1');
    this.q('.tel').setAttribute('opacity', '0');
    this.setHint('Click to spin vinyl sleeve', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.playing) this.spinT += dt;
    if (this.autoDemo && this.spinT >= 2.75) {
      this.autoDemo = false;
      this.setHint('Click sleeve to pause', true);
    }

    const disc = clamp(this.discSpr.step(dt), 0, 1.12);
    const sleeveCx = this.cxSpr.step(dt);

    const discX = lerp(sleeveCx - 66, sleeveCx - 118, disc);
    const discR = lerp(20, 31, clamp(disc));
    const k = lerp(34, 18, smoothstep(seg(disc, 0.3, 0.9)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, sleeveCx, CY, SLEEVE_W, SLEEVE_H);
      if (disc > 0.02) d = smin(d, sdCircle(px, py, discX, CY, discR), k);
      return d;
    };
    this.applyGlass(sdf, { x0: 42, x1: 376, y0: CY - 54, y1: CY + 54 });

    const vg = this.q('.vinyl-g');
    vg.setAttribute('opacity', ease.outCubic(seg(disc, 0.12, 0.58)).toFixed(3));
    vg.setAttribute('transform', `translate(${discX.toFixed(2)}, ${CY})`);
    this.q('.vinyl-spin').setAttribute('transform', `rotate(${(this.spinT * 145).toFixed(1)})`);

    this.q('.sleeve-ui').setAttribute('transform', `translate(${sleeveCx.toFixed(2)}, ${CY})`);
    this.q('.play-ic').setAttribute('opacity', (1 - ease.outCubic(seg(disc, 0.05, 0.45))).toFixed(3));
    this.q('.track-txt').setAttribute('transform', `translate(${lerp(-48, -76, clamp(disc)).toFixed(1)}, 0)`);
    this.q('.t-dur').textContent = this.playing ? '02:14 · Playing' : '02:14 · Paused';

    const eqOp = ease.outCubic(seg(disc, 0.35, 0.80));
    this.q('.eq-g').setAttribute('opacity', eqOp.toFixed(3));
    this.eqBars.forEach((b, i) => {
      const h = this.playing
        ? clamp(6 + (0.5 + 0.5 * Math.sin(this.spinT * 9.5 + i * 1.35)) * 18 * eqOp, 4, 24)
        : 5;
      b.setAttribute('y', (-h * 0.5).toFixed(2));
      b.setAttribute('height', h.toFixed(2));
    });

    this.q('.tel').setAttribute('opacity', (eqOp * 0.9).toFixed(3));

    return (
      this.playing ||
      !this.discSpr.settled(0.004) ||
      !this.cxSpr.settled(0.1)
    );
  }
}

customElements.define('pill-player', PillPlayer);
