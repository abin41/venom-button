/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
*/
// 5. Filter Fusion — Loose Smoked-Glass Filter Chips Pulling Magnetically Together Into 1 Fused Cluster
// Three separate chips ('All', '3D', 'Shaders') -> tapping '3D' and 'Shaders' pulls them magnetically
// inward while surging smin until both chips physically fuse into one glowing indigo-cyan lens!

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
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

const CHIPS = [
  { id: 'all',     label: 'All',     baseX: CX - 104, w: 68 },
  { id: '3d',      label: '3D',      baseX: CX - 8,   w: 72 },
  { id: 'shaders', label: 'Shaders', baseX: CX + 98,  w: 96 },
];

export class PillFilter extends GooStageBase {
  constructor() {
    super('Click chips to magnetically fuse');
    this.sel = [false, false, false];
    this.autoPlaying = false;
    this.autoT = 0;
    this.fuseSpr = new Spring(0, 145, 17);
    this.s1Spr = new Spring(0, 180, 19);
    this.s2Spr = new Spring(0, 180, 19);
    this.burstT = -1;
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-chip-glow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#6366F1" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.82"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const inner = `
      <!-- Glowing indigo-cyan fusion fill spanning the merged cluster -->
      <rect class="fuse-tint" x="${CX - 50}" y="${CY - 36}" width="180" height="72" fill="url(#${u}-chip-glow)" opacity="0" pointer-events="none"/>

      <!-- Chip labels & hit areas -->
      <g class="ch-g clickable" data-i="0" transform="translate(${CHIPS[0].baseX}, ${CY})">
        <rect x="-36" y="-24" width="72" height="48" fill="transparent"/>
        <text class="ch-lbl" x="0" y="5" text-anchor="middle" font-size="13.5" font-weight="540" fill="#94A3B8">All</text>
      </g>
      <g class="ch-g clickable" data-i="1" transform="translate(${CHIPS[1].baseX}, ${CY})">
        <rect x="-38" y="-24" width="76" height="48" fill="transparent"/>
        <circle class="ch-dot1" cx="-18" cy="0" r="3.4" fill="#A5B4FC" opacity="0"/>
        <text class="ch-lbl" x="0" y="5" text-anchor="middle" font-size="13.5" font-weight="540" fill="#CBD5E1">3D</text>
      </g>
      <g class="ch-g clickable" data-i="2" transform="translate(${CHIPS[2].baseX}, ${CY})">
        <rect x="-48" y="-24" width="96" height="48" fill="transparent"/>
        <text class="ch-lbl" x="0" y="5" text-anchor="middle" font-size="13.5" font-weight="540" fill="#CBD5E1">Shaders</text>
      </g>

      <!-- Small subtle divider dot between fused chips -->
      <circle class="join-dot" cx="${CX + 30}" cy="${CY}" r="2.2" fill="#E0F2FE" opacity="0" pointer-events="none"/>
    `;

    return `
      ${glassShellMarkup(u, inner, '')}
      <text class="t-meta tel" x="${CX}" y="${CY - 46}" opacity="0" style="fill:#7DD3FC">2 filters active</text>
      <g class="sparkles">${sparklesMarkup('#38BDF8', '#A5B4FC', 4)}</g>
    `;
  }

  setup() {
    this.chipEls = this.qa('.ch-g');
    this.sparks = this.qa('.glass-spark');
    this.chipEls.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        this.autoPlaying = false;
        this._toggleChip(i);
      });
    });
    this.glassEls.body.addEventListener('pointerup', () => this.play());
  }

  _toggleChip(i) {
    if (i === 0) {
      this.sel = [false, false, false];
    } else {
      this.sel[i] = !this.sel[i];
    }
    this.s1Spr.target = this.sel[1] ? 1 : 0;
    this.s2Spr.target = this.sel[2] ? 1 : 0;
    const both = this.sel[1] && this.sel[2];
    this.fuseSpr.target = both ? 1 : 0;
    if (both) {
      this.burstT = 0;
      foley.pop(660, 0.1, 0.055);
      foley.chime(659.25);
    } else {
      foley.click(1350 + i * 200, 0.04);
    }
    this.kick();
  }

  play() {
    this.reset();
    this.autoPlaying = true;
    this.autoT = 0;
    this.flags = {};
    this.setHint(null, false);
    this.kick();
  }

  reset() {
    this.autoPlaying = false;
    this.autoT = 0;
    this.sel = [false, false, false];
    this.fuseSpr.set(0);
    this.s1Spr.set(0);
    this.s2Spr.set(0);
    this.burstT = -1;
    this.flags = {};
    this.q('.fuse-tint').setAttribute('opacity', '0');
    this.q('.join-dot').setAttribute('opacity', '0');
    this.q('.tel').setAttribute('opacity', '0');
    this.sparks.forEach((b) => b.setAttribute('opacity', '0'));
    this.setHint('Click chips to magnetically fuse', true);
    this.kick();
  }

  stepFrame(dt) {
    if (this.autoPlaying) {
      this.autoT += dt;
      if (this.autoT >= 0.08 && !this.flags.c1) { this.flags.c1 = true; this._toggleChip(1); }
      if (this.autoT >= 0.72 && !this.flags.c2) { this.flags.c2 = true; this._toggleChip(2); }
      if (this.autoT >= 2.75) { this.autoPlaying = false; this.setHint('Click chips to magnetically fuse', true); }
    }
    if (this.burstT >= 0) {
      this.burstT += dt;
      if (this.burstT > 1.3) this.burstT = -1;
    }

    const fuse = clamp(this.fuseSpr.step(dt), 0, 1.1);
    const s1 = clamp(this.s1Spr.step(dt));
    const s2 = clamp(this.s2Spr.step(dt));
    const fc = clamp(fuse);

    // Selected chips ('3D' + 'Shaders') pull magnetically together while 'All' shifts gracefully left!
    const x0 = lerp(CHIPS[0].baseX, CX - 108, fc);
    const x1 = lerp(CHIPS[1].baseX, CX + 14, fc);
    const x2 = lerp(CHIPS[2].baseX, CX + 82, fc);
    const k = lerp(0, 30, smoothstep(seg(fc, 0.08, 0.85)));

    const sdf = (px, py) => {
      const d0 = sdCapsuleH(px, py, x0, CY, CHIPS[0].w, 46);
      const d1 = sdCapsuleH(px, py, x1, CY, CHIPS[1].w + s1 * 4, 48 + s1 * 2);
      const d2 = sdCapsuleH(px, py, x2, CY, CHIPS[2].w + s2 * 4, 48 + s2 * 2);
      const cluster = smin(d1, d2, k);
      return Math.min(d0, cluster);
    };
    this.applyGlass(sdf, { x0: 48, x1: 372, y0: CY - 46, y1: CY + 46 });

    this.chipEls[0].setAttribute('transform', `translate(${x0.toFixed(2)}, ${CY})`);
    this.chipEls[1].setAttribute('transform', `translate(${x1.toFixed(2)}, ${CY})`);
    this.chipEls[2].setAttribute('transform', `translate(${x2.toFixed(2)}, ${CY})`);

    this.chipEls[0].querySelector('.ch-lbl').setAttribute('fill', fc > 0.3 ? '#64748B' : '#94A3B8');
    this.chipEls[1].querySelector('.ch-lbl').setAttribute('fill', s1 > 0.4 ? '#FFFFFF' : '#CBD5E1');
    this.chipEls[2].querySelector('.ch-lbl').setAttribute('fill', s2 > 0.4 ? '#FFFFFF' : '#CBD5E1');
    this.q('.ch-dot1').setAttribute('opacity', s1.toFixed(3));
    this.chipEls[1].querySelector('.ch-lbl').setAttribute('x', (s1 * 6).toFixed(1));

    const tint = this.q('.fuse-tint');
    const leftEdge = Math.min(s1 > 0.05 ? x1 - 42 : x2 - 54, s2 > 0.05 ? x2 - 54 : x1 - 42);
    const rightEdge = Math.max(s1 > 0.05 ? x1 + 42 : x2 + 54, s2 > 0.05 ? x2 + 54 : x1 + 42);
    const anySel = Math.max(s1, s2);
    tint.setAttribute('x', leftEdge.toFixed(1));
    tint.setAttribute('width', Math.max(0, rightEdge - leftEdge).toFixed(1));
    tint.setAttribute('opacity', (anySel * 0.92).toFixed(3));

    const jd = this.q('.join-dot');
    jd.setAttribute('cx', ((x1 + x2) * 0.5 - 6).toFixed(1));
    jd.setAttribute('opacity', ease.outCubic(seg(fc, 0.5, 0.92)).toFixed(3));

    const tel = this.q('.tel');
    tel.setAttribute('opacity', ease.outCubic(seg(fc, 0.35, 0.85)).toFixed(3));
    tel.setAttribute('x', ((x1 + x2) * 0.5).toFixed(1));

    if (this.burstT >= 0) {
      animateSparkles(this.sparks, this.burstT, x2 + 40, CY - 24);
    }

    return (
      this.autoPlaying ||
      this.burstT >= 0 ||
      !this.fuseSpr.settled(0.004) ||
      !this.s1Spr.settled(0.004) ||
      !this.s2Spr.settled(0.004)
    );
  }
}

customElements.define('pill-filter', PillFilter);
