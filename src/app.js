import * as THREE from 'three';
import { createRenderer } from './core/renderer.js';
import { createView, range, fitNearPlane, resize, hashWriter } from './core/view.js';
import { createLoop } from './core/loop.js';
import { showError } from './core/error.js';
import { joinUrl } from './core/fetch.js';
import { createUniforms, applyState } from './lighting/uniforms.js';
import { FALLBACK } from './lighting/fallback.js';
import { loadTimecycle } from './lighting/environment.js';
import { makeSky } from './materials/sky.js';
import { makeWaterMaterial } from './materials/water.js';
import { MapStreamer } from './streaming/streamer.js';
import { createOcean, loadInlandWater } from './scene/water.js';
import { loadLights } from './scene/lights.js';
import { SunShadow } from './scene/sun-shadow.js';
import { updateViewUniforms } from './scene/haze.js';

const NIGHT_LIGHTS = 0.01;

export function startApp(config) {
  const renderer = createRenderer(config);
  const shared = createUniforms();
  applyState(shared, FALLBACK);

  const scene = new THREE.Scene();
  scene.add(makeSky(shared));
  const { camera, controls } = createView(renderer);

  const sun = new SunShadow(shared, config.shadows);
  sun.addTo(scene);

  const water = makeWaterMaterial(shared);
  scene.add(createOcean(water));

  let invalidate = () => {};
  const streamer = new MapStreamer({ url: config.dataUrl, renderer, shared, onChange: () => invalidate() });
  scene.add(streamer.root);

  let distance = range({ camera, controls });
  invalidate = createLoop({
    update: () => {
      controls.update();
      distance = range({ camera, controls });
      fitNearPlane(camera, distance);
      updateViewUniforms(shared, camera, distance);
      camera.updateMatrixWorld();
      streamer.update(camera);
    },
    render: () => {
      const shadowReady = sun.update(controls.target, distance);
      renderer.render(scene, camera);
      return shadowReady;
    },
  });

  const addWater = async (path) => {
    const mesh = await loadInlandWater(config.dataUrl, path, water).catch(() => null);
    if (mesh) scene.add(mesh);
    invalidate();
  };

  const addAtmosphere = async (manifest) => {
    await loadTimecycle({ manifest, dataUrl: config.dataUrl, uniforms: shared, weather: config.weather, hour: config.hour });
    streamer.night = shared.gNight.value;
    if (manifest.lights?.url && shared.gNight.value > NIGHT_LIGHTS) {
      const lights = await loadLights(joinUrl(config.dataUrl, manifest.lights.url), shared, renderer).catch((err) => console.warn('lights:', err));
      if (lights) scene.add(lights);
    }
    invalidate();
  };

  streamer
    .load()
    .then((manifest) => Promise.all([manifest.water ? addWater(manifest.water) : null, addAtmosphere(manifest)]))
    .catch((err) => showError(`Could not load the map data from ${config.dataUrl} (${err.message}).`));

  const writeHash = hashWriter(camera, controls);
  controls.addEventListener('change', () => {
    invalidate();
    writeHash();
  });
  window.addEventListener('resize', () => {
    resize(renderer, camera);
    invalidate();
  });

  return { camera, controls, streamer, renderer, shared, render: () => invalidate() };
}
