/**
 * Tests de los clampadores puros de niebla.
 */

import { describe, test, expect, beforeAll } from 'vitest';
import { setupTestEnv } from '../helpers/load-scene.js';

setupTestEnv();

import { clampFogNear, clampFogFar } from '../../src/ui.js';
import { detectIsMobile } from '../../src/config.js';
import {
  FOG_NEAR_MIN,
  FOG_NEAR_MAX,
  FOG_FAR_MIN,
  FOG_FAR_MAX,
  FOG_MIN_GAP,
  fogNear,
  fogFar,
} from '../../src/config.js';

describe('clampFogNear / clampFogFar', () => {
  beforeAll(() => {
    expect(typeof clampFogNear).toBe('function');
    expect(typeof clampFogFar).toBe('function');
    expect(Number.isFinite(fogNear)).toBe(true);
    expect(Number.isFinite(fogFar)).toBe(true);
  });

  describe('clampFogNear', () => {
    test('respeta un valor dentro del rango y del gap', () => {
      expect(clampFogNear(80, 500)).toBe(80);
    });

    test('limita al máximo del rango cuando el gap lo permite', () => {
      const far = FOG_NEAR_MAX + FOG_MIN_GAP;
      expect(clampFogNear(FOG_NEAR_MAX + 500, far)).toBe(FOG_NEAR_MAX);
      expect(clampFogNear(FOG_FAR_MAX, far)).toBe(FOG_NEAR_MAX);
    });

    test('limita al mínimo del rango', () => {
      expect(clampFogNear(-100, 500)).toBe(FOG_NEAR_MIN);
    });

    test('aplica el gap mínimo frente a far', () => {
      expect(clampFogNear(250, FOG_FAR_MIN)).toBe(FOG_FAR_MIN - FOG_MIN_GAP);
    });

    test('nunca deja que near supere a far', () => {
      for (const near of [0, 50, 100, 200, 300]) {
        for (const far of [FOG_FAR_MIN, 120, 300, FOG_FAR_MAX]) {
          const clamped = clampFogNear(near, far);
          expect(clamped).toBeLessThanOrEqual(far - FOG_MIN_GAP);
          expect(clamped).toBeGreaterThanOrEqual(FOG_NEAR_MIN);
        }
      }
    });

    test('convierte strings del DOM (value de <input type=range>)', () => {
      expect(clampFogNear('120', 500)).toBe(120);
      expect(clampFogNear('9999', 500)).toBe(FOG_NEAR_MAX);
    });

    test('NaN cae al mínimo en vez de propagarse al shader', () => {
      expect(clampFogNear('abc', 500)).toBe(FOG_NEAR_MIN);
      expect(clampFogNear(NaN, 500)).toBe(FOG_NEAR_MIN);
      expect(clampFogNear(undefined, 500)).toBe(FOG_NEAR_MIN);
      expect(clampFogNear(Infinity, 500)).toBe(FOG_NEAR_MIN);
    });

    test('far inválido (NaN) no contamina el resultado', () => {
      const result = clampFogNear(150, NaN);
      expect(Number.isFinite(result)).toBe(true);
      expect(result).toBeGreaterThanOrEqual(FOG_NEAR_MIN);
      expect(result).toBeLessThanOrEqual(FOG_NEAR_MAX);
    });
  });

  describe('clampFogFar', () => {
    test('respeta un valor dentro del rango y del gap', () => {
      expect(clampFogFar(500, 80)).toBe(500);
    });

    test('limita al mínimo del rango cuando el gap lo permite', () => {
      const near = FOG_NEAR_MIN;
      expect(clampFogFar(FOG_FAR_MIN - 500, near)).toBe(FOG_FAR_MIN);
    });

    test('limita al máximo del rango', () => {
      expect(clampFogFar(FOG_FAR_MAX + 500, 80)).toBe(FOG_FAR_MAX);
    });

    test('aplica el gap mínimo frente a near', () => {
      expect(clampFogFar(50, FOG_NEAR_MAX)).toBe(FOG_NEAR_MAX + FOG_MIN_GAP);
    });

    test('nunca deja que far quede por debajo de near', () => {
      for (const far of [0, 50, 100, 900, 2000]) {
        for (const near of [FOG_NEAR_MIN, 100, 250, FOG_NEAR_MAX]) {
          const clamped = clampFogFar(far, near);
          expect(clamped).toBeGreaterThanOrEqual(near + FOG_MIN_GAP);
          expect(clamped).toBeLessThanOrEqual(FOG_FAR_MAX);
        }
      }
    });

    test('convierte strings del DOM', () => {
      expect(clampFogFar('700', 80)).toBe(700);
    });

    test('NaN cae al mínimo en vez de propagarse', () => {
      expect(clampFogFar('xyz', 80)).toBe(FOG_FAR_MIN);
      expect(clampFogFar(null, 80)).toBe(FOG_FAR_MIN);
    });

    test('near inválido (NaN) no contamina el resultado', () => {
      const result = clampFogFar(600, NaN);
      expect(Number.isFinite(result)).toBe(true);
      expect(result).toBeGreaterThanOrEqual(FOG_NEAR_MIN);
      expect(result).toBeLessThanOrEqual(FOG_FAR_MAX);
    });
  });

  describe('invariante de gap en una secuencia de arrastres', () => {
    test('arrastrar near al máximo y far al mínimo mantiene el gap', () => {
      let near = 80;
      let far = 500;

      near = clampFogNear(FOG_NEAR_MAX + 999, far);
      expect(near).toBeLessThanOrEqual(far - FOG_MIN_GAP);

      far = clampFogFar(FOG_FAR_MIN - 999, near);
      expect(far).toBeGreaterThanOrEqual(near + FOG_MIN_GAP);

      expect(far - near).toBeGreaterThanOrEqual(FOG_MIN_GAP);
      expect(Number.isFinite(near)).toBe(true);
      expect(Number.isFinite(far)).toBe(true);
    });
  });
});

describe('detectIsMobile', () => {
  test('detecta user agents móviles conocidos', () => {
    expect(detectIsMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(detectIsMobile('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe(true);
    expect(detectIsMobile('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe(true);
  });

  test('no marca desktops ni cadenas vacías', () => {
    expect(detectIsMobile('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe(false);
    expect(detectIsMobile('')).toBe(false);
    expect(detectIsMobile()).toBe(false); // sin argumento: default ''
  });
});
