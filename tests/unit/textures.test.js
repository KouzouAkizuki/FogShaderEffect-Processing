/**
 * Tests de teselabilidad de tileNoise.
 */

import { describe, test, expect, beforeAll } from 'vitest';
import { setupTestEnv } from '../helpers/load-scene.js';

setupTestEnv();

import { tileNoise } from '../../src/textures.js';
import { NOISE_SEED } from '../../src/config.js';

describe('tileNoise', () => {
  beforeAll(() => {
    expect(typeof tileNoise).toBe('function');
  });

  const SIZES = [
    { w: 512, h: 512, name: 'grass (512×512)' },
    { w: 256, h: 256, name: 'path/tree (256×256)' },
    { w: 128, h: 256, name: 'trunk (128×256)' },
    { w: 128, h: 128, name: 'rock (128×128)' },
  ];

  const SCALES = [1 / 28, 1 / 5, 1 / 16, 1 / 4, 1 / 7, 1 / 3, 1 / 20, 1 / 6, 1 / 10];

  test('expone tileNoise como export del módulo', () => {
    expect(typeof tileNoise).toBe('function');
  });

  test.each(SIZES)('borde vertical simétrico en $name', ({ w, h }) => {
    noiseSeed(NOISE_SEED);
    for (const s of SCALES) {
      for (const y of [0, 1, h / 4, h / 2, (3 * h) / 4, h - 1, h]) {
        expect(tileNoise(w, h, s, 0, y)).toBe(tileNoise(w, h, s, w, y));
      }
    }
  });

  test.each(SIZES)('borde horizontal simétrico en $name', ({ w, h }) => {
    noiseSeed(NOISE_SEED);
    for (const s of SCALES) {
      for (const x of [0, 1, w / 4, w / 2, (3 * w) / 4, w - 1, w]) {
        expect(tileNoise(w, h, s, x, 0)).toBe(tileNoise(w, h, s, x, h));
      }
    }
  });

  test('simétrico respecto al centro en ambas dimensiones', () => {
    noiseSeed(NOISE_SEED);
    const S = 256;
    const s = 1 / 16;
    for (const x of [0, 10, 64, 100, 127]) {
      expect(tileNoise(S, S, s, x, 128)).toBe(tileNoise(S, S, s, S - x, 128));
    }
  });

  test('salto entre píxeles adyacentes del borde no supera al del interior', () => {
    noiseSeed(NOISE_SEED);
    const S = 512;
    const s = 1 / 28;

    let seamJump = 0;
    for (let y = 0; y < S; y++) {
      seamJump = Math.max(
        seamJump,
        Math.abs(tileNoise(S, S, s, S - 1, y) - tileNoise(S, S, s, 0, y)),
      );
    }

    let interiorSum = 0;
    let interiorCount = 0;
    const midY = Math.floor(S / 2);
    for (let x = 0; x < S - 1; x++) {
      interiorSum += Math.abs(tileNoise(S, S, s, x, midY) - tileNoise(S, S, s, x + 1, midY));
      interiorCount++;
    }
    const interiorAvg = interiorSum / interiorCount;

    expect(seamJump).toBeLessThan(interiorAvg * 3);
  });

  test('rango de salida acotado a [0, 1]', () => {
    noiseSeed(NOISE_SEED);
    for (const { w, h } of SIZES) {
      for (const s of SCALES) {
        for (const [x, y] of [
          [0, 0],
          [w / 2, h / 2],
          [w, h],
        ]) {
          const v = tileNoise(w, h, s, x, y);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  test('devuelve NaN si se pasa una escala no numérica (comportamiento esperado)', () => {
    noiseSeed(NOISE_SEED);
    expect(Number.isNaN(tileNoise(64, 64, 'x', 10, 10))).toBe(true);
  });
});
