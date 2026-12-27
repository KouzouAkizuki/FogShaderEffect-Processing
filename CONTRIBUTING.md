# Guía de contribución

Gracias por interés en mejorar **Fog Shader — Caminata en el anillo brumoso**. Esta guía describe cómo trabajar sobre el repo sin romper la demo ni el despliegue.

## Licencia

El proyecto se publica bajo **AGPL-3.0** (ver [`LICENSE`](LICENSE)). Al contribuyes, aceptas que tus aportaciones se licencien bajo los mismos términos. La librería gráfica [`src/libraries/p5.min.js`](src/libraries/p5.min.js) es de terceros (p5.js 1.10.0, **LGPL-2.1**) y está vendorizada: **no la edites ni la formatees**.

## Cómo correr el proyecto localmente

No hay instalación ni build, pero **hace falta un servidor estático**: la app usa ES modules y estos se bloquean vía `file://` por CORS.

```sh
# desde la raíz del repo
npx serve src
# o, si tienes Python
python -m http.server 8000 --directory src
```

Abre `http://localhost:8000` (o el puerto que indique `serve`). Requiere un navegador con WebGL.

> [`src/`](src/) **es la raíz del sitio publicado**: los paths relativos de [`src/index.html`](src/index.html) asumen que se sirve desde esa carpeta.

## Convenciones del proyecto

### 1. Estructura de módulos (ESM)

La app usa **ES modules**: [`src/index.html`](src/index.html) carga p5.js como script clásico vendorizado y [`src/main.js`](src/main.js) como `<script type="module">`, que es el único punto de entrada. El resto de los módulos se conectan con `import` / `export` explícitos:

1. [`libraries/p5.min.js`](src/libraries/p5.min.js) — la librería (script clásico, **vendorizado**, no editar)
2. [`main.js`](src/main.js) — punto de entrada: orquesta `setup` / `draw` / `windowResized` y publica el hook de pruebas
3. [`config.js`](src/config.js) — constantes y estado de módulo (`fogNear` / `fogFar` con sus setters)
4. [`fog.js`](src/fog.js) — shader de niebla
5. [`textures.js`](src/textures.js) — texturas procedurales
6. [`entities.js`](src/entities.js) — entidades y generación de escena
7. [`ui.js`](src/ui.js) — interfaz de niebla

**No hay orden de carga manual ni `?v=N`**: el navegador resuelve el grafo de dependencias solo a partir de los `import`. Si añades un archivo nuevo, créalo como módulo, expórtalo e impórtalo desde quien lo consuma, y actualiza el grafo de [`docs/documentacion.md`](docs/documentacion.md).

> **Ojo con `file://`:** los módulos no funcionan abriendo el HTML directamente (CORS). Siempre con servidor estático (ver [Cómo correr el proyecto localmente](#cómo-correr-el-proyecto-localmente)).

### 2. El sintonizado vive en `config.js`

Todo valor ajustable (colores, radios, alturas de cámara, rangos de niebla, cantidades de bosque, detalles por dispositivo) se declara en [`src/config.js`](src/config.js). **No hardcodees números sueltos en la lógica**: si un valor puede querer afinarse, va a `config.js` con un nombre en `MAYUSCULAS_SNAKE_CASE`.

Para opciones que dependen del dispositivo, usa el patrón ya existente:

```js
const GROUND_DETAIL = IS_MOBILE ? 16 : 32;
```

### 3. Caché: ya no hay bump manual

Antes cada `<script>` llevaba una query `?v=N` para invalidar la caché y había que subirla a mano en cada cambio. Con ES modules **eso desapareció**: el navegador gestiona la caché por URL y los módulos se sirven sin query. No hace falta ningún paso extra al modificar un `.js` de `src/`.

### 4. Commits en español, Conventional Commits

El historial se escribe **en español** con prefijos de [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: panel de niebla con presets
fix(textures): espejado simétrico en tileNoise
docs: actualizar enlaces a la cuenta GitHub
chore: limpieza de código muerto y .gitattributes
```

Un commit = un cambio cohesionado. Evita mezclar formateo masivo con cambios de lógica: véanlos en commits separados.

### 5. La documentación se actualiza en el mismo commit

[`docs/documentacion.md`](docs/documentacion.md) es la **fuente de verdad interna**. Si tu cambio altera el comportamiento de la escena (un parámetro, una función, el orden de carga, el despliegue), actualiza esa documentación **en el mismo commit**, no después.

## Reportar problemas y proponer cambios

- **Bugs**: usa la plantilla de _issue_ de bug ([`.github/ISSUE_TEMPLATE/bug_report.yml`](.github/ISSUE_TEMPLATE/bug_report.yml)) e incluye navegador, sistema operativo y si el fallo ocurre con `file://` o con servidor.
- **Cambios**: abre un _pull request_ rellenando la plantilla ([`.github/pull_request_template.md`](.github/pull_request_template.md)) y pasando la checklist de documentación.
