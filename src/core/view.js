import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';

const DEFAULT_POSITION = [-1400, 1900, 2600];
const DEFAULT_TARGET = [-150, 0, 300];
const HASH_DELAY = 300;

export function createView(renderer) {
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 40000);
  const controls = new MapControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = false;
  controls.minDistance = 15;
  controls.maxDistance = 22000;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.zoomToCursor = true;

  camera.position.set(...DEFAULT_POSITION);
  controls.target.set(...DEFAULT_TARGET);
  readHash(camera, controls);
  controls.update();

  return { camera, controls };
}

export function range({ camera, controls }) {
  return camera.position.distanceTo(controls.target);
}

export function fitNearPlane(camera, distance) {
  const near = THREE.MathUtils.clamp(distance * 0.01, 0.5, 50);
  if (Math.abs(camera.near - near) > near * 0.05) {
    camera.near = near;
    camera.updateProjectionMatrix();
  }
}

export function resize(renderer, camera) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function readHash(camera, controls) {
  const v = location.hash.slice(1).split(',').map(Number);
  if (v.length !== 6 || v.some((n) => !Number.isFinite(n))) return;
  camera.position.set(v[0], v[1], v[2]);
  controls.target.set(v[3], v[4], v[5]);
}

export function hashWriter(camera, controls) {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const v = [...camera.position.toArray(), ...controls.target.toArray()].map((n) => Math.round(n));
      history.replaceState(null, '', `${location.search}#${v.join(',')}`);
    }, HASH_DELAY);
  };
}
