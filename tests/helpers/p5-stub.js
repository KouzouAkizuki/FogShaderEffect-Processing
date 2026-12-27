/**
 * Stub mínimo de p5.js para las pruebas unitarias.
 */

const TWO_PI = Math.PI * 2;
const PI = Math.PI;
const HALF_PI = Math.PI / 2;
const QUARTER_PI = Math.PI / 4;

let randomState = 1;

function p5RandomSeed(seed) {
  randomState = seed >>> 0 || 1;
}

function p5Random(min, max) {
  randomState = (randomState * 16807) % 2147483647;
  const r = randomState / 2147483647;
  if (min === undefined) return r;
  if (max === undefined) return r * min;
  return min + r * (max - min);
}

function hash2(ix, iy) {
  let h = ix * 374761393 + iy * 668265263;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return (h >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const n00 = hash2(x0, y0);
  const n10 = hash2(x0 + 1, y0);
  const n01 = hash2(x0, y0 + 1);
  const n11 = hash2(x0 + 1, y0 + 1);
  const nx0 = n00 + (n10 - n00) * fx;
  const nx1 = n01 + (n11 - n01) * fx;
  return nx0 + (nx1 - nx0) * fy;
}

let noiseState = 0;

function p5NoiseSeed(seed) {
  noiseState = seed >>> 0;
}

function p5Noise(x, y) {
  return valueNoise(x + noiseState * 0.001, y - noiseState * 0.001);
}

const noop = () => {};

/**
 * Contexto global que simula a p5.js en el scope de las pruebas.
 */
export function installP5Globals() {
  globalThis.TWO_PI = TWO_PI;
  globalThis.PI = PI;
  globalThis.HALF_PI = HALF_PI;
  globalThis.QUARTER_PI = QUARTER_PI;
  globalThis.REPEAT = 1;
  globalThis.WEBGL = 2;

  globalThis.min = (...args) => Math.min(...args);
  globalThis.max = (...args) => Math.max(...args);
  globalThis.abs = Math.abs;
  globalThis.round = Math.round;
  globalThis.floor = Math.floor;
  globalThis.ceil = Math.ceil;
  globalThis.sqrt = Math.sqrt;
  globalThis.pow = Math.pow;
  globalThis.sin = Math.sin;
  globalThis.cos = Math.cos;
  globalThis.random = p5Random;
  globalThis.randomSeed = p5RandomSeed;
  globalThis.noise = p5Noise;
  globalThis.noiseSeed = p5NoiseSeed;

  // Dibujo / primitivas: no-op
  globalThis.createCanvas = noop;
  globalThis.createGraphics = noop;
  globalThis.resizeCanvas = noop;
  globalThis.background = noop;
  globalThis.pixelDensity = noop;
  globalThis.frameRate = noop;
  globalThis.noStroke = noop;
  globalThis.push = noop;
  globalThis.pop = noop;
  globalThis.translate = noop;
  globalThis.rotate = noop;
  globalThis.rotateX = noop;
  globalThis.rotateY = noop;
  globalThis.rotateZ = noop;
  globalThis.scale = noop;
  globalThis.camera = noop;
  globalThis.perspective = noop;
  globalThis.plane = noop;
  globalThis.box = noop;
  globalThis.sphere = noop;
  globalThis.cylinder = noop;
  globalThis.cone = noop;
  globalThis.torus = noop;
  globalThis.texture = noop;
  globalThis.textureWrap = noop;
  globalThis.shader = noop;
  globalThis.createShader = () => ({ setUniform: noop });
  globalThis.loadPixels = noop;
  globalThis.updatePixels = noop;
}

export { TWO_PI, PI, HALF_PI, QUARTER_PI };
