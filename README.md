# A New Chapter — Welcome 2027

A cinematic, adaptive 3D opening experience for the arrival of 2027. P0 establishes the visual and technical standard with a single scene: **The Awakening**.

## P0 scope

- Vite + Vanilla JavaScript ES modules.
- One shared Three.js `WebGLRenderer` for the application lifecycle.
- A cinematic perspective camera with a restrained opening dolly-in and subtle pointer parallax.
- A scene manager and a dedicated opening scene controller.
- Procedural cosmic background, layered starfield, atmospheric particles, and a multi-ring Golden Energy Portal.
- GSAP-driven opening sequence and portal activation interaction.
- Device-local clock with a 24-hour time display, localized date, and the IANA time-zone name detected through `Intl.DateTimeFormat`.
- Three adaptive quality profiles with frame-time sampling and hysteresis.
- Reduced-motion support, visibility-aware rendering, resize handling, and a non-WebGL fallback.
- GitHub Pages build/deploy workflow.

The P0 clock intentionally reflects the visitor's device time zone. The future New Year countdown target (1 January 2027, 00:00 WIB) belongs to a later phase and is not conflated with local time.

## Requirements

- Node.js 22.12 or newer.
- npm 10 or newer.
- A browser with WebGL 2 support for the full 3D experience.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Architecture

```text
src/
├── main.js
├── config/
│   └── settings.js
├── core/
│   ├── application.js
│   ├── renderer.js
│   ├── scene-manager.js
│   ├── camera-manager.js
│   └── timeline-manager.js
├── scenes/
│   └── awakening.js
├── objects/
│   └── portal.js
├── engines/
│   └── particle-engine.js
├── systems/
│   ├── local-clock.js
│   ├── adaptive-quality.js
│   └── input-manager.js
└── styles/
    ├── main.css
    ├── typography.css
    └── responsive.css
```

`Application` owns the single renderer, scene manager, camera, timeline, clock, quality monitor, input and browser lifecycle. Scene changes are designed to reuse the same renderer. Scene-owned GPU resources are disposed by their controllers.

## Adaptive quality

| Profile | DPR cap | Atmosphere particles | Bloom |
|---|---:|---:|---|
| HIGH | 2 | 1,500 | Full |
| BALANCED | 1.5 | 600 | Reduced |
| PERFORMANCE | 1 | 200 | Off |

The initial profile uses a conservative browser/device hint. Runtime changes are based on observed frame time, with a cooldown to avoid quality oscillation. These are starting budgets, not performance guarantees.

## GitHub Pages

The Vite `base` path is configured as `/Tahun-baru/` in GitHub Actions. A push to `main` runs the workflow in `.github/workflows/deploy.yml` and publishes `dist/` through GitHub Pages.

After the first workflow run, confirm that **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**. The expected project URL is:

`https://gilang-ananda-putra.github.io/Tahun-baru/`

## P0 boundaries

P0 intentionally contains only the opening scene. It does not include the other six scenes, the WIB countdown, sound design, analytics, or a content-management layer. Those belong to later phases after this foundation is validated.
