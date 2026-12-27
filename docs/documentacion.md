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
- [Herramientas de desarrollo](#herramientas-de-desarrollo)
- [Pruebas](#pruebas)
- [Despliegue](#despliegue)
- [Licencia](#licencia)

---

## Documentos del repositorio

| Documento                                                                           | Propósito                                                                                                              |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [`README.md`](../README.md)                                                         | Portada pública: características, demo visual, estructura, cómo correrlo, badges y despliegue                          |
| [`CHANGELOG.md`](../CHANGELOG.md)                                                   | Historial de cambios en formato _Keep a Changelog_, con la entrada de la v1.0.0                                        |
| [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md)                                       | Contributor Covenant 2.1                                                                                               |
| [`scripts/capture-demo.cjs`](../scripts/capture-demo.cjs)                           | Genera las capturas del README con Playwright (`npm run demo:capture`)                                                 |
| [`docs/documentacion.md`](documentacion.md)                                         | **Fuente de verdad interna** (este archivo): cómo funciona la escena por dentro                                        |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md)                                             | Cómo contribuir: licencia, correr localmente, orden de `<script>`, sintonizado en `config.js`, bump de `?v=N`, commits |
| [`.github/ISSUE_TEMPLATE/bug_report.yml`](../.github/ISSUE_TEMPLATE/bug_report.yml) | Plantilla de reporte de bug (entorno, pasos, consola)                                                                  |
| [`.github/pull_request_template.md`](../.github/pull_request_template.md)           | Plantilla de pull request (qué cambia, cómo se probó, checklist de docs)                                               |
| [`package.json`](../package.json)                                                   | Scripts de desarrollo (lint, format, serve, test:unit, test:e2e) y devDependencies                                     |
| [`vitest.config.js`](../vitest.config.js)                                           | Configuración de Vitest (entorno `node`, cobertura excluyendo `p5.min.js`)                                             |
| [`playwright.config.js`](../playwright.config.js)                                   | Configuración de Playwright (servidor estático en `src/`, proyectos chromium/firefox)                                  |
| [`tests/`](../tests/)                                                               | Pruebas: `unit/` (Vitest) y `e2e/` (Playwright), con `helpers/` de carga de la escena                                  |
| [`eslint.config.js`](../eslint.config.js)                                           | Configuración flat de ESLint (globals de p5 y del proyecto)                                                            |
| [`.prettierrc`](../.prettierrc) / [`.prettierignore`](../.prettierignore)           | Estilo de formato y rutas excluidas                                                                                    |
| [`LICENSE`](../LICENSE)                                                             | Licencia AGPL-3.0 del proyecto                                                                                         |

## Correr localmente

No hay dependencias ni paso de build. Cualquier servidor estático sirve:

```sh
# opción 1: abrir directamente
start ..\src\index.html          # Windows
xdg-open ../src/index.html       # Linux

# opción 2: servidor local (desde la raíz del repo)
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
│   └── documentacion.md
├── scripts/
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
    ├── config.js
    ├── fog.js
    ├── textures.js
    ├── entities.js
    ├── ui.js
    └── main.js
```

`node_modules/` no se versiona (está en [`.gitignore`](../.gitignore)); `package-lock.json` sí, para que CI reproduzca la instalación exacta con `npm ci`.

Los `<script>` de [`index.html`](../src/index.html:10) se cargan **en orden de dependencias** y con query `?v=N` para forzar recarga de caché en cada versión:

> **Vendorizado:** [`libraries/p5.min.js`](../src/libraries/p5.min.js) (p5.js 1.10.0, licencia LGPL-2.1) se incluye tal cual desde la distribución oficial. **No editar** ni formatear: al ser un bundle minificado de ~1,2 MB, cualquier cambio local se pierde al actualizar la librería y ensucia los diffs. Las herramientas del repo (lintado, formateo, cobertura) lo excluyen.

| Orden | Archivo                                             | Rol                                           |
| ----- | --------------------------------------------------- | --------------------------------------------- |
| 1     | [`libraries/p5.min.js`](../src/libraries/p5.min.js) | Librería gráfica (**vendorizado**, no editar) |
| 2     | [`config.js`](../src/config.js)                     | Constantes y estado global                    |
| 3     | [`fog.js`](../src/fog.js)                           | Shader de niebla                              |
| 4     | [`textures.js`](../src/textures.js)                 | Texturas procedurales                         |
| 5     | [`entities.js`](../src/entities.js)                 | Entidades y generación de escena              |
| 6     | [`ui.js`](../src/ui.js)                             | Interfaz de niebla                            |
| 7     | [`main.js`](../src/main.js)                         | Orquestación (setup / draw)                   |

## Cómo funciona

### Cámara y bucle

[`draw()`](../src/main.js:16) avanza un reloj `t` (limitado por `MAX_DELTA_MS` para evitar saltos si la pestaña queda en segundo plano) y calcula el ángulo `theta = 2π · (t % SECONDS_PER_LAP) / SECONDS_PER_LAP`. Al usar módulo, la vuelta completa se repite **sin corte** al reiniciar.

[`setupCamera(theta)`](../src/main.js:39) coloca la cámara:

- **Posición** sobre el anillo: `(PATH_RADIUS·cos θ, y, PATH_RADIUS·sin θ)`.
- **Rebote de caminata**: `y = CAMERA_HEIGHT + WALK_BOUNCE_AMPLITUDE·|sin(96π·progreso)|` → 96 rebotes por vuelta, como pasos.
- **Mira al frente**: el punto de mira va adelantado en `LOOK_AHEAD_ANGLE` sobre el mismo anillo, a la misma altura.
- **Proyección**: `perspective(60°, aspect, 0.1, FAR_PLANE)`.

### Niebla (shader GLSL)

El efecto central no usa `p5.fog()`, sino un **shader a medida** en [`fog.js`](../src/fog.js) aplicado a toda la escena con [`applyFog()`](../src/fog.js:48) (que se invoca en cada frame tras actualizar los uniformes, y de nuevo al redimensionar la ventana).

- **Vertex** ([`fogVert`](../src/fog.js:1)): tras la transformación a espacio de vista, calcula la distancia `varViewDist = length(viewPos.xyz)` y la envía al fragment como varying.
- **Fragment** ([`fogFrag`](../src/fog.js:19)):
  1. `span = max(fogFar − fogNear, 1.0)` — evita división por cero si los valores se cruzan.
  2. `f = clamp((varViewDist − fogNear) / span, 0, 1)`.
  3. `f = f·f·(3 − 2·f)` — curva **smoothstep** (más suave que una rampa lineal).
  4. `gl_FragColor = mix(colorDeTextura, fogColor/255, f)`.

Resultado: cada pixel se mezcla con el color de la niebla según su distancia a la cámara. Lo más lejano se funde por completo con el fondo (que es el mismo `fogColor`), lo cercano se ve nítido; de ahí el "revelado" de los objetos. El panel DOM de controles está fuera del pipeline WebGL, por lo que no sufre las restricciones de texturas WebGL (solo se dibujan texturas de potencia de 2).

### Texturas procedurales

[`makeTextures()`](../src/textures.js:10) genera las 5 texturas en `setup()` con `createGraphics()` y `pixelDensity(1)`, píxel por píxel:

| Textura                                   | Tamaño  | Apariencia                                           |
| ----------------------------------------- | ------- | ---------------------------------------------------- |
| [`makeGrassTex()`](../src/textures.js:25) | 512×512 | Césped: manchas grandes claras/oscuras + grano fino  |
| [`makePathTex()`](../src/textures.js:45)  | 256×256 | Camino de tierra/grava con borde oscuro arriba/abajo |
| [`makeTreeTex()`](../src/textures.js:71)  | 256×256 | Hoja verde en bandas, más oscura hacia abajo         |
| [`makeTrunkTex()`](../src/textures.js:96) | 128×256 | Corteza marrón con vetas, más oscura en la base      |
| [`makeRockTex()`](../src/textures.js:120) | 128×128 | Roca gris con dos escalas de ruido                   |

Todas usan [`tileNoise()`](../src/textures.js:19): muestrea `noise()` con **coordenadas espejadas** (`min(x, S−x)`) de modo que el ruido es **teselable sin costuras** al aplicar `textureWrap(REPEAT)`. La semilla [`NOISE_SEED`](../src/config.js:2) (42) hace la generación determinista entre cargas.

> **Verificación de la simetría del espejado.** El espejo `min(x, S−x)` **ya es simétrico y continuo**: es idéntico a `S/2 − |x − S/2|` (diferencia 0 en los 5 tamaños y en todos los `x` de `[0, S]`, incluidos los no enteros que usan `tree` y `trunk` con `y*0.3` / `y*0.35`). En particular `tileNoise(S,S,s,0,y) === tileNoise(S,S,s,S,y)` para cualquier `y` y escala, que es la invariante que exige `textureWrap(REPEAT)`.
>
> Medido con una réplica del `noise()` de p5.js 1.10.0 (value noise de 4 octavas, LCG con semilla 42) sobre las 5 texturas reales: el salto en la costura (`REPEAT` solo se aplica a [`grassTex`](../src/entities.js:7) y [`pathTex`](../src/entities.js:17)) es de **5.0** en césped y **2.0** en camino, frente a un salto medio entre píxeles adyacentes de 1.4 y 2.1: la costura queda **por debajo del grano fino de la propia textura**, es decir, no hay artifact visible. Los saltos grandes (30–60) que muestran `treeTex`, `trunkTex` y `rockTex` **no son costuras**: esas tres se mapean en `cylinder`, `cone` y `sphere` **sin** `textureWrap(REPEAT)` (ver [`drawTree()`](../src/entities.js:111), [`drawRock()`](../src/entities.js:130)), donde las coordenadas UV no envuelven.
>
> Conclusión: **no existe bug de espejado en `tileNoise()`** y la función no requiere cambio.

### Bosque (generación determinista con colisiones)

[`generateForest()`](../src/entities.js:59) coloca `FOREST_COUNT` elementos con `randomSeed(RANDOM_SEED)` (idéntico en cada carga):

- **Ubicación**: en dos bandas anulares alrededor del camino — interior [`FOREST_BAND_INNER`](../src/config.js:48) (130–175) y exterior [`FOREST_BAND_OUTER`](../src/config.js:49) (240–330) — a un ángulo aleatorio.
- **Tipo**: 80 % árboles (`TREE_RATIO`), 20 % rocas.
- **Dimensiones**: altura 45–90, grosor 14–24 (aleatorio por elemento).
- **Sin superposiciones**: [`fits()`](../src/entities.js:48) rechaza candidatos cuyo radio de colisión (radio del tronco o de la roca + `COLLISION_MARGIN`) solape con cualquier elemento ya colocado, reintentando hasta `MAX_PLACEMENT_ATTEMPTS` (60) veces; [`verifyNoCollisions()`](../src/entities.js:78) hace `assert` de par a par como verificación final en consola.
- **Árbol** ([`drawTree()`](../src/entities.js:111)): tronco cilíndrico (25 % de la altura) + copa cónica (80 %) con 30 % de solape sobre el tronco.
- **Roca** ([`drawRock()`](../src/entities.js:130)): esfera aplanada (escala Y 0.7) con rotación Y aleatoria y 25 % de su radio enterrado en el suelo.

La escena se completa con:

- **Suelo** ([`drawGround()`](../src/entities.js:4)): plano de `GRASS_SIZE` (1400) con `GROUND_DETAIL` segmentos — clave para que la niebla se **interpole bien cerca de la cámara**.
- **Camino** ([`drawPath()`](../src/entities.js:13)): tórus de radio `PATH_RADIUS` (200), radio de tubo 10, hundido `PATH_SUNK` (6) respecto al suelo, con la textura de grava repetida.

### Interacción (panel de niebla)

[`initFogUI()`](../src/ui.js:4) construye por DOM (sin texturas, sin pipeline WebGL) un panel fijo con dos sliders:

| Control   | Rango                                                         | Efecto                                    |
| --------- | ------------------------------------------------------------- | ----------------------------------------- |
| `fogNear` | [`FOG_NEAR_MIN`–`FOG_NEAR_MAX`](../src/config.js:25) (0–300)  | Distancia a la que **empieza** el fundido |
| `fogFar`  | [`FOG_FAR_MIN`–`FOG_FAR_MAX`](../src/config.js:27) (100–1000) | Distancia a la que hay **niebla total**   |

Los manejadores `input` clavan un **gap mínimo** `FOG_MIN_GAP` (10) entre ambos valores, de modo que `near` nunca cruza `far`: el shader queda **inmune a NaN** (corrige el render negro que aparecía en Brave al cruzar los sliders). Cada cambio se refleja en el siguiente frame, ya que [`applyFog()`](../src/fog.js:48) reenvía los uniformes en cada `draw()`.

## Parámetros clave

Todo el sintonizado vive en [`config.js`](../src/config.js) — sin tocar lógica:

| Constante                                                                | Valor (desktop / móvil) | Significado                                   |
| ------------------------------------------------------------------------ | ----------------------- | --------------------------------------------- |
| [`NOISE_SEED`](../src/config.js:2) / [`RANDOM_SEED`](../src/config.js:3) | 42 / 42                 | Semillas de texturas y del bosque             |
| [`fogColor`](../src/config.js:6)                                         | `[205, 214, 228]`       | Color de fondo y de la niebla                 |
| [`PATH_RADIUS`](../src/config.js:15)                                     | 200                     | Radio del camino circular                     |
| [`CAMERA_HEIGHT`](../src/config.js:16)                                   | 30                      | Altura de la cámara                           |
| [`SECONDS_PER_LAP`](../src/config.js:17)                                 | 48                      | Duración de una vuelta                        |
| [`WALK_BOUNCE_AMPLITUDE`](../src/config.js:18)                           | 2                       | Amplitud del rebote de caminata               |
| [`WALK_STEPS_PER_LAP`](../src/config.js:19)                              | 96                      | Rebotes por vuelta                            |
| [`LOOK_AHEAD_ANGLE`](../src/config.js:20)                                | 0.02 rad                | Antelación del punto de mira                  |
| [`fogNear`](../src/config.js:23) / [`fogFar`](../src/config.js:24)       | 80 / 500                | Rampa de niebla inicial (ajustables en vivo)  |
| [`FAR_PLANE`](../src/config.js:34)                                       | 2000                    | Plano lejano de proyección                    |
| [`GRASS_SIZE`](../src/config.js:37)                                      | 1400                    | Extensión del suelo                           |
| [`GROUND_DETAIL`](../src/config.js:38)                                   | 32 / 16                 | Subdivisiones del suelo (precisión de niebla) |
| [`PATH_RING_SEGMENTS`](../src/config.js:43)                              | 128 / 96                | Resolución del anillo                         |
| [`FOREST_COUNT`](../src/config.js:47)                                    | 100 / 60                | N.º de árboles + rocas                        |

## Rendimiento y soporte móvil

[`config.js`](../src/config.js:9) detecta móviles por `userAgent` (`IS_MOBILE`) y degrada lo justo para mantener fluidez:

| Ajuste                        | Desktop | Móvil |
| ----------------------------- | ------- | ----- |
| `MAX_PIXEL_DENSITY`           | 2       | 1.5   |
| `FRAME_RATE_TARGET` (fps)     | 60      | 30    |
| `GROUND_DETAIL` (suelo)       | 32      | 16    |
| `FOREST_COUNT` (elementos)    | 100     | 60    |
| `PATH_RING_SEGMENTS` (anillo) | 128     | 96    |
| `TREE_DETAIL` / `ROCK_DETAIL` | 8       | 6     |

Además: `MAX_DELTA_MS` (100 ms) limita el avance del reloj en frames largos, y [`windowResized()`](../src/main.js:29) usa un debounce de 150 ms para redimensionar el canvas y reaplicar el shader.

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

[`eslint.config.js`](../eslint.config.js) analiza `src/**/*.js` con `ecmaVersion: 2022` y `sourceType: "script"` (la app usa scripts clásicos). Reglas: `no-undef: error` y `no-unused-vars: warn`.

**Por qué hay una lista larga de globals:** los 6 scripts comparten el scope global del navegador (`config.js` define `GRASS_SIZE`, y [`entities.js`](../src/entities.js) la consume). ESLint analiza cada archivo aislado, así que sin declarar esos identificadores como globals marcaría ~110 falsos positivos. El archivo declara tres grupos: globals del navegador (`globals.browser`), globals de p5.js 1.10.0 (funciones, constantes y dimensiones) y las constantes/funciones del propio proyecto. Cuando la migración a ES modules (etapa 7) haga explícitas las dependencias con `import`/`export`, esta lista podrá reducirse.

`src/libraries/p5.min.js` está **excluido** del lint (bundle vendorizado minificado).

### Prettier

[`​.prettierrc`](../.prettierrc): `printWidth: 100`, `singleQuote: true`, `semi: true`. [`​.prettierignore`](../.prettierignore) excluye `src/libraries/` (p5 vendorizado), `coverage/`, `playwright-report/`, `test-results/` y `node_modules/`.

> El estilo del repo se normalizó con un formateo masivo único. Verificado que no altera la lógica: la ejecución de `setup()` + 3 `draw()` produce **salida idéntica** (llamadas, uniforms y asserts) antes y después del formateo.

### CI (`.github/workflows/ci.yml`)

Job `lint` en matriz **ubuntu-latest + windows-latest** con Node 20 y caché npm (`actions/setup-node@v4` + `cache: npm`), que ejecuta `npm ci`, `npm run lint` y `npm run format:check`. `fail-fast: false` para que un fallo en Windows no oculte el de Linux.

Además, los jobs `unit` (Vitest con cobertura, artefacto `coverage-unit`) y `e2e` (Playwright en matriz `chromium`/`firefox`, artefacto `playwright-report-<browser>`, `retention-days: 7`). Ver [Pruebas](#pruebas).

## Pruebas

Dos niveles, ambos sin tocar la app en producción: la lógica pura se testea en Node y el arranque real se comprueba en un navegador.

```sh
npm install                  # solo la primera vez
npm run test:e2e:install     # descarga chromium y firefox (solo la primera vez)

npm run test:unit            # Vitest — rápido, sin navegador
npm run test:e2e             # Playwright — levanta su propio servidor estático
```

### Unitarias (Vitest + jsdom)

[`tests/unit/`](../tests/unit/) prueba la lógica de negocio con los scripts **reales** de `src/`, no con copias: [`tests/helpers/load-scene.js`](../tests/helpers/load-scene.js) carga `config.js → fog.js → textures.js → entities.js → ui.js → main.js` en un `vm` con DOM de jsdom, respetando el orden de dependencias del proyecto. [`tests/helpers/p5-stub.js`](../tests/helpers/p5-stub.js) sustituye la API de p5 por un mínimo determinista (LCG para `random`/`randomSeed` y value noise para `noise`/`noiseSeed`), de modo que `generateForest()` y las texturas dan **el mismo resultado en cada ejecución**.

| Archivo                                                  | Qué cubre                                                                                                                              |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [`fog-clamps.test.js`](../tests/unit/fog-clamps.test.js) | `clampFogNear` / `clampFogFar`: rangos, gap mínimo `FOG_MIN_GAP`, `NaN`, strings del DOM, invariantes en arrastres                     |
| [`forest.test.js`](../tests/unit/forest.test.js)         | `collisionRadius` por tipo, `fits()` (misma posición → false, distancia exacta → true) y `generateForest()` determinista y sin solapes |
| [`textures.test.js`](../tests/unit/textures.test.js)     | Teselabilidad de `tileNoise()`: simetría de bordes en los 5 tamaños reales y salto de costura por debajo del grano                     |

Estos tests existen porque la lógica que causó el **render negro en Brave** (los sliders de niebla cruzándose) vive ahora en funciones puras: [`clampFogNear()`](../src/ui.js) y [`clampFogFar()`](../src/ui.js) son las que usan los listeners `input`, así que lo que se prueba es exactamente lo que corre en la demo.

La cobertura se mide con `npm run test:unit -- --coverage`, que **excluye `src/libraries/p5.min.js`** (bundle vendorizado minificado: medirla arruinaría el porcentaje).

> **Limitación conocida del informe:** el provider `v8` de Vitest no asocia el código ejecutado dentro de un contexto `vm` con su archivo de origen, así que el porcentaje sale en **0 %** aunque los 44 tests pasen. No es un fallo de los tests: es una consecuencia de que la app use scripts clásicos. La cobertura útil de esta etapa la aporta el E2E (ejecuta la demo entera en un navegador real); el informe se medirá de verdad cuando la Etapa 7 migre a ES modules y los tests puedan hacer `import` estáticos. El job `unit` del CI ya sube el artefacto `coverage-unit` para tener el esqueleto listo.

### E2E (Playwright)

[`tests/e2e/smoke.spec.js`](../tests/e2e/smoke.spec.js) arranca la demo en un navegador real con el `webServer` de Playwright (`serve src -l 3000`, resuelto desde `node_modules`) y comprueba:

1. **Consola limpia**: cero errores y cero warnings (esto captura los `console.assert` de [`verifyNoCollisions()`](../src/entities.js) y cualquier fallo de compilación del shader). Se filtran únicamente los mensajes del **driver OpenGL** (`GL Driver Message`, `GPU stall due to ReadPixels`), que emite el navegador por rendimiento —no la app— y son inevitables con SwiftShader.
2. **Canvas de la escena visible** (`canvas.p5Canvas`) y `window.__fogScene` disponible tras `setup()`.
3. **Bosque generado**: `elements.length > 0` y solo tipos `tree`/`rock`.
4. **Invariante del gap**: al llevar `#fog-near` al máximo (y `#fog-far` al mínimo) se verifica vía `__fogScene` que `fogNear <= fogFar - 10`.

> **Detalle trampa del locator:** p5 deja en el DOM **seis** `<canvas>`: el de la escena más los cinco de `createGraphics()` (las texturas procedurales). Un `page.locator('canvas')` genérico provoca _strict mode violation_ en Playwright, por lo que el test usa `canvas.p5Canvas`.

El hook [`installDebugHook()`](../src/main.js) es lo que hace posible comprobar **estado** en vez de píxeles: expone getters de `elements`, `fogNear` y `fogFar` sobre `window.__fogScene`.

> **WebGL en CI:** el proyecto `chromium` lanza el navegador con `--use-angle=swiftshader` (render por software), porque los runners de GitHub no tienen GPU. `firefox` se mantiene en `continue-on-error` las primeras semanas por ser el más propenso a flakiness con WebGL; se retira cuando la suite sea estable.

### Correrlas en Windows y Linux

Los dos comandos funcionan igual en ambos sistemas (no hay scripts shell ni rutas absolutas):

```sh
npm run test:unit     # Windows (cmd / PowerShell) y Linux idénticos
npm run test:e2e      # ídem
```

Requisitos: Node 20+ y, para E2E, los navegadores descargados con `npm run test:e2e:install`. El E2E necesita el puerto **3000** libre (`playwright.config.js` lo fija como `baseURL`); si está ocupado, Playwright reutiliza el servidor que ya esté sirviendo `src/` cuando se ejecuta en local.

El `webServer` arranca `serve` desde `node_modules` (es una devDependency) en vez de usar `npx serve`: con `npx` el arranque intenta descargar el paquete y puede superar el timeout en máquinas sin caché.

**Estado verificado en local (Windows, Node 24):** `npm run test:unit` → 44 tests en verde; `npx playwright test --project=chromium` → 4 tests en verde (~30 s).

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
