# Guía de contribución

Gracias por interés en mejorar **Fog Shader — Caminata en el anillo brumoso**. Esta guía describe cómo trabajar sobre el repo sin romper la demo ni el despliegue.

## Licencia

El proyecto se publica bajo **AGPL-3.0** (ver [`LICENSE`](LICENSE)). Al contribuyes, aceptas que tus aportaciones se licencien bajo los mismos términos. La librería gráfica [`src/libraries/p5.min.js`](src/libraries/p5.min.js) es de terceros (p5.js 1.10.0, **LGPL-2.1**) y está vendorizada: **no la edites ni la formatees**.

## Cómo correr el proyecto localmente

No hay instalación ni build: la app es una página estática que necesita un servidor (los módulos y las texturas no funcionan bien vía `file://`).

```sh
# desde la raíz del repo
npx serve src
# o, si tienes Python
python -m http.server 8000 --directory src
```

Abre `http://localhost:8000` (o el puerto que indique `serve`). Requiere un navegador con WebGL.

> [`src/`](src/) **es la raíz del sitio publicado**: los paths relativos de [`src/index.html`](src/index.html) asumen que se sirve desde esa carpeta.

## Convenciones del proyecto

### 1. Orden de los `<script>`

Los scripts se cargan como *scripts clásicos* (sin `type="module"`) **en orden de dependencias**, y cada uno depende de los anteriores:

1. [`libraries/p5.min.js`](src/libraries/p5.min.js) — la librería (siempre primero)
2. [`config.js`](src/config.js) — constantes y estado global
3. [`fog.js`](src/fog.js) — shader de niebla
4. [`textures.js`](src/textures.js) — texturas procedurales
5. [`entities.js`](src/entities.js) — entidades y generación de escena
6. [`ui.js`](src/ui.js) — interfaz de niebla
7. [`main.js`](src/main.js) — orquestación (`setup` / `draw`)

Si añades un archivo nuevo, insértalo en la posición que le corresponda por dependencias y actualiza la tabla de [`README.md`](README.md) y de [`docs/documentacion.md`](docs/documentacion.md).

### 2. El sintonizado vive en `config.js`

Todo valor ajustable (colores, radios, alturas de cámara, rangos de niebla, cantidades de bosque, detalles por dispositivo) se declara en [`src/config.js`](src/config.js). **No hardcodees números sueltos en la lógica**: si un valor puede querer afinarse, va a `config.js` con un nombre en `MAYUSCULAS_SNAKE_CASE`.

Para opciones que dependen del dispositivo, usa el patrón ya existente:

```js
const GROUND_DETAIL = IS_MOBILE ? 16 : 32;
```

### 3. Bump de `?v=N` al cambiar un archivo

Los `<script>` de [`src/index.html`](src/index.html) llevan una query `?v=N` para invalidar la caché del navegador en GitHub Pages. **Si modificas un archivo `.js` de `src/`, sube el `?v=` de ese script** en `index.html`:

```html
<script language="javascript" type="text/javascript" src="config.js?v=11"></script>
```

Sin el bump, los usuarios que ya visits la demo pueden seguir ejecutando la versión vieja en caché.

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

- **Bugs**: usa la plantilla de *issue* de bug ([`.github/ISSUE_TEMPLATE/bug_report.yml`](.github/ISSUE_TEMPLATE/bug_report.yml)) e incluye navegador, sistema operativo y si el fallo ocurre con `file://` o con servidor.
- **Cambios**: abre un *pull request* rellenando la plantilla ([`.github/pull_request_template.md`](.github/pull_request_template.md)) y pasando la checklist de documentación.

## Código de conducta

Este proyecto se adhiere al [Código de Conducta de Contributor Covenant 2.1](CODE_OF_CONDUCT.md). Al participar, aceptas sus términos.