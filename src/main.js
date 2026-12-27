import {
  MAX_PIXEL_DENSITY,
  FRAME_RATE_TARGET,
  MAX_DELTA_MS,
  SECONDS_PER_LAP,
  CAMERA_HEIGHT,
  WALK_BOUNCE_AMPLITUDE,
  WALK_STEPS_PER_LAP,
  LOOK_AHEAD_ANGLE,
  PATH_RADIUS,
  DISTANCE_MODE_NEAR_PLANE,
  FAR_PLANE,
  fogColor,
  fogNear,
  fogFar,
} from './config.js';
import { makeTextures } from './textures.js';
import {
  generateForest,
  drawGround,
  drawPath,
  drawForest,
  setCamera,
  setCullingEnabled as setEntitiesCulling,
  elements,
} from './entities.js';
import { initFog, applyFog } from './fog.js';
import { initFogUI } from './ui.js';

let t = 0;
let resizeTimer = null;

let lastCamera = null;

let lastCulling = { drawn: 0, culled: 0 };

let cullingEnabled = true;

export function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  pixelDensity(min(pixelDensity(), MAX_PIXEL_DENSITY));
  frameRate(FRAME_RATE_TARGET);
  noStroke();

  makeTextures();
  generateForest();
  initFog();
  initFogUI();
  installDebugHook();
}

/**
 * Expone el estado interno de la escena para pruebas.
 */
export function installDebugHook() {
  window.__fogScene = {
    get elements() {
      return elements;
    },
    get fogNear() {
      return fogNear;
    },
    get fogFar() {
      return fogFar;
    },
    camera() {
      return lastCamera;
    },
    culling() {
      return lastCulling;
    },
    isCullingEnabled() {
      return cullingEnabled;
    },
    setCullingEnabled(value) {
      cullingEnabled = value !== false;
      setEntitiesCulling(cullingEnabled);
    },
  };
}

export function draw() {
  background(fogColor[0], fogColor[1], fogColor[2]);

  t += min(deltaTime, MAX_DELTA_MS) / 1000;
  const theta = (TWO_PI * (t % SECONDS_PER_LAP)) / SECONDS_PER_LAP;
  setupCamera(theta);

  applyFog();
  drawGround();
  drawPath();
  lastCulling = drawForest();
}

export function windowResized() {
  if (resizeTimer !== null) clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function () {
    resizeTimer = null;
    resizeCanvas(windowWidth, windowHeight);
    pixelDensity(min(pixelDensity(), MAX_PIXEL_DENSITY));
    applyFog();
  }, 150);
}

function setupCamera(theta) {
  const fov = PI / 3;
  perspective(fov, width / height, DISTANCE_MODE_NEAR_PLANE, FAR_PLANE);

  const x = PATH_RADIUS * cos(theta);
  const z = PATH_RADIUS * sin(theta);

  const bounce =
    WALK_BOUNCE_AMPLITUDE *
    abs(sin((WALK_STEPS_PER_LAP * PI * (t % SECONDS_PER_LAP)) / SECONDS_PER_LAP));
  const y = CAMERA_HEIGHT + bounce;

  const a = theta + LOOK_AHEAD_ANGLE;
  const lx = PATH_RADIUS * cos(a);
  const ly = y;
  const lz = PATH_RADIUS * sin(a);

  lastCamera = { x, y, z };
  setCamera(x, y, z);
  camera(x, y, z, lx, ly, lz, 0, 1, 0);
}

window.setup = setup;
window.draw = draw;
window.windowResized = windowResized;
