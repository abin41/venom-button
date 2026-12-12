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

| Component | What it does | Live demo |
| --- | --- | --- |
| Notification Stack | One alert pill unfurls into 3 stacked glass cards | [Open](https://abin41.github.io/Button-and-animations/animations/notification-stack/) |
| Color Pipette | Absorbs a colour droplet into the pill | [Open](https://abin41.github.io/Button-and-animations/animations/color-pipette/) |
| Focus Hourglass | Focus timer with liquid draining between chambers | [Open](https://abin41.github.io/Button-and-animations/animations/focus-hourglass/) |
| Liquid Dial | A dial that melts and reforms as you turn it | [Open](https://abin41.github.io/Button-and-animations/animations/liquid-dial/) |
| Filter Fusion | Filter pills fuse together like liquid | [Open](https://abin41.github.io/Button-and-animations/animations/filter-fusion/) |
| AI Singularity | AI thinking loader collapsing into a singularity | [Open](https://abin41.github.io/Button-and-animations/animations/ai-singularity/) |
| MagSafe Charge | Charging pill with a liquid fill | [Open](https://abin41.github.io/Button-and-animations/animations/magsafe-charge/) |
| Vinyl Sleeve | Record sliding out of its sleeve | [Open](https://abin41.github.io/Button-and-animations/animations/vinyl-sleeve/) |
| Command Sheet | ⌘K command palette unfurling from a pill | [Open](https://abin41.github.io/Button-and-animations/animations/command-sheet/) |

Each component also lives in its own folder under `animations/` with a standalone `index.html` (self-contained, works offline) and its component source. The shared engine and module versions are in `animations/components/` — drop a component into any page:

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
│   ├── index.html          # Showcase — all 9 components
│   ├── components/         # Web Component modules + goo-engine.js
│   ├── notification-stack/ # Each component: standalone index.html + source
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
