# Documentación del proyecto

Escena 3D que corre **directamente en el navegador**: una cámara camina en bucle por un camino circular mientras los árboles y rocas **aparecen saliendo de la niebla** y **desaparecen en ella** a medida que avanzamos. El usuario puede ajustar la niebla en vivo para explorar el efecto.

- Sin instalación: una sola página estática, sin build ni dependencias externas.
- 100 % autocontenido: p5.js se incluye localmente y todas las texturas se **generan por código** (ruido procedural). No hay imágenes, fuentes ni servicios de terceros.
- Bucle perfecto: al completar la vuelta (48 s) la escena vuelve exactamente a su estado inicial, sin saltos.

**Verlo en vivo:** <https://kouzouakizuki.github.io/FogShaderEffect-Processing/>

---

## Tabla de contenidos

- [Documentos del repositorio](#documentos-del-repositorio)
- [Correr localmente](#correr-localmente)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo funciona](#cómo-funciona)
  - [Cámara y bucle](#cámara-y-bucle)
  - [Niebla (shader GLSL)](#niebla-shader-glsl)
  - [Texturas procedurales](#texturas-procedurales)
  - [Bosque (generación determinista con colisiones)](#bosque-generación-determinista-con-colisiones)
  - [Interacción (panel de niebla)](#interacción-panel-de-niebla)
- [Parámetros clave](#parámetros-clave)
- [Rendimiento y soporte móvil](#rendimiento-y-soporte-móvil)
- [Rendimiento: culling por distancia](#rendimiento-culling-por-distancia)
- [Herramientas de desarrollo](#herramientas-de-desarrollo)
- [Pruebas](#pruebas)
- [Despliegue](#despliegue)
- [Licencia](#licencia)

---

## Documentos del repositorio

| Documento                                                                           | Propósito                                                                                                                |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`README.md`](../README.md)                                                         | Portada pública: características, demo visual, estructura, cómo correrlo, badges y despliegue                            |
| [`CHANGELOG.md`](../CHANGELOG.md)                                                   | Historial de cambios en formato _Keep a Changelog_, con la entrada de la v1.0.0                                          |
| [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md)                                       | Contributor Covenant 2.1                                                                                                 |
| [`scripts/capture-demo.cjs`](../scripts/capture-demo.cjs)                           | Genera las capturas del README con Playwright (`npm run demo:capture`)                                                   |
| [`scripts/bench-rendimiento.cjs`](../scripts/bench-rendimiento.cjs)                 | Bancada de rendimiento: mide draw calls, geometrías y frame time con y sin culling (Etapa 8)                             |
| [`docs/documentacion.md`](documentacion.md)                                         | **Fuente de verdad interna** (este archivo): cómo funciona la escena por dentro                                          |
| [`docs/rendimiento.md`](rendimiento.md)                                             | Métricas de rendimiento antes/después del culling por distancia y cómo reproducirlas                                     |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md)                                             | Cómo contribuir: licencia, correr localmente (servidor obligatorio), estructura ESM, sintonizado en `config.js`, commits |
| [`.github/ISSUE_TEMPLATE/bug_report.yml`](../.github/ISSUE_TEMPLATE/bug_report.yml) | Plantilla de reporte de bug (entorno, pasos, consola)                                                                    |
| [`.github/pull_request_template.md`](../.github/pull_request_template.md)           | Plantilla de pull request (qué cambia, cómo se probó, checklist de docs)                                                 |
| [`package.json`](../package.json)                                                   | Scripts de desarrollo (lint, format, serve, test:unit, test:e2e) y devDependencies                                       |
| [`vitest.config.js`](../vitest.config.js)                                           | Configuración de Vitest (entorno `node`, cobertura excluyendo `p5.min.js`)                                               |
| [`playwright.config.js`](../playwright.config.js)                                   | Configuración de Playwright (servidor estático en `src/`, proyectos chromium/firefox)                                    |
| [`tests/`](../tests/)                                                               | Pruebas: `unit/` (Vitest) y `e2e/` (Playwright), con `helpers/` de carga de la escena                                    |
| [`eslint.config.js`](../eslint.config.js)                                           | Configuración flat de ESLint (globals de p5 y del proyecto)                                                              |
| [`.prettierrc`](../.prettierrc) / [`.prettierignore`](../.prettierignore)           | Estilo de formato y rutas excluidas                                                                                      |
| [`LICENSE`](../LICENSE)                                                             | Licencia AGPL-3.0 del proyecto                                                                                           |

## Correr localmente

No hay dependencias ni paso de build, pero **sí hace falta un servidor estático**: la app usa ES modules (`<script type="module">`) y los módulos se bloquean bajo el protocolo `file://` por CORS. Cualquier servidor sirve:

```sh
# desde la raíz del repo
npx serve src
python -m http.server 8000 --directory src
```

Y abrir `http://localhost:8000` en el navegador. Requiere soporte WebGL.

> La carpeta [`src/`](../src/) **es la raíz del sitio publicado**: los paths relativos dentro de [`index.html`](../src/index.html) asumen que se sirve desde ahí.

## Estructura del proyecto

```
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── bug_report.yml
│   ├── pull_request_template.md
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── .prettierrc
├── .prettierignore
├── CHANGELOG.md
├── CONTRIBUTING.md
├── eslint.config.js
├── LICENSE
├── package.json
├── package-lock.json
├── playwright.config.js
├── vitest.config.js
├── README.md
├── docs/
│   ├── demo.png
│   ├── demo-dense.png
│   ├── documentacion.md
│   └── rendimiento.md
├── scripts/
│   ├── bench-rendimiento.cjs
│   └── capture-demo.cjs
├── tests/
│   ├── helpers/
│   │   ├── load-scene.js
│   │   └── p5-stub.js
│   ├── unit/
│   │   ├── fog-clamps.test.js
│   │   ├── forest.test.js
│   │   └── textures.test.js
│   └── e2e/
│       └── smoke.spec.js
└── src/
    ├── index.html
    ├── libraries/
    │   └── p5.min.js
    ├── main.js                 # punto de entrada ESM (setup / draw)
    ├── config.js
    ├── fog.js
    ├── textures.js
    ├── entities.js
    └── ui.js
```

`node_modules/` no se versiona (está en [`.gitignore`](../.gitignore)); `package-lock.json` sí, para que CI reproduzca la instalación exacta con `npm ci`.

La app es una **página de un solo módulo de entrada**: [`index.html`](../src/index.html) carga p5.js como script clásico vendorizado y [`main.js`](../src/main.js) como `<script type="module">`. El resto de los archivos se cargan con `import`/`export` explícitos, de modo que **ya no existe orden de carga manual ni `?v=N`**: el navegador resuelve el grafo de dependencias solo.

> **Vendorizado:** [`libraries/p5.min.js`](../src/libraries/p5.min.js) (p5.js 1.10.0, licencia LGPL-2.1) se incluye tal cual desde la distribución oficial. **No editar** ni formatear: al ser un bundle minificado de ~1,2 MB, cualquier cambio local se pierde al actualizar la librería y ensucia los diffs. Las herramientas del repo (lintado, formateo, cobertura) lo excluyen.

Grafo de imports (flecha = "importa de"):

```
main.js ──► config.js   (constantes, estado de niebla, setters)
       ├─► textures.js ─► config.js
       ├─► entities.js ─► config.js, textures.js
       ├─► fog.js ──────► config.js
       └─► ui.js ───────► config.js
```

| Archivo                                             | Rol                                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| [`libraries/p5.min.js`](../src/libraries/p5.min.js) | Librería gráfica (**vendorizado**, no editar; script clásico)              |
| [`main.js`](../src/main.js)                         | Punto de entrada ESM: `setup` / `draw` / `windowResized` + hook de pruebas |
| [`config.js`](../src/config.js)                     | Constantes y estado de módulo (`fogNear` / `fogFar` con setters)           |
| [`fog.js`](../src/fog.js)                           | Shader de niebla (`initFog` / `applyFog`)                                  |
| [`textures.js`](../src/textures.js)                 | Texturas procedurales (`makeTextures`, `tileNoise`)                        |
| [`entities.js`](../src/entities.js)                 | Entidades y generación de escena (`generateForest`, `draw*`)               |
| [`ui.js`](../src/ui.js)                             | Interfaz de niebla (`initFogUI`, clampadores puros)                        |

## Cómo funciona

### Cámara y bucle

[`draw()`](../src/main.js) avanza un reloj `t` (limitado por `MAX_DELTA_MS` para evitar saltos si la pestaña queda en segundo plano) y calcula el ángulo `theta = 2π · (t % SECONDS_PER_LAP) / SECONDS_PER_LAP`. Al usar módulo, la vuelta completa se repite **sin corte** al reiniciar.

[`setupCamera(theta)`](../src/main.js) coloca la cámara:

- **Posición** sobre el anillo: `(PATH_RADIUS·cos θ, y, PATH_RADIUS·sin θ)`.
- **Rebote de caminata**: `y = CAMERA_HEIGHT + WALK_BOUNCE_AMPLITUDE·|sin(96π·progreso)|` → 96 rebotes por vuelta, como pasos.
- **Mira al frente**: el punto de mira va adelantado en `LOOK_AHEAD_ANGLE` sobre el mismo anillo, a la misma altura.
- **Proyección**: `perspective(60°, aspect, 0.1, FAR_PLANE)`.

### Niebla (shader GLSL)

El efecto central no usa `p5.fog()`, sino un **shader a medida** en [`fog.js`](../src/fog.js) aplicado a toda la escena con [`applyFog()`](../src/fog.js) (que se invoca en cada frame tras actualizar los uniformes, y de nuevo al redimensionar la ventana).

- **Vertex** ([`fogVert`](../src/fog.js)): tras la transformación a espacio de vista, calcula la distancia `varViewDist = length(viewPos.xyz)` y la envía al fragment como varying.
- **Fragment** ([`fogFrag`](../src/fog.js)):
  1. `span = max(fogFar − fogNear, 1.0)` — evita división por cero si los valores se cruzan.
  2. `f = clamp((varViewDist − fogNear) / span, 0, 1)`.
  3. `f = f·f·(3 − 2·f)` — curva **smoothstep** (más suave que una rampa lineal).
  4. `gl_FragColor = mix(colorDeTextura, fogColor/255, f)`.

Resultado: cada pixel se mezcla con el color de la niebla según su distancia a la cámara. Lo más lejano se funde por completo con el fondo (que es el mismo `fogColor`), lo cercano se ve nítido; de ahí el "revelado" de los objetos. El panel DOM de controles está fuera del pipeline WebGL, por lo que no sufre las restricciones de texturas WebGL (solo se dibujan texturas de potencia de 2).

### Texturas procedurales

[`makeTextures()`](../src/textures.js) genera las 5 texturas en `setup()` con `createGraphics()` y `pixelDensity(1)`, píxel por píxel:

| Textura                                | Tamaño  | Apariencia                                           |
| -------------------------------------- | ------- | ---------------------------------------------------- |
| [`makeGrassTex()`](../src/textures.js) | 512×512 | Césped: manchas grandes claras/oscuras + grano fino  |
| [`makePathTex()`](../src/textures.js)  | 256×256 | Camino de tierra/grava con borde oscuro arriba/abajo |
| [`makeTreeTex()`](../src/textures.js)  | 256×256 | Hoja verde en bandas, más oscura hacia abajo         |
| [`makeTrunkTex()`](../src/textures.js) | 128×256 | Corteza marrón con vetas, más oscura en la base      |
| [`makeRockTex()`](../src/textures.js)  | 128×128 | Roca gris con dos escalas de ruido                   |

Todas usan [`tileNoise()`](../src/textures.js): muestrea `noise()` con **coordenadas espejadas** (`min(x, S−x)`) de modo que el ruido es **teselable sin costuras** al aplicar `textureWrap(REPEAT)`. La semilla [`NOISE_SEED`](../src/config.js) (42) hace la generación determinista entre cargas.

> **Verificación de la simetría del espejado.** El espejo `min(x, S−x)` **ya es simétrico y continuo**: es idéntico a `S/2 − |x − S/2|` (diferencia 0 en los 5 tamaños y en todos los `x` de `[0, S]`, incluidos los no enteros que usan `tree` y `trunk` con `y*0.3` / `y*0.35`). En particular `tileNoise(S,S,s,0,y) === tileNoise(S,S,s,S,y)` para cualquier `y` y escala, que es la invariante que exige `textureWrap(REPEAT)`.
>
> Medido con una réplica del `noise()` de p5.js 1.10.0 (value noise de 4 octavas, LCG con semilla 42) sobre las 5 texturas reales: el salto en la costura (`REPEAT` solo se aplica a [`grassTex`](../src/entities.js) y [`pathTex`](../src/entities.js)) es de **5.0** en césped y **2.0** en camino, frente a un salto medio entre píxeles adyacentes de 1.4 y 2.1: la costura queda **por debajo del grano fino de la propia textura**, es decir, no hay artifact visible. Los saltos grandes (30–60) que muestran `treeTex`, `trunkTex` y `rockTex` **no son costuras**: esas tres se mapean en `cylinder`, `cone` y `sphere` **sin** `textureWrap(REPEAT)` (ver [`drawTree()`](../src/entities.js), [`drawRock()`](../src/entities.js)), donde las coordenadas UV no envuelven.
>
> Conclusión: **no existe bug de espejado en `tileNoise()`** y la función no requiere cambio.

### Bosque (generación determinista con colisiones)

[`generateForest()`](../src/entities.js) coloca `FOREST_COUNT` elementos con `randomSeed(RANDOM_SEED)` (idéntico en cada carga):

- **Ubicación**: en dos bandas anulares alrededor del camino — interior [`FOREST_BAND_INNER`](../src/config.js) (130–175) y exterior [`FOREST_BAND_OUTER`](../src/config.js) (240–330) — a un ángulo aleatorio.
- **Tipo**: 80 % árboles (`TREE_RATIO`), 20 % rocas.
- **Dimensiones**: altura 45–90, grosor 14–24 (aleatorio por elemento).
- **Sin superposiciones**: [`fits()`](../src/entities.js) rechaza candidatos cuyo radio de colisión (radio del tronco o de la roca + `COLLISION_MARGIN`) solape con cualquier elemento ya colocado, reintentando hasta `MAX_PLACEMENT_ATTEMPTS` (60) veces; [`verifyNoCollisions()`](../src/entities.js) hace `assert` de par a par como verificación final en consola.
- **Árbol** ([`drawTree()`](../src/entities.js)): tronco cilíndrico (25 % de la altura) + copa cónica (80 %) con 30 % de solape sobre el tronco.
- **Roca** ([`drawRock()`](../src/entities.js)): esfera aplanada (escala Y 0.7) con rotación Y aleatoria y 25 % de su radio enterrado en el suelo.

La escena se completa con:

- **Suelo** ([`drawGround()`](../src/entities.js)): plano de `GRASS_SIZE` (1400) con `GROUND_DETAIL` segmentos — clave para que la niebla se **interpole bien cerca de la cámara**.
- **Camino** ([`drawPath()`](../src/entities.js)): tórus de radio `PATH_RADIUS` (200), radio de tubo 10, hundido `PATH_SUNK` (6) respecto al suelo, con la textura de grava repetida.

### Interacción (panel de niebla)

[`initFogUI()`](../src/ui.js) construye por DOM (sin texturas, sin pipeline WebGL) un panel fijo con dos sliders:

| Control   | Rango                                                      | Efecto                                    |
| --------- | ---------------------------------------------------------- | ----------------------------------------- |
| `fogNear` | [`FOG_NEAR_MIN`–`FOG_NEAR_MAX`](../src/config.js) (0–300)  | Distancia a la que **empieza** el fundido |
| `fogFar`  | [`FOG_FAR_MIN`–`FOG_FAR_MAX`](../src/config.js) (100–1000) | Distancia a la que hay **niebla total**   |

Los manejadores `input` clavan un **gap mínimo** `FOG_MIN_GAP` (10) entre ambos valores, de modo que `near` nunca cruza `far`: el shader queda **inmune a NaN** (corrige el render negro que aparecía en Brave al cruzar los sliders). Cada cambio se refleja en el siguiente frame, ya que [`applyFog()`](../src/fog.js) reenvía los uniformes en cada `draw()`.

## Parámetros clave

Todo el sintonizado vive en [`config.js`](../src/config.js) — sin tocar lógica:

| Constante                                                            | Valor (desktop / móvil) | Significado                                   |
| -------------------------------------------------------------------- | ----------------------- | --------------------------------------------- |
| [`NOISE_SEED`](../src/config.js) / [`RANDOM_SEED`](../src/config.js) | 42 / 42                 | Semillas de texturas y del bosque             |
| [`fogColor`](../src/config.js)                                       | `[205, 214, 228]`       | Color de fondo y de la niebla                 |
| [`PATH_RADIUS`](../src/config.js)                                    | 200                     | Radio del camino circular                     |
| [`CAMERA_HEIGHT`](../src/config.js)                                  | 30                      | Altura de la cámara                           |
| [`SECONDS_PER_LAP`](../src/config.js)                                | 48                      | Duración de una vuelta                        |
| [`WALK_BOUNCE_AMPLITUDE`](../src/config.js)                          | 2                       | Amplitud del rebote de caminata               |
| [`WALK_STEPS_PER_LAP`](../src/config.js)                             | 96                      | Rebotes por vuelta                            |
| [`LOOK_AHEAD_ANGLE`](../src/config.js)                               | 0.02 rad                | Antelación del punto de mira                  |
| [`fogNear`](../src/config.js) / [`fogFar`](../src/config.js)         | 80 / 500                | Rampa de niebla inicial (ajustables en vivo)  |
| [`FAR_PLANE`](../src/config.js)                                      | 2000                    | Plano lejano de proyección                    |
| [`GRASS_SIZE`](../src/config.js)                                     | 1400                    | Extensión del suelo                           |
| [`GROUND_DETAIL`](../src/config.js)                                  | 32 / 16                 | Subdivisiones del suelo (precisión de niebla) |
| [`PATH_RING_SEGMENTS`](../src/config.js)                             | 128 / 96                | Resolución del anillo                         |
| [`FOREST_COUNT`](../src/config.js)                                   | 100 / 60                | N.º de árboles + rocas                        |

## Rendimiento y soporte móvil

[`config.js`](../src/config.js) detecta móviles por `userAgent` (`IS_MOBILE`) y degrada lo justo para mantener fluidez:

| Ajuste                        | Desktop | Móvil |
| ----------------------------- | ------- | ----- |
| `MAX_PIXEL_DENSITY`           | 2       | 1.5   |
| `FRAME_RATE_TARGET` (fps)     | 60      | 30    |
| `GROUND_DETAIL` (suelo)       | 32      | 16    |
| `FOREST_COUNT` (elementos)    | 100     | 60    |
| `PATH_RING_SEGMENTS` (anillo) | 128     | 96    |
| `TREE_DETAIL` / `ROCK_DETAIL` | 8       | 6     |

Además: `MAX_DELTA_MS` (100 ms) limita el avance del reloj en frames largos, y [`windowResized()`](../src/main.js) usa un debounce de 150 ms para redimensionar el canvas y reaplicar el shader.

## Rendimiento: culling por distancia

[`drawForest()`](../src/entities.js) aplica **culling por distancia**: salta los elementos cuya distancia en el plano XZ a la cámara supera `fogFar + collisionRadius(e)` —es decir, los que el propio shader ya habría fundido por completo con el color de la niebla (ver [`fogFrag`](../src/fog.js)). Como el fondo se pinta con el mismo `fogColor`, omitirlos **no cambia ni un píxel** de la imagen.

- **Umbral en vivo**: [`drawForest()`](../src/entities.js) lee `fogFar` de [`config.js`](../src/config.js) en cada frame (binding vivo de ES module), así que el recorte sigue al slider sin sincronización adicional. [`setCamera(x, y, z)`](../src/entities.js) registra la posición de cámara que usa [`setupCamera()`](../src/main.js) en cada frame.
- **Umbral conservador**: se usa el **radio de colisión** ([`collisionRadius()`](../src/entities.js), mayor que el radio visual) para no recortar nunca un elemento que todavía asoma por el borde.
- **Interruptor**: [`setCullingEnabled(enabled)`](../src/entities.js) existe para la bancada de rendimiento, que necesita medir el caso "sin culling" con el mismo código; en la app nunca se llama. El hook [`window.__fogScene`](../src/main.js) expone `camera()`, `culling()`, `isCullingEnabled()` y `setCullingEnabled()` para pruebas y mediciones.
- **Métricas**: [`scripts/bench-rendimiento.cjs`](../scripts/bench-rendimiento.cjs) mide draw calls, geometrías y frame time con y sin culling; los números antes/después y cómo reproducirlos están en [`docs/rendimiento.md`](rendimiento.md). Resumen: con la niebla por defecto (`fogFar = 500`) el ahorro es pequeño (~2,5 % de draw calls) porque casi ningún elemento supera el umbral; con niebla densa (`fogFar = 160`) se cullean ~77 de cada 100 elementos y los draw calls caen un ~76 %.

## Herramientas de desarrollo

La app **no tiene build**, pero el repo incluye calidad estática y CI. Las dependencias son solo de desarrollo (eslint, prettier, globals) y se instalan con `npm install`.

| Script                     | Qué hace                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| `npm run lint`             | ESLint sobre todo el repo                                                                      |
| `npm run format`           | Prettier reescribe el código con el estilo del repo                                            |
| `npm run format:check`     | Verifica el formato sin escribir (lo usa el CI)                                                |
| `npm run serve`            | Sirve [`src/`](../src/) para ver la demo                                                       |
| `npm run test:unit`        | Vitest sobre [`tests/unit/`](../tests/unit/) (lógica pura, sin navegador)                      |
| `npm run test:unit:watch`  | Ídem en modo watch                                                                             |
| `npm run test:e2e`         | Playwright sobre [`tests/e2e/`](../tests/e2e/) (navegador real)                                |
| `npm run test:e2e:install` | Descarga los navegadores de Playwright (solo la primera vez)                                   |
| `npm run demo:serve`       | Sirve `src/` en el puerto 3000 (el que espera el script de capturas)                           |
| `npm run demo:capture`     | Regenera [`docs/demo.png`](../docs/demo.png) y [`docs/demo-dense.png`](../docs/demo-dense.png) |

> La bancada de rendimiento ([`scripts/bench-rendimiento.cjs`](../scripts/bench-rendimiento.cjs)) no tiene script npm: se ejecuta con `node` sobre la demo servida, con flags `--fog`, `--fog-near`, `--frames`, `--out`, `--culling=off` y `--no-capture` (ver [Rendimiento: culling por distancia](#rendimiento-culling-por-distancia) y [`docs/rendimiento.md`](rendimiento.md)).

### Capturas de la demo

[`scripts/capture-demo.cjs`](../scripts/capture-demo.cjs) (`npm run demo:capture`) abre la demo en Chromium con el mismo arranque por software que usa el E2E (`--use-angle=swiftshader`), espera a que `setup()` termine (comprobando `window.__fogScene`) y dispara dos screenshots de 800×450:

| Archivo                                         | Niebla                     | Uso                         |
| ----------------------------------------------- | -------------------------- | --------------------------- |
| [`docs/demo.png`](../docs/demo.png)             | valores por defecto        | imagen principal del README |
| [`docs/demo-dense.png`](../docs/demo-dense.png) | `fogNear 0` / `fogFar 160` | muestra el fundido cerrado  |

Antes de terminar, el script **verifica que la imagen contiene la escena**: decodifica el PNG (inflate + deshacer filtros, sin dependencias extra) y comprueba luminancia media, proporción de píxeles no negros y colores distintos. Así una captura en negro —el fallo típico si el shader no compila— hace fallar el comando en vez de colarse en el README.

Requiere la demo servida: `npm run demo:serve` en una terminal y `npm run demo:capture` en otra. La URL se puede cambiar con la variable `DEMO_URL`.

> Esto genera **capturas estáticas**, no el GIF animado: para la animación se graba la demo con OBS o la grabación de pantalla del sistema.

### ESLint (flat config, v9)

[`eslint.config.js`](../eslint.config.js) analiza `src/**/*.js` y `tests/**/*.js` con `ecmaVersion: 2022` y `sourceType: "module"` (la app y las pruebas son ES modules). Reglas: `no-undef: error` y `no-unused-vars: warn`.

**Por qué aún queda una lista larga de globals:** con los `import`/`export` explícitos, las constantes del proyecto ya viajan entre módulos y ESLint las ve sin declararla. Lo que **no** se puede eliminar son los globals de p5.js (`createCanvas`, `noise`, `TWO_PI`, `REPEAT`…) y los del navegador (`window`, `document`, `navigator`): los aporta el script clásico [`p5.min.js`](../src/libraries/p5.min.js) en tiempo de ejecución y no hay forma de importarlos. El archivo los declara en tres grupos: globals del navegador (`globals.browser`), globals de p5.js 1.10.0 y los globals de las pruebas (`describe`, `it`, `__fogScene`).

`src/libraries/p5.min.js` está **excluido** del lint (bundle vendorizado minificado).

### Prettier

[`​.prettierrc`](../.prettierrc): `printWidth: 100`, `singleQuote: true`, `semi: true`. [`​.prettierignore`](../.prettierignore) excluye `src/libraries/` (p5 vendorizado), `coverage/`, `playwright-report/`, `test-results/` y `node_modules/`.

> El estilo del repo se normalizó con un formateo masivo único. Verificado que no altera la lógica: la ejecución de `setup()` + 3 `draw()` produce **salida idéntica** (llamadas, uniforms y asserts) antes y después del formateo.

### CI (`.github/workflows/ci.yml`)

Job `lint` en matriz **ubuntu-latest + windows-latest** con Node 20 y caché npm (`actions/setup-node@v4` + `cache: npm`), que ejecuta `npm ci`, `npm run lint` y `npm run format:check`. `fail-fast: false` para que un fallo en Windows no oculte el de Linux.

Además, los jobs `unit` (Vitest con cobertura, artefacto `coverage-unit`) y `e2e` (Playwright en matriz `chromium`/`firefox`, artefacto `playwright-report-<browser>`, `retention-days: 7`). Ver [Pruebas](#pruebas).

## Pruebas

Dos niveles, ambos sobre los módulos reales de `src/`: la lógica pura se testea en Node (Vitest) y el arranque real se comprueba en un navegador (Playwright).

> **Nota ESM:** los módulos de la app **no** se pueden abrir con `file://` (CORS). Para ver la demo a mano hace falta un servidor estático (`npm run serve`); el E2E levanta el suyo solo.

```sh
npm install                  # solo la primera vez
npm run test:e2e:install     # descarga chromium y firefox (solo la primera vez)

npm run test:unit            # Vitest — rápido, sin navegador
npm run test:e2e             # Playwright — levanta su propio servidor estático
```

### Unitarias (Vitest + jsdom)

[`tests/unit/`](../tests/unit/) prueba la lógica de negocio con los módulos **reales** de `src/` mediante `import` estáticos (no hay copias ni `vm`): cada test importa directamente lo que quiere verificar. [`tests/helpers/load-scene.js`](../tests/helpers/load-scene.js) (`setupTestEnv()`) instala el entorno que antes daba el scope compartido de los scripts clásicos: un DOM de jsdom (`window`, `document`, `navigator`) y la API de p5. [`tests/helpers/p5-stub.js`](../tests/helpers/p5-stub.js) (`installP5Globals()`) sustituye la API de p5 por un mínimo determinista (LCG para `random`/`randomSeed` y value noise para `noise`/`noiseSeed`), de modo que `generateForest()` y las texturas dan **el mismo resultado en cada ejecución**.

| Archivo                                                  | Qué cubre                                                                                                                                                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`fog-clamps.test.js`](../tests/unit/fog-clamps.test.js) | `clampFogNear` / `clampFogFar`: rangos, gap mínimo `FOG_MIN_GAP`, `NaN`, strings del DOM, invariantes en arrastres                                                                                         |
| [`forest.test.js`](../tests/unit/forest.test.js)         | `collisionRadius` por tipo, `fits()` (misma posición → false, distancia exacta → true), `generateForest()` determinista y sin solapes, y el culling (`isHiddenByFog` / `drawForest` / `setCullingEnabled`) |
| [`textures.test.js`](../tests/unit/textures.test.js)     | Teselabilidad de `tileNoise()`: simetría de bordes en los 5 tamaños reales y salto de costura por debajo del grano                                                                                         |

Estos tests existen porque la lógica que causó el **render negro en Brave** (los sliders de niebla cruzándose) vive ahora en funciones puras: [`clampFogNear()`](../src/ui.js) y [`clampFogFar()`](../src/ui.js) son las que usan los listeners `input`, así que lo que se prueba es exactamente lo que corre en la demo.

La cobertura se mide con `npm run test:unit -- --coverage`, que **excluye `src/libraries/p5.min.js`** (bundle vendorizado minificado: medirla arruinaría el porcentaje).

> **Cobertura ya real:** con la migración a ES modules los tests hacen `import` estáticos de los módulos de `src/`, así que el provider `v8` de Vitest sí asocia el código ejecutado con su archivo de origen y el informe deja de salir en 0 %. El job `unit` del CI sube el artefacto `coverage-unit`.

### E2E (Playwright)

[`tests/e2e/smoke.spec.js`](../tests/e2e/smoke.spec.js) arranca la demo en un navegador real con el `webServer` de Playwright (`serve src -l 3000`, resuelto desde `node_modules`) y comprueba:

1. **Consola limpia**: cero errores y cero warnings (esto captura los `console.assert` de [`verifyNoCollisions()`](../src/entities.js) y cualquier fallo de compilación del shader). Se filtran únicamente los mensajes del **driver OpenGL** (`GL Driver Message`, `GPU stall due to ReadPixels`), que emite el navegador por rendimiento —no la app— y son inevitables con SwiftShader.
2. **Canvas de la escena visible** (`canvas.p5Canvas`) y `window.__fogScene` disponible tras `setup()`.
3. **Bosque generado**: `elements.length > 0` y solo tipos `tree`/`rock`.
4. **Invariante del gap**: al llevar `#fog-near` al máximo (y `#fog-far` al mínimo) se verifica vía `__fogScene` que `fogNear <= fogFar - 10`.

> **Detalle trampa del locator:** p5 deja en el DOM **seis** `<canvas>`: el de la escena más los cinco de `createGraphics()` (las texturas procedurales). Un `page.locator('canvas')` genérico provoca _strict mode violation_ en Playwright, por lo que el test usa `canvas.p5Canvas`.

El hook [`installDebugHook()`](../src/main.js) es lo que hace posible comprobar **estado** en vez de píxeles: expone getters de `elements`, `fogNear` y `fogFar`, además de `camera()`, `culling()`, `isCullingEnabled()` y `setCullingEnabled()` sobre `window.__fogScene` (estos últimos los usa la bancada de rendimiento para medir el caso con y sin culling).

> **WebGL en CI:** el proyecto `chromium` lanza el navegador con `--use-angle=swiftshader` (render por software), porque los runners de GitHub no tienen GPU. `firefox` se mantiene en `continue-on-error` las primeras semanas por ser el más propenso a flakiness con WebGL; se retira cuando la suite sea estable.

### Correrlas en Windows y Linux

Los dos comandos funcionan igual en ambos sistemas (no hay scripts shell ni rutas absolutas):

```sh
npm run test:unit     # Windows (cmd / PowerShell) y Linux idénticos
npm run test:e2e      # ídem
```

Requisitos: Node 20+ y, para E2E, los navegadores descargados con `npm run test:e2e:install`. El E2E necesita el puerto **3000** libre (`playwright.config.js` lo fija como `baseURL`); si está ocupado, Playwright reutiliza el servidor que ya esté sirviendo `src/` cuando se ejecuta en local.

El `webServer` arranca `serve` desde `node_modules` (es una devDependency) en vez de usar `npx serve`: con `npx` el arranque intenta descargar el paquete y puede superar el timeout en máquinas sin caché.

**Estado verificado en local (Windows, Node 24):** `npm run test:unit` → 50 tests en verde; `npx playwright test --project=chromium` → 4 tests en verde (~22 s).

## Despliegue

Despliegue **automático a GitHub Pages** con el workflow [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml):

- Se dispara con `workflow_run` cuando el workflow **CI** termina con **éxito** en `main` (el deploy queda gateado por lint). También se puede lanzar a mano con `workflow_dispatch`.
- Una condición `if` en el job impide el despliegue si el CI disparador falló (`workflow_run` se ejecuta también en los fallos).
- Sube la carpeta [`src/`](../src/) como artefacto de la página (es la raíz del sitio) y la despliega con `actions/deploy-pages@v4`.

URL pública: <https://kouzouakizuki.github.io/FogShaderEffect-Processing/>

```sh
git push origin main   # → CI corre; si pasa, se despliega solo
```

## Licencia

[AGPL-3.0](../LICENSE).
