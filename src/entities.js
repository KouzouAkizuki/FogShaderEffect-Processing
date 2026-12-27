import {
  fogFar,
  GRASS_SIZE,
  GROUND_DETAIL,
  PATH_SUNK,
  PATH_RADIUS,
  PATH_TUBE_RADIUS,
  PATH_RING_SEGMENTS,
  PATH_TUBE_SEGMENTS,
  TREE_TRUNK_RADIUS_RATIO,
  ROCK_RADIUS_FACTOR,
  COLLISION_MARGIN,
  RANDOM_SEED,
  FOREST_COUNT,
  FOREST_BAND_INNER,
  FOREST_BAND_OUTER,
  TREE_RATIO,
  TREE_H_MIN,
  TREE_H_MAX,
  TREE_W_MIN,
  TREE_W_MAX,
  TREE_TRUNK_HEIGHT_RATIO,
  TREE_CROWN_HEIGHT_RATIO,
  TREE_CROWN_OVERLAP_RATIO,
  TREE_DETAIL,
  ROCK_SCALE_Y,
  ROCK_EMBED_RATIO,
  ROCK_DETAIL,
  MAX_PLACEMENT_ATTEMPTS,
} from './config.js';
import { grassTex, pathTex, treeTex, trunkTex, rockTex } from './textures.js';

export let elements = [];

export function setElements(list) {
  elements = list;
}

export function drawGround() {
  push();
  rotateX(-HALF_PI);
  texture(grassTex);
  textureWrap(REPEAT);
  plane(GRASS_SIZE, GRASS_SIZE, GROUND_DETAIL, GROUND_DETAIL);
  pop();
}

export function drawPath() {
  push();
  translate(0, -PATH_SUNK, 0);
  rotateX(HALF_PI);
  texture(pathTex);
  textureWrap(REPEAT);
  torus(PATH_RADIUS, PATH_TUBE_RADIUS, PATH_RING_SEGMENTS, PATH_TUBE_SEGMENTS);
  pop();
}

function rockRadius(e) {
  return e.w * ROCK_RADIUS_FACTOR;
}

export function collisionRadius(e) {
  const base = e.type === 'tree' ? e.w * TREE_TRUNK_RADIUS_RATIO : rockRadius(e);
  return base + COLLISION_MARGIN;
}

function makeCandidate() {
  const band = random() < 0.5 ? FOREST_BAND_INNER : FOREST_BAND_OUTER;
  const r = random(band[0], band[1]);
  const a = random(TWO_PI);
  return {
    x: r * cos(a),
    z: r * sin(a),
    type: random() < TREE_RATIO ? 'tree' : 'rock',
    h: random(TREE_H_MIN, TREE_H_MAX),
    w: random(TREE_W_MIN, TREE_W_MAX),
    phase: random(TWO_PI),
  };
}

export function fits(e) {
  const minD2 = collisionRadius(e);
  for (const o of elements) {
    const dx = e.x - o.x;
    const dz = e.z - o.z;
    const minD = minD2 + collisionRadius(o);
    if (dx * dx + dz * dz < minD * minD) return false;
  }
  return true;
}

export function generateForest() {
  randomSeed(RANDOM_SEED);
  elements = [];
  for (let i = 0; i < FOREST_COUNT; i++) {
    let e = makeCandidate();
    let attempts = 0;
    while (!fits(e) && attempts < MAX_PLACEMENT_ATTEMPTS) {
      e = makeCandidate();
      attempts++;
    }
    if (!fits(e)) {
      console.warn(`[bosque] elemento ${i} no encontró lugar; omitido`);
      continue;
    }
    elements.push(e);
  }
  verifyNoCollisions();
}

export function verifyNoCollisions() {
  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const a = elements[i],
        b = elements[j];
      const dx = a.x - b.x;
      const dz = a.z - b.z;
      const minD = collisionRadius(a) + collisionRadius(b);
      console.assert(
        dx * dx + dz * dz >= minD * minD,
        `[bosque] colisión entre ${a.type}#${i} (${a.x.toFixed(1)}, ${a.z.toFixed(1)})` +
          ` y ${b.type}#${j} (${b.x.toFixed(1)}, ${b.z.toFixed(1)})`,
      );
    }
  }
}

/**
 * Dibuja el bosque aplicando culling por distancia.
 */
export function drawForest(list = elements, camera = null, far = null) {
  const cam = camera || lastCamera;
  const limit = far === null ? fogFar : far;
  let drawn = 0;
  let culled = 0;

  for (const e of list) {
    if (cullingEnabled && cam !== null && isHiddenByFog(e, cam, limit)) {
      culled++;
      continue;
    }
    drawElement(e);
    drawn++;
  }

  return { drawn, culled };
}

export function isHiddenByFog(e, camera, far) {
  const dx = e.x - camera.x;
  const dz = e.z - camera.z;
  const limit = far + collisionRadius(e);
  return dx * dx + dz * dz > limit * limit;
}

export function setCamera(x, y, z) {
  lastCamera = { x, y, z };
}

let lastCamera = null;

export function setCullingEnabled(enabled) {
  cullingEnabled = enabled !== false;
}

let cullingEnabled = true;

function drawElement(e) {
  push();
  translate(e.x, 0, e.z);
  if (e.type === 'tree') {
    drawTree(e);
  } else {
    drawRock(e);
  }
  pop();
}

function drawTree(e) {
  const trunkH = e.h * TREE_TRUNK_HEIGHT_RATIO;
  const trunkR = e.w * TREE_TRUNK_RADIUS_RATIO;
  const crownH = e.h * TREE_CROWN_HEIGHT_RATIO;
  const overlap = e.w * TREE_CROWN_OVERLAP_RATIO;

  push();
  translate(0, trunkH / 2, 0);
  texture(trunkTex);
  cylinder(trunkR, trunkH, TREE_DETAIL);
  pop();

  push();
  translate(0, trunkH - overlap + crownH / 2, 0);
  texture(treeTex);
  cone(e.w, crownH, TREE_DETAIL);
  pop();
}

function drawRock(e) {
  const r = rockRadius(e);
  push();
  rotateY(e.phase);
  scale(1, ROCK_SCALE_Y, 1);
  translate(0, r * ROCK_EMBED_RATIO, 0);
  texture(rockTex);
  sphere(r, ROCK_DETAIL);
  pop();
}
