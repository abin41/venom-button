# Venom Button

A realistic fluid symbiote button built with WebGL2. Move closer and the tendrils sense you, reach out, and grab on — pull away and they stretch, snap one by one, and let go.

**Live demo:** https://abin41.github.io/venom-button/venom/

## Features

- Glossy wet-black symbiote body with organic edge and moving specular highlights
- Tendrils that follow your cursor or fingers and connect slowly, one by one
- Full multi-touch support — several fingers at once, each with its own tendrils
- Fluid droplets, web membrane, and stretch-and-snap release
- Optimized to stay smooth: rendering is limited to the button/tendril area, and detail and resolution scale down automatically as more fingers hold on

## Run locally

Open `venom/index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Files

| File | Purpose |
| --- | --- |
| `venom/index.html` | Page markup |
| `venom/style.css` | Stage, button label, hint, and cursor styling |
| `venom/script.js` | WebGL2 SDF rendering, tendril physics, and pointer handling |

## Doomsday Button

Liquid metal & arcane emerald variant, in the `dooms-button/` folder.

**Live demo:** https://abin41.github.io/venom-button/dooms-button/

| File | Purpose |
| --- | --- |
| `dooms-button/index.html` | Page markup |
| `dooms-button/style.css` | Stage, button label, hint, and cursor styling |
| `dooms-button/script.js` | WebGL2 SDF rendering, tendril physics, and pointer handling |

## Made by Abin Abraham

<p align="center">
  <img src="signature.svg" alt="Abin Abraham signature" width="260" />
</p>

<p align="center">
  <a href="https://github.com/abin41">github.com/abin41</a>
</p>

## License

MIT License — see [LICENSE](LICENSE).
