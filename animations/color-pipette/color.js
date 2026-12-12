/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 2. Color Pipette — Orbiting Pigment Droplet Flying Into Glass Bar & Flooding Chromatic Wave
// Pick a floating pigment droplet -> it arcs magnetically into the smoked glass swatch bar ->
// smin opens a liquid splash crater on impact and floods the optical glass interior with the chosen tint!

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

const BAR_Y = CY + 24;
const BAR_W = 228;
const BAR_H = 54;
const SWATCHES = [
  { hex: '#38BDF8', name: 'Sky',    ax: CX - 84, ay: 82 },
  { hex: '#A78BFA', name: 'Violet', ax: CX - 28, ay: 74 },
  { hex: '#FB7185', name: 'Coral',  ax: CX + 28, ay: 74 },
  { hex: '#FBBF24', name: 'Amber',  ax: CX + 84, ay: 82 },
];

export class PillColor extends GooStageBase {
  constructor() {
    super('Click a color droplet to absorb');
    this.activeIdx = 0;
    this.flyingIdx = -1;
    this.flySpr = new Spring(0, 145, 17);
    this.waveSpr = new Spring(0, 130, 18);
    this.splashSpr = new Spring(0, 220, 16);
    this.currentHex = '#818CF8';
    this.nextHex = '#818CF8';
    this.autoPlaying = false;
    this.autoT = 0;
    this.burstT = -1;
    this.flags = {};
  }

  defs(u) {
    return `
      <radialGradient id="${u}-flood" cx="50%" cy="50%" r="50%">
        <stop class="fl-s0" offset="0%" stop-color="#818CF8" stop-opacity="0.88"/>
        <stop class="fl-s1" offset="70%" stop-color="#818CF8" stop-opacity="0.48"/>
        <stop class="fl-s2" offset="100%" stop-color="#818CF8" stop-opacity="0"/>
      </radialGradient>
    `;
  }

  markup(u) {
    const dots = SWATCHES.map(
      (s, i) => `
        <g class="drop-btn clickable" data-i="${i}" transform="translate(${s.ax}, ${s.ay})">
          <circle cx="0" cy="0" r="20" fill="transparent"/>
          <circle class="drop-core" cx="0" cy="0" r="10.5" fill="${s.hex}" fill-opacity="0.86"/>
          <circle cx="-3.2" cy="-3.2" r="3" fill="#FFFFFF" fill-opacity="0.72"/>
        </g>`
    ).join('');

    const inner = `
      <!-- Base subtle tint of currently absorbed color -->
      <rect class="base-tint" x="70" y="${BAR_Y - 36}" width="280" height="72" fill="#818CF8" opacity="0.22" pointer-events="none"/>

      <!-- Expanding chromatic splash wave inside the smoked glass -->
      <circle class="flood-wave" cx="${CX}" cy="${BAR_Y - 18}" r="0" fill="url(#${u}-flood)" opacity="0" pointer-events="none"/>

      <!-- Swatch dot + hex readout -->
      <g transform="translate(${CX}, ${BAR_Y})">
        <circle class="swatch-dot" cx="-68" cy="0" r="11" fill="#818CF8" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.2"/>
        <text class="t-main hex-lbl" x="-44" y="5" text-anchor="start" style="font-family:ui-monospace,SFMono-Regular,monospace; font-size:14.5px; letter-spacing:0.04em">#818CF8</text>
        <text class="t-muted name-lbl" x="86" y="4.5" text-anchor="end" style="font-size:12px">Indigo</text>
      </g>
    `;

    return `
      ${glassShellMarkup(u, inner, '')}
      ${dots}
      <g class="sparkles">${sparklesMarkup('#38BDF8', '#E0F2FE', 4)}</g>
    `;
  }

  setup() {
    this.dropEls = this.qa('.drop-btn');
    this.sparks = this.qa('.glass-spark');
    this.dropEls.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        this.autoPlaying = false;
        this._absorb(i);
      });
    });
    this.glassEls.body.addEventListener('pointerup', () => this.play());
  }

  _absorb(idx) {
    this.flyingIdx = idx;
    this.nextHex = SWATCHES[idx].hex;
    this.flySpr.set(0);
    this.flySpr.target = 1;
    this.waveSpr.set(0);
    this.flags.hit = false;
    this.qa('.fl-s0, .fl-s1, .fl-s2').forEach((s) => s.setAttribute('stop-color', this.nextHex));
    foley.pop(520 + idx * 80, 0.085, 0.048);
    this.kick();
  }

  play() {
    this.autoPlaying = true;
    this.autoT = 0;
    this.flags = {};
    this.setHint(null, false);
    this.kick();
  }

  reset() {
    this.autoPlaying = false;
    this.autoT = 0;
    this.flyingIdx = -1;
    this.burstT = -1;
    this.flySpr.set(0);
    this.waveSpr.set(0);
    this.splashSpr.set(0);
    this.currentHex = '#818CF8';
    this.q('.base-tint').setAttribute('fill', '#818CF8');
    this.q('.swatch-dot').setAttribute('fill', '#818CF8');
    this.q('.hex-lbl').textContent = '#818CF8';
    this.q('.name-lbl').textContent = 'Indigo';
    this.q('.flood-wave').setAttribute('opacity', '0');
    this.dropEls.forEach((el, i) => {
      el.setAttribute('transform', `translate(${SWATCHES[i].ax}, ${SWATCHES[i].ay})`);
      el.setAttribute('opacity', '1');
    });
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click a color droplet to absorb', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.autoPlaying) {
      this.autoT += dt;
      if (this.autoT >= 0.08 && !this.flags.a1) { this.flags.a1 = true; this._absorb(0); }
      if (this.autoT >= 1.25 && !this.flags.a2) { this.flags.a2 = true; this._absorb(2); }
      if (this.autoT >= 2.40 && !this.flags.a3) { this.flags.a3 = true; this._absorb(3); }
      if (this.autoT >= 3.30) { this.autoPlaying = false; this.setHint('Click a color droplet to absorb', true); }
    }
    if (this.burstT >= 0) {
      this.burstT += dt;
      if (this.burstT > 1.2) this.burstT = -1;
    }

    const fp = clamp(this.flySpr.step(dt), 0, 1.05);
    if (this.flyingIdx >= 0 && fp >= 0.72 && !this.flags.hit) {
      this.flags.hit = true;
      this.currentHex = this.nextHex;
      const sw = SWATCHES[this.flyingIdx];
      this.q('.base-tint').setAttribute('fill', sw.hex);
      this.q('.swatch-dot').setAttribute('fill', sw.hex);
      this.q('.hex-lbl').textContent = sw.hex;
      this.q('.name-lbl').textContent = sw.name;
      this.waveSpr.target = 1;
      this.splashSpr.bump(7.5);
      this.burstT = 0;
      foley.pop(700, 0.1, 0.055);
      foley.chime(659.25);
    }
    if (this.flyingIdx >= 0 && fp >= 0.995 && this.burstT > 0.35) {
      this.flyingIdx = -1;
    }

    const wp = clamp(this.waveSpr.step(dt), 0, 1.1);
    const sp = this.splashSpr.step(dt);

    const flySw = this.flyingIdx >= 0 ? SWATCHES[this.flyingIdx] : null;
    const flyX = flySw ? lerp(flySw.ax, CX, ease.inOutCubic(fp)) : CX;
    const flyY = flySw ? lerp(flySw.ay, BAR_Y, ease.inCubic(fp)) : BAR_Y;
    const flyR = flySw ? lerp(15.5, 11, smoothstep(seg(fp, 0.65, 1.0))) : 0;

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, BAR_Y, BAR_W + Math.abs(sp) * 2.2, BAR_H + Math.abs(sp) * 1.4);
      for (let i = 0; i < SWATCHES.length; i++) {
        if (i === this.flyingIdx) continue;
        const s = SWATCHES[i];
        d = smin(d, sdCircle(px, py, s.ax, s.ay, 15.5), 10);
      }
      if (flySw && fp < 0.98) {
        const k = lerp(12, 34, smoothstep(seg(fp, 0.35, 0.85)));
        d = smin(d, sdCircle(px, py, flyX, flyY, flyR), k);
      }
      return d;
    };
    this.applyGlass(sdf, { x0: 70, x1: 350, y0: 46, y1: BAR_Y + 46 });

    // Position droplet cores
    this.dropEls.forEach((el, i) => {
      if (i === this.flyingIdx) {
        el.setAttribute('transform', `translate(${flyX.toFixed(2)}, ${flyY.toFixed(2)})`);
        el.setAttribute('opacity', (1 - ease.outCubic(seg(fp, 0.62, 0.92))).toFixed(3));
      } else {
        el.setAttribute('transform', `translate(${SWATCHES[i].ax}, ${SWATCHES[i].ay})`);
        el.setAttribute('opacity', '1');
      }
    });

    // Chromatic impact wave expanding through the glass interior!
    const fw = this.q('.flood-wave');
    if (this.flags.hit && wp < 0.99) {
      fw.setAttribute('cx', flyX.toFixed(1));
      fw.setAttribute('r', (wp * 175).toFixed(1));
      fw.setAttribute('opacity', ((1 - wp) * 1.15).toFixed(3));
    } else {
      fw.setAttribute('opacity', '0');
    }

    if (this.burstT >= 0) {
      animateSparkles(this.sparks, this.burstT, CX + BAR_W * 0.5 - 10, BAR_Y - 24);
    }

    return (
      this.autoPlaying ||
      this.burstT >= 0 ||
      !this.flySpr.settled(0.004) ||
      !this.waveSpr.settled(0.004) ||
      !this.splashSpr.settled(0.05)
    );
  }
}

customElements.define('pill-color', PillColor);
