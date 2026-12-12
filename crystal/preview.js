/*
  Made by Abin Abraham
  Signature: 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  github.com/abin41
  CRYSTAL preview logic — lazy-loaded by crystal/index.html
*/

let actx = null;
function audio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
  }
  if (actx.state === 'suspended') actx.resume().catch(() => {});
  return actx;
}
function clickSfx(freq = 920, vol = 0.03) {
  const ctx = audio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.03);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + 0.04);
}
function chimeSfx(base = 640) {
  const ctx = audio();
  if (!ctx) return;
  const t = ctx.currentTime;
  [base, base * 1.25, base * 1.5].forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, t + i * 0.055);
    g.gain.setValueAtTime(0.001, t + i * 0.055);
    g.gain.linearRampToValueAtTime(0.032, t + i * 0.055 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.055 + 0.34);
    o.connect(g).connect(ctx.destination);
    o.start(t + i * 0.055); o.stop(t + i * 0.055 + 0.36);
  });
}


// ---- 16 REAL <liquid-glass> COMPONENT DEFINITIONS ----
const SPECS = [
  {
    id: 'loupe', title: 'Optical Loupe', tag: 'tactile',
    html: `
      <div class="lp-wrap js-wrap">
        <div class="lp-copy">
          <div class="lp-kicker">SNELL · IOR 1.54 · DRAG LENS</div>
          <div class="lp-head">Pure Refraction</div>
        </div>
        <div class="lp-lens js-lens" glass>
          <svg class="lp-reticle" width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="#FFFFFF" stroke-width="1.2">
            <line x1="22" y1="6" x2="22" y2="16"/><line x1="22" y1="28" x2="22" y2="38"/>
            <line x1="6" y1="22" x2="16" y2="22"/><line x1="28" y1="22" x2="38" y2="22"/>
            <circle cx="22" cy="22" r="2.2" fill="#FFFFFF"/>
          </svg>
        </div>
        <div class="lp-coords js-coords">X +00 · Y +00</div>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      const lens = root.querySelector('.js-lens');
      const coords = root.querySelector('.js-coords');
      let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, dragging = false, raf = 0, animT = 0;
      const draw = () => {
        lens.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        const sx = (x >= 0 ? '+' : '-') + String(Math.min(99, Math.abs(Math.round(x)))).padStart(2, '0');
        const sy = (y >= 0 ? '+' : '-') + String(Math.min(99, Math.abs(Math.round(y)))).padStart(2, '0');
        coords.textContent = `X ${sx} · Y ${sy}`;
      };
      const step = () => {
        raf = 0;
        vx = (vx + (tx - x) * 0.16) * 0.76;
        vy = (vy + (ty - y) * 0.16) * 0.76;
        x += vx; y += vy; draw();
        if (Math.hypot(tx - x, ty - y) > 0.2 || Math.hypot(vx, vy) > 0.2) raf = requestAnimationFrame(step);
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
      const clampPt = (e) => {
        const r = wrap.getBoundingClientRect();
        tx = Math.max(-165, Math.min(165, e.clientX - (r.left + r.width / 2)));
        ty = Math.max(-88, Math.min(88, e.clientY - (r.top + r.height / 2)));
        kick();
      };
      lens.addEventListener('pointerdown', (e) => {
        if (animT) { cancelAnimationFrame(animT); animT = 0; }
        dragging = true; lens.setPointerCapture(e.pointerId);
        clickSfx(860); clampPt(e);
      });
      lens.addEventListener('pointermove', (e) => { if (dragging) clampPt(e); });
      const end = () => { dragging = false; };
      lens.addEventListener('pointerup', end); lens.addEventListener('pointercancel', end);
      draw();
      const play = () => {
        if (animT) cancelAnimationFrame(animT);
        clickSfx(880);
        const t0 = performance.now();
        const loop = (now) => {
          const p = (now - t0) / 1800;
          if (p >= 1) { tx = 0; ty = 0; kick(); animT = 0; return; }
          const a = p * Math.PI * 2;
          tx = Math.sin(a) * 136; ty = Math.sin(a * 2) * 44; kick();
          animT = requestAnimationFrame(loop);
        };
        animT = requestAnimationFrame(loop);
      };
      const reset = () => { if (animT) cancelAnimationFrame(animT); animT = 0; tx = 0; ty = 0; kick(); };
      return { play, reset };
    },
  },
  {
    id: 'liveswitch', title: 'Live Switch', tag: 'tactile',
    html: `
      <button class="ls-card on js-card" glass>
        <div class="ls-copy">
          <div class="ls-title"><span class="ls-dot"></span><span>Live Updates</span></div>
          <div class="ls-sub js-sub">Lock screen pass · Active</div>
        </div>
        <div class="ls-track"><div class="ls-knob"></div></div>
      </button>
    `,
    mount(root) {
      const card = root.querySelector('.js-card');
      const sub = root.querySelector('.js-sub');
      let on = true; let timers = [];
      const set = (v) => {
        on = v;
        card.classList.toggle('on', on);
        sub.textContent = on ? 'Lock screen pass · Active' : 'Lock screen pass · Paused';
      };
      card.onclick = () => { set(!on); clickSfx(on ? 980 : 620); };
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        set(false); clickSfx(620);
        timers.push(setTimeout(() => { set(true); chimeSfx(660); }, 720));
      };
      const reset = () => { timers.forEach(clearTimeout); set(true); };
      return { play, reset };
    },
  },
  {
    id: 'airdrop', title: 'AirDrop Beam', tag: 'tactile',
    html: `
      <div class="ad-ring js-r1"></div>
      <div class="ad-ring js-r2"></div>
      <div class="ad-orb" glass>
        <svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="#FFFFFF" stroke-width="1.8"><rect x="3" y="2" width="14" height="20" rx="3.5"/><line x1="8" y1="18.5" x2="12" y2="18.5" stroke-linecap="round"/></svg>
      </div>
      <button class="ad-pill g-btn" glass>
        <svg class="js-ico" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"><path d="M5 17a9 9 0 1 1 14 0"/><path d="M8.5 14.5a5 5 0 1 1 7 0"/><circle cx="12" cy="15" r="1.6" fill="#38BDF8" stroke="none"/></svg>
        <span class="js-lbl">AirDrop</span>
      </button>
    `,
    mount(root) {
      const pill = root.querySelector('.ad-pill');
      const orb = root.querySelector('.ad-orb');
      const r1 = root.querySelector('.js-r1');
      const r2 = root.querySelector('.js-r2');
      const lbl = root.querySelector('.js-lbl');
      const ico = root.querySelector('.js-ico');
      let state = 'idle'; let timers = [];
      const clear = () => { timers.forEach(clearTimeout); timers = []; };
      const reset = () => {
        clear(); state = 'idle';
        pill.classList.remove('done'); orb.className = 'ad-orb';
        r1.classList.remove('pulse'); r2.classList.remove('pulse');
        lbl.textContent = 'AirDrop';
        ico.innerHTML = '<path d="M5 17a9 9 0 1 1 14 0"/><path d="M8.5 14.5a5 5 0 1 1 7 0"/><circle cx="12" cy="15" r="1.6" fill="#38BDF8" stroke="none"/>';
      };
      const play = () => {
        if (state === 'busy') return;
        if (state === 'done') { reset(); timers.push(setTimeout(play, 180)); return; }
        state = 'busy'; clickSfx(880);
        r1.classList.remove('pulse'); r2.classList.remove('pulse');
        void r1.offsetWidth; // restart ring animation cleanly on replay
        lbl.textContent = 'Beaming…'; orb.classList.add('fly');
        timers.push(setTimeout(() => { r1.classList.add('pulse'); clickSfx(1080, 0.02); }, 360));
        timers.push(setTimeout(() => r2.classList.add('pulse'), 560));
        timers.push(setTimeout(() => { orb.classList.remove('fly'); orb.classList.add('land'); }, 1150));
        timers.push(setTimeout(() => {
          state = 'done'; pill.classList.add('done'); chimeSfx(660);
          lbl.textContent = 'Delivered';
          ico.innerHTML = '<path d="M5 13l4 4L19 7" stroke="#ECFDF5" stroke-width="2.3"/>';
        }, 1480));
      };
      pill.onclick = play;
      return { play, reset };
    },
  },
  {
    id: 'vault', title: 'Vault Tumbler', tag: 'tactile',
    html: `
      <div class="vt-wrap">
        <div class="vt-wing l" glass></div>
        <div class="vt-wing r" glass></div>
        <button class="vt-main g-btn" glass>
          <span class="js-idle" style="display:inline-flex;align-items:center;gap:10px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <span>Unlock Vault</span>
          </span>
          <svg class="vt-rotor js-rot" style="display:none" width="44" height="44" viewBox="-22 -22 44 44">
            <circle cx="0" cy="0" r="18" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.4"/>
            <circle class="js-p0" cx="0" cy="-12" r="2.8" fill="rgba(255,255,255,0.45)"/>
            <circle class="js-p1" cx="10.4" cy="6" r="2.8" fill="rgba(255,255,255,0.45)"/>
            <circle class="js-p2" cx="-10.4" cy="6" r="2.8" fill="rgba(255,255,255,0.45)"/>
            <line x1="0" y1="-8" x2="0" y2="-2" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="js-open" style="display:none;align-items:center;gap:10px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ECFDF5" stroke-width="2.1" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 7.6-1.5"/></svg>
            <span>Unlocked</span>
          </span>
        </button>
      </div>
    `,
    mount(root) {
      const main = root.querySelector('.vt-main');
      const wl = root.querySelector('.vt-wing.l');
      const wr = root.querySelector('.vt-wing.r');
      const idle = root.querySelector('.js-idle');
      const rot = root.querySelector('.js-rot');
      const open = root.querySelector('.js-open');
      const pins = [root.querySelector('.js-p0'), root.querySelector('.js-p1'), root.querySelector('.js-p2')];
      let state = 'idle'; let timers = [];
      const clear = () => { timers.forEach(clearTimeout); timers = []; };
      const reset = () => {
        clear(); state = 'idle';
        main.className = 'vt-main g-btn';
        wl.classList.remove('show'); wr.classList.remove('show');
        idle.style.display = 'inline-flex'; rot.style.display = 'none'; open.style.display = 'none';
        rot.style.transform = 'rotate(0deg)';
        pins.forEach((p) => p.setAttribute('fill', 'rgba(255,255,255,0.45)'));
      };
      const play = () => {
        if (state === 'busy') return;
        if (state === 'open') { reset(); timers.push(setTimeout(play, 180)); return; }
        state = 'busy'; clickSfx(680);
        idle.style.display = 'none'; rot.style.display = 'block';
        main.classList.add('split'); wl.classList.add('show'); wr.classList.add('show');
        timers.push(setTimeout(() => { rot.style.transform = 'rotate(120deg)'; pins[0].setAttribute('fill', '#FBBF24'); clickSfx(820); }, 280));
        timers.push(setTimeout(() => { rot.style.transform = 'rotate(240deg)'; pins[1].setAttribute('fill', '#FBBF24'); clickSfx(960); }, 720));
        timers.push(setTimeout(() => { rot.style.transform = 'rotate(360deg)'; pins[2].setAttribute('fill', '#34D399'); clickSfx(1140); }, 1160));
        timers.push(setTimeout(() => {
          wl.classList.remove('show'); wr.classList.remove('show');
          main.classList.remove('split'); main.classList.add('open');
          rot.style.display = 'none'; open.style.display = 'inline-flex';
          state = 'open'; chimeSfx(698);
        }, 1580));
      };
      main.onclick = play;
      return { play, reset };
    },
  },
  {
    id: 'navbar', title: 'Magnetic Dock Nav', tag: 'webui',
    html: `
      <div class="nv-bar" glass>
        <div class="nv-ind js-ind" glass></div>
        <button class="nv-item on" data-i="0">Home</button>
        <button class="nv-item" data-i="1">Work</button>
        <button class="nv-item" data-i="2">Labs</button>
        <button class="nv-item" data-i="3">Info</button>
      </div>
    `,
    mount(root) {
      const bar = root.querySelector('.nv-bar');
      const ind = root.querySelector('.js-ind');
      const items = Array.from(root.querySelectorAll('.nv-item'));
      let timers = [];
      const select = (i) => {
        const w = (bar.clientWidth - 12) / 4;
        items.forEach((b, k) => b.classList.toggle('on', k === i));
        ind.style.transform = `translateX(${(i * w).toFixed(1)}px)`;
        clickSfx(760 + i * 85);
      };
      items.forEach((b) => { b.onclick = () => select(Number(b.dataset.i)); });
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        select(1);
        timers.push(setTimeout(() => select(2), 520));
        timers.push(setTimeout(() => select(3), 1040));
      };
      const reset = () => { timers.forEach(clearTimeout); select(0); };
      return { play, reset };
    },
  },
  {
    id: 'dropdown', title: 'Liquid Select', tag: 'webui',
    html: `
      <div class="dd-wrap js-wrap">
        <button class="dd-trig g-txt" glass>
          <span style="font-size:14px;color:rgba(255,255,255,0.72);">Model</span>
          <span style="display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:15.5px;">
            <span class="js-val">Pro</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
          </span>
        </button>
        <div class="dd-menu" glass>
          <button class="dd-opt" data-v="Flash"><span>Flash</span><span></span></button>
          <button class="dd-opt on" data-v="Pro"><span>Pro</span><span>✓</span></button>
          <button class="dd-opt" data-v="Ultra"><span>Ultra</span><span></span></button>
        </div>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      const trig = root.querySelector('.dd-trig');
      const val = root.querySelector('.js-val');
      const opts = Array.from(root.querySelectorAll('.dd-opt'));
      let timers = [];
      const choose = (name) => {
        val.textContent = name;
        opts.forEach((o) => {
          const on = o.dataset.v === name;
          o.classList.toggle('on', on);
          o.lastElementChild.textContent = on ? '✓' : '';
        });
        wrap.classList.remove('open');
        clickSfx(940);
      };
      trig.onclick = () => { wrap.classList.toggle('open'); clickSfx(760); };
      opts.forEach((o) => { o.onclick = () => choose(o.dataset.v); });
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        wrap.classList.add('open'); clickSfx(760);
        timers.push(setTimeout(() => choose(val.textContent === 'Ultra' ? 'Flash' : 'Ultra'), 920));
      };
      const reset = () => { timers.forEach(clearTimeout); choose('Pro'); };
      return { play, reset };
    },
  },
  {
    id: 'compass', title: 'Liquid Compass', tag: 'tactile',
    html: `
      <div class="cp-wrap">
        <div class="cp-lbl js-deg">N · 000°</div>
        <div class="cp-dial">
          <div class="cp-bead js-bead" glass></div>
          <div class="cp-body js-body" glass>
            <svg width="118" height="118" viewBox="-62 -62 124 124" style="pointer-events:none">
              <circle cx="0" cy="0" r="52" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.2" stroke-dasharray="2 11.6"/>
              <g class="js-needle">
                <polygon points="0,-38 6,0 0,7 -6,0" fill="#FB7185"/>
                <polygon points="0,38 6,0 0,-7 -6,0" fill="rgba(255,255,255,0.48)"/>
                <circle cx="0" cy="0" r="4" fill="#FFFFFF"/>
              </g>
            </svg>
          </div>
        </div>
      </div>
    `,
    mount(root) {
      const body = root.querySelector('.js-body');
      const bead = root.querySelector('.js-bead');
      const needle = root.querySelector('.js-needle');
      const lbl = root.querySelector('.js-deg');
      let cur = 0, target = 0, vel = 0, dragging = false, raf = 0, autoT = null;
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      const draw = () => {
        const rad = (cur - 90) * Math.PI / 180;
        const r = dragging ? 88 : 82;
        bead.style.transform = `translate(${(Math.cos(rad) * r).toFixed(1)}px, ${(Math.sin(rad) * r).toFixed(1)}px)`;
        needle.setAttribute('transform', `rotate(${cur.toFixed(1)})`);
        const norm = ((Math.round(cur) % 360) + 360) % 360;
        lbl.textContent = `${dirs[Math.round(norm / 45) % 8]} · ${String(norm).padStart(3, '0')}°`;
      };
      const step = () => {
        raf = 0;
        vel = (vel + (target - cur) * 0.14) * 0.78;
        cur += vel; draw();
        if (Math.abs(target - cur) > 0.15 || Math.abs(vel) > 0.15) raf = requestAnimationFrame(step);
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
      const setFromEvt = (e) => {
        const rect = body.getBoundingClientRect();
        const deg = (Math.atan2(e.clientY - (rect.top + rect.height / 2), e.clientX - (rect.left + rect.width / 2)) * 180 / Math.PI + 90 + 360) % 360;
        let delta = ((deg - (target % 360)) + 540) % 360 - 180;
        target += delta; kick();
      };
      body.addEventListener('pointerdown', (e) => {
        if (autoT) { clearTimeout(autoT); autoT = null; }
        dragging = true; body.setPointerCapture(e.pointerId);
        clickSfx(840); setFromEvt(e);
      });
      body.addEventListener('pointermove', (e) => { if (dragging) setFromEvt(e); });
      const end = () => { dragging = false; kick(); };
      body.addEventListener('pointerup', end); body.addEventListener('pointercancel', end);
      draw();
      const play = () => {
        clickSfx(880); target += 135; kick();
        autoT = setTimeout(() => { target += 180; clickSfx(960); kick(); }, 760);
      };
      const reset = () => { if (autoT) clearTimeout(autoT); target = 0; kick(); };
      return { play, reset };
    },
  },
  {
    id: 'slider', title: 'Range Scrubber', tag: 'webui',
    html: `
      <div class="sl-wrap js-wrap">
        <div class="sl-tip js-tip" glass>52%</div>
        <div class="sl-track js-track" glass>
          <div class="sl-fill js-fill"></div>
          <div class="sl-thumb js-thumb" glass></div>
        </div>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      const track = root.querySelector('.js-track');
      const fill = root.querySelector('.js-fill');
      const thumb = root.querySelector('.js-thumb');
      const tip = root.querySelector('.js-tip');
      let val = 0.52, dragging = false, raf = 0;
      const render = (v) => {
        val = Math.max(0.05, Math.min(0.95, v));
        const pct = Math.round(((val - 0.05) / 0.90) * 100);
        const css = `${(val * 100).toFixed(1)}%`;
        fill.style.width = css; thumb.style.left = css; tip.style.left = css;
        tip.textContent = `${pct}%`;
      };
      const setFromEvt = (e) => {
        const r = track.getBoundingClientRect();
        render((e.clientX - r.left) / r.width);
      };
      track.addEventListener('pointerdown', (e) => {
        if (raf) cancelAnimationFrame(raf);
        dragging = true; wrap.classList.add('active');
        track.setPointerCapture(e.pointerId);
        clickSfx(840); setFromEvt(e);
      });
      track.addEventListener('pointermove', (e) => { if (dragging) setFromEvt(e); });
      const end = () => { dragging = false; wrap.classList.remove('active'); };
      track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
      render(0.52);
      const play = () => {
        if (raf) cancelAnimationFrame(raf);
        wrap.classList.add('active'); clickSfx(840);
        const t0 = performance.now();
        const anim = (now) => {
          const t = (now - t0) / 1000;
          if (t < 0.75) render(0.52 + (0.88 - 0.52) * (1 - Math.pow(1 - t / 0.75, 3)));
          else if (t < 1.50) render(0.88 + (0.20 - 0.88) * (1 - Math.pow(1 - (t - 0.75) / 0.75, 3)));
          else if (t < 2.05) render(0.20 + (0.74 - 0.20) * (1 - Math.pow(1 - (t - 1.50) / 0.55, 3)));
          else { wrap.classList.remove('active'); return; }
          raf = requestAnimationFrame(anim);
        };
        raf = requestAnimationFrame(anim);
      };
      const reset = () => { if (raf) cancelAnimationFrame(raf); wrap.classList.remove('active'); render(0.52); };
      return { play, reset };
    },
  },
  {
    id: 'upload', title: 'Cloud Drop', tag: 'tactile',
    html: `
      <div class="up-tile js-tile" glass>
        <svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"><path d="M3 2h9l5 5v15H3z"/></svg>
      </div>
      <button class="up-box g-btn" glass>
        <div class="up-wave js-wave"></div>
        <span class="js-txt" style="position:relative;z-index:2;display:inline-flex;align-items:center;gap:10px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5l5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
          <span>Upload</span>
        </span>
      </button>
    `,
    mount(root) {
      const box = root.querySelector('.up-box');
      const wave = root.querySelector('.js-wave');
      const tile = root.querySelector('.js-tile');
      const txt = root.querySelector('.js-txt');
      let state = 'idle'; let timers = [];
      const clear = () => { timers.forEach(clearTimeout); timers = []; };
      const reset = () => {
        clear(); state = 'idle';
        box.className = 'up-box g-btn'; tile.className = 'up-tile js-tile';
        wave.style.height = '0%'; wave.style.opacity = '1';
        txt.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5l5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg><span>Upload</span>';
      };
      const play = () => {
        if (state === 'busy') return;
        if (state === 'done') { reset(); timers.push(setTimeout(play, 180)); return; }
        state = 'busy'; clickSfx(840);
        tile.classList.add('show');
        timers.push(setTimeout(() => { tile.classList.remove('show'); tile.classList.add('drop'); box.classList.add('fill-mode'); txt.textContent = 'Syncing…'; }, 240));
        timers.push(setTimeout(() => { wave.style.height = '100%'; clickSfx(980, 0.02); }, 460));
        timers.push(setTimeout(() => {
          state = 'done'; box.classList.remove('fill-mode'); box.classList.add('done');
          wave.style.opacity = '0'; chimeSfx(659);
          txt.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E0F2FE" stroke-width="2.3" stroke-linecap="round"><path d="M5 13l4 4L19 7"/></svg><span>Synced · 4.2 MB</span>';
        }, 1520));
      };
      box.onclick = play;
      return { play, reset };
    },
  },
  {
    id: 'stepper', title: 'Rolling Stepper', tag: 'webui',
    html: `
      <div class="st-pill" glass>
        <button class="st-btn js-dec" glass aria-label="Decrease">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"><line x1="6" y1="12" x2="18" y2="12"/></svg>
        </button>
        <div class="st-num-wrap"><span class="st-num js-num">04</span></div>
        <button class="st-btn js-inc" glass aria-label="Increase">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="6" x2="12" y2="18"/><line x1="6" y1="12" x2="18" y2="12"/></svg>
        </button>
      </div>
    `,
    mount(root) {
      const dec = root.querySelector('.js-dec');
      const inc = root.querySelector('.js-inc');
      const num = root.querySelector('.js-num');
      let val = 4; let timers = [];
      const setVal = (next, dir) => {
        val = Math.max(1, Math.min(99, next));
        num.style.transition = 'none';
        num.style.transform = `translateY(${dir * 16}px)`;
        num.style.opacity = '0';
        num.textContent = String(val).padStart(2, '0');
        requestAnimationFrame(() => {
          num.style.transition = 'transform 220ms cubic-bezier(.25, 1.3, .4, 1), opacity 160ms ease';
          num.style.transform = 'translateY(0)'; num.style.opacity = '1';
        });
        clickSfx(dir > 0 ? 940 : 700);
      };
      dec.onclick = () => setVal(val - 1, -1);
      inc.onclick = () => setVal(val + 1, 1);
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        [1, 1, 1, -1].forEach((d, i) => timers.push(setTimeout(() => setVal(val + d, d), i * 320)));
      };
      const reset = () => { timers.forEach(clearTimeout); setVal(4, 0); };
      return { play, reset };
    },
  },
  {
    id: 'spotlight', title: 'Glass Spotlight', tag: 'webui',
    html: `
      <div class="sp-wrap js-wrap">
        <div class="sp-bar" glass>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
          <input class="sp-in js-in" type="text" placeholder="Ask or jump to…" aria-label="Command search"/>
          <button class="sp-kbd js-kbd">⌘K</button>
        </div>
        <div class="sp-list" glass>
          <button class="sp-row on" data-cmd="New Glass Scene"><span>New Glass Scene</span><em>↵</em></button>
          <button class="sp-row" data-cmd="Export 60 FPS"><span>Export 60 FPS</span><em>⇧E</em></button>
          <button class="sp-row" data-cmd="Copy CSS Tokens"><span>Copy CSS Tokens</span><em>⌘C</em></button>
        </div>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      const inp = root.querySelector('.js-in');
      const kbd = root.querySelector('.js-kbd');
      const rows = Array.from(root.querySelectorAll('.sp-row'));
      let timers = [];
      const open = (v) => { wrap.classList.toggle('open', v); clickSfx(v ? 880 : 660); };
      kbd.onclick = () => open(!wrap.classList.contains('open'));
      inp.onfocus = () => open(true);
      rows.forEach((r) => {
        r.onclick = () => {
          rows.forEach((x) => x.classList.toggle('on', x === r));
          inp.value = `✓ ${r.dataset.cmd}`;
          chimeSfx(680);
          timers.push(setTimeout(() => wrap.classList.remove('open'), 360));
        };
      });
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        inp.value = ''; open(true);
        const q = 'export';
        [...q].forEach((_, i) => timers.push(setTimeout(() => { inp.value = q.slice(0, i + 1); clickSfx(960, 0.016); }, 240 + i * 70)));
        timers.push(setTimeout(() => { rows.forEach((x, i) => x.classList.toggle('on', i === 1)); }, 760));
        timers.push(setTimeout(() => rows[1].click(), 1200));
      };
      const reset = () => { timers.forEach(clearTimeout); inp.value = ''; wrap.classList.remove('open'); rows.forEach((x, i) => x.classList.toggle('on', i === 0)); };
      return { play, reset };
    },
  },
  {
    id: 'stack', title: 'Card Stack', tag: 'webui',
    html: `
      <div class="cs-wrap js-wrap">
        <div class="cs-card c0" glass>
          <div class="cs-left">
            <div class="cs-badge" style="background:linear-gradient(135deg,#10B981,#059669)">$</div>
            <div><div class="cs-t">Payment Received</div><div class="cs-s">Stripe · +$2,400.00</div></div>
          </div>
          <span class="cs-time">now</span>
        </div>
        <div class="cs-card c1" glass>
          <div class="cs-left">
            <div class="cs-badge" style="background:linear-gradient(135deg,#6366F1,#8B5CF6)">L</div>
            <div><div class="cs-t">Release Shipped</div><div class="cs-s">Linear · v2.4 merged</div></div>
          </div>
          <span class="cs-time">2m</span>
        </div>
        <div class="cs-card c2" glass>
          <div class="cs-left">
            <div class="cs-badge" style="background:linear-gradient(135deg,#0EA5E9,#2563EB)">▲</div>
            <div><div class="cs-t">Edge Deployed</div><div class="cs-s">Production · 24ms</div></div>
          </div>
          <span class="cs-time">5m</span>
        </div>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      let timers = [];
      const toggle = (force) => {
        const fan = force !== undefined ? force : !wrap.classList.contains('fan');
        wrap.classList.toggle('fan', fan);
        clickSfx(fan ? 920 : 680);
      };
      wrap.onclick = () => toggle();
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        toggle(true);
        timers.push(setTimeout(() => toggle(false), 1500));
      };
      const reset = () => { timers.forEach(clearTimeout); wrap.classList.remove('fan'); };
      return { play, reset };
    },
  },
  {
    id: 'radial', title: 'Radial Orbit', tag: 'tactile',
    html: `
      <div class="ro-wrap js-wrap">
        <button class="ro-sat s0" data-name="Camera" glass aria-label="Camera">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
        </button>
        <button class="ro-sat s1" data-name="Voice" glass aria-label="Voice">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0m-7 7v4"/></svg>
        </button>
        <button class="ro-sat s2" data-name="Pin" glass aria-label="Pin">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"><path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>
        </button>
        <button class="ro-sat s3" data-name="Spark" glass aria-label="Spark">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.9"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"/></svg>
        </button>
        <button class="ro-hub js-hub" glass aria-label="Toggle Menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </button>
        <div class="ro-tag js-tag">Tap to expand</div>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      const hub = root.querySelector('.js-hub');
      const sats = Array.from(root.querySelectorAll('.ro-sat'));
      const tag = root.querySelector('.js-tag');
      let timers = [];
      const toggle = (force) => {
        const open = force !== undefined ? force : !wrap.classList.contains('open');
        wrap.classList.toggle('open', open);
        tag.textContent = open ? 'Choose action' : 'Tap to expand';
        clickSfx(open ? 920 : 660);
      };
      hub.onclick = () => toggle();
      sats.forEach((s) => {
        s.onclick = () => {
          sats.forEach((b) => b.classList.remove('picked'));
          s.classList.add('picked');
          tag.textContent = `${s.dataset.name} selected`;
          chimeSfx(680);
          timers.push(setTimeout(() => { wrap.classList.remove('open'); s.classList.remove('picked'); }, 620));
        };
      });
      const play = () => {
        timers.forEach(clearTimeout); timers = [];
        toggle(true);
        timers.push(setTimeout(() => sats[3].click(), 950));
      };
      const reset = () => { timers.forEach(clearTimeout); wrap.classList.remove('open'); sats.forEach((b) => b.classList.remove('picked')); tag.textContent = 'Tap to expand'; };
      return { play, reset };
    },
  },
  {
    id: 'undo', title: 'Elastic Rewind', tag: 'tactile',
    html: `
      <div class="un-orb js-orb" glass></div>
      <div class="un-bar g-txt" glass>
        <span class="js-left" style="display:inline-flex;align-items:center;gap:10px;font-size:15px;color:rgba(255,255,255,0.84);">
          <svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2.2"/><circle class="js-arc" cx="12" cy="12" r="9" fill="none" stroke="#FB7185" stroke-width="2.2" stroke-dasharray="56.5" stroke-dashoffset="20" stroke-linecap="round" transform="rotate(-90 12 12)"/></svg>
          <span>Item deleted</span>
        </span>
        <button class="js-btn g-btn" style="font-size:15px;color:#DDD6FE;padding:6px 10px;">Undo</button>
      </div>
    `,
    mount(root) {
      const bar = root.querySelector('.un-bar');
      const orb = root.querySelector('.js-orb');
      const left = root.querySelector('.js-left');
      const btn = root.querySelector('.js-btn');
      const arc = root.querySelector('.js-arc');
      let state = 'idle'; let raf = 0; let timers = [];
      const clear = () => { if (raf) cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; };
      const reset = () => {
        clear(); state = 'idle';
        bar.classList.remove('done');
        orb.style.opacity = '0'; orb.style.transform = 'translate(92px, 0) scale(0)';
        left.style.display = 'inline-flex'; btn.textContent = 'Undo'; btn.style.color = '#DDD6FE';
        arc.setAttribute('stroke-dashoffset', '20');
      };
      const play = () => {
        if (state === 'busy') return;
        if (state === 'done') { reset(); timers.push(setTimeout(play, 180)); return; }
        state = 'busy'; clickSfx(920);
        const t0 = performance.now();
        const anim = (now) => {
          const p = Math.min(1, (now - t0) / 760);
          const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          const x = 104 - e * 212;
          const y = -Math.sin(e * Math.PI) * 74;
          const s = Math.sin(p * Math.PI);
          orb.style.opacity = String(s);
          orb.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${Math.max(0, s).toFixed(3)})`;
          arc.setAttribute('stroke-dashoffset', (20 * (1 - e)).toFixed(1));
          if (p < 1) { raf = requestAnimationFrame(anim); }
          else {
            orb.style.opacity = '0'; orb.style.transform = 'translate(-108px, 0) scale(0)';
            bar.classList.add('done'); left.style.display = 'none';
            btn.textContent = '↺ Restored'; btn.style.color = '#FFFFFF';
            state = 'done'; chimeSfx(622);
          }
        };
        raf = requestAnimationFrame(anim);
      };
      btn.onclick = play;
      return { play, reset };
    },
  },
  {
    id: 'input', title: 'Orb Input Submit', tag: 'webui',
    html: `
      <div class="in-wrap">
        <div class="in-field js-field" glass>
          <input class="in-input js-in" type="text" placeholder="Enter email…" aria-label="Email"/>
          <span class="js-done g-txt" style="display:none;font-weight:700;font-size:15.5px;">✓ Subscribed</span>
        </div>
        <button class="in-orb js-orb" glass aria-label="Submit">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6l6 6-6 6"/></svg>
        </button>
      </div>
    `,
    mount(root) {
      const field = root.querySelector('.js-field');
      const inp = root.querySelector('.js-in');
      const done = root.querySelector('.js-done');
      const orb = root.querySelector('.js-orb');
      let state = 'idle'; let timers = [];
      const clear = () => { timers.forEach(clearTimeout); timers = []; };
      const reset = () => {
        clear(); state = 'idle';
        field.classList.remove('done'); orb.classList.remove('merged');
        inp.style.display = 'block'; inp.value = ''; done.style.display = 'none';
      };
      const submit = () => {
        if (state === 'done') { reset(); return; }
        state = 'done'; orb.classList.add('merged');
        timers.push(setTimeout(() => {
          field.classList.add('done'); inp.style.display = 'none'; done.style.display = 'inline';
          chimeSfx(660);
        }, 260));
      };
      orb.onclick = submit;
      field.onclick = () => { if (state === 'done') reset(); };
      const play = () => {
        reset();
        const str = 'abinabraham176@gmail.com';
        [...str].forEach((_, idx) => {
          timers.push(setTimeout(() => {
            inp.value = str.slice(0, idx + 1);
            clickSfx(960 + (idx % 3) * 60, 0.018);
          }, idx * 55));
        });
        timers.push(setTimeout(submit, str.length * 55 + 220));
      };
      return { play, reset };
    },
  },
  {
    id: 'toast', title: 'Deploy Confirm', tag: 'webui',
    html: `
      <div class="dp-wrap js-wrap">
        <button class="dp-idle g-btn js-idle" glass>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"><path d="M12 19V5m-6 6l6-6 6 6"/></svg>
          <span>Deploy v2.4</span>
        </button>
        <button class="dp-half cancel g-btn js-cancel" glass>Cancel</button>
        <button class="dp-half confirm g-btn js-confirm" glass>Confirm</button>
        <button class="dp-live g-btn js-live" glass>
          <span style="width:9px;height:9px;border-radius:50%;background:#34D399;box-shadow:0 0 10px #34D399;"></span>
          <span>Live · 28ms</span>
        </button>
      </div>
    `,
    mount(root) {
      const wrap = root.querySelector('.js-wrap');
      const idle = root.querySelector('.js-idle');
      const cancel = root.querySelector('.js-cancel');
      const confirm = root.querySelector('.js-confirm');
      const live = root.querySelector('.js-live');
      let timers = [];
      const reset = () => {
        timers.forEach(clearTimeout); timers = [];
        wrap.className = 'dp-wrap js-wrap';
        idle.classList.remove('hide');
      };
      const openConfirm = () => { idle.classList.add('hide'); wrap.classList.add('confirm'); clickSfx(860); };
      const doDeploy = () => { wrap.classList.remove('confirm'); wrap.classList.add('live'); chimeSfx(660); };
      idle.onclick = openConfirm;
      cancel.onclick = () => { clickSfx(640); reset(); };
      confirm.onclick = doDeploy;
      live.onclick = reset;
      const play = () => {
        reset();
        timers.push(setTimeout(openConfirm, 100));
        timers.push(setTimeout(doDeploy, 1050));
      };
      return { play, reset };
    },
  },
];

// ---- SIMPLE GRID + LAZY WEBGL POOL (max 5 stages mounted) ----
const PALETTES = [
  '#38bdf8 #818cf8 #e879f9', '#34d399 #38bdf8 #818cf8',
  '#fbbf24 #fb7185 #a78bfa', '#f472b6 #fb923c #facc15',
];
const grid = document.getElementById('grid');
const items = [];

let libPromise = null;
function ensureLib() {
  if (!libPromise) libPromise = import('./lib/liquid-glass.js').catch(() => { libPromise = null; });
  return libPromise;
}
// Cap simultaneous WebGL stages. Desktop shows 2 columns, so more cells are
// on/near screen at once — a phone-sized cap there evicted VISIBLE cells,
// and since they never left the observer zone they never re-mounted.
const MAX_MOUNTED = innerWidth >= 900 ? 10 : 5;
function distFromViewport(item) {
  const r = item.view.getBoundingClientRect();
  if (r.bottom > 0 && r.top < innerHeight) return 0; // visible
  return r.top >= innerHeight ? r.top - innerHeight : -r.bottom;
}
function mountGlass(item) {
  if (item.lg) return Promise.resolve();
  return ensureLib().then(() => {
    if (item.lg || !item.wantMount) return;
    // Evict only cells well away from the viewport (>400px). If everything
    // mounted is visible/near, exceed the cap instead of blanking a cell
    // the user is looking at.
    const mounted = items.filter((i) => i.lg && i !== item);
    if (mounted.length >= MAX_MOUNTED) {
      const evictable = mounted
        .map((i) => ({ i, d: distFromViewport(i) }))
        .filter((x) => x.d > 400)
        .sort((a, b) => b.d - a.d);
      if (evictable.length) unmountGlass(evictable[0].i);
    }
    const lg = document.createElement('liquid-glass');
  lg.setAttribute('backdrop', 'aurora');
  lg.setAttribute('colors', PALETTES[item.idx % PALETTES.length]);
  lg.setAttribute('dim', '0.18');
  lg.setAttribute('sheen', '0.7');
  lg.appendChild(item.inner);
    item.view.appendChild(lg);
    item.lg = lg;
    if (item.ph) item.ph.remove();
  });
}
function unmountGlass(item) {
  item.wantMount = false;
  if (!item.lg) return;
  try { item.ctrl.reset(); } catch (e) { /* detached reset is best-effort */ }
  item.inner.remove();
  item.lg.remove();
  item.lg = null;
  if (item.ph && !item.ph.isConnected) item.view.appendChild(item.ph);
}

SPECS.forEach((spec, idx) => {
  const cell = document.createElement('div');
  cell.className = 'cell';
  const view = document.createElement('div');
  view.className = 'view';
  const inner = document.createElement('div');
  inner.className = 'stage-in';
  inner.innerHTML = spec.html;
  const ctrl = spec.mount(inner);
  const ph = document.createElement('div');
  ph.className = 'ph'; ph.textContent = spec.title;
  view.appendChild(ph);
  const item = { idx, ctrl, cell, view, inner, ph, lg: null };
  view._poolItem = item;
  items.push(item);
  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.innerHTML = '<span class="meta-left"><span class="meta-num">' +
    String(idx + 1).padStart(2, '0') + '</span><span>' + spec.title +
    '</span><span class="meta-tag">' + (spec.tag === 'tactile' ? 'Tactile' : 'Web UI') +
    '</span></span><button class="meta-play">Play</button>';
  meta.querySelector('.meta-play').onclick = () => { item.wantMount = true; mountGlass(item).then(() => ctrl.play()); };
  cell.append(view, meta);
  grid.appendChild(cell);
});

// Mount only cells near the viewport; unmount as they leave (phone WebGL limits).
const poolObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const item = entry.target._poolItem;
    if (!item) continue;
    if (entry.isIntersecting) { item.wantMount = true; mountGlass(item); }
    else unmountGlass(item);
  }
}, { rootMargin: '350px 0px' });
items.forEach((item) => poolObserver.observe(item.view));

// Mount first-screen cells immediately, without waiting on observer timing.
items.slice(0, innerWidth >= 900 ? 6 : 3).forEach((item) => {
  item.wantMount = true;
  mountGlass(item);
});

// Safety sweep: any cell in/near the viewport that is somehow unmounted
// (evicted, observer race) gets mounted. Runs on scroll, rAF-throttled.
let sweepQueued = false;
function sweepMounts() {
  sweepQueued = false;
  for (const item of items) {
    if (!item.lg && distFromViewport(item) < 350) {
      item.wantMount = true;
      mountGlass(item);
    }
  }
}
addEventListener('scroll', () => {
  if (!sweepQueued) { sweepQueued = true; requestAnimationFrame(sweepMounts); }
}, { passive: true });
addEventListener('resize', sweepMounts);

document.getElementById('playAll').onclick = () => {
  // Play in small batches so at most MAX_MOUNTED WebGL stages run at once.
  items.forEach((item, i) => {
    const batch = Math.floor(i / MAX_MOUNTED);
    setTimeout(() => {
      item.wantMount = true;
      mountGlass(item).then(() => item.ctrl.play());
    }, batch * 1100 + (i % MAX_MOUNTED) * 160);
  });
};
document.getElementById('resetAll').onclick = () => items.forEach((item) => item.ctrl.reset());

