/**
 * Genera las capturas de la demo que se muestran en el README.
 *
 * Uso:
 *   npm run demo:capture      # requiere la demo servida en el puerto 3000
 *
 * Salida:
 *   docs/demo.png        niebla por defecto (fogNear 80 / fogFar 500)
 *   docs/demo-dense.png  niebla cerrada (sliders al mínimo) para lucir el efecto
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { chromium } = require('@playwright/test');

const VIEWPORT = { width: 800, height: 450 };
const OUT_DIR = path.resolve(__dirname, '../docs');
const BASE_URL = process.env.DEMO_URL || 'http://127.0.0.1:3000/index.html';

const LAUNCH_ARGS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-gpu-sandbox',
];

async function setSlider(page, id, value) {
  await page.locator(id).evaluate((el, v) => {
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

function pngStats(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('no es un PNG válido');

  let pos = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat = [];

  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }

  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  if (!channels) throw new Error(`colorType no soportado: ${colorType}`);

  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = channels;
  const stride = width * bpp;
  const out = Buffer.alloc(height * stride);

  let prevRow = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = out.subarray(y * stride, (y + 1) * stride);

    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prevRow[x];
      const c = x >= bpp ? prevRow[x - bpp] : 0;
      let val = row[x];
      if (filter === 1) val += a;
      else if (filter === 2) val += b;
      else if (filter === 3) val += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        val += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      cur[x] = val & 0xff;
    }
    prevRow = cur;
  }

  let sum = 0;
  let max = 0;
  let nonBlack = 0;
  const seen = new Set();
  const total = width * height;

  for (let i = 0; i < out.length; i += bpp) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sum += luma;
    if (luma > max) max = luma;
    if (luma > 8) nonBlack++;
    if (seen.size < 5000) seen.add((r << 16) | (g << 8) | b);
  }

  return {
    width,
    height,
    meanLuma: sum / total,
    maxLuma: max,
    nonBlackRatio: nonBlack / total,
    distinctColors: seen.size,
  };
}

function assertMeaningful(file, stats) {
  const problems = [];
  if (stats.nonBlackRatio < 0.5) problems.push('más de la mitad de la imagen es negra');
  if (stats.distinctColors < 50) problems.push('casi no hay colores distintos');
  if (stats.maxLuma < 60) problems.push('la imagen es demasiado oscura');

  if (problems.length) {
    throw new Error(`${file} no parece mostrar la escena: ${problems.join('; ')}`);
  }

  console.log(
    `  ${stats.width}×${stats.height} · luma media ${stats.meanLuma.toFixed(1)} · ` +
      `máx ${stats.maxLuma.toFixed(0)} · ${stats.distinctColors} colores`,
  );
}

(async () => {
  const browser = await chromium.launch({ args: LAUNCH_ARGS });
  const page = await browser.newPage({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
  });

  try {
    await page.goto(BASE_URL, { waitUntil: 'load' });

    await page.waitForFunction(() => Boolean(window.__fogScene), null, { timeout: 60000 });

    await page.waitForTimeout(4000);

    const primary = path.join(OUT_DIR, 'demo.png');
    await page.screenshot({ path: primary, clip: { x: 0, y: 0, ...VIEWPORT } });
    assertMeaningful('docs/demo.png', pngStats(fs.readFileSync(primary)));
    console.log('✔ docs/demo.png');

    await setSlider(page, '#fog-near', 0);
    await setSlider(page, '#fog-far', 160);
    await page.waitForTimeout(2500);

    const dense = path.join(OUT_DIR, 'demo-dense.png');
    await page.screenshot({ path: dense, clip: { x: 0, y: 0, ...VIEWPORT } });
    assertMeaningful('docs/demo-dense.png', pngStats(fs.readFileSync(dense)));
    console.log('✔ docs/demo-dense.png');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error('Error capturando la demo:', err.message);
  process.exit(1);
});
