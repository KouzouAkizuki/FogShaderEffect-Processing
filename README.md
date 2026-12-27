# Fog Shader — Caminata en el anillo brumoso

[![CI](https://github.com/KouzouAkizuki/FogShaderEffect-Processing/actions/workflows/ci.yml/badge.svg)](https://github.com/KouzouAkizuki/FogShaderEffect-Processing/actions/workflows/ci.yml)
[![Pages](https://github.com/KouzouAkizuki/FogShaderEffect-Processing/actions/workflows/deploy.yml/badge.svg)](https://github.com/KouzouAkizuki/FogShaderEffect-Processing/actions/workflows/deploy.yml)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![p5.js 1.10.0](https://img.shields.io/badge/p5.js-1.10.0-ed225c.svg)](src/libraries/p5.min.js)

Escena 3D que corre **directamente en el navegador**: una cámara camina en bucle por un camino circular mientras los árboles y rocas **aparecen saliendo de la niebla** y **desaparecen en ella**. Con controles en vivo para ajustar `fogNear` / `fogFar` y explorar el efecto.

▶ **[Probar la demo en vivo](https://kouzouakizuki.github.io/FogShaderEffect-Processing/)** — no requiere instalación.

<p align="center">
  <a href="https://kouzouakizuki.github.io/FogShaderEffect-Processing/">
    <img src="docs/demo.png" alt="Caminata en el anillo brumoso: árboles y rocas emergiendo de la niebla, con el panel de control de fogNear y fogFar" width="800">
  </a>
</p>

<p align="center">
  <em>Con la niebla cerrada (<code>fogNear 0</code> / <code>fogFar 160</code>): el fundido por distancia se nota mucho más.</em>
</p>

<p align="center">
  <img src="docs/demo-dense.png" alt="La misma escena con la niebla muy cerrada, donde los objetos aparecen y desaparecen a poca distancia" width="800">
</p>

## Características

- **Demo en vivo**: [pruébala aquí](https://kouzouakizuki.github.io/FogShaderEffect-Processing/) sin instalar nada.
- **Niebla por shader GLSL a medida**: aplicada a toda la escena.
- **Bucle perfecto de 48 s**: al completar la vuelta, la escena vuelve a su estado inicial sin saltos, con rebote de caminata.
- **Bosque procedural determinista**: árboles y rocas colocados en bandas anulares, sin superposiciones.
- **Texturas 100 % generadas por código**: cero imágenes externas.
- **Autocontenido**: p5.js se incluye localmente; una sola página estática, sin build ni dependencias.
- **Adaptado a móviles**: detecta el dispositivo y ajusta fps, pixel density y nivel de detalle.

## Estructura del proyecto

```
├── .github/workflows/          # CI (lint + unit + e2e) y deploy a Pages
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── docs/
│   ├── demo.png                # capturas de la demo (npm run demo:capture)
│   ├── demo-dense.png
│   └── documentacion.md        # fuente de verdad interna
├── scripts/
│   └── capture-demo.cjs
├── tests/
│   ├── unit/                   # Vitest (lógica pura)
│   ├── e2e/                    # Playwright (navegador real)
│   └── helpers/
└── src/                        # ← raíz del sitio publicado
    ├── index.html
    ├── libraries/
    │   └── p5.min.js           # vendorizado (p5.js 1.10.0)
    ├── main.js                 # punto de entrada ESM (setup / draw)
    ├── config.js
    ├── fog.js
    ├── textures.js
    ├── entities.js
    └── ui.js
```

La app es una **página de un solo módulo de entrada**: [`index.html`](src/index.html) carga p5.js como script clásico vendorizado y [`main.js`](src/main.js) como `<script type="module">`. El resto de los archivos se conectan con `import` / `export` explícitos, así que **no hay orden de carga manual ni `?v=N`**:

| Archivo                                          | Rol                                                                |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| [`libraries/p5.min.js`](src/libraries/p5.min.js) | Librería gráfica (script clásico, **vendorizado**)                 |
| [`main.js`](src/main.js)                         | Punto de entrada ESM: orquestación (`setup` / `draw`) + hook tests |
| [`config.js`](src/config.js)                     | Constantes y estado de módulo                                      |
| [`fog.js`](src/fog.js)                           | Shader de niebla                                                   |
| [`textures.js`](src/textures.js)                 | Texturas procedurales                                              |
| [`entities.js`](src/entities.js)                 | Entidades y generación de escena                                   |
| [`ui.js`](src/ui.js)                             | Interfaz de niebla                                                 |

> La carpeta [`src/`](src/) **es la raíz del sitio publicado**: los paths relativos dentro de [`index.html`](src/index.html) asumen que se sirve desde ahí.

## Correr localmente

Cualquier servidor estático (los módulos **no** funcionan abriendo [`src/index.html`](src/index.html) directamente: `file://` los bloquea por CORS):

```sh
npx serve src
# o
python -m http.server 8000 --directory src
```

Y abrir `http://localhost:8000`. Requiere soporte WebGL.

## Documentación

[Documentación completa](docs/documentacion.md) — cómo funciona la cámara y el bucle, el shader de niebla, las texturas procedurales, la generación del bosque, el panel de interacción, parámetros de sintonizado, rendimiento y soporte móvil.

## Despliegue

Cada `push` a `main` se despliega automáticamente a GitHub Pages (el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) sube la carpeta [`src/`](src/), que es la raíz del sitio).

URL pública: <https://kouzouakizuki.github.io/FogShaderEffect-Processing/>

## Dependencias de terceros

- [p5.js 1.10.0](https://p5js.org/) — vendorizado en [`src/libraries/`](src/libraries/), licencia **LGPL-2.1**. No editar ni formatear: es un bundle minificado de la distribución oficial.

## Licencia

[AGPL-3.0](LICENSE) — el proyecto completo hereda esta licencia, incluida la parte vendorizada de p5.js (cuyos términos originales LGPL-2.1 se documentan arriba).
