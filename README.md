# Button and Animations

**Made by Abin Abraham** · 𝒜𝒷𝒾𝓃 𝒜𝒷𝓇𝒶𝒽𝒶𝓂 · [github.com/abin41](https://github.com/abin41)

<p align="center">
  <img src="signature.svg" alt="Abin Abraham signature" width="220" />
</p>

Living buttons, smoked-glass micro-animations and real WebGL liquid glass components, built with plain HTML, CSS and JavaScript. No dependencies, no build step — open any folder's `index.html` and it runs.

## Buttons

Two fluid, living buttons built with WebGL2. Move closer and the tendrils sense you, reach out, and grab on — pull away and they stretch, snap one by one, and let go.

| Button | Live demo |
| --- | --- |
| 🖤 Venom Button | https://abin41.github.io/Button-and-animations/venom/ |
| 💚 Doomsday Button | https://abin41.github.io/Button-and-animations/dooms-button/ |

- **Venom Button** — a realistic fluid symbiote button, glossy wet-black body on a light stage.
- **Doomsday Button** — a liquid metal & arcane emerald variant, dark stage with a glowing emerald aura.
- Tendrils follow your cursor or fingers and connect slowly, one by one; full multi-touch support.
- Optimized to stay smooth: rendering is limited to the button/tendril area, and detail scales down as more fingers hold on.

## Animations — QUARTZ

QUARTZ is a set of 9 smoked optical glass micro-interactions. Liquid glass pills morph, fuse and unfurl on a 2D signed-distance-field engine (smooth-minimum blending + Marching Squares contour tracing), drawn on canvas as zero-dependency Web Components.

**[▶ Live showcase — all 9 together](https://abin41.github.io/Button-and-animations/animations/)**

| Component | What it does |
| --- | --- |
| Notification Stack | One alert pill unfurls into 3 stacked glass cards |
| Color Pipette | Absorbs a colour droplet into the pill |
| Focus Hourglass | Focus timer with liquid draining between chambers |
| Liquid Dial | A dial that melts and reforms as you turn it |
| Filter Fusion | Filter pills fuse together like liquid |
| AI Singularity | AI thinking loader collapsing into a singularity |
| MagSafe Charge | Charging pill with a liquid fill |
| Vinyl Sleeve | Record sliding out of its sleeve |
| Command Sheet | ⌘K command palette unfurling from a pill |

All 9 components preview together in one self-contained page: `animations/index.html`. Each component's source also lives in its own folder under `animations/`, and the shared engine and module versions are in `animations/components/` — drop a component into any page:

```html
<script type="module" src="./animations/components/stack.js"></script>
<pill-stack></pill-stack>
```

Click a pill to trigger it, or call `play()` / `reset()` on the element. Set `--stage-bg` to match your page background.

## Crystal — Real WebGL Liquid Glass

CRYSTAL is a set of 16 interactive liquid glass components (8 tactile + 8 Web UI) rendered with real WebGL Snell ray-traced refraction through the `<liquid-glass>` element — zero CSS `backdrop-filter: blur()`, crystal-clear interiors at 60 FPS.

**[▶ Live showcase — all 16 together](https://abin41.github.io/Button-and-animations/crystal/)**

| Component | Type | Folder |
| --- | --- | --- |
| Optical Loupe | Tactile | `crystal/loupe/` |
| Live Switch | Tactile | `crystal/liveswitch/` |
| AirDrop Beam | Tactile | `crystal/airdrop/` |
| Vault Tumbler | Tactile | `crystal/vault/` |
| Liquid Compass | Tactile | `crystal/compass/` |
| Cloud Drop | Tactile | `crystal/upload/` |
| Radial Orbit | Tactile | `crystal/radial/` |
| Elastic Rewind | Tactile | `crystal/undo/` |
| Magnetic Dock Nav | Web UI | `crystal/navbar/` |
| Liquid Select | Web UI | `crystal/dropdown/` |
| Range Scrubber | Web UI | `crystal/slider/` |
| Rolling Stepper | Web UI | `crystal/stepper/` |
| Glass Spotlight | Web UI | `crystal/spotlight/` |
| Card Stack | Web UI | `crystal/stack/` |
| Orb Input Submit | Web UI | `crystal/input/` |
| Deploy Confirm | Web UI | `crystal/toast/` |

All 16 preview together in one self-contained page: `crystal/index.html` — a simple grid of live, tappable component demos with Play All / Reset. Each component's source lives in its own folder under `crystal/`, with the shared engine in `crystal/lib/liquid-glass.js`, gallery code in `crystal/kit.js` + `crystal/catalog.js`, and the AI prompts in `crystal/PROMPTS.md`. Drop the glass into any page:

```html
<script type="module" src="./crystal/lib/liquid-glass.js"></script>
<liquid-glass backdrop="./backdrops/velvet.webp" dim="0.28" sheen="0.82">
  <button glass>Glass</button>
</liquid-glass>
```

Tune each surface with `--glass-*` tokens (`--glass-dome`, `--glass-ior`, `--glass-frost`, `--glass-chroma`, …). Keep `--glass-frost: 0` for crystal clarity.


## Run locally

Open any `index.html` in a browser, or serve the repo:

```bash
npx serve .
```

Then visit `/venom/`, `/dooms-button/`, `/animations/` or `/crystal/`.

## Project structure

```text
Button-and-animations/
├── venom/                  # Venom Button (index.html, style.css, script.js)
├── dooms-button/           # Doomsday Button (index.html, style.css, script.js)
├── animations/             # QUARTZ smoked-glass micro-interactions
│   ├── index.html          # Full preview — all 9 components in one HTML file
│   ├── components/         # Web Component modules + goo-engine.js
│   ├── notification-stack/ # Each component's source
│   ├── color-pipette/
│   ├── focus-hourglass/
│   ├── liquid-dial/
│   ├── filter-fusion/
│   ├── ai-singularity/
│   ├── magsafe-charge/
│   ├── vinyl-sleeve/
│   └── command-sheet/
├── crystal/                # CRYSTAL real WebGL liquid glass components
│   ├── index.html          # Full preview — all 16 components in one HTML file
│   ├── lib/liquid-glass.js # <liquid-glass> WebGL refraction engine
│   ├── kit.js              # Gallery + interactions
│   ├── catalog.js          # Component code/prompt catalog
│   ├── PROMPTS.md          # Master optical prompt + 16 AI prompts
│   ├── loupe/              # Each component's source (16 folders)
│   ├── liveswitch/  airdrop/  vault/  compass/  upload/
│   ├── radial/  undo/  navbar/  dropdown/  slider/
│   └── stepper/  spotlight/  stack/  input/  toast/
├── signature.svg
├── LICENSE
└── README.md
```

## Made by Abin Abraham

<p align="center">
  <img src="signature.svg" alt="Abin Abraham signature" width="260" />
</p>

<p align="center">
  <a href="https://github.com/abin41">github.com/abin41</a>
</p>

## License

MIT License — see [LICENSE](LICENSE).
