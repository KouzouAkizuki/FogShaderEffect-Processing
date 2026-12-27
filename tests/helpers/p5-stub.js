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

function createP5Context() {
  const noop = () => {};

  return {
    // Constantes
    TWO_PI,
    PI,
    HALF_PI,
    QUARTER_PI,
    REPEAT: 1,
    WEBGL: 2,

    // Matemáticas
    min: (...args) => Math.min(...args),
    max: (...args) => Math.max(...args),
    abs: Math.abs,
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    sqrt: Math.sqrt,
    pow: Math.pow,
    sin: Math.sin,
    cos: Math.cos,
    random: p5Random,
    randomSeed: p5RandomSeed,
    noise: p5Noise,
    noiseSeed: p5NoiseSeed,

    // Dibujo / primitivas: no-op
    createCanvas: noop,
    createGraphics: noop,
    resizeCanvas: noop,
    background: noop,
    pixelDensity: noop,
    frameRate: noop,
    noStroke: noop,
    push: noop,
    pop: noop,
    translate: noop,
    rotate: noop,
    rotateX: noop,
    rotateY: noop,
    rotateZ: noop,
    scale: noop,
    camera: noop,
    perspective: noop,
    plane: noop,
    box: noop,
    sphere: noop,
    cylinder: noop,
    cone: noop,
    torus: noop,
    texture: noop,
    textureWrap: noop,
    shader: noop,
    createShader: () => ({ setUniform: noop }),
    loadPixels: noop,
    updatePixels: noop,

    // Utilidades del entorno
    console,
    Math,
    Number,
    Date,
  };
}

module.exports = {
  createP5Context,
  TWO_PI,
  PI,
  HALF_PI,
};
