// --- Semillas ---
export const NOISE_SEED = 42;
export const RANDOM_SEED = 42;

// --- Color de fondo / niebla ---

export const fogColor = [205, 214, 228];
export let fogNear = 80;
export let fogFar = 500;

export function setFogNear(value) {
  fogNear = value;
}

export function setFogFar(value) {
  fogFar = value;
}

// --- Detección de dispositivo ---
// Pura y testeable: recibe el userAgent explícitamente.
export function detectIsMobile(userAgent = '') {
  return /Android|iPhone|iPad|iPod|Mobi/i.test(userAgent);
}

// Defensivo: `navigator` no existe en Node < 21 (p. ej. el runner de CI en Node 20),
// y los módulos ESM se evalúan antes de que los tests definan el global.
const _userAgent =
  typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
    ? navigator.userAgent
    : '';

export const IS_MOBILE = detectIsMobile(_userAgent);
export const MAX_PIXEL_DENSITY = IS_MOBILE ? 1.5 : 2;
export const FRAME_RATE_TARGET = IS_MOBILE ? 30 : 60;
export const MAX_DELTA_MS = 100;

// --- Cámara / animación ---
export const PATH_RADIUS = 200;
export const CAMERA_HEIGHT = 30;
export const SECONDS_PER_LAP = 48;
export const WALK_BOUNCE_AMPLITUDE = 2;
export const WALK_STEPS_PER_LAP = 96;
export const LOOK_AHEAD_ANGLE = 0.02;

// --- Niebla ---
export const FOG_NEAR_MIN = 0;
export const FOG_NEAR_MAX = 300;
export const FOG_FAR_MIN = 100;
export const FOG_FAR_MAX = 1000;
export const FOG_MIN_GAP = 10;

// --- Planos de proyección ---
export const DISTANCE_MODE_NEAR_PLANE = 0.1;
export const FAR_PLANE = 2000;

// --- Suelo ---
export const GRASS_SIZE = 1400;
export const GROUND_DETAIL = IS_MOBILE ? 16 : 32;

// --- Camino circular (torus) ---
export const PATH_SUNK = 6;
export const PATH_TUBE_RADIUS = 10;
export const PATH_RING_SEGMENTS = IS_MOBILE ? 96 : 128;
export const PATH_TUBE_SEGMENTS = IS_MOBILE ? 5 : 6;

// --- Bosque ---
export const FOREST_COUNT = IS_MOBILE ? 60 : 100;
export const FOREST_BAND_INNER = [130, 175];
export const FOREST_BAND_OUTER = [240, 330];
export const TREE_RATIO = 0.8;
export const TREE_H_MIN = 45;
export const TREE_H_MAX = 90;
export const TREE_W_MIN = 14;
export const TREE_W_MAX = 24;

// --- Proporciones ---
export const TREE_TRUNK_HEIGHT_RATIO = 0.25;
export const TREE_TRUNK_RADIUS_RATIO = 0.22;
export const TREE_CROWN_HEIGHT_RATIO = 0.8;
export const TREE_CROWN_OVERLAP_RATIO = 0.3;
export const TREE_DETAIL = IS_MOBILE ? 6 : 8;
export const ROCK_SCALE_Y = 0.7;
export const ROCK_EMBED_RATIO = 0.25;
export const ROCK_DETAIL = IS_MOBILE ? 6 : 8;
export const ROCK_RADIUS_FACTOR = 0.8;

// --- Colisión al inicializar la escena ---
export const COLLISION_MARGIN = 1;
export const MAX_PLACEMENT_ATTEMPTS = 60;
