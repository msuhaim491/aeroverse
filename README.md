# AeroVerse ✈

[Launch the interactive gallery](https://msuhaim491.github.io/aeroverse/)

![Stratos above the clouds](desktop.jpg)

Explore a long-range airliner, executive jet and regional turboprop. Drag or use the arrow keys on the aircraft to orbit. Open Anatomy to focus on an engine, wing or tail. Audio is opt-in.

## Try it

Select Stratos in Flight Lab. Set 1,500 km and calm wind for 1h 43m. Add a 120 km/h headwind for 2h 00m. The calculator divides distance by ground speed and compares the route against nominal range. The aircraft and figures are fictional. This is an educational demo only.

## Run and test

Open `index.html` directly in a modern browser. The page contains all assets and works offline. WebGL 2 enables rotation. Unsupported devices get static previews.

With Node.js 22 or newer, run the following in the project directory.

```sh
npm ci
node build.cjs
node --test flight.test.mjs
```

For optional browser checks with Chrome installed, run `npm install --no-save playwright-core@1.56.1` followed by `node smoke.cjs`.

## How it works

- **model.js** builds the aircraft from circular fuselage sections, tapered wing profiles and individual spinning blades.
- **main.js** controls the Three.js camera, pointer input, motion preferences and Web Audio engine hum. Rendering pauses outside the viewport.
- **flight.mjs** keeps the time estimates independent of rendering. Tests cover 25,437 combinations of slider positions across all three aircraft.
- **template.html** and **build.cjs** produce the standalone page with embedded WebP assets and the Three.js license.
- **sky.py** optionally regenerates the sky using NumPy and Pillow. The three numbered images are fallback renders.

Built with JavaScript, Three.js, Web Audio and esbuild.
