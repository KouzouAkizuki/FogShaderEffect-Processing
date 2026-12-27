/**
 * Smoke E2E de la demo.
 */

const { test, expect } = require('@playwright/test');
const GL_DRIVER_NOISE =
  /GL Driver Message|GPU stall|SwiftShader|Automatic fallback to software WebGL/i;

function isAppNoise(text) {
  return GL_DRIVER_NOISE.test(text);
}

test.describe('demo @e2e', () => {
  test('carga sin errores de consola y pinta el canvas', async ({ page }) => {
    const consoleErrors = [];
    const consoleWarnings = [];

    page.on('console', (msg) => {
      const type = msg.type();
      const text = msg.text();
      if (isAppNoise(text)) return;
      if (type === 'error') consoleErrors.push(text);
      if (type === 'warning') consoleWarnings.push(text);
    });

    page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));

    await page.goto('/index.html');

    const sceneCanvas = page.locator('canvas.p5Canvas').first();
    await expect(sceneCanvas).toBeVisible();
    await expect(sceneCanvas).toHaveAttribute('width', /^\d+$/);

    await page.waitForFunction(() => Boolean(window.__fogScene), null, { timeout: 30000 });

    expect(consoleErrors, `errores de consola: ${consoleErrors.join(' | ')}`).toHaveLength(0);
    expect(consoleWarnings, `warnings de consola: ${consoleWarnings.join(' | ')}`).toHaveLength(0);
  });

  test('el bosque se genera con elementos y tipos válidos', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForFunction(() => Boolean(window.__fogScene), null, { timeout: 30000 });

    const state = await page.evaluate(() => {
      const scene = window.__fogScene;
      return {
        count: scene.elements.length,
        types: [...new Set(scene.elements.map((e) => e.type))],
        fogNear: scene.fogNear,
        fogFar: scene.fogFar,
      };
    });

    expect(state.count).toBeGreaterThan(0);
    expect(state.types.sort()).toEqual(['rock', 'tree']);
    expect(state.fogNear).toBeLessThanOrEqual(state.fogFar);
  });

  test('mover #fog-near al máximo mantiene el gap con fogFar', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForFunction(() => Boolean(window.__fogScene), null, { timeout: 30000 });

    const before = await page.evaluate(() => ({
      near: window.__fogScene.fogNear,
      far: window.__fogScene.fogFar,
    }));
    expect(before.far - before.near).toBeGreaterThanOrEqual(10);

    await page.locator('#fog-near').evaluate((el) => {
      el.value = el.max;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const after = await page.evaluate(() => ({
      near: window.__fogScene.fogNear,
      far: window.__fogScene.fogFar,
      label: document.getElementById('fog-near-val').textContent,
    }));

    expect(after.near).toBeLessThanOrEqual(after.far - 10);
    expect(after.near).toBeLessThanOrEqual(300);
    expect(after.label).toBe(String(Math.round(after.near)));
  });

  test('mover #fog-far al mínimo mantiene el gap con fogNear', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForFunction(() => Boolean(window.__fogScene), null, { timeout: 30000 });

    await page.locator('#fog-far').evaluate((el) => {
      el.value = el.min;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const after = await page.evaluate(() => ({
      near: window.__fogScene.fogNear,
      far: window.__fogScene.fogFar,
    }));

    expect(after.far).toBeGreaterThanOrEqual(after.near + 10);
    expect(after.far).toBeGreaterThanOrEqual(100);
  });
});
