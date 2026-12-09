# Venom Button

Two fluid, living buttons built with WebGL2. Move closer and the tendrils sense you, reach out, and grab on — pull away and they stretch, snap one by one, and let go.

| Button | Live demo |
| --- | --- |
| 🖤 Venom Button | https://abin41.github.io/venom-button/venom/ |
| 💚 Doomsday Button | https://abin41.github.io/venom-button/dooms-button/ |

## Venom Button

A realistic fluid symbiote button — glossy wet-black body on a light stage.

## Doomsday Button

A liquid metal & arcane emerald variant — dark stage with a glowing emerald aura.

## Features

- Organic fluid body with moving specular highlights
- Tendrils that follow your cursor or fingers and connect slowly, one by one
- Full multi-touch support — several fingers at once, each with its own tendrils
- Fluid droplets, web membrane, and stretch-and-snap release
- Optimized to stay smooth: rendering is limited to the button/tendril area, and detail and resolution scale down automatically as more fingers hold on

## Tech

- HTML, CSS, JavaScript
- WebGL2 SDF rendering with verlet-rope tendril physics
- No dependencies, no build step

## Run locally

Open `venom/index.html` or `dooms-button/index.html` in a browser, or serve the repo:

```bash
npx serve .
```

Then visit `/venom/` or `/dooms-button/`.

## Project structure

```text
venom-button/
├── venom/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── dooms-button/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── signature.svg
├── LICENSE
└── README.md
```

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `style.css` | Stage, button label, hint, and cursor styling |
| `script.js` | WebGL2 SDF rendering, tendril physics, and pointer handling |

## Made by Abin Abraham

<p align="center">
  <img src="signature.svg" alt="Abin Abraham signature" width="260" />
</p>

<p align="center">
  <a href="https://github.com/abin41">github.com/abin41</a>
</p>

## License

MIT License — see [LICENSE](LICENSE).
