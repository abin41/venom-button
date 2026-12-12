# Button and Animations

Living buttons and smoked-glass micro-animations, built with plain HTML, CSS and JavaScript. No dependencies, no build step — open any folder's `index.html` and it runs.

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

## Run locally

Open any `index.html` in a browser, or serve the repo:

```bash
npx serve .
```

Then visit `/venom/`, `/dooms-button/` or `/animations/`.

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
