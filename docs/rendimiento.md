# Métricas de rendimiento (Etapa 8)

Mediciones de la escena con el banco [`scripts/bench-rendimiento.cjs`](../scripts/bench-rendimiento.cjs), en Chromium con render por software (SwiftShader, el mismo arranque que usa el E2E), viewport 1280×720 @1x y 180 frames de muestreo por medición tras 5 s de calentamiento.

## Cómo se mide

El banco envuelve las primitivas de p5 (`plane`, `torus`, `cylinder`, `cone`, `sphere`, `box`) y `window.draw` con contadores, y lee del hook [`window.__fogScene`](../src/main.js) cuántos elementos dibuja y cuántos salta el culling en cada frame. Además mide:

- **Draw calls por frame**: llamadas a primitivas que de verdad envían geometría a la GPU (excluye `push`/`pop`).
- **Geometrías por frame**: `cylinder + cone + sphere` (el trabajo de dibujo del bosque; suelo y camino son constantes).
- **Frame time**: delta entre `requestAnimationFrame` del bucle real de p5.
- **Coste del culling**: el mismo frame con el culling activo y desactivado, alternando el interruptor del hook cada 20 frames en la misma sesión.

Cada corrida puede fijar la niebla con `--fog=` / `--fog-near=` y apagar el culling con `--culling=off` para reproducir el estado **antes** de la optimización con el mismo código. Los informes JSON completos de estas mediciones se conservan en la raíz del repo como `bench-antes-fog500.json`, `bench-despues-fog500.json`, `bench-antes-fog160.json` y `bench-despues-fog160.json`.

## Estado antes (baseline, sin culling)

Corrida con `--culling=off`, que apaga el culling en la propia sesión de medición:

| Métrica                     | fogFar 500 (niebla por defecto) | fogFar 160 (`docs/demo-dense.png`) |
| --------------------------- | ------------------------------- | ---------------------------------- |
| Elementos visibles / frame  | 100                             | 100                                |
| Elementos culleados / frame | 0                               | 0                                  |
| Draw calls / frame (media)  | 505                             | 505                                |
| Geometrías / frame (media)  | 188                             | 188                                |
| Frame time (media)          | 16,65 ms                        | 16,66 ms                           |
| Frame time (mediana)        | 15,2 ms                         | 16,7 ms                            |
| Frame time (p95)            | 23,1 ms                         | 17,9 ms                            |
| Draw forest con/sin culling | 1,25 ms / 1,20 ms               | 0,34 ms / 1,30 ms                  |

Con la niebla por defecto (`fogFar = 500`) casi ningún elemento supera el umbral de recorte: los 100 elementos se dibujan siempre y el culling no tiene trabajo que hacer.

## Estado después (con culling)

Corrida normal (culling activo), con el umbral `distancia XZ > fogFar + radio de colisión`:

| Métrica                     | fogFar 500 (niebla por defecto) | fogFar 160 (`docs/demo-dense.png`) |
| --------------------------- | ------------------------------- | ---------------------------------- |
| Elementos visibles / frame  | 97,5                            | 23,4                               |
| Elementos culleados / frame | 2,6                             | 76,6                               |
| Draw calls / frame (media)  | 492,3                           | 122,1                              |
| Geometrías / frame (media)  | 182,9                           | 40,7                               |
| Frame time (media)          | 16,65 ms                        | 16,66 ms                           |
| Frame time (mediana)        | 16,3 ms                         | 16,7 ms                            |
| Frame time (p95)            | 22,3 ms                         | 17,8 ms                            |
| Draw forest con/sin culling | 1,38 ms / 1,37 ms               | 0,31 ms / 1,23 ms                  |

## Comparación antes/después

| Escenario                | Draw calls (antes → después) | Δ draw calls | Geometrías (antes → después) | Δ geometrías | Elementos culleados |
| ------------------------ | ---------------------------- | ------------ | ---------------------------- | ------------ | ------------------- |
| Niebla por defecto (500) | 505 → 492,3                  | −2,5 %       | 188 → 182,9                  | −2,7 %       | 2,6 / frame         |
| Niebla densa (160)       | 505 → 122,1                  | −75,8 %      | 188 → 40,7                   | −78,3 %      | 76,6 / frame        |

Lecturas clave:

- **Con la niebla por defecto** el bosque casi nunca supera el umbral: solo 2–3 elementos por frame quedan completamente fundidos, de modo que el ahorro de draw calls es pequeño (−2,5 %). El frame time no cambia porque el bucle ya estaba limitado por el v-sync de SwiftShader (~60 fps).
- **Con niebla densa** (`fogFar = 160`, el escenario de `docs/demo-dense.png`) el culling salta ~77 de cada 100 elementos: los draw calls caen un **75,8 %** y las geometrías un **78,3 %**. El tiempo de `drawForest()` medido en la propia medición pasa de 1,30 ms (sin culling) a 0,31 ms (con culling): **~4× más rápido** en el trabajo de dibujo del bosque.
- El frame time global no varía en estas corridas porque el objetivo es 60 fps y SwiftShader ya lo cumple; la ganancia se materializa como **menos trabajo por frame**, que se traduce en más margen en hardware más lento (móviles) o resolutions mayores.

## Equivalencia de píxeles

El culling solo salta elementos que el propio shader ya habría pintado del mismo color que el fondo:

1. El fragment shader ([`fogFrag`](../src/fog.js)) mezcla el color de la textura con `fogColor/255` según `f = smoothstep((dist − fogNear) / (fogFar − fogNear))`. Para `dist ≥ fogFar`, `f = 1` y el resultado es exactamente `fogColor/255`.
2. [`draw()`](../src/main.js) pinta el fondo con `background(fogColor[0], fogColor[1], fogColor[2])`, el mismo color.
3. Por tanto, un elemento entero por detrás de `fogFar` se dibuja en un color idéntico al fondo: omitirlo no cambia **ni un píxel** de la imagen.

El umbral se conserva **conservador**: se compara la distancia en el plano XZ contra `fogFar + collisionRadius(e)` (el radio de colisión, mayor que el radio visual), así que un elemento que todavía asoma por el borde nunca se recorta. La imagen final es idéntica a la del caso sin culling para cualquier valor de `fogFar`.

## Reproducir las mediciones

```sh
npm run demo:serve   # terminal 1: sirve src/ en el puerto 3000

# baseline (sin culling) y medición con culling, niebla por defecto
node scripts/bench-rendimiento.cjs --culling=off --fog=500 --out=bench-antes-fog500.json --no-capture
node scripts/bench-rendimiento.cjs --fog=500 --out=bench-despues-fog500.json --no-capture

# mismo par con niebla densa (fogNear 0 / fogFar 160)
node scripts/bench-rendimiento.cjs --culling=off --fog=160 --fog-near=0 --out=bench-antes-fog160.json --no-capture
node scripts/bench-rendimiento.cjs --fog=160 --fog-near=0 --out=bench-despues-fog160.json --no-capture
```

Cada flag admite `--flag=valor` o `--flag valor`. `--frames=N` cambia los frames de muestreo (por defecto 180), `--no-capture` omite la captura PNG y `--culling=off` reproduce el estado anterior a la optimización.
