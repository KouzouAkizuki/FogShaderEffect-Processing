const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM } = require('jsdom');
const { createP5Context } = require('./p5-stub');

const SRC_DIR = path.resolve(__dirname, '../../src');
const INDEX_HTML = path.join(SRC_DIR, 'index.html');

function readScriptOrder() {
  const html = fs.readFileSync(INDEX_HTML, 'utf8');
  const order = [];
  const pattern = /<script[^>]*\bsrc\s*=\s*"([^"]+)"[^>]*>/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const src = match[1];
    if (src.includes('libraries/')) continue;
    order.push(src.split('?')[0]);
  }
  return order;
}


function loadScene(options = {}) {
  const { withDom = true } = options;

  const dom = withDom
    ? new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' })
    : null;

  const p5 = createP5Context();

  const sandbox = vm.createContext({});

  const define = (name, value) =>
    Object.defineProperty(sandbox, name, {
      value,
      writable: true,
      configurable: true,
      enumerable: true,
    });

  define('window', dom ? dom.window : {});
  define('document', dom ? dom.window.document : undefined);
  define('navigator', dom ? dom.window.navigator : { userAgent: 'node' });
  define('console', console);
  define('Math', Math);
  define('Number', Number);
  define('Date', Date);
  define('JSON', JSON);

  for (const [name, value] of Object.entries(p5)) {
    if (!(name in sandbox)) define(name, value);
  }

  const order = readScriptOrder();
  for (const file of order) {
    const code = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    try {
      vm.runInContext(code, sandbox, { filename: `src/${file}` });
    } catch (err) {
      throw new Error(`Fallo cargando src/${file}: ${err.message}`);
    }
  }

  function evaluate(expression) {
    return vm.runInContext(expression, sandbox);
  }

  return { sandbox, dom, order, evaluate };
}

module.exports = { loadScene, readScriptOrder, SRC_DIR, INDEX_HTML };
