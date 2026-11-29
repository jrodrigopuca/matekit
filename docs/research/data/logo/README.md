# Marca de matekit: el mate

Propuesta de marca y favicon (2026-11-29). Son archivos de diseño: nada de esto está integrado en
`src/` ni en el playground. La integración la hace quien desarrolla, con los pasos del final.

## Concepto

Un mate de calabaza visto de costado, con la bombilla saliendo de la boca a 45° y la boquilla doblada
en horizontal. Está dibujado como un miembro más del set de iconos de la librería (Material Symbols
Outlined 400, ADR-0006), así que en la cabecera del sitio se lee como un icono, no como un logo
pegado encima.

Hay dos versiones, igual que los iconos del set:

- **Contorno** (`mate-outlined.svg`): la calabaza es un anillo de 2. La línea recta de arriba es la boca.
- **Relleno** (`mate-filled.svg`): el interior se llena y la boca queda como una banda separada del
  cuerpo por 1,5. Esa banda es la virola, el aro de metal del mate. Sin esa separación, el relleno
  macizo con un palito arriba se leía como una bomba de dibujo animado o una cereza (está en la
  captura de la primera vuelta). Con la banda se lee como un recipiente con boca.

## Reglas de construcción (medidas sobre los trazos de `icons/material-symbols.json`)

| Regla | Material Symbols (lo medido) | La marca |
|---|---|---|
| Cuadrícula | viewBox `0 -960 960 960` = 24 px; dibujo entre 80 y 880 (2 px de margen) | viewBox `0 0 24 24`; dibujo entre x 3–21,5 e y 4–22 |
| Grosor | 80/960 = **2 px** en grado 0; 75/960 = 1,875 en grado -25 (`delete`, `home`) | 2 (grado 0) y 1,875 (`*-grade-n25.svg`) |
| Extremos | rectos: `add`, `close` y las barras de `delete` terminan en corte recto | bombilla con extremos rectos |
| Uniones | en inglete (el techo de `home`, las puntas de `star`) | inglete en el codo de la bombilla |
| Curvas | arcos circulares; esquinas exteriores redondeadas e interiores vivas (`bookmark`) | arcos circulares concéntricos |
| Dibujo | **contornos rellenos, no trazos** | igual: `fill="currentColor"`, sin `stroke` |
| Relleno | misma silueta, el detalle interior queda calado (las barras de `delete`) | interior lleno, la virola queda calada |

**Una corrección al pedido:** decía "uniones redondeadas como las de los símbolos". Los símbolos
Outlined 400 no las tienen: los extremos son rectos y las uniones en inglete. Seguí lo medido.

**Por qué contornos rellenos y no `stroke`:** `src/atoms/Icon/icon.css` aplica
`.mk-icon > svg { fill: currentColor }`. Un SVG hecho de trazos (`fill="none" stroke=…`) quedaría
relleno dentro de `<Icon>`, porque la regla CSS gana sobre el atributo. Por eso todo es geometría
rellena con regla nonzero: los contornos exteriores van en sentido antihorario y los huecos en
horario. Así, la bombilla puede pisar la boca sin abrir un agujero donde se cruzan.

**Optical size y peso:** la calabaza mide 16 de ancho, como los cuerpos de `home` y `delete`, y no los 20
del círculo de `info`. Así queda espacio arriba a la derecha para la bombilla. En la hoja de muestras
(sección 2), al lado de `home`, `delete` y `bookmark`, no se ve más pesada ni más liviana. La caja de la
marca está corrida 0,25 hacia la derecha respecto del centro, por la boquilla. Lo dejé así a propósito:
si la centro, la calabaza queda a la izquierda y se ve más corrida.

## Exploraciones

| | Archivo | Lectura | Veredicto |
|---|---|---|---|
| **A · calabaza** | `alt-a-calabaza-*.svg` (es la marca elegida) | El mate clásico. El contorno es el que mejor convive con el set. | **Recomendada** |
| B · camionero | `alt-b-camionero-*.svg` | Vaso de lados rectos con la virola sobresaliente. A 16 px se lee como "vaso con sorbete". | Más genérica: podría ser un café o un jugo |
| C · yerba | `alt-c-yerba-*.svg` | Calabaza con la montañita de yerba y la bombilla recta. Es la más "mate" para quien toma mate. | El relleno se lee como una manzana. La montañita se pierde a 16 px |

Por qué A: es la única que se reconoce tanto en contorno como en relleno, y su detalle propio (la boca
recta, la virola en el relleno y la boquilla doblada) sobrevive a 16 px. B pierde la identidad del mate.
C la gana a 48 px y la pierde a 16 px. Esto es juicio sobre las capturas, no una prueba con usuarios.
Para validarlo, alcanza con mostrar la marca a 16 y 24 px sin texto a cinco personas y preguntar qué
ven.

## Favicon

- **`favicon.svg` (recomendado): contenedor.** Un cuadrado redondeado de 32 con radio 9, en `primary`, y el mate
  relleno en `on-primary` (claro `#6750a4` / `#ffffff`, oscuro `#d0bcff` / `#381e72`, de
  `src/tokens/color.css`). El modo oscuro va con `@media (prefers-color-scheme: dark)` dentro del SVG.
- `favicon-bare.svg`: la marca sola en `primary`, sin fondo.

Por qué el contenedor: (1) funciona sobre cualquier color de pestaña, aunque el navegador no aplique
la media query del SVG. Un `#6750a4` suelto sobre la pestaña oscura de Chrome queda con poco contraste.
(2) Da una silueta reconocible en la barra de pestañas aunque la marca sea chica. (3) Es la misma pieza que el
`apple-touch-icon`.

Simplificaciones para 16–32 px: se usa la versión rellena (a 16 px el hueco del contorno, de
1,3 px, se cierra), la bombilla se engrosa de 2 a 2,5 y la separación de la virola pasa de 1,5 a 2,
para que dé 1 px a 16 px.

**Legibilidad a 16 px** (sección 4 de la hoja, capturada a 2x): en el contenedor se distinguen la boca, el
cuerpo y la bombilla. La virola queda como una línea de 1 px que en pantallas 1x puede fundirse con
el cuerpo, y entonces se ve "taza con bombilla", que sigue andando. La marca sola a 16 px se lee
como una silueta chica. La de contorno a 16 px es la más débil del conjunto: para 16 px usar
siempre la rellena.

**Lo que no verifiqué:** el soporte de `prefers-color-scheme` dentro de favicons SVG en Safari. Chrome y
Firefox lo aplican, por lo que sé (memoria, no lo probé acá). Si Safari lo ignora, muestra la versión
clara, que con el contenedor se sigue viendo bien.

## Archivos

| Archivo | Qué es |
|---|---|
| `mate-outlined.svg`, `mate-filled.svg` | La marca, 24×24, `currentColor`, grado 0 |
| `mate-outlined-grade-n25.svg`, `mate-filled-grade-n25.svg` | Grosor 1,875, para tema oscuro (ver integración) |
| `favicon.svg` | Favicon recomendado (contenedor, con modo oscuro) |
| `favicon-bare.svg` | Favicon alternativo (marca sola, con modo oscuro) |
| `apple-touch-icon.svg` / `.png` | 180×180, fondo lleno sin esquinas (iOS las recorta y no admite transparencia) |
| `alt-*.svg` | Exploraciones A, B y C, en contorno y relleno |
| `preview.html` | Hoja de muestras autocontenida (sin pedidos externos) |
| `preview.png`, `preview-sizes.png`, `preview-set.png`, `preview-favicon.png` | Capturas de la hoja (Chrome por Playwright, 2x) |
| `generador/gen.py`, `generador/preview.py` | Generadores de la geometría y de la hoja (Python 3, sin dependencias) |

Regenerar: `python3 generador/gen.py <esta carpeta> <raíz del repo> /tmp/mk-logo.json` y después
`python3 generador/preview.py /tmp/mk-logo.json <esta carpeta>/preview.html`. Las medidas (radio, boca,
bombilla) están como parámetros en `design()`.

## Integración (para quien desarrolla)

1. **Archivos públicos.** Crear `playground/public/`, la carpeta pública por defecto de Vite, ya que
   `root` es `playground/`, y copiar `favicon.svg` y `apple-touch-icon.png`.
2. **`playground/index.html`**, en el `<head>`:
   ```html
   <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
   <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
   ```
   Vite debería anteponer la base (`/matekit/` en GitHub Pages) a las rutas absolutas de `public/` en el
   `index.html`. Es inferencia, no lo probé: confirmarlo con `pnpm docs:build` y mirando
   `dist/docs/index.html`. Debe quedar `href="/matekit/favicon.svg"`. Un `.ico` no hace falta para
   navegadores actuales.
3. **Marca en la cabecera** (`playground/App.tsx`, `.site-brand`): poner el mate como `<Icon>` antes de
   "matekit", en color `primary`, a 24 px. Usar el contorno, que es el estado normal del set. El relleno
   queda para un estado activo, si lo hubiera. Para que tenga el grado -25 automático en tema oscuro
   (ADR-0006), dibujar los dos trazos con las clases que ya usa `icon.css`:
   ```tsx
   <Icon>
     <svg viewBox="0 0 24 24" focusable="false">
       <path className="mk-icon-grade-0" d="(d de mate-outlined.svg)" />
       <path className="mk-icon-grade-n25" d="(d de mate-outlined-grade-n25.svg)" />
     </svg>
   </Icon>
   ```
   Queda decorativo (sin `label`), porque el texto "matekit" ya lo nombra. Que esto sea un componente
   del playground o un `MateIcon` exportado por la librería es decisión del autor. No lo sumé a
   `icons.json` porque no es un Material Symbol.
4. **Volver a exportar el PNG** si cambia la marca, sin dependencias nuevas, con el Playwright que ya está
   en el repo. Guardar esto como `.mjs` en la raíz, correrlo con `node` y borrarlo:
   ```js
   import { chromium } from 'playwright'
   import { readFileSync } from 'node:fs'
   const svg = readFileSync('docs/research/data/logo/apple-touch-icon.svg', 'utf8')
   const b = await chromium.launch({ channel: 'chrome' })
   const p = await b.newPage({ viewport: { width: 180, height: 180 } })
   await p.setContent(`<style>html,body{margin:0}svg{display:block;width:180px;height:180px}</style>${svg}`)
   await p.screenshot({ path: 'playground/public/apple-touch-icon.png' })
   await b.close()
   ```
5. **Revisar** en `http://localhost:5175`: la pestaña en tema claro y oscuro del sistema, y la cabecera en
   los dos temas de Appearance.
