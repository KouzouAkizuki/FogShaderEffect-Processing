/**
 * Bancada de rendimiento de la escena.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const OUT_DIR = path.resolve(__dirname, '..');
const BASE_URL = process.env.DEMO_URL || 'http://127.0.0.1:3000/index.html';
const VIEWPORT = { width: 1280, height: 720 };
const DEVICE_SCALE = 1;
const WARMUP_MS = 5000;
const SETTLE_MS = 800;
const GUARD_MS = 30000;

const LAUNCH_ARGS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-gpu-sandbox',
];

const args = process.argv.slice(2);

function hasFlag(name) {
  return args.includes(`--${name}`);
}

function flagValue(name) {
  const prefix = `--${name}=`;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith(prefix)) return arg.slice(prefix.length);
    if (arg === `--${name}`) return args[i + 1] !== undefined ? args[i + 1] : null;
  }
  return null;
}

function numFlag(name, fallback) {
  const raw = flagValue(name);
  if (raw === null) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function strFlag(name, fallback) {
  const raw = flagValue(name);
  return raw !== null && raw !== '' ? raw : fallback;
}

const FRAMES = numFlag('frames', 180);
const FOG_FAR = numFlag('fog', 500);
const FOG_NEAR = numFlag('fog-near', 80);
const CAPTURE = !hasFlag('no-capture');
const CULLING_OFF = flagValue('culling') === 'off';
const OUT_FILE = strFlag('out', 'bench-rendimiento.json');

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p));
  return sorted[idx];
}

function stats(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const sum = values.reduce((acc, v) => acc + v, 0);
  return {
    n: values.length,
    mean: sum / values.length,
    median: percentile(sorted, 0.5),
    p95: percentile(sorted, 0.95),
    min: sorted.length ? sorted[0] : 0,
    max: sorted.length ? sorted[sorted.length - 1] : 0,
  };
}

function round(value, decimals = 2) {
  const f = Math.pow(10, decimals);
  return Math.round(value * f) / f;
}

function ms(value) {
  return `${round(value)} ms`;
}

function n1(value) {
  return round(value, 1);
}

async function measureDrawStats(page) {
  return page.evaluate(
    async ({ frames, guardMs }) => {
      const scene = window.__fogScene;
      if (!scene) throw new Error('window.__fogScene no está disponible');

      const fogFar = scene.fogFar;
      const fogNear = scene.fogNear;

      const primitives = [
        'plane',
        'torus',
        'cylinder',
        'cone',
        'sphere',
        'box',
        'push',
        'pop',
        'translate',
        'rotate',
        'rotateX',
        'rotateY',
        'rotateZ',
        'scale',
      ];
      const original = {};
      const count = {};
      for (const name of primitives) {
        original[name] = globalThis[name];
        count[name] = 0;
      }

      let draws = 0;

      for (const name of primitives) {
        globalThis[name] = function counting(...callArgs) {
          count[name] += 1;
          if (name !== 'push' && name !== 'pop') draws += 1;
          return original[name].apply(this, callArgs);
        };
      }

      const framesData = [];

      function sample() {
        const cam = scene.camera();
        const culling = scene.culling();
        framesData.push({
          shapes: count.cylinder + count.cone + count.sphere,
          draws,
          visible: culling.drawn,
          culled: culling.culled,
          camX: cam ? cam.x : 0,
          camZ: cam ? cam.z : 0,
        });
      }

      const originalDraw = window.draw;
      window.draw = function measuredDraw() {
        draws = 0;
        for (const name of primitives) count[name] = 0;
        const out = originalDraw.call(this);
        sample();
        return out;
      };

      await new Promise((resolve) => {
        let done = false;
        function finish() {
          if (done) return;
          done = true;
          window.draw = originalDraw;
          for (const name of primitives) globalThis[name] = original[name];
          resolve();
        }
        const guard = setTimeout(finish, guardMs);
        function tick() {
          if (done) return;
          if (framesData.length >= frames) {
            clearTimeout(guard);
            finish();
            return;
          }
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });

      return { fogNear, fogFar, frames: framesData };
    },
    { frames: FRAMES, guardMs: GUARD_MS },
  );
}

async function measureFrameTimes(page) {
  return page.evaluate(
    async ({ frames, guardMs }) => {
      const samples = [];
      let last = performance.now();
      let count = 0;

      await new Promise((resolve) => {
        let done = false;
        function finish() {
          if (done) return;
          done = true;
          resolve();
        }
        const guard = setTimeout(finish, guardMs);
        function tick() {
          if (done) return;
          const now = performance.now();
          samples.push(now - last);
          last = now;
          count += 1;
          if (count > frames) {
            clearTimeout(guard);
            finish();
            return;
          }
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });

      return samples.slice(1); // descarta el primer delta (incluye el arranque)
    },
    { frames: FRAMES, guardMs: GUARD_MS },
  );
}

async function measureCullingCost(page) {
  return page.evaluate(
    async ({ frames, guardMs }) => {
      const scene = window.__fogScene;
      if (typeof scene.setCullingEnabled !== 'function') {
        throw new Error('el hook de pruebas no expone setCullingEnabled()');
      }

      const originalDraw = window.draw;
      const samples = { on: [], off: [] };
      let mode = 'on';
      let collected = 0;

      scene.setCullingEnabled(mode === 'on');

      window.draw = function measuredDraw() {
        const t0 = performance.now();
        const out = originalDraw.call(this);
        samples[mode].push(performance.now() - t0);
        collected += 1;
        return out;
      };

      await new Promise((resolve) => {
        let done = false;
        function finish() {
          if (done) return;
          done = true;
          window.draw = originalDraw;
          scene.setCullingEnabled(true);
          resolve();
        }
        const guard = setTimeout(finish, guardMs);

        function tick() {
          if (done) return;
          if (collected >= frames * 2) {
            clearTimeout(guard);
            finish();
            return;
          }
          if (collected > 0 && collected % 20 === 0) {
            mode = mode === 'on' ? 'off' : 'on';
            scene.setCullingEnabled(mode === 'on');
          }
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });

      return samples;
    },
    { frames: FRAMES, guardMs: GUARD_MS },
  );
}

async function setFog(page, near, far) {
  await page.evaluate(
    ({ near, far }) => {
      const set = (id, value) => {
        const slider = document.getElementById(id);
        if (!slider) throw new Error(`no existe el slider #${id}`);
        slider.value = String(value);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
      };
      set('fog-far', far);
      set('fog-near', near);
    },
    { near, far },
  );
  await page.waitForTimeout(SETTLE_MS);

  const real = await page.evaluate(() => ({
    near: window.__fogScene.fogNear,
    far: window.__fogScene.fogFar,
  }));
  return real;
}

async function capture(page, tag) {
  const file = path.join(OUT_DIR, `bench-culling-${tag}.png`);
  await page.screenshot({ path: file, type: 'png' });
  return file;
}

function summariseDraws(frames) {
  return {
    shapes: stats(frames.map((f) => f.shapes)),
    draws: stats(frames.map((f) => f.draws)),
    visible: stats(frames.map((f) => f.visible)),
    culled: stats(frames.map((f) => f.culled)),
  };
}

function summariseTimes(samples) {
  const s = stats(samples);
  return {
    n: s.n,
    mean: round(s.mean),
    median: round(s.median),
    p95: round(s.p95),
    min: round(s.min),
    max: round(s.max),
  };
}

async function main() {
  const browser = await chromium.launch({ args: LAUNCH_ARGS });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DEVICE_SCALE,
  });
  const page = await context.newPage();

  try {
    await page.goto(BASE_URL, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.__fogScene), null, { timeout: 30000 });
    await page.waitForTimeout(WARMUP_MS);

    const niebla = await setFog(page, FOG_NEAR, FOG_FAR);

    const cullingEnabled = await page.evaluate(() =>
      typeof window.__fogScene.isCullingEnabled === 'function'
        ? window.__fogScene.isCullingEnabled()
        : null,
    );

    if (CULLING_OFF && cullingEnabled) {
      await page.evaluate(() => window.__fogScene.setCullingEnabled(false));
      await page.waitForTimeout(200);
    }

    const draw = await measureDrawStats(page);
    const frameTimes = await measureFrameTimes(page);
    const culling = await measureCullingCost(page);

    const capturas = [];
    if (CAPTURE) {
      capturas.push(await capture(page, `fog${niebla.far}-near${niebla.near}`));
    }

    const report = {
      fecha: new Date().toISOString(),
      url: BASE_URL,
      viewport: VIEWPORT,
      deviceScaleFactor: DEVICE_SCALE,
      frames: FRAMES,
      niebla: { fogNear: niebla.near, fogFar: niebla.far },
      cullingEnabled,
      cullingForzadoOff: CULLING_OFF,
      dibujo: summariseDraws(draw.frames),
      frameTime: summariseTimes(frameTimes),
      culling: {
        conCulling: summariseTimes(culling.on),
        sinCulling: summariseTimes(culling.off),
      },
      capturas,
    };

    const outFile = path.join(OUT_DIR, OUT_FILE);
    fs.writeFileSync(outFile, `${JSON.stringify(report, null, 2)}\n`);

    console.log('\n=== Bancada de rendimiento (Etapa 8) ===');
    console.log(`URL:         ${BASE_URL}`);
    console.log(
      `Viewport:    ${VIEWPORT.width}×${VIEWPORT.height} @${DEVICE_SCALE}x · ${FRAMES} frames`,
    );
    console.log(`Niebla:      fogNear ${report.niebla.fogNear} / fogFar ${report.niebla.fogFar}`);
    console.log(
      `Culling:     ${
        cullingEnabled === null
          ? 'desconocido (hook sin isCullingEnabled)'
          : cullingEnabled
            ? 'ACTIVO'
            : 'INACTIVO'
      }${CULLING_OFF ? ' (forzado off en la medición)' : ''}`,
    );
    console.log(
      `Elementos:   visibles ${n1(report.dibujo.visible.mean)}/frame · ` +
        `ocultos ${n1(report.dibujo.culled.mean)}/frame`,
    );
    console.log(
      `Draw calls:  media ${n1(report.dibujo.draws.mean)} · mediana ${n1(report.dibujo.draws.median)} · ` +
        `p95 ${n1(report.dibujo.draws.p95)}`,
    );
    console.log(
      `Geometría:   cilindros+conos+esferas ${n1(report.dibujo.shapes.mean)}/frame · ` +
        `p95 ${n1(report.dibujo.shapes.p95)}`,
    );
    console.log(
      `Frame time:  media ${ms(report.frameTime.mean)} · mediana ${ms(report.frameTime.median)} · ` +
        `p95 ${ms(report.frameTime.p95)} · máx ${ms(report.frameTime.max)}`,
    );
    console.log(
      `Frame (culling): con ${ms(report.culling.conCulling.mean)} · ` +
        `sin ${ms(report.culling.sinCulling.mean)}`,
    );
    console.log(`Informe:     ${outFile}`);
    if (capturas.length) console.log(`Capturas:    ${capturas.join(', ')}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('La bancada falló:', err);
  process.exit(1);
});
