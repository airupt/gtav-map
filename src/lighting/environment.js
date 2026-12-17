import { evaluate } from './timecycle.js';
import { applyState } from './uniforms.js';
import { fetchJson, joinUrl } from '../core/fetch.js';

export async function loadTimecycle({ manifest, dataUrl, uniforms, weather, hour }) {
  if (!manifest.timecycle) return;
  try {
    const timecycle = await fetchJson(joinUrl(dataUrl, manifest.timecycle));
    applyState(uniforms, evaluate(timecycle, weather, hour));
  } catch (err) {
    console.warn('timecycle:', err);
  }
}
