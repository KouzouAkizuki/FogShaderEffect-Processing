/**
 * Tests de la generación del bosque.
 */

const { loadScene } = require('../helpers/load-scene');

describe('generación del bosque', () => {
  let sandbox;
  let collisionRadius;
  let fits;
  let generateForest;
  let FOREST_COUNT;
  let COLLISION_MARGIN;
  let TREE_TRUNK_RADIUS_RATIO;
  let ROCK_RADIUS_FACTOR;

  let evaluate;

  beforeAll(() => {
    const scene = loadScene();
    sandbox = scene.sandbox;
    evaluate = scene.evaluate;
    collisionRadius = sandbox.collisionRadius;
    fits = sandbox.fits;
    generateForest = sandbox.generateForest;
    FOREST_COUNT = evaluate('FOREST_COUNT');
    COLLISION_MARGIN = evaluate('COLLISION_MARGIN');
    TREE_TRUNK_RADIUS_RATIO = evaluate('TREE_TRUNK_RADIUS_RATIO');
    ROCK_RADIUS_FACTOR = evaluate('ROCK_RADIUS_FACTOR');
  });

  function readElements() {
    return evaluate('elements');
  }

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
      const previous = evaluate('elements');
      evaluate(`elements = ${JSON.stringify(list)}`);
      try {
        return fn();
      } finally {
        evaluate(`elements = ${JSON.stringify(previous)}`);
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
      expect(readElements().length).toBe(FOREST_COUNT);
    });

    test('es determinista: dos ejecuciones producen el mismo bosque', () => {
      generateForest();
      const first = JSON.stringify(readElements());
      generateForest();
      const second = JSON.stringify(readElements());
      expect(second).toBe(first);
    });

    test('todos los elementos tienen tipo válido y dimensiones positivas', () => {
      generateForest();
      for (const e of readElements()) {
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
      const list = readElements();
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
      const bands = [evaluate('FOREST_BAND_INNER'), evaluate('FOREST_BAND_OUTER')];
      for (const e of readElements()) {
        const r = Math.sqrt(e.x * e.x + e.z * e.z);
        const inBand = bands.some(([lo, hi]) => r >= lo - 1 && r <= hi + 1);
        expect(inBand).toBe(true);
      }
    });
  });
});
