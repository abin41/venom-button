/*
  ╔══════════════════════════════════════════════════════════════════════╗
  ║   Doomsday Button — Script                                           ║
  ║   Made by Abin Abraham                                               ║
  ╚══════════════════════════════════════════════════════════════════════╝

     _    _     _          _    _                _
    / \  | |__ (_)_ __    / \  | |__  _ __ __ _| |__   __ _ _ __ ___
   / _ \ | '_ \| | '_ \  / _ \ | '_ \| '__/ _` | '_ \ / _` | '_ ` _ \
  / ___ \| |_) | | | | |/ ___ \| |_) | | | (_| | | | | (_| | | | | | |
 /_/   \_\_.__/|_|_| |_/_/   \_\_.__/|_|  \__,_|_| |_|\__,_|_| |_| |_|

  🟡 GOLD SIGNATURE ✍ 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂
  </> const author = "Abin Abraham"; // coder
  🔗 GitHub    : github.com/abin41
*/
    // Venom Button — High-FPS Light & Silky Fluid WebGL2 SDF
    const canvas = document.getElementById("gl");
    const btn = document.getElementById("venom");
    const label = document.getElementById("label");
    const ambientEl = document.getElementById("ambient");
    const root = document.documentElement;
    const cursorEl = document.getElementById("cursor");
    const hintText = document.getElementById("hintText");
    const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COARSE = matchMedia("(pointer: coarse)").matches;
    const HINT_IDLE = COARSE ? "Touch near it — Doom senses you" : "Move closer — Doom senses you";
    hintText.textContent = HINT_IDLE;
    document.body.dataset.state = "idle";

    let gl = canvas.getContext("webgl2", {
      antialias: false, alpha: true, depth: false, stencil: false,
      powerPreference: "high-performance"
    });
    if (!gl) root.classList.add("no-gl");
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      gl = null;
      root.classList.add("no-gl");
    });

    // Lean, fast pool sizes: 3 pointers x 8 sleek strands, 12 pts/strand, 200 capsules -> fits in 1024px texture
    const NS = 24;
    const NP = 12;
    const NX = 200;
    const DATA_W = 1024;
    const PER = 8;
    const SENSE = 480;
    const ATTRACT = 330;
    const GRAB = 150;
    const SNAP = 560;
    const MAX_WAVES = 4;

    const GRIP = [
      [-14, 2], [-10, -7], [-6, 9], [-2, -9],
      [2, 11], [6, -7], [10, 7], [14, -3]
    ];

    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smooth = (e0, e1, x) => {
      const t = clamp((x - e0) / (e1 - e0));
      return t * t * (3 - 2 * t);
    };

    const VERT = `#version 300 es
in vec2 pos;
void main(){ gl_Position = vec4(pos, 0., 1.); }`;

    const FRAG = `#version 300 es
precision highp float;
#define NS ${NS}
#define NP ${NP}
#define NX ${NX}
#define MW ${MAX_WAVES}
uniform vec2 uRes, uC, uHalf, uLight, uVel;
uniform float uDpr, uTime, uWob, uBreath, uPress, uGlow;
uniform vec4 uWaves[MW];
uniform int uWaveN, uSN, uXN;
uniform vec4 uBox;
uniform sampler2D uData;
#define SB_OFF ${NS * NP}
#define X_OFF ${NS * NP + NS}
#define XR_OFF ${NS * NP + NS + NX}
out vec4 outColor;

vec4 fetch(int i){ return texelFetch(uData, ivec2(i, 0), 0); }

float smin(float a, float b, float k){
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}

float sdCap(vec2 p, vec2 a, vec2 b, float ra, float rb){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.);
  return length(pa - ba * h) - mix(ra, rb, h);
}

float sdPill(vec2 q, float hx, float r){
  q.x = max(abs(q.x) - hx, 0.);
  return length(q) - r;
}

// Fast analytic liquid flow field (zero hash/vnoise overhead)
float fastFlow(vec2 p, float t){
  float a = sin(p.x * .055 + t * .55 + sin(p.y * .072 - t * .38) * 1.4);
  float b = sin(p.y * .068 - t * .42 + sin(p.x * .048 + t * .31) * 1.2);
  return (a * b) * .5 + .5;
}

vec4 map(vec2 p){
  vec2 q = p - uC;
  float vx = clamp(uVel.x * .0014, -.045, .045);
  float vy = clamp(uVel.y * .0014, -.045, .045);
  float hx = uHalf.x * (1. + .065 * uWob + .008 * uBreath + .045 * uPress + abs(vx) * .38);
  float r  = uHalf.y * (1. - .055 * uWob + .015 * uBreath - .072 * uPress + abs(vy) * .30);
  vec2 qs = q - vec2(q.y * vx * .55, q.x * vy * .30);
  float body = sdPill(qs, hx, r);

  // Skip atan() and wave loop completely when no ripples are active
  if (uWaveN > 0){
    float ang = atan(q.y, q.x);
    float rip = 0.;
    for (int w = 0; w < MW; w++){
      if (w >= uWaveN) break;
      vec4 wv = uWaves[w];
      float da = abs(atan(sin(ang - wv.x), cos(ang - wv.x)));
      float dfront = (da - wv.z) / max(wv.w, .14);
      if (abs(dfront) < 2.6){
        rip += sin((da - wv.z) * 13.) * exp(-dfront * dfront) * wv.y;
      }
    }
    body += rip;
  }

  // Ultra-light living contour shimmer
  body += sin(q.x * .052 + uTime * 1.2) * sin(q.y * .095 - uTime * .85) * (.38 + .28 * uGlow);

  float d = body;
  float line = 1e5;
  float lineMin = 1e5;
  float lineR = 2.6;

  // Exact min() within each strand (zero joint knots!), smooth smin() only between strands & body root
  float rootZone = smoothstep(18., -2., body);
  for (int s = 0; s < NS; s++){
    if (s >= uSN) break;
    vec4 b = fetch(SB_OFF + s);
    if (b.z <= 0.) continue;
    vec2 bd = p - b.xy;
    float br = b.z + 20.;
    if (dot(bd, bd) > br * br) continue;
    vec3 a = fetch(s * NP).xyz;
    float strandD = 1e5;
    float strandR = 2.6;
    for (int j = 0; j < NP - 1; j++){
      vec3 c = fetch(s * NP + j + 1).xyz;
      if (a.z + c.z <= .04){ a = c; continue; }
      float sc = sdCap(p, a.xy, c.xy, a.z, c.z);
      if (sc < strandD){ strandD = sc; strandR = (a.z + c.z) * .5; }
      a = c;
    }
    if (strandD < 1e4){
      if (strandD < lineMin){ lineMin = strandD; lineR = strandR; }
      line = (line < 1e4) ? smin(line, strandD, 2.0) : strandD;
    }
  }

  float xPoly = 1e5;
  float xMeta = 1e5;
  float xMin = 1e5;
  float xR = 2.6;

  // Ultra-fast AABB reject; w=0 smooth polyline (min), w=1 body bulge (smin->d), w=2 metaball fluid (smin)
  for (int i = 0; i < NX; i++){
    if (i >= uXN) break;
    vec4 cap = fetch(X_OFF + i);
    vec2 lo = min(cap.xy, cap.zw) - 28.;
    vec2 hi = max(cap.xy, cap.zw) + 28.;
    if (p.x < lo.x || p.y < lo.y || p.x > hi.x || p.y > hi.y) continue;
    vec4 rr = fetch(XR_OFF + i);
    float sc = sdCap(p, cap.xy, cap.zw, rr.x, rr.y);
    float bk = max(rr.z, 2.6);
    if (rr.w > 1.5){
      if (sc < xMin){ xMin = sc; xR = (rr.x + rr.y) * .5; }
      xMeta = (xMeta < 1e4) ? smin(xMeta, sc, bk) : sc;
    } else if (rr.w > .5){
      d = smin(d, sc, bk);
    } else {
      if (sc < xMin){ xMin = sc; xR = (rr.x + rr.y) * .5; }
      if (sc < xPoly) xPoly = sc;
    }
  }

  float dAll = d;
  // Wide silky meniscus where strands leave the pill body, crisp silk away from body
  if (line < 1e4) dAll = smin(dAll, line, mix(2.4, 9.5, rootZone));
  if (xPoly < 1e4) dAll = smin(dAll, xPoly, mix(2.2, 6.2, rootZone));
  if (xMeta < 1e4) dAll = smin(dAll, xMeta, 4.2);

  float thick = 11.;
  if (lineMin < 1e4){
    thick = mix(thick, clamp(lineR * 1.25, 1.6, 8.5), smoothstep(3.5, -1.5, lineMin - d));
  }
  if (xMin < 1e4){
    thick = mix(thick, clamp(xR * 1.25, 1.6, 8.5), smoothstep(3.5, -1.5, xMin - min(d, lineMin)));
  }

  float ridgeD = lineMin < xMin ? lineMin + lineR : xMin + xR;
  return vec4(dAll, body, thick, ridgeD);
}

vec3 studioEnv(vec3 R, vec2 lightDir){
  vec3 boxDir = normalize(vec3(lightDir * .62, .54));
  float softbox = smoothstep(.78, .96, dot(R, boxDir));
  vec3 rimDir = normalize(vec3(-lightDir.x * .72 - .32, .62, .30));
  float rimStrip = smoothstep(.80, .97, dot(R, rimDir)) * .65;
  float horizon = smoothstep(.08, .72, R.y) * .16;
  return vec3(.78, .98, .88) * softbox * .62
       + vec3(.14, .88, .50) * rimStrip * .58
       + vec3(.32, .62, .48) * horizon;
}

vec3 shade(vec2 p, float d, float T, float flow){
  float u = clamp(-d / T, 0., 1.);
  // C2-smooth liquid meniscus profile: bounded derivative at silhouette = zero 2x2 quad shimmer
  float h = sin(u * 1.5707963);
  float thickRipple = smoothstep(3.5, 9.5, T);
  float hLive = h + (flow - .5) * .010 * smoothstep(.22, 1., u) * thickRipple;

  vec2 g = vec2(-dFdx(hLive), -dFdy(hLive)) * (uDpr * T * .92);
  float gLen = length(g);
  if (gLen > 2.0) g *= 2.0 / gLen;
  vec3 n = normalize(vec3(g, 1.));

  vec3 V = vec3(0., 0., 1.);
  vec3 R = reflect(-V, n);

  vec3 L1 = normalize(vec3(uLight * .64, .66));
  vec3 H1 = normalize(L1 + V);
  vec3 L2 = normalize(vec3(-uLight.x * .62 - .28, -uLight.y * .42 + .48, .48));
  vec3 H2 = normalize(L2 + V);

  float glossMask = smoothstep(.20, min(T * .65, 2.8), -d);
  float specSharp = pow(max(dot(n, H1), 0.), 135.) * 1.52;
  float specBroad = pow(max(dot(n, H1), 0.), 24.) * .15;
  float specFill  = pow(max(dot(n, H2), 0.), 58.) * .38;

  float ndv = clamp(n.z, 0., 1.);
  float slope = smoothstep(.015, .26, 1. - ndv);
  float fres = pow(1. - ndv, 3.0);

  vec3 env = studioEnv(R, uLight) * slope * (.50 + .50 * fres);
  // Arcane Doomsday emerald rim fresnel + subtle forged titanium sheen
  vec3 rimTint = mix(vec3(.14, .78, .46), vec3(.22, 1.0, .58), .35 + .65 * uGlow);

  // Forged dark obsidian-steel liquid core
  vec3 baseCol = vec3(.014, .026, .021);
  // Glowing arcane emerald energy through thin stretched tendrils & webs
  float thinMask = (1. - smoothstep(1.4, 4.8, T)) * smoothstep(.08, 1.8, -d);
  vec3 sss = vec3(.03, .30, .16) * thinMask * (.65 + .55 * uGlow);

  return baseCol + sss
       + (vec3(.88, 1.0, .94) * specSharp * (.95 + .35 * uGlow)
        + vec3(.42, .86, .62) * specBroad * slope
        + vec3(.18, .85, .50) * specFill * slope
        + env * (.78 + .28 * uGlow)
        + rimTint * fres * (.42 + .48 * uGlow)) * glossMask;
}

vec4 over(vec4 top, vec4 under){ return top + under * (1. - top.a); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  if (p.x < uBox.x || p.y < uBox.y || p.x > uBox.z || p.y > uBox.w){
    outColor = vec4(0.);
    return;
  }

  vec4 m = map(p);
  float d = m.x;
  vec2 q = p - uC;
  float r = uHalf.y, hx = uHalf.x;

  // Arcane Doomsday outer halo around fluid & tendrils so dark metal pops against the dark stage
  float dshBody = sdPill(p - vec2(6., 11. + 4. * uPress) - uC, hx, r);
  float shBody = (1. - smoothstep(-6., 32., dshBody)) * (.38 + .12 * uPress);
  float aura = (1. - smoothstep(0., 22., d)) * (.22 + .18 * uGlow);
  vec4 under = vec4(vec3(.08, .72, .38) * aura, max(shBody, aura * .55));

  // Compute screen-space derivative BEFORE any early-out (required for artifact-free 2x2 GPU quads)
  float fw = clamp(fwidth(d), 1e-4, 1.4);
  if (d > 4.0){
    outColor = under;
    return;
  }

  float a = clamp(.5 - d / fw, 0., 1.);
  float flow = fastFlow(p - uLight * 6., uTime);
  vec3 col = shade(p, d, m.z, flow);

  // Flowing arcane emerald energy veins beneath the forged liquid metal
  float inShape = smoothstep(.4, 3.6, -d);
  col += vec3(.012, .058, .034) * smoothstep(.28, .95, flow) * inShape;
  float vein = pow(1. - abs(sin(p.x * .105 + p.y * .048 + sin(p.y * .072 - uTime * .32) * 2.5)), 9.);
  col += vec3(.032, .22, .11) * vein * inShape * (.55 + .65 * uGlow);
  // Crisp emerald rim edge so dark metal tendrils stay unmistakable against the dark backdrop
  float rimEdge = smoothstep(3.2, 0., -d) * smoothstep(-1.2, .4, -d);
  col += vec3(.09, .58, .32) * rimEdge * (.45 + .55 * uGlow);

  float inBody = 1. - smoothstep(-.6, .6, m.y);
  float ridge = (m.w >= 0. && m.w < 20.) ? exp(-m.w * m.w / 10.) : 0.;
  col += vec3(.04, .20, .11) * ridge * inBody * (.55 + .55 * uGlow);

  float topZone = smoothstep(4., 13., -d) * inBody;
  float bandWarp = (flow - .5) * 3.2;
  float band = smoothstep(-r * .92, -r * .64, q.y + bandWarp) * (1. - smoothstep(-r * .54, -r * .18, q.y + bandWarp))
             * (1. - smoothstep(hx + r * .04, hx + r * .52, abs(q.x)));
  col += vec3(.66, .96, .80) * band * topZone * (.15 + .09 * uGlow);
  float sweep = exp(-pow((q.x + q.y * .68 - sin(uTime * .42) * hx * 1.45) / 26., 2.));
  col += vec3(.28, .92, .56) * sweep * topZone * (.09 + .07 * uGlow);

  outColor = over(vec4(col * a, a), under);
}`;

    const U = {};
    let dataTex = null;
    const dataBuf = new Float32Array(DATA_W * 4);

    function initGL() {
      if (!gl) return;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      [
        "uRes", "uC", "uHalf", "uLight", "uVel",
        "uDpr", "uTime", "uWob", "uBreath", "uPress", "uGlow",
        "uWaves", "uWaveN", "uSN", "uXN", "uBox", "uData"
      ].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

      dataTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, dataTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, DATA_W, 1, 0, gl.RGBA, gl.FLOAT, null);
      gl.uniform1i(U.uData, 0);
    }

    try { initGL(); } catch (err) {
      gl = null;
      root.classList.add("no-gl");
    }

    let H = 0;
    const MAX_DPR = Math.min(devicePixelRatio || 1, 1.25);
    let DPR = MAX_DPR;
    const pill = { x: 0, y: 0, homeX: 0, homeY: 0, half: 0, r: 0 };
    const lean = { x: 0, y: 0 };
    const leanVel = { x: 0, y: 0 };
    let tilt = 0;
    let press = 0, pressTarget = 0;
    let glow = 0;
    const light = { x: -0.42, y: 0.58 };
    let hintState = "idle", hintHoldUntil = 0;

    const waves = [];
    const waveBuf = new Float32Array(MAX_WAVES * 4);
    function spawnWave(angle, amp = 1.4, speed = 4.4, spread = 0.5) {
      if (REDUCED) return;
      waves.push({ angle, amp, travelled: 0, speed, spread });
      if (waves.length > MAX_WAVES) waves.shift();
    }

    const drip = { active: false, phase: 0, xOff: 0, rad: 0, cooldown: 2.5 };

    function setHint(state, text) {
      if (state === hintState) return;
      hintState = state;
      document.body.dataset.state = state;
      hintText.textContent = text;
    }

    function applySize() {
      H = innerHeight;
      canvas.width = Math.round(innerWidth * DPR);
      canvas.height = Math.round(H * DPR);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function measureHome() {
      const prevT = btn.style.transform;
      btn.style.transform = "none";
      const b = btn.getBoundingClientRect();
      pill.homeX = b.left + b.width / 2;
      pill.homeY = b.top + b.height / 2;
      pill.r = b.height / 2;
      pill.half = Math.max(0, b.width / 2 - pill.r);
      btn.style.transform = prevT;
      syncPill();
    }

    function syncPill() {
      pill.x = pill.homeX + lean.x;
      pill.y = pill.homeY + lean.y;
    }

    function resize() { applySize(); measureHome(); }
    addEventListener("resize", resize);
    resize();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureHome);

    function pillDist(x, y) {
      const qx = Math.max(Math.abs(x - pill.x) - pill.half, 0);
      return Math.hypot(qx, y - pill.y) - pill.r;
    }

    function pillEdge(x, y, inset = 3) {
      const cx = pill.x + clamp(x - pill.x, -pill.half, pill.half);
      let dx = x - cx, dy = y - pill.y;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      return { x: cx + dx * (pill.r - inset), y: pill.y + dy * (pill.r - inset), nx: dx, ny: dy };
    }

    const pointers = new Map();
    const drops = [];
    let wob = 0, wobKick = 0, wobT = 10;

    const strands = Array.from({ length: NS }, (_, i) => ({
      i, active: false, pinned: false, pid: null, rest: 0, base: 4, tip: 1.2, L0: 100, tension: 0,
      slack: 1.15, wriggle: 0.05, sag: 0.18, phase: 0, grow: 1, growE: 1, delay: 0, off: 0,
      curl: 0, waveAmp: 0.09, waveSpeed: 4.5, breakAt: 3, gripA: 0, gripR: 10, seed: 0, slot: 0,
      anchor: { x: 0, y: 0, nx: 0, ny: 1 }, grip: GRIP[0],
      pts: Array.from({ length: NP }, () => ({ x: 0, y: 0, px: 0, py: 0, ox: 0, oy: 0, rx: 0, ry: 0 })),
    }));

    function grab(p) {
      const free = strands.filter((s) => !s.active);
      if (free.length < PER) return;
      const e = pillEdge(p.x, p.y);
      const tx = -e.ny, ty = e.nx;
      spawnWave(Math.atan2(p.y - pill.y, p.x - pill.x), 1.15, 4.2, 0.55);

      free.slice(0, PER).forEach((s, i) => {
        const off = (i - (PER - 1) / 2) * 24 + (Math.random() - 0.5) * 7;
        s.off = off;
        s.anchor = pillEdge(e.x + tx * off, e.y + ty * off, 4);
        s.grow = 0; s.growE = 0;
        s.delay = Math.abs(i - (PER - 1) / 2) * 0.022 + Math.random() * 0.022;
        s.active = s.pinned = true;
        s.pid = p.id;
        s.slot = i;
        s.grip = GRIP[i];
        if (i % 3 === 1)      { s.base = 4.4 + Math.random() * 1.3; s.tip = 0.56 + Math.random() * 0.24; }
        else if (i % 3 === 0) { s.base = 3.0 + Math.random() * 1.1; s.tip = 0.42 + Math.random() * 0.20; }
        else                  { s.base = 1.8 + Math.random() * 0.8; s.tip = 0.32 + Math.random() * 0.16; }
        s.slack = 1.03 + Math.pow(Math.random(), 1.55) * 0.28;
        s.sag = 0.06 + Math.random() * 0.28;
        s.wriggle = 0.025 + Math.random() * 0.055;
        s.phase = Math.random() * Math.PI * 2;
        s.curl = (Math.random() - 0.5) * 0.15;
        s.waveAmp = 0.045 + Math.random() * 0.095;
        s.waveSpeed = 3.4 + Math.random() * 3.0;
        s.breakAt = 2.6 + Math.random() * 1.15;
        s.seed = Math.random() * 100;
        s.gripA = Math.atan2(s.grip[1], s.grip[0]);
        s.gripR = Math.hypot(s.grip[0], s.grip[1]);
        const gx = p.x + s.grip[0], gy = p.y + s.grip[1];
        const len = Math.hypot(gx - s.anchor.x, gy - s.anchor.y) || 1;
        const ux = (gx - s.anchor.x) / len, uy = (gy - s.anchor.y) / len;
        s.pts.forEach((pt, j) => {
          pt.x = pt.px = pt.ox = pt.rx = s.anchor.x + ux * j * 0.7;
          pt.y = pt.py = pt.oy = pt.ry = s.anchor.y + uy * j * 0.7;
        });
        s.rest = 0.7;
        s.L0 = Math.max(72, len);
      });
      p.grabbed = true;
      p.grabT = 0;
    }

    function release(p, kick) {
      spawnWave(Math.atan2(p.y - pill.y, p.x - pill.x), 1.55 * kick, 4.8, 0.5);
      strands.forEach((s) => {
        if (s.pid !== p.id) return;
        if (s.pinned && s.active && s.grow > 0.45) {
          [0.48, 0.82].forEach((k) => {
            const pt = s.pts[Math.floor(k * (NP - 1))];
            drops.push({
              x: pt.x, y: pt.y,
              vx: (pt.x - pt.px) * 0.82 + (Math.random() - 0.5) * 2.0,
              vy: (pt.y - pt.py) * 0.82 - 1.0 - Math.random() * 1.8,
              r: 1.15 + Math.random() * 1.35, life: 0.92, grav: 0.34,
            });
          });
        }
        s.pinned = false;
        s.pid = null;
      });
      while (drops.length > 32) drops.shift();
      p.grabbed = false;
      p.needExit = true;
      wobKick = Math.max(wobKick, kick);
      wobT = 0;
    }

    function showCursor(e, down) {
      cursorEl.style.transform =
        `translate3d(${(e.clientX - 3).toFixed(1)}px, ${(e.clientY - 1.5).toFixed(1)}px, 0) scale(${down ? 0.88 : 1})`;
      cursorEl.classList.add("on");
      root.classList.add("custom-cursor");
    }

    function hideCursor() {
      cursorEl.classList.remove("on");
      root.classList.remove("custom-cursor");
    }

    function upsertPointer(e, down) {
      let p = pointers.get(e.pointerId);
      if (!p) {
        p = {
          id: e.pointerId, x: e.clientX, y: e.clientY, rx: e.clientX, ry: e.clientY, px: e.clientX, py: e.clientY,
          vx: 0, vy: 0, poolX: e.clientX, poolY: e.clientY,
          type: e.pointerType, down: false, grabbed: false, reach: 0, grabT: 0, cooldown: 0, needExit: false
        };
        pointers.set(e.pointerId, p);
      }
      p.px = p.rx; p.py = p.ry;
      p.rx = e.clientX; p.ry = e.clientY;
      p.vx = lerp(p.vx, p.rx - p.px, 0.3);
      p.vy = lerp(p.vy, p.ry - p.py, 0.3);
      p.type = e.pointerType;
      if (down !== undefined) p.down = down;
      if (p.type === "mouse") showCursor(e, p.down);

      const sp = Math.hypot(p.rx - p.px, p.ry - p.py);
      if (sp > 14 && pillDist(p.rx, p.ry) < 250 && drops.length < 28) {
        drops.push({
          x: p.rx + (Math.random() - 0.5) * 5,
          y: p.ry + (Math.random() - 0.5) * 5,
          vx: (p.px - p.rx) * 0.05 + (Math.random() - 0.5) * 0.7,
          vy: (p.py - p.ry) * 0.05 + (Math.random() - 0.5) * 0.7,
          r: 1.2 + Math.random() * 1.1, life: 0.65, grav: 0.08,
        });
      }
      return p;
    }

    addEventListener("pointermove", (e) => upsertPointer(e), { passive: true });
    addEventListener("pointerdown", (e) => upsertPointer(e, true), { passive: true });

    function endPointer(p) {
      if (!p) return;
      if (p.grabbed) release(p, 0.85);
      pointers.delete(p.id);
      if (p.type === "mouse") hideCursor();
    }

    addEventListener("pointerup", (e) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      if (p.type === "mouse") { p.down = false; showCursor(e, false); }
      else endPointer(p);
    });
    addEventListener("pointercancel", (e) => endPointer(pointers.get(e.pointerId)));
    document.documentElement.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") endPointer(pointers.get(e.pointerId));
    });
    addEventListener("mouseout", (e) => {
      if (!e.relatedTarget) pointers.forEach((p) => { if (p.type === "mouse") endPointer(p); });
    });

    function releaseAll(kick) {
      pressTarget = 0;
      pointers.forEach((p) => { if (p.grabbed) release(p, kick); });
      pointers.clear();
      hideCursor();
    }
    addEventListener("blur", () => releaseAll(0.6));
    document.addEventListener("visibilitychange", () => { if (document.hidden) releaseAll(0.6); });

    btn.addEventListener("pointerdown", () => {
      pressTarget = 1;
      spawnWave(0, 1.2, 5.2, 0.9);
      spawnWave(Math.PI, 1.2, 5.2, 0.9);
    });
    addEventListener("pointerup", () => { pressTarget = 0; });
    addEventListener("pointercancel", () => { pressTarget = 0; });
    btn.addEventListener("focus", () => setHint("focus", "Press Enter — unleash Doomsday"));
    btn.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) pressTarget = 1; });
    btn.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.key === " ") pressTarget = 0; });
    btn.addEventListener("blur", () => { pressTarget = 0; if (hintState === "focus") setHint("idle", HINT_IDLE); });

    btn.addEventListener("click", () => {
      pointers.forEach((p) => {
        if (p.grabbed) { release(p, 0.95); p.cooldown = performance.now() / 1000 + 0.45; }
      });
      wobKick = Math.max(wobKick, 0.9);
      wobT = 0;
      spawnWave(0, 1.9, 5.6, 0.75);
      spawnWave(Math.PI, 1.9, 5.6, 0.75);
      for (let i = 0; i < 12 && drops.length < 34; i++) {
        const a = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const e = pillEdge(pill.x + Math.cos(a) * 400, pill.y + Math.sin(a) * 400, -2);
        const spd = 1.7 + Math.random() * 2.1;
        drops.push({
          x: e.x, y: e.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.1,
          r: 1.2 + Math.random() * 1.4, life: 0.92, grav: 0.32,
        });
      }
      hintHoldUntil = performance.now() / 1000 + 1.6;
      setHint("letgo", "Broken free — approach again");
    });

    function stepRopes(t) {
      for (let si = 0; si < NS; si++) {
        const s = strands[si];
        if (!s.active) continue;
        const p = s.pid !== null ? pointers.get(s.pid) : null;
        const end = s.pts[NP - 1];
        const ga = s.gripA + Math.sin(t * 0.85 + s.phase) * 0.4 + Math.sin(t * 2.1 + s.phase * 2.1) * 0.09;
        const gr = s.gripR * (1 + 0.14 * Math.sin(t * 1.55 + s.phase));
        const gx = p ? lerp(s.anchor.x, p.x + Math.cos(ga) * gr, s.growE) : end.x;
        const gy = p ? lerp(s.anchor.y, p.y + Math.sin(ga) * gr, s.growE) : end.y;
        const D = Math.hypot(gx - s.anchor.x, gy - s.anchor.y);

        if (s.pinned && p) s.rest = lerp(s.rest, (D / (NP - 1)) * s.slack, 0.22);
        else s.rest *= 0.78;

        let axx = gx - s.anchor.x, axy = gy - s.anchor.y;
        const axLen = Math.hypot(axx, axy) || 1;
        axx /= axLen; axy /= axLen;
        const live = REDUCED ? 0.3 : 1;

        const dragX = p ? -clamp(p.vx * 0.028, -1.2, 1.2) : 0;
        const dragY = p ? -clamp(p.vy * 0.028, -1.2, 1.2) : 0;

        for (let j = 0; j < NP; j++) { s.pts[j].ox = s.pts[j].x; s.pts[j].oy = s.pts[j].y; }
        for (let j = 1; j < NP; j++) {
          const pt = s.pts[j];
          const k = j / (NP - 1);
          const midBell = Math.sin(Math.PI * k);
          const vx = (pt.x - pt.px) * 0.946, vy = (pt.y - pt.py) * 0.946;
          pt.px = pt.x; pt.py = pt.y;
          const wave = Math.sin(t * s.waveSpeed - j * 0.82 + s.phase)
                     * s.waveAmp * Math.sin(Math.PI * Math.min(k * 1.12, 1)) * live;
          const curlF = s.curl * k * k * live;
          const wr = Math.sin(t * 3.1 + j * 0.68 + s.phase) * s.wriggle * live;
          pt.x += vx - axy * (wave + curlF) + wr + dragX * midBell;
          pt.y += vy + axx * (wave + curlF) + s.sag * (0.35 + 0.65 * k) + wr + dragY * midBell;
        }

        // 5 iterations is lighter and super silky with NP = 12
        for (let it = 0; it < 5; it++) {
          s.pts[0].x = s.anchor.x;
          s.pts[0].y = s.anchor.y;
          if (s.pinned && p) { end.x = gx; end.y = gy; }
          if (it === 2) {
            for (let j = 1; j < NP - 1; j++) {
              const pt = s.pts[j], a = s.pts[j - 1], b = s.pts[j + 1];
              const stiff = 0.22 * (1 - j / (NP - 1)) + 0.05;
              pt.x += ((a.x + b.x) / 2 - pt.x) * stiff;
              pt.y += ((a.y + b.y) / 2 - pt.y) * stiff;
            }
          }
          const tipPinned = s.pinned && p;
          for (let j = 0; j < NP - 1; j++) {
            const a = s.pts[j], b = s.pts[j + 1];
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4;
            const diff = (d - s.rest) / d;
            let wa = 0.5, wb = 0.5;
            if (j === 0) { wa = 0; wb = 1; }
            else if (tipPinned && j === NP - 2) { wa = 1; wb = 0; }
            a.x += dx * diff * wa; a.y += dy * diff * wa;
            b.x -= dx * diff * wb; b.y -= dy * diff * wb;
          }
        }
        if (!s.pinned && s.rest < 0.25) s.active = false;
      }
    }

    const X = new Float32Array(NX * 4);
    const XR = new Float32Array(NX * 4);
    let xn = 0, activeSN = 0;

    function cap(ax, ay, bx, by, ra, rb, blendK = 5.0, bodyFlag = 0) {
      if (xn >= NX || (ra < 0.2 && rb < 0.2)) return;
      const o = xn * 4;
      X[o] = ax; X[o + 1] = ay; X[o + 2] = bx; X[o + 3] = by;
      XR[o] = ra; XR[o + 1] = rb; XR[o + 2] = blendK; XR[o + 3] = bodyFlag;
      xn++;
    }

    function limb(bx, by, ang, len, r0, r1, t, phase, segs, curl = 0.3, blendK = 4.2) {
      let px = bx, py = by, r = r0, a = ang;
      for (let k = 0; k < segs; k++) {
        const u = (k + 1) / segs;
        a = ang + curl * u * u + Math.sin(t * 2.8 + phase + u * 5.0) * 0.2 * u;
        const nx = px + Math.cos(a) * len / segs, ny = py + Math.sin(a) * len / segs;
        const pump = 1 + 0.22 * Math.sin(t * 6.0 - u * 8.0 + phase) * Math.sin(Math.PI * u);
        const nr = Math.max(0.28, (r1 + (r0 - r1) * Math.pow(1 - u, 0.72)) * pump);
        cap(px, py, nx, ny, r, nr, blendK, 0);
        px = nx; py = ny; r = nr;
      }
      return { x: px, y: py, ang: a };
    }

    function fluidBulges(p, t, amount) {
      const e = pillEdge(p.x, p.y, 5);
      const tx = -e.ny, ty = e.nx;
      const push = 7.5 * amount;
      for (let i = -1; i <= 1; i++) {
        const a = pillEdge(e.x + tx * i * 32, e.y + ty * i * 32, 5);
        const swell = (1 - Math.abs(i) * 0.32) * amount;
        const ext = push * (1 - Math.abs(i) * 0.35) * (1 + 0.08 * Math.sin(t * 2.8 + i * 1.8));
        cap(
          a.x - a.nx * 4, a.y - a.ny * 4,
          a.x + a.nx * ext, a.y + a.ny * ext,
          (6.8 + 2.2 * swell) * swell,
          (3.2 + 1.2 * swell) * swell,
          10.5, 1
        );
      }
    }

    function reachOut(p, t, amount) {
      fluidBulges(p, t, amount);
      const e = pillEdge(p.x, p.y, 6);
      const base = Math.atan2(e.ny, e.nx);
      const toM = Math.atan2(p.y - e.y, p.x - e.x);
      const ang = base + Math.atan2(Math.sin(toM - base), Math.cos(toM - base)) * 0.78;
      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      const len = Math.min(dist - 10, 148) * amount * (0.92 + 0.08 * Math.sin(t * 3 + p.id));
      if (len < 4) return;
      const tx = -e.ny, ty = e.nx;
      const FAN = 9; // cleaner, lighter fan
      for (let i = 0; i < FAN; i++) {
        const u = (i - (FAN - 1) / 2) / ((FAN - 1) / 2);
        const a = pillEdge(e.x + tx * u * 54, e.y + ty * u * 54, 6);
        const angI = ang + u * 0.48 + Math.sin(t * 2.2 + i * 1.7) * 0.05;
        const uneven = 0.44 + 0.56 * Math.abs(Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 4.7 + 1.3) * 0.5);
        const lenI = len * (1 - Math.abs(u) * 0.32) * uneven;
        const r0 = ((1 - Math.abs(u)) * 4.2 + 1.4) * amount + 0.55;
        const curlI = Math.sin(i * 2.63 + 0.7) * 0.9;
        const tip = limb(a.x, a.y, angI, lenI, r0, 0.32, t, i * 1.37 + p.id, 4, curlI, 3.8);
        if (lenI > 30) cap(tip.x, tip.y, tip.x + Math.cos(tip.ang) * 1.5, tip.y + Math.sin(tip.ang) * 1.5, 0.85 * amount, 0.65 * amount, 4.0, 0);
      }
    }

    function hairs(e, t, amount) {
      const count = 8, spread = 12, maxLen = 42;
      const tx = -e.ny, ty = e.nx;
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * spread;
        const a = pillEdge(e.x + tx * off, e.y + ty * off, 5);
        const ang = Math.atan2(a.ny, a.nx) + (i - (count - 1) / 2) * 0.08;
        const len = maxLen * amount * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.3 + 1)))
                  * (0.88 + 0.12 * Math.sin(t * 4 + i));
        limb(a.x, a.y, ang, len, 1.45 * Math.min(1, amount * 1.4), 0.30, t, i * 1.9, 3, Math.sin(i * 3.1) * 0.9, 3.6);
      }
    }

    const S = new Float32Array(NS * NP * 3), SB = new Float32Array(NS * 4);
    let time = 0, last = performance.now(), peekT = 2, ropeAcc = 0;
    let wasGrabbed = false;

    function update(dt) {
      time += dt;
      const f = dt * 60;
      const now = performance.now() / 1000;
      syncPill();

      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.travelled += w.speed * dt;
        w.amp *= Math.exp(-dt * 2.8);
        w.spread += dt * 0.3;
        if (w.amp < 0.04 || w.travelled > 4.0) waves.splice(i, 1);
      }

      let anyGrabbed = false, leanX = 0, leanY = 0, leanN = 0;
      let nearest = 1e9, nearP = null;

      pointers.forEach((p) => {
        // Ultra-fast low-pass filter removes mouse polling jitter with <8ms latency
        const pk = 1 - Math.exp(-dt * 42);
        p.x = lerp(p.x, p.rx, pk);
        p.y = lerp(p.y, p.ry, pk);
        p.vx *= Math.exp(-dt * 12);
        p.vy *= Math.exp(-dt * 12);
        p.poolX = lerp(p.poolX, p.x, 1 - Math.exp(-dt * 16));
        p.poolY = lerp(p.poolY, p.y, 1 - Math.exp(-dt * 16));

        const edge = pillDist(p.x, p.y);
        if (edge < nearest) { nearest = edge; nearP = p; }
        if (edge > GRAB + 40) p.needExit = false;
        if (!p.grabbed && !p.needExit && edge < GRAB && now > p.cooldown) grab(p);
        p.grabT = p.grabbed ? p.grabT + dt : 0;
        if (p.grabbed && edge > SNAP) release(p, 0.8);

        if (p.grabbed) {
          let holding = 0;
          strands.forEach((s) => {
            if (s.pid !== p.id || !s.pinned) return;
            const span = Math.hypot(s.pts[NP - 1].x - s.anchor.x, s.pts[NP - 1].y - s.anchor.y);
            if (s.grow >= 1 && span / s.L0 > s.breakAt) {
              spawnWave(Math.atan2(s.anchor.y - pill.y, s.anchor.x - pill.x), 1.25, 4.6, 0.42);
              [0.48, 0.80].forEach((kk) => {
                const pt = s.pts[Math.floor(kk * (NP - 1))];
                drops.push({
                  x: pt.x, y: pt.y,
                  vx: (pt.x - pt.px) * 0.72 + (Math.random() - 0.5) * 2.0,
                  vy: (pt.y - pt.py) * 0.72 - 0.8 - Math.random() * 1.6,
                  r: 1.05 + Math.random() * 1.35, life: 0.9, grav: 0.34,
                });
              });
              for (let j = Math.floor(NP / 2); j < NP; j++) {
                s.pts[j].px += (s.pts[j].x - s.anchor.x) * 0.068;
                s.pts[j].py += (s.pts[j].y - s.anchor.y) * 0.068;
              }
              s.pinned = false;
              s.pid = null;
              wobKick = Math.max(wobKick, 0.48);
              wobT = 0;
            } else holding++;
          });
          while (drops.length > 34) drops.shift();
          if (!holding) {
            p.grabbed = false;
            p.needExit = true;
            p.cooldown = now + 0.55;
            hintHoldUntil = now + 1.4;
            setHint("letgo", "Torn loose — approach again");
          }
        }

        p.reach = lerp(p.reach, p.grabbed ? 1 : smooth(SENSE, GRAB, edge), 1 - Math.exp(-dt * 11));
        if (p.grabbed) anyGrabbed = true;

        const dx = p.x - pill.homeX, dy = p.y - pill.homeY;
        const homeEdge = Math.hypot(Math.max(Math.abs(dx) - pill.half, 0), dy) - pill.r;
        const pull = smooth(ATTRACT, 0, homeEdge);
        if (pull > 0.01) {
          let tx = dx * 0.22 * pull, ty = dy * 0.22 * pull;
          const mag = Math.hypot(tx, ty), capM = 44;
          if (mag > 0.001) {
            const capped = capM * Math.tanh(mag / capM);
            tx *= capped / mag;
            ty *= capped / mag;
          }
          leanX += tx;
          leanY += ty;
          leanN++;
        }
      });

      if (anyGrabbed !== wasGrabbed) {
        document.body.classList.toggle("grabbed", anyGrabbed);
        wasGrabbed = anyGrabbed;
      }

      // Snappy, effortless spring
      const targetX = leanN ? leanX / leanN : 0, targetY = leanN ? leanY / leanN : 0;
      const steps = 2, h = dt / steps;
      for (let i = 0; i < steps; i++) {
        leanVel.x += ((targetX - lean.x) * 130 - leanVel.x * 16.0) * h;
        leanVel.y += ((targetY - lean.y) * 130 - leanVel.y * 16.0) * h;
        lean.x += leanVel.x * h;
        lean.y += leanVel.y * h;
      }
      tilt = lerp(tilt, clamp(lean.x * 0.044 + leanVel.x * 0.004, -3.2, 3.2), 1 - Math.exp(-dt * 9));
      btn.style.transform = `translate3d(${lean.x.toFixed(2)}px, ${lean.y.toFixed(2)}px, 0) rotate(${tilt.toFixed(3)}deg)`;
      syncPill();

      const glowTarget = anyGrabbed ? 1 : nearP ? smooth(430, 40, nearest) : 0;
      glow = lerp(glow, glowTarget, 1 - Math.exp(-dt * 5.5));
      if (nearP && nearest < 560) {
        const dx = nearP.x - pill.x, dy = nearP.y - pill.y, d = Math.hypot(dx, dy) || 1;
        const k = 1 - Math.exp(-dt * 4.5);
        light.x = lerp(light.x, dx / d, k);
        light.y = lerp(light.y, -dy / d, k);
      }
      press = lerp(press, pressTarget, 1 - Math.exp(-dt * 18));

      // Direct GPU transform on ambient shadow (zero :root CSS variable recalc!)
      ambientEl.style.transform =
        `translate3d(calc(-50% + ${(lean.x * 0.55).toFixed(1)}px), ${(-44 + lean.y * 0.35).toFixed(1)}px, 0) scaleX(${(1 + glow * 0.16).toFixed(3)})`;
      ambientEl.style.opacity = (0.72 + glow * 0.28).toFixed(3);

      if (now > hintHoldUntil) {
        if (anyGrabbed) setHint("grabbed", COARSE ? "Bound to Doom — drag slowly" : "Bound to Doom — pull away slowly");
        else if (document.activeElement === btn && pointers.size === 0) setHint("focus", "Press Enter — unleash Doomsday");
        else if (nearP && nearest < GRAB + 130) setHint("sensing", "Closer… it's reaching for you");
        else setHint("idle", HINT_IDLE);
      }

      const aEase = 1 - Math.exp(-dt * 15);
      let anyStrandActive = false;
      for (let i = 0; i < NS; i++) {
        const s = strands[i];
        if (!s.active) continue;
        anyStrandActive = true;
        const p = s.pid !== null ? pointers.get(s.pid) : null;
        if (s.pinned && !p) { s.pinned = false; s.pid = null; }
        if (s.pinned && p) {
          const e = pillEdge(p.x, p.y, 4);
          const t = pillEdge(e.x - e.ny * s.off, e.y + e.nx * s.off, 4);
          s.anchor.x = lerp(s.anchor.x, t.x, aEase);
          s.anchor.y = lerp(s.anchor.y, t.y, aEase);
          if (s.delay > 0) s.delay -= dt;
          else s.grow = Math.min(1, s.grow + dt / 0.36);
          const g = s.grow - 1;
          s.growE = 1 + 2.1 * g * g * g + 1.1 * g * g;
        } else {
          const t = pillEdge(s.anchor.x, s.anchor.y, 4);
          s.anchor.x = lerp(s.anchor.x, t.x, aEase);
          s.anchor.y = lerp(s.anchor.y, t.y, aEase);
        }
      }

      if (anyStrandActive) {
        ropeAcc = Math.min(ropeAcc + dt, 1 / 20);
        while (ropeAcc >= 1 / 60) { stepRopes(time); ropeAcc -= 1 / 60; }
      } else {
        ropeAcc = 0;
      }

      wobT += dt;
      wob = wobKick * Math.sin(wobT * 20) * Math.exp(-wobT * 4.0);
      if (wobT > 1.8) wobKick = 0;

      const ls = 1 - press * 0.035;
      label.style.transform =
        `translate3d(${(-lean.x * 0.07).toFixed(2)}px, ${(-lean.y * 0.07).toFixed(2)}px, 0) ` +
        `scale(${((1 + 0.045 * wob) * ls).toFixed(3)}, ${((1 - 0.045 * wob) * ls).toFixed(3)})`;

      const ropeAlpha = clamp(ropeAcc * 60, 0, 1);
      activeSN = 0;
      for (let i = 0; i < NS; i++) {
        const s = strands[i];
        if (!s.active) {
          SB[i * 4] = -1e5; SB[i * 4 + 1] = -1e5; SB[i * 4 + 2] = 0; SB[i * 4 + 3] = 0;
          continue;
        }
        activeSN = i + 1;
        let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
        if (s.pinned && s.grow <= 0) {
          SB[i * 4] = -1e5; SB[i * 4 + 1] = -1e5; SB[i * 4 + 2] = 0; SB[i * 4 + 3] = 0;
          continue;
        }
        const fade = s.pinned ? (0.3 + 0.7 * s.growE) : clamp(s.rest / 5, 0.15, 1);
        const span = Math.hypot(s.pts[NP - 1].x - s.anchor.x, s.pts[NP - 1].y - s.anchor.y);
        const stretch = s.pinned ? span / s.L0 : 1;
        const thick = clamp(1 / Math.sqrt(Math.max(stretch, 0.05)), 0.42, 1.6);
        s.tension = s.pinned ? clamp((stretch - 1) / 2.2, 0, 1) : 0;
        for (let j = 0; j < NP; j++) {
          const pt = s.pts[j];
          const rx = pt.rx = j === 0 ? s.anchor.x : lerp(pt.ox, pt.x, ropeAlpha);
          const ry = pt.ry = j === 0 ? s.anchor.y : lerp(pt.oy, pt.y, ropeAlpha);
          const k = j / (NP - 1);
          const mid = Math.sin(Math.PI * k);
          const rootBulge = 1 + 0.26 * Math.exp(-Math.pow((k - 0.10) / 0.12, 2));
          const pump = 1 + (REDUCED ? 0.03 : 0.12) * Math.sin(time * s.waveSpeed * 1.2 - k * 8.0 + s.phase * 3)
                     * Math.sin(Math.PI * Math.min(k * 1.15, 1));
          const neck = 1 - 0.38 * s.tension * Math.pow(mid, 1.45);
          let r = (s.tip + (s.base - s.tip) * Math.pow(1 - k, 0.72))
                * rootBulge * pump * neck;
          r *= lerp(1, thick, 0.3 + 0.7 * mid);
          if (j === NP - 1) r *= 0.65;
          else if (j === NP - 2) r *= 0.85;
          r = Math.max(r, s.pinned ? 0.48 : 0) * fade;
          const o = (i * NP + j) * 3;
          S[o] = rx; S[o + 1] = ry; S[o + 2] = r;
          if (rx - r < minX) minX = rx - r;
          if (rx + r > maxX) maxX = rx + r;
          if (ry - r < minY) minY = ry - r;
          if (ry + r > maxY) maxY = ry + r;
        }
        SB[i * 4] = (minX + maxX) * 0.5;
        SB[i * 4 + 1] = (minY + maxY) * 0.5;
        SB[i * 4 + 2] = Math.hypot(maxX - minX, maxY - minY) * 0.5 + 3;
        SB[i * 4 + 3] = s.pinned ? 1 + s.tension : 0;
      }

      xn = 0;

      pointers.forEach((p) => {
        if (!p.grabbed && p.reach > 0.06) reachOut(p, time, p.reach);
        if (p.grabbed) {
          if (p.grabT < 0.26) reachOut(p, time, (1 - p.grabT / 0.26) * 0.85);
          const swell = clamp(p.grabT / 0.28);

          const e = pillEdge(p.x, p.y, 1);
          cap(e.x - e.nx * 5, e.y - e.ny * 5, e.x + e.nx * 11, e.y + e.ny * 11, 10.5 * swell, 4.4 * swell, 11.5, 1);

          cap(p.x, p.y, p.poolX, p.poolY + 1, 4.1 * swell, 3.0 * swell, 6.2, 2);
          cap(p.x + Math.sin(time * 2.7) * 3, p.y + Math.cos(time * 2.3) * 3,
              p.poolX - Math.sin(time * 2.1) * 2, p.poolY + 2, 2.3 * swell, 1.7 * swell, 5.0, 2);

          const mine = strands.filter((s) => s.pid === p.id && s.pinned).sort((a, b) => a.slot - b.slot);

          mine.forEach((s) => {
            if (s.grow < 0.15) return;
            cap(s.pts[0].rx, s.pts[0].ry, s.pts[2].rx, s.pts[2].ry,
                s.base * 1.12 * s.growE, s.base * 0.74 * s.growE, 8.8, 1);
          });

          // Sliding Plateau-Rayleigh liquid beads (locked to interpolated strand coords)
          mine.forEach((s, idx) => {
            if (s.grow < 0.7 || idx % 2 !== 0) return;
            const u = (time * (0.32 + (idx % 3) * 0.08) + s.phase) % 0.76 + 0.12;
            const fi = u * (NP - 1);
            const j0 = Math.floor(fi), j1 = Math.min(NP - 1, j0 + 1);
            const fr = fi - j0;
            const bx = lerp(s.pts[j0].rx, s.pts[j1].rx, fr);
            const by = lerp(s.pts[j0].ry, s.pts[j1].ry, fr);
            const beadR = (1.1 + 0.75 * (1 - u)) * (0.75 + 0.3 * s.tension);
            cap(bx, by, bx + 0.3, by + 0.7, beadR, beadR * 0.85, 3.8, 2);
          });

          // Delicate sagging catenary webs (locked to interpolated strand coords)
          for (let i = 0; i < mine.length - 1; i += 2) {
            if (mine[i].grow < 0.7 || mine[i + 1].grow < 0.7) continue;
            const j = 5;
            const a = mine[i].pts[j], b = mine[i + 1].pts[j];
            const dist = Math.hypot(b.rx - a.rx, b.ry - a.ry);
            if (dist > 96) continue;
            const mr = clamp(22 / Math.max(dist, 1), 0.22, 0.68);
            const mx = (a.rx + b.rx) * 0.5;
            const my = (a.ry + b.ry) * 0.5 + Math.min(dist * 0.14, 10);
            cap(a.rx, a.ry, mx, my, mr * 1.1, mr * 0.75, 3.4, 0);
            cap(mx, my, b.rx, b.ry, mr * 0.75, mr * 1.1, 3.4, 0);
          }

          // Fine branching offshoots (locked to interpolated strand coords)
          mine.forEach((s, i) => {
            if (s.grow < 0.55) return;
            const span = Math.hypot(s.pts[NP - 1].rx - s.anchor.x, s.pts[NP - 1].ry - s.anchor.y);
            const scale = clamp(span / 190, 0.4, 1.1);
            const j = i % 2 === 0 ? 4 : 7;
            const pt = s.pts[j], nxt = s.pts[j + 1];
            const dir = Math.atan2(nxt.ry - pt.ry, nxt.rx - pt.rx);
            const side = i % 2 === 0 ? 1 : -1;
            const blen = (16 + ((i * 7) % 16)) * scale;
            const tipEnd = limb(pt.rx, pt.ry, dir + side * 0.78, blen, 1.25, 0.26,
                                time, i * 1.9, 3, side * 1.1, 3.2);
            if (i % 3 !== 2) {
              limb(tipEnd.x, tipEnd.y, tipEnd.ang + side * 0.52, blen * 0.42,
                   0.58, 0.22, time, i * 2.7, 2, side * 1.25, 3.0);
            }
            if (i % 2 === 1 && s.grow > 0.85) {
              const a = s.pts[NP - 3], e2 = s.pts[NP - 1];
              const dir2 = Math.atan2(e2.ry - a.ry, e2.rx - a.rx);
              limb(e2.rx, e2.ry, dir2 + side * 0.35, 13, 1.0, 0.28, time, i * 1.3, 2, side * 1.6, 3.6);
            }
          });

          if (p.type === "mouse") {
            const w1 = Math.sin(time * 5) * 0.7, w2 = Math.sin(time * 4.3 + 1) * 0.7;
            cap(p.x - 2.5, p.y + 10 + w1 * 0.6, p.x + 9, p.y + 13 - w1 * 0.6, 1.3, 1.0, 4.5, 0);
            cap(p.x + 7.5, p.y + 21.5, p.x + 13.5, p.y + 23.5 + w2 * 0.5, 1.15, 0.85, 4.5, 0);
          }
        }
      });

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += d.grav * f;
        d.vx *= Math.pow(0.992, f);
        d.x += d.vx * f;
        d.y += d.vy * f;
        d.life -= dt * 0.98;
        if (d.life <= 0 || d.y > H + 30) { drops.splice(i, 1); continue; }
        cap(d.x - d.vx * 1.35, d.y - d.vy * 1.35, d.x, d.y, d.r * 0.48 * d.life, d.r * d.life, 5.2, 2);
      }

      if (!REDUCED && !anyGrabbed && glow < 0.28) {
        if (!drip.active) {
          drip.cooldown -= dt;
          if (drip.cooldown <= 0) {
            drip.active = true;
            drip.phase = 0;
            drip.xOff = (Math.random() - 0.5) * pill.half * 1.3;
            drip.rad = 2.0 + Math.random() * 0.85;
          }
        } else {
          drip.phase += dt / 1.85;
          const tD = clamp(drip.phase);
          const sag = Math.pow(tD, 2.3) * 26;
          const bx = pill.x + drip.xOff;
          const by = pill.y + pill.r - 2;
          const neckR = lerp(drip.rad * 1.1, 0.34, Math.pow(tD, 0.85));
          const dropR = drip.rad * (0.45 + 0.65 * Math.sin(tD * Math.PI * 0.5));
          cap(bx, by - 3, bx, by + sag * 0.55, drip.rad * 1.3 * (1 - tD * 0.35), neckR, 7.0, 1);
          cap(bx, by + sag * 0.5, bx, by + sag, neckR, dropR, 4.8, 2);
          if (drip.phase >= 1) {
            drops.push({
              x: bx, y: by + sag,
              vx: (Math.random() - 0.5) * 0.22, vy: 0.9,
              r: dropR, life: 1.25, grav: 0.24,
            });
            spawnWave(Math.PI * 0.5 - drip.xOff / (pill.half + pill.r) * 0.6, 1.1, 3.8, 0.38);
            drip.active = false;
            drip.cooldown = 3.4 + Math.random() * 2.4;
          }
        }
      } else {
        drip.active = false;
      }

      peekT += dt;
      if (!REDUCED && !anyGrabbed && pointers.size === 0) {
        const k = Math.sin(clamp((peekT % 3.8) / 1.9) * Math.PI);
        if (k > 0.01) {
          const u = Math.floor(peekT / 3.8);
          const ang = -Math.PI / 2 + Math.sin(u * 12.9898) * 1.2;
          hairs(pillEdge(pill.x + Math.cos(ang) * 300, pill.y + Math.sin(ang) * 300), time, k * 0.85);
        }
      }
    }

    function render() {
      if (!gl) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uC, pill.x, pill.y);
      gl.uniform2f(U.uHalf, pill.half, pill.r);
      gl.uniform2f(U.uLight, light.x, light.y);
      gl.uniform2f(U.uVel, leanVel.x, leanVel.y);
      gl.uniform1f(U.uDpr, DPR);
      gl.uniform1f(U.uTime, time);
      gl.uniform1f(U.uWob, wob);
      gl.uniform1f(U.uBreath, REDUCED ? 0 : Math.sin(time * 1.45));
      gl.uniform1f(U.uPress, press);
      gl.uniform1f(U.uGlow, glow);

      const wn = Math.min(waves.length, MAX_WAVES);
      gl.uniform1i(U.uWaveN, wn);
      if (wn > 0) {
        for (let i = 0; i < wn; i++) {
          const w = waves[i];
          waveBuf[i * 4] = w.angle;
          waveBuf[i * 4 + 1] = w.amp;
          waveBuf[i * 4 + 2] = w.travelled;
          waveBuf[i * 4 + 3] = w.spread;
        }
        gl.uniform4fv(U.uWaves, waveBuf);
      }

      // Pack only active strands & capsules into dataBuf
      for (let i = 0; i < activeSN * NP; i++) {
        dataBuf[i * 4] = S[i * 3];
        dataBuf[i * 4 + 1] = S[i * 3 + 1];
        dataBuf[i * 4 + 2] = S[i * 3 + 2];
        dataBuf[i * 4 + 3] = 0;
      }
      if (activeSN > 0) dataBuf.set(SB.subarray(0, activeSN * 4), NS * NP * 4);
      if (xn > 0) {
        dataBuf.set(X.subarray(0, xn * 4), (NS * NP + NS) * 4);
        dataBuf.set(XR.subarray(0, xn * 4), (NS * NP + NS + NX) * 4);
      }

      gl.bindTexture(gl.TEXTURE_2D, dataTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, DATA_W, 1, gl.RGBA, gl.FLOAT, dataBuf);
      gl.uniform1i(U.uSN, activeSN);
      gl.uniform1i(U.uXN, xn);

      let x0 = pill.x - pill.half - pill.r, x1 = pill.x + pill.half + pill.r;
      let y0 = pill.y - pill.r, y1 = pill.y + pill.r;
      for (let i = 0; i < activeSN; i++) {
        const br = SB[i * 4 + 2];
        if (br > 0) {
          const bx = SB[i * 4], by = SB[i * 4 + 1];
          if (bx - br < x0) x0 = bx - br;
          if (bx + br > x1) x1 = bx + br;
          if (by - br < y0) y0 = by - br;
          if (by + br > y1) y1 = by + br;
        }
      }
      for (let i = 0; i < xn; i++) {
        const o = i * 4;
        const r = Math.max(XR[o], XR[o + 1]) + XR[o + 2];
        const ax = X[o], ay = X[o + 1], bx = X[o + 2], by = X[o + 3];
        if (ax - r < x0) x0 = ax - r; if (bx - r < x0) x0 = bx - r;
        if (ax + r > x1) x1 = ax + r; if (bx + r > x1) x1 = bx + r;
        if (ay - r < y0) y0 = ay - r; if (by - r < y0) y0 = by - r;
        if (ay + r > y1) y1 = ay + r; if (by + r > y1) y1 = by + r;
      }
      gl.uniform4f(U.uBox, x0 - 30, y0 - 30, x1 + 46, y1 + 48);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    let frameEMA = 16, smoothDt = 1 / 60, adaptT = 0;
    function loop(now) {
      const raw = now - last;
      last = now;
      const clampedDt = Math.min(Math.max(raw / 1000, 1 / 240), 1 / 24);
      smoothDt = lerp(smoothDt, clampedDt, 0.35);
      frameEMA = lerp(frameEMA, Math.min(raw, 80), 0.05);
      adaptT += smoothDt;
      if (adaptT > 1.5) {
        adaptT = 0;
        if (frameEMA > 21.5 && DPR > 0.75) { DPR = Math.max(0.75, DPR - 0.12); applySize(); }
        else if (frameEMA < 11.5 && DPR < MAX_DPR) { DPR = Math.min(MAX_DPR, DPR + 0.08); applySize(); }
      }
      update(smoothDt);
      render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  

// ✍ 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂 — Made by Abin Abraham (github.com/abin41)
