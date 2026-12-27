// ESLint flat config (v9).

const globals = require('globals');

/** Globals que expone p5.js 1.10.0 y usa este proyecto. */
const p5Globals = {
  // Constants
  PI: 'readonly',
  TWO_PI: 'readonly',
  HALF_PI: 'readonly',
  QUARTER_PI: 'readonly',
  TAU: 'readonly',
  REPEAT: 'readonly',
  CLAMP: 'readonly',
  MIRROR: 'readonly',
  CENTER: 'readonly',
  RADIUS: 'readonly',
  CORNER: 'readonly',
  WEBGL: 'readonly',
  P2D: 'readonly',
  // Canvas / rendering
  createCanvas: 'readonly',
  createGraphics: 'readonly',
  resizeCanvas: 'readonly',
  background: 'readonly',
  clear: 'readonly',
  frameRate: 'readonly',
  noLoop: 'readonly',
  redraw: 'readonly',
  pixelDensity: 'readonly',
  // Dimensions
  width: 'writable',
  height: 'writable',
  windowWidth: 'readonly',
  windowHeight: 'readonly',
  drawingContext: 'readonly',
  // Transformaciones 2D/3D
  push: 'readonly',
  pop: 'readonly',
  translate: 'readonly',
  rotate: 'readonly',
  rotateX: 'readonly',
  rotateY: 'readonly',
  rotateZ: 'readonly',
  scale: 'readonly',
  applyMatrix: 'readonly',
  // Cámara / proyección
  camera: 'readonly',
  perspective: 'readonly',
  ortho: 'readonly',
  frustrum: 'readonly',
  // Primitivas
  plane: 'readonly',
  box: 'readonly',
  sphere: 'readonly',
  cylinder: 'readonly',
  cone: 'readonly',
  torus: 'readonly',
  // Estilo
  noStroke: 'readonly',
  stroke: 'readonly',
  noFill: 'readonly',
  fill: 'readonly',
  // Texturas
  texture: 'readonly',
  textureWrap: 'readonly',
  textureMode: 'readonly',
  noTexture: 'readonly',
  // Shaders
  createShader: 'readonly',
  createFont: 'readonly',
  loadShader: 'readonly',
  shader: 'readonly',
  // Matemáticas
  min: 'readonly',
  max: 'readonly',
  abs: 'readonly',
  round: 'readonly',
  floor: 'readonly',
  ceil: 'readonly',
  sqrt: 'readonly',
  pow: 'readonly',
  sin: 'readonly',
  cos: 'readonly',
  tan: 'readonly',
  atan2: 'readonly',
  dist: 'readonly',
  lerp: 'readonly',
  mag: 'readonly',
  noise: 'readonly',
  noiseSeed: 'readonly',
  noiseDetail: 'readonly',
  random: 'readonly',
  randomSeed: 'readonly',
  randomGaussian: 'readonly',
  // Bits de píxel
  loadPixels: 'readonly',
  updatePixels: 'readonly',
  get: 'readonly',
  set: 'readonly',
  // Ciclo de vida
  setup: 'readonly',
  draw: 'readonly',
  windowResized: 'readonly',
  mousePressed: 'readonly',
  keyPressed: 'readonly',
};

/**
 * Identificadores que el propio proyecto declara a nivel de módulo.
 */
const projectGlobals = {
  // config.js — semillas y estado
  NOISE_SEED: 'readonly',
  RANDOM_SEED: 'readonly',
  fogColor: 'writable',
  fogNear: 'writable',
  fogFar: 'writable',
  // config.js — detección de dispositivo
  IS_MOBILE: 'readonly',
  MAX_PIXEL_DENSITY: 'readonly',
  FRAME_RATE_TARGET: 'readonly',
  MAX_DELTA_MS: 'readonly',
  // config.js — cámara / animación
  PATH_RADIUS: 'readonly',
  CAMERA_HEIGHT: 'readonly',
  SECONDS_PER_LAP: 'readonly',
  WALK_BOUNCE_AMPLITUDE: 'readonly',
  WALK_STEPS_PER_LAP: 'readonly',
  LOOK_AHEAD_ANGLE: 'readonly',
  // config.js — niebla
  FOG_NEAR_MIN: 'readonly',
  FOG_NEAR_MAX: 'readonly',
  FOG_FAR_MIN: 'readonly',
  FOG_FAR_MAX: 'readonly',
  FOG_MIN_GAP: 'readonly',
  // config.js — planos de proyección
  DISTANCE_MODE_NEAR_PLANE: 'readonly',
  FAR_PLANE: 'readonly',
  // config.js — suelo
  GRASS_SIZE: 'readonly',
  GROUND_DETAIL: 'readonly',
  // config.js — camino
  PATH_SUNK: 'readonly',
  PATH_TUBE_RADIUS: 'readonly',
  PATH_RING_SEGMENTS: 'readonly',
  PATH_TUBE_SEGMENTS: 'readonly',
  // config.js — bosque
  FOREST_COUNT: 'readonly',
  FOREST_BAND_INNER: 'readonly',
  FOREST_BAND_OUTER: 'readonly',
  TREE_RATIO: 'readonly',
  TREE_H_MIN: 'readonly',
  TREE_H_MAX: 'readonly',
  TREE_W_MIN: 'readonly',
  TREE_W_MAX: 'readonly',
  // config.js — proporciones
  TREE_TRUNK_HEIGHT_RATIO: 'readonly',
  TREE_TRUNK_RADIUS_RATIO: 'readonly',
  TREE_CROWN_HEIGHT_RATIO: 'readonly',
  TREE_CROWN_OVERLAP_RATIO: 'readonly',
  TREE_DETAIL: 'readonly',
  ROCK_SCALE_Y: 'readonly',
  ROCK_EMBED_RATIO: 'readonly',
  ROCK_DETAIL: 'readonly',
  ROCK_RADIUS_FACTOR: 'readonly',
  // config.js — colisión
  COLLISION_MARGIN: 'readonly',
  MAX_PLACEMENT_ATTEMPTS: 'readonly',
  // textures.js — estado de texturas
  grassTex: 'writable',
  pathTex: 'writable',
  treeTex: 'writable',
  trunkTex: 'writable',
  rockTex: 'writable',
  // entities.js — estado del bosque
  elements: 'writable',
  // main.js — reloj del bucle
  deltaTime: 'writable',
  // texturas.js — generadores
  makeGraphics: 'readonly',
  makeTextures: 'readonly',
  makeGrassTex: 'readonly',
  makePathTex: 'readonly',
  makeTreeTex: 'readonly',
  makeTrunkTex: 'readonly',
  makeRockTex: 'readonly',
  // fog.js — ciclo de vida del shader
  initFog: 'readonly',
  applyFog: 'readonly',
  // entities.js — generación y dibujo
  rockRadius: 'readonly',
  collisionRadius: 'readonly',
  makeCandidate: 'readonly',
  fits: 'readonly',
  generateForest: 'readonly',
  verifyNoCollisions: 'readonly',
  drawGround: 'readonly',
  drawPath: 'readonly',
  drawElement: 'readonly',
  drawTree: 'readonly',
  drawRock: 'readonly',
  drawForest: 'readonly',
  isHiddenByFog: 'readonly',
  setCamera: 'readonly',
  setCullingEnabled: 'readonly',
  // ui.js
  initFogUI: 'readonly',
  clampFogNear: 'readonly',
  clampFogFar: 'readonly',
  clampScalar: 'readonly',
  // main.js — orquestación
  setupCamera: 'readonly',
  installDebugHook: 'readonly',
};

/** Todos los globals conocidos. */
const allGlobals = { ...globals.browser, ...p5Globals, ...projectGlobals };

/**
 * Globals del entorno de pruebas.
 */
const testGlobals = {
  ...globals.browser,
  __fogScene: 'writable',
  expect: 'readonly',
  describe: 'readonly',
  it: 'readonly',
  test: 'readonly',
  beforeAll: 'readonly',
  beforeEach: 'readonly',
  afterAll: 'readonly',
  afterEach: 'readonly',
};

module.exports = [
  {
    ignores: [
      'src/libraries/p5.min.js',
      'node_modules/',
      'coverage/',
      'playwright-report/',
      'test-results/',
    ],
  },
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: allGlobals,
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'warn',
    },
  },
  {
    // Pruebas (ahora son módulos ESM: importan los src reales).
    files: ['tests/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...allGlobals, ...globals.node, ...testGlobals },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'warn',
    },
  },
  {
    // Archivos de configuración Node.
    files: ['*.config.js', '*.config.cjs', '*.config.mjs', 'scripts/**/*.cjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.browser,
        module: 'writable',
        require: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'warn',
    },
  },
];
