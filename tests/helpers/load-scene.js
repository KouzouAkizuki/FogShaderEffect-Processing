/**
 * Prepara el entorno de las pruebas unitarias (Node + jsdom).
 */

import { JSDOM } from 'jsdom';
import { installP5Globals } from './p5-stub.js';

let installed = false;

export function setupTestEnv() {
  if (installed) return;
  installed = true;

  installP5Globals();

  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/',
  });

  const define = (name, value) =>
    Object.defineProperty(globalThis, name, {
      value,
      writable: true,
      configurable: true,
    });

  define('window', dom.window);
  define('document', dom.window.document);
  define('navigator', dom.window.navigator);
}
