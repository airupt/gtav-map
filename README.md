# GTA V Map

A full-screen 3D map of Los Santos and Blaine County that runs in the browser, with streamed detail, time of day, weather, shadows and night lights.

Site: https://gtav-map.airupt.dev

![Overview of the whole map](docs/screenshots/overview.jpg)

| | |
|---|---|
| ![Los Santos](docs/screenshots/los-santos.jpg) | ![Downtown Los Santos](docs/screenshots/downtown.jpg) |
| ![Vinewood Hills](docs/screenshots/vinewood-hills.jpg) | ![Mount Chiliad](docs/screenshots/mount-chiliad.jpg) |
| ![Alamo Sea and Sandy Shores](docs/screenshots/alamo-sea.jpg) | ![Trees and plants in Vinewood Hills](docs/screenshots/trees.jpg) |
| ![Downtown at 17:30, with shadows](docs/screenshots/evening.jpg) | ![Downtown at night](docs/screenshots/night-downtown.jpg) |
| ![Los Santos at night](docs/screenshots/night.jpg) | |

## Features

- Streams the map as a quadtree of tiles at four levels of detail, plus props close to the camera. A tile is replaced by its children only once all of them have loaded.
- Lights every level the same way for any time of day and weather: sun, moon, ambient light, fog and tone mapping.
- Sun shadows that follow the view.
- Tree cards in the distance and instanced 3D plants within about 240 m.
- Glowing windows, signs and light sources at night.
- Ocean and inland water.
- Keeps the view in the URL, so a link opens the same spot.
- Frees tiles out of view once the estimated GPU memory passes about 1.2 GB.

## Navigation

| Action | Mouse | Touch |
|---|---|---|
| Pan | Left drag | One finger |
| Rotate and tilt | Right drag | Two-finger rotate |
| Zoom | Scroll wheel, towards the cursor | Pinch |

The URL hash holds the view as `#camX,camY,camZ,targetX,targetY,targetZ`.

## Options

| Query parameter | Default | Meaning |
|---|---|---|
| `time` | `13.5` | Time of day, as hours (`17.5`) or `HH:MM` (`22:00`) |
| `weather` | `EXTRASUNNY` | A weather from `timecycle.json`, such as `CLEAR`, `CLOUDS`, `OVERCAST`, `FOGGY`, `RAIN` |
| `shadows` | on | `shadows=0` turns sun shadows off |
| `data` | `https://cdn.airupt.dev/gtav/map/v5/` | URL of the map data |

Example: `/?time=22:00#-1400,1900,2600,-150,0,300` shows Los Santos at night.

## Map data

The viewer loads the map data from `?data=`, otherwise the `VITE_MAP_URL` build variable, otherwise `https://cdn.airupt.dev/gtav/map/v5/`. The data host must send `Access-Control-Allow-Origin` for the viewer's origin. File names other than `manifest.json` carry a content hash, so every file except the manifest can be cached indefinitely.

```
manifest.json            levels, tiles, bounds and file byte ranges
water.json               inland water as flat quads: [x0, y0, x1, y1, z]
slod2/  slod1/           GTN1 tiles (gzip) with tree cards and a *.a0.ktx2 texture atlas
near/   hd/              GTN1 tiles (gzip) with *.a0.ktx2 / *.a1.ktx2 texture atlases
objects/                 GTN1 prop tiles (gzip) with their atlases
plants/plants.json       plant variants
plants/models/           GTP1 plant models (gzip) with a KTX2 texture
timecycle.json           lighting key frames per weather
lights.bin               light sources, 16 bytes each: x, y, z, rgba
```

Coordinates are GTA world space in metres, Z up. The viewer uses three.js axes `(x, z, -y)`.

## Running locally

Requires Node.js 22.19 or newer.

```bash
npm install
npm run dev
```

`npm install` copies the Basis (KTX2) and Draco decoders from three.js into `public/decoders/`. `npm run build` writes the static site to `dist/`.

## Deploying

The site is served by Cloudflare Workers static assets at `gtav-map.airupt.dev`, configured in `wrangler.json`.

```bash
npx wrangler login
npm run deploy
```

## Project structure

```
src/
  main.js        entry point
  app.js         sets up the renderer, view, scene, streaming and render loop
  core/          URL options, renderer, camera and controls, URL hash, render loop
  lighting/      timecycle evaluation, shared uniforms, fallback lighting
  shaders/       GLSL sources
  materials/     three.js materials built from those shaders
  formats/       decoders for GTN1 tiles, GTP1 plant models and GTI1 plant placements
  decoding/      Web Worker pool for unzipping and decoding
  streaming/     levels, file cache, tile building, eviction and the tile streamer
  vegetation/    tree cards and instanced plants
  scene/         water, night lights, sun shadows, haze
scripts/         copies the decoders out of three.js
```

## License

The source code is MIT licensed (see `LICENSE`). Grand Theft Auto V, Los Santos and the map content are trademarks and property of Rockstar Games and Take-Two Interactive. This project is not affiliated with or endorsed by them.
