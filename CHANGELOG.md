# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto adhiere a [Versionado Semántico](https://semver.org/lang/es/).

## [Unreleased]

### Changed

- **Migración a ES modules**: `src/index.html` ahora carga un único `<script type="module" src="main.js">` (más p5.js como script clásico vendorizado) y los seis módulos de `src/` se conectan con `import` / `export` explícitos. Desaparecen el orden de carga manual y los `?v=N` de los `<script>`.
- Las pruebas unitarias dejan de cargar los scripts en un `vm`: ahora hacen `import` estáticos de los módulos reales de `src/` y solo instalan el entorno (jsdom + stub de p5) con `setupTestEnv()`. La cobertura `v8` de Vitest pasa a medir de verdad `src/`.
- `eslint.config.js` usa `sourceType: "module"` para `src/` y `tests/`.
- Documentación actualizada: se elimina la opción de abrir el HTML con `file://` (los módulos lo bloquean por CORS) y se documenta el grafo de imports en su lugar.

## [1.0.0] - 2026-12-26

Primera versión pública de **Fog Shader — Caminata en el anillo brumoso**: una escena 3D que corre directamente en el navegador, con una cámara que camina en bucle por un camino circular mientras los árboles y rocas aparecen y desaparecen en la niebla.

### Added

- **Escena 3D con niebla por shader GLSL a medida** (`src/fog.js`): el vertex shader calcula la distancia en espacio de vista y el fragment shader aplica una rampa _smoothstep_ entre `fogNear` y `fogFar`, fundiendo cada píxel con el color de la niebla. No usa `p5.fog()`.
- **Panel de niebla en vivo** (`src/ui.js`): dos sliders (`fogNear`, `fogFar`) construidos por DOM, fuera del pipeline WebGL, que se reflejan en el siguiente frame.
- **Bucle perfecto de 48 s** con rebote de caminata: el reloj usa módulo sobre `SECONDS_PER_LAP`, de modo que la vuelta se repite sin cortes ni saltos.
- **Bosque procedural determinista** (`src/entities.js`): `FOREST_COUNT` elementos colocados en dos bandas anulares con `randomSeed(RANDOM_SEED)`, sin superposiciones (reintentos limitados por `MAX_PLACEMENT_ATTEMPTS` y verificación final par a par).
- **Texturas 100 % generadas por código** (`src/textures.js`): césped, camino, hoja, corteza y roca pintadas píxel a píxel con ruido teselable (`tileNoise`) para `textureWrap(REPEAT)`. Cero imágenes externas.
- **Adaptación a móviles** (`src/config.js`): detección por `userAgent` que degrada fps, `pixelDensity`, detalle del suelo y cantidad de bosque.
- **Infraestructura de calidad**: `package.json` con scripts, ESLint 9 (flat config) con globals de p5 declarados, Prettier y `.gitattributes` con `eol=lf`.
- **CI multiplataforma** (`.github/workflows/ci.yml`): job `lint` en matriz Ubuntu/Windows, más `unit` (Vitest con cobertura) y `e2e` (Playwright en chromium/firefox).
- **Pruebas**: 44 tests unitarios (`tests/unit/`) sobre la lógica real cargada por `vm` con un stub determinista de p5, y smoke E2E (`tests/e2e/`) que verifica consola limpia, canvas, bosque generado y la invariante del gap de niebla.
- **Documentación pública**: `README.md` con badges y demo visual, `docs/documentacion.md` como fuente de verdad interna, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` y plantillas de _issue_/PR.
- **Script de capturas** (`scripts/capture-demo.cjs`, `npm run demo:capture`): genera las imágenes del README con Playwright y verifica que la escena se renderizó (no un lienzo negro).

### Changed

- El **deploy a GitHub Pages** ahora se dispara con `workflow_run` cuando el workflow **CI** termina con éxito, de modo que la página nunca se publica con lint roto.
- Los **clampadores de los sliders** se extrajeron a funciones puras (`clampFogNear` / `clampFogFar`) que sanean `NaN` y garantizan el gap mínimo `FOG_MIN_GAP`; los listeners `input` las consumen. Esto corrige el **render negro** que aparecía en Brave al cruzar los sliders.
- Los **enlaces públicos** apuntan a la cuenta GitHub actual `KouzouAkizuki` (antes `shryhakakizuki` / `ShryhakAkizuki`).
- `src/libraries/p5.min.js` (p5.js 1.10.0, LGPL-2.1) queda documentado como **vendorizado**: no se edita ni se formatea, y las herramientas lo excluyen.

### Removed

- Código muerto: la constante sin usar `LESSON_MODE_NEAR_PLANE` y un `console.assert` comentado.

[Unreleased]: https://github.com/KouzouAkizuki/FogShaderEffect-Processing/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/KouzouAkizuki/FogShaderEffect-Processing/releases/tag/v1.0.0
