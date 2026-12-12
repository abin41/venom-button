/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 4. Liquid Dial — 360° Circular Smoked-Glass Rotary Thermostat Knob + Orbiting Magnetic SDF Bead
// Dragging around the circular glass dial orbits a glowing cyan->amber satellite bead around the outer rim,
// magnetically pulling the smoked-glass silhouette outward toward your finger as temperature climbs!

import {
  GooStageBase,
  glassShellMarkup,
  CX,
  CY,
  clamp,
  lerp,
  ease,
  sdCircle,
  smin,
  Spring,
  lerpColor,
  foley,
} from './goo-engine.js';

const DIAL_R = 54;
const ARC_R = 42;
const ARC_C = 2 * Math.PI * ARC_R;

export class PillDial extends GooStageBase {
  constructor() {
    super('Drag around knob to adjust');
    this.val = 0.28; // 0 -> 60°F, 1 -> 84°F
    this.valSpr = new Spring(0.28, 150, 18);
    this.pullSpr = new Spring(0, 170, 17);
    this.autoPlaying = false;
    this.autoT = 0;
    this._pid = null;
    this._lastTick = 67;
  }

  defs(u) {
    return `
      <radialGradient id="${u}-dial-glow" cx="50%" cy="50%" r="50%">
        <stop class="dg-s0" offset="0%" stop-color="#38BDF8" stop-opacity="0.62"/>
        <stop class="dg-s1" offset="55%" stop-color="#38BDF8" stop-opacity="0.18"/>
        <stop class="dg-s2" offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
      </radialGradient>
    `;
  }

  markup(u) {
    let ticks = '';
    for (let i = 0; i < 24; i++) {
      const a = (-225 + (i / 23) * 270) * (Math.PI / 180);
      const x1 = CX + Math.cos(a) * 68;
      const y1 = CY + Math.sin(a) * 68;
      const x2 = CX + Math.cos(a) * 73;
      const y2 = CY + Math.sin(a) * 73;
      ticks += `<line class="d-tick" data-i="${i}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" stroke-linecap="round"/>`;
    }

    const inner = `
      <circle class="dial-caustic" cx="${CX}" cy="${CY}" r="42" fill="url(#${u}-dial-glow)" opacity="0.6" pointer-events="none"/>

      <!-- Recessed luminous arc track inside glass -->
      <circle cx="${CX}" cy="${CY}" r="${ARC_R}" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="3.2"
        stroke-dasharray="${(ARC_C * 0.75).toFixed(1)} ${ARC_C.toFixed(1)}" transform="rotate(135 ${CX} ${CY})"/>
      <circle class="dial-arc" cx="${CX}" cy="${CY}" r="${ARC_R}" fill="none" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"
        stroke-dasharray="${(ARC_C * 0.21).toFixed(1)} ${ARC_C.toFixed(1)}" transform="rotate(135 ${CX} ${CY})" filter="url(#${u}-bloom)"/>

      <!-- Crisp temperature readout -->
      <text class="temp-num" x="${CX}" y="${CY + 7}" text-anchor="middle" font-size="23" font-weight="700" fill="#F8FAFC" style="font-variant-numeric:tabular-nums">67°</text>
      <text class="t-meta temp-sub" x="${CX}" y="${CY + 24}" style="font-size:10px; fill:#7DD3FC">COOL</text>
    `;

    return `
      <g class="ticks-g">${ticks}</g>
      <g class="dial-hit grabbable">
        ${glassShellMarkup(u, inner, 'grabbable')}
        <circle class="orb-dot" cx="${CX}" cy="${CY}" r="4.5" fill="#FFFFFF" pointer-events="none"/>
      </g>
    `;
  }

  setup() {
    this.hit = this.q('.dial-hit');
    this.tickEls = this.qa('.d-tick');

    const updateAngle = (pt) => {
      let ang = Math.atan2(pt.y - CY, pt.x - CX) * (180 / Math.PI);
      // Map -225deg .. +45deg -> 0..1
      if (ang > 90) ang -= 360;
      const frac = clamp((ang - -225) / 270);
      this.val = frac;
      this.valSpr.target = frac;
    };

    this.hit.addEventListener('pointerdown', (e) => {
      this.autoPlaying = false;
      this._pid = e.pointerId;
      this.hit.setPointerCapture(e.pointerId);
      this.hit.classList.add('grabbing');
      this.pullSpr.target = 1;
      updateAngle(this.svgPoint(e));
      this.setHint(null, false);
      this.kick();
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this._pid) return;
      updateAngle(this.svgPoint(e));
      this.kick();
    });
    const endDrag = (e) => {
      if (e.pointerId !== this._pid) return;
      this.hit.classList.remove('grabbing');
      try { this.hit.releasePointerCapture(e.pointerId); } catch {}
      this._pid = null;
      this.pullSpr.target = 0;
      this.setHint('Drag around knob to adjust', true);
      this.kick();
    };
    this.hit.addEventListener('pointerup', endDrag);
    this.hit.addEventListener('pointercancel', endDrag);
  }

  play() {
    this.autoPlaying = true;
    this.autoT = 0;
    this.pullSpr.target = 1;
    this.setHint(null, false);
    this.kick();
  }

  reset() {
    this.autoPlaying = false;
    this.autoT = 0;
    this.val = 0.28;
    this.valSpr.target = 0.28;
    this.pullSpr.target = 0;
    this.setHint('Drag around knob to adjust', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.autoPlaying) {
      this.autoT += dt;
      const t = this.autoT;
      if (t < 1.55) {
        const p = ease.inOutCubic(t / 1.55);
        this.val = lerp(0.28, 0.88, p);
        this.valSpr.target = this.val;
        this.pullSpr.target = 1;
      } else if (t < 2.45) {
        const p = ease.inOutCubic((t - 1.55) / 0.90);
        this.val = lerp(0.88, 0.62, p);
        this.valSpr.target = this.val;
        this.pullSpr.target = 0.6;
      } else {
        this.pullSpr.target = 0;
        this.autoPlaying = false;
        this.setHint('Drag around knob to adjust', true);
      }
    }

    const v = clamp(this.valSpr.step(dt));
    const pull = clamp(this.pullSpr.step(dt), 0, 1.2);

    const deg = lerp(-225, 45, v);
    const rad = deg * (Math.PI / 180);
    const beadDist = DIAL_R - 4 + pull * 15;
    const bx = CX + Math.cos(rad) * beadDist;
    const by = CY + Math.sin(rad) * beadDist;

    // Circular smoked-glass knob magnetically reaches out toward orbiting bead!
    const sdf = (px, py) => {
      const knob = sdCircle(px, py, CX, CY, DIAL_R);
      const bead = sdCircle(px, py, bx, by, 12 + pull * 4.5);
      return smin(knob, bead, 22);
    };
    this.applyGlass(sdf, { x0: CX - 92, x1: CX + 92, y0: CY - 92, y1: CY + 92 });

    const hue = v < 0.5
      ? lerpColor('#38BDF8', '#A78BFA', v * 2)
      : lerpColor('#A78BFA', '#FB923C', (v - 0.5) * 2);

    this.qa('.dg-s0, .dg-s1, .dg-s2').forEach((s) => s.setAttribute('stop-color', hue));
    const dc = this.q('.dial-caustic');
    dc.setAttribute('cx', (CX + Math.cos(rad) * 26).toFixed(1));
    dc.setAttribute('cy', (CY + Math.sin(rad) * 26).toFixed(1));
    dc.setAttribute('opacity', (0.45 + pull * 0.45).toFixed(3));

    const arc = this.q('.dial-arc');
    arc.setAttribute('stroke', hue);
    arc.setAttribute('stroke-dasharray', `${(ARC_C * 0.75 * v).toFixed(1)} ${ARC_C.toFixed(1)}`);

    const dot = this.q('.orb-dot');
    dot.setAttribute('cx', bx.toFixed(2));
    dot.setAttribute('cy', by.toFixed(2));
    dot.setAttribute('fill', hue);

    const temp = Math.round(lerp(60, 84, v));
    if (temp !== this._lastTick && (this.autoPlaying || this._pid !== null)) {
      this._lastTick = temp;
      foley.click(1200 + v * 650, 0.022);
    }
    this.q('.temp-num').textContent = `${temp}°`;
    const sub = this.q('.temp-sub');
    sub.textContent = v < 0.42 ? 'COOL' : v < 0.72 ? 'IDEAL' : 'WARM';
    sub.setAttribute('fill', hue);

    this.tickEls.forEach((el, i) => {
      const lit = i / 23 <= v + 0.02;
      el.setAttribute('stroke', lit ? hue : 'rgba(255,255,255,0.14)');
      el.setAttribute('stroke-opacity', lit ? '0.85' : '0.35');
    });

    return (
      this.autoPlaying ||
      this._pid !== null ||
      !this.valSpr.settled(0.002) ||
      !this.pullSpr.settled(0.004)
    );
  }
}

customElements.define('pill-dial', PillDial);
