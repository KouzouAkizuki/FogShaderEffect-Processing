/**
 * Tests de la generación del bosque.
 */

import { describe, test, expect, beforeAll } from 'vitest';
import { setupTestEnv } from '../helpers/load-scene.js';

setupTestEnv();

import {
  collisionRadius,
  fits,
  generateForest,
  setElements,
  isHiddenByFog,
  drawForest,
  setCullingEnabled,
  elements as liveElements,
} from '../../src/entities.js';
import {
  FOREST_COUNT,
  COLLISION_MARGIN,
  TREE_TRUNK_RADIUS_RATIO,
  ROCK_RADIUS_FACTOR,
  FOREST_BAND_INNER,
  FOREST_BAND_OUTER,
} from '../../src/config.js';

describe('generación del bosque', () => {
  beforeAll(() => {
    expect(typeof collisionRadius).toBe('function');
    expect(typeof fits).toBe('function');
    expect(typeof generateForest).toBe('function');
  });

  describe('collisionRadius', () => {
    test('un árbol usa el radio del tronco + margen', () => {
      const tree = { type: 'tree', w: 20 };
      const expected = 20 * TREE_TRUNK_RADIUS_RATIO + COLLISION_MARGIN;
      expect(collisionRadius(tree)).toBeCloseTo(expected, 10);
    });

    test('una roca usa rockRadius (w * factor) + margen', () => {
      const rock = { type: 'rock', w: 10 };
      const expected = 10 * ROCK_RADIUS_FACTOR + COLLISION_MARGIN;
      expect(collisionRadius(rock)).toBeCloseTo(expected, 10);
    });

    test('a mayor grosor, mayor radio', () => {
      const small = { type: 'tree', w: 14 };
      const large = { type: 'tree', w: 24 };
      expect(collisionRadius(large)).toBeGreaterThan(collisionRadius(small));
    });
  });

  describe('fits()', () => {
    function withElements(list, fn) {
      const previous = liveElements.slice();
      setElements(list);
      try {
        return fn();
      } finally {
        setElements(previous);
      }
    }

    test('lista vacía: cualquier elemento cabe', () => {
      expect(withElements([], () => fits({ type: 'tree', x: 0, z: 0, w: 20 }))).toBe(true);
    });

    test('misma posición exacta: no cabe (distancia 0 < suma de radios)', () => {
      const a = { type: 'tree', x: 100, z: 50, w: 20 };
      const same = { type: 'tree', x: 100, z: 50, w: 20 };
      expect(withElements([a], () => fits(same))).toBe(false);
    });

    test('distancia exactamente igual a la suma de radios: cabe', () => {
      const a = { type: 'tree', x: 0, z: 0, w: 20 };
      const rA = collisionRadius(a);
      const b = { type: 'tree', x: 0, z: 0, w: 20 };
      const rB = collisionRadius(b);
      const candidate = { type: 'tree', x: rA + rB, z: 0, w: 20 };

      expect(withElements([a, b], () => fits(candidate))).toBe(true);
    });

    test('a un píxel de la distancia límite ya no cabe', () => {
      const a = { type: 'tree', x: 0, z: 0, w: 20 };
      const candidate = { type: 'tree', x: collisionRadius(a) * 2 - 1, z: 0, w: 20 };
      expect(withElements([a], () => fits(candidate))).toBe(false);
    });

    test('la distancia se mide en el plano XZ (y no interviene)', () => {
      const a = { type: 'tree', x: 0, z: 0, w: 20 };
      const far = { type: 'tree', x: 5000, z: 5000, w: 20 };
      expect(withElements([a], () => fits(far))).toBe(true);
    });
  });

  describe('generateForest()', () => {
    test('coloca FOREST_COUNT elementos con semilla fija', () => {
      generateForest();
      expect(liveElements.length).toBe(FOREST_COUNT);
    });

    test('es determinista: dos ejecuciones producen el mismo bosque', () => {
      generateForest();
      const first = JSON.stringify(liveElements);
      generateForest();
      const second = JSON.stringify(liveElements);
      expect(second).toBe(first);
    });

    test('todos los elementos tienen tipo válido y dimensiones positivas', () => {
      generateForest();
      for (const e of liveElements) {
        expect(['tree', 'rock']).toContain(e.type);
        expect(Number.isFinite(e.x)).toBe(true);
        expect(Number.isFinite(e.z)).toBe(true);
        expect(e.h).toBeGreaterThan(0);
        expect(e.w).toBeGreaterThan(0);
        expect(Number.isFinite(e.phase)).toBe(true);
      }
    });

    test('no hay dos elementos solapados (verificación par a par)', () => {
      generateForest();
      const list = liveElements;
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const dx = list[i].x - list[j].x;
          const dz = list[i].z - list[j].z;
          const minD = collisionRadius(list[i]) + collisionRadius(list[j]);
          expect(dx * dx + dz * dz).toBeGreaterThanOrEqual(minD * minD);
        }
      }
    });

    test('los elementos caen dentro de las bandas anulares previstas', () => {
      generateForest();
      const bands = [FOREST_BAND_INNER, FOREST_BAND_OUTER];
      for (const e of liveElements) {
        const r = Math.sqrt(e.x * e.x + e.z * e.z);
        const inBand = bands.some(([lo, hi]) => r >= lo - 1 && r <= hi + 1);
        expect(inBand).toBe(true);
      }
    });
  });

  describe('culling por distancia (Etapa 8)', () => {
    const cam = { x: 0, y: 30, z: 0 };

    test('isHiddenByFog: dentro del umbral (fogFar + radio) no se oculta', () => {
      const e = { type: 'tree', x: 100, z: 0, w: 20 };
      const limit = 500 + collisionRadius(e);
      expect(isHiddenByFog(e, cam, limit)).toBe(false);
    });

    test('isHiddenByFog: más allá del umbral sí se oculta', () => {
      const e = { type: 'tree', x: 700, z: 0, w: 20 };
      const limit = 500 + collisionRadius(e);
      expect(isHiddenByFog(e, cam, limit)).toBe(true);
    });

    test('isHiddenByFog: usa el plano XZ, la altura de cámara no interviene', () => {
      const e = { type: 'tree', x: 0, z: 700, w: 20 };
      const nearCam = { x: 0, y: 5, z: 0 };
      const farCam = { x: 0, y: 500, z: 0 };
      const limit = 500 + collisionRadius(e);
      expect(isHiddenByFog(e, nearCam, limit)).toBe(true);
      expect(isHiddenByFog(e, farCam, limit)).toBe(true);
    });

    test('isHiddenByFog: el margen del radio de colisión protege el borde', () => {
      const e = { type: 'tree', x: 0, z: 500, w: 20 };
      const r = collisionRadius(e);
      expect(isHiddenByFog(e, cam, 500 - r - 0.001)).toBe(true);
      expect(isHiddenByFog(e, cam, 500 - r + 0.001)).toBe(false);
    });

    test('drawForest sin culling: dibuja todos los elementos', () => {
      setCullingEnabled(false);
      try {
        const list = [
          { type: 'tree', x: 0, z: 0, w: 20 },
          { type: 'rock', x: 900, z: 0, w: 10 },
        ];
        const result = drawForest(list, cam, 500);
        expect(result.drawn).toBe(2);
        expect(result.culled).toBe(0);
      } finally {
        setCullingEnabled(true);
      }
    });

    test('drawForest con culling: separa dibujados de culleados', () => {
      setCullingEnabled(true);
      const list = [
        { type: 'tree', x: 0, z: 0, w: 20 },
        { type: 'rock', x: 900, z: 0, w: 10 },
        { type: 'tree', x: -300, z: 0, w: 20 },
      ];
      const result = drawForest(list, cam, 500);
      expect(result.drawn).toBe(2);
      expect(result.culled).toBe(1);
    });

    test('drawForest: el umbral por defecto sigue a fogFar de config', () => {
      const far = { type: 'tree', x: 0, z: 600, w: 20 };
      expect(drawForest([far], cam).culled).toBe(1);
      const near = { type: 'tree', x: 0, z: 100, w: 20 };
      expect(drawForest([near], cam).culled).toBe(0);
    });
  });
});
