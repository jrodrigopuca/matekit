# matekit: convenciones para agentes y colaboradores

Librería de componentes React sobre Material 3 Expressive. Paquete `@matekit/react`.
Antes de decidir algo que cueste revertir, leer `docs/adr/README.md` y aplicar lo decidido.

## Reglas del proyecto

- **No commitear ni pushear.** El autor hace los commits. Al terminar, listar los archivos
  cambiados y proponer un mensaje en Conventional Commits.
- **Idioma:** documentación, comentarios y textos internos en español; nombres de código en inglés;
  las salidas para quien usa la librería (mensajes de diagnóstico y su catálogo, los textos por
  defecto de los componentes y el **JSDoc de todo lo exportado**: componentes, props, tipos y
  funciones públicas, que es lo que se ve en el editor) en inglés (ADR-0028). Los comentarios de
  implementación (dentro de funciones, CSS, pruebas, `src/internal/`) siguen en español. Decidido con
  el autor el 2026-11-28 y pasado en el ítem 33 del plan (2026-11-29). La forma del comentario dice
  cuál es cuál: en `src/` (fuera de `src/internal/`, salvo los archivos con tipos públicos que lista
  `PUBLIC_INTERNAL` en la prueba) todo `/** … */` es JSDoc público, en inglés; un comentario de
  implementación, también el de una función o un tipo que no se exporta, va con `//` o `/* … */`.
  Los valores por defecto se escriben ``Defaults to `x`.`` (un texto: `Defaults to "Close".`).
  `tests/jsdoc-language.test.ts` (Node) falla si un `/** … */` de esos archivos tiene letras del
  español o una palabra muy común del español fuera del código entre comillas invertidas. Los
  generadores (`scripts/build-icons.ts`, `build-shapes.ts`, `build-tokens.ts`) siguen la misma regla.
- **Herramientas:** pnpm (no npm), Node 24 o superior, TypeScript 7 en modo estricto.
- **Dependencias:** no agregar ninguna sin pedirlo. Si hace falta una, versión exacta con al
  menos dos semanas de publicada.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Playground (el borrador del sitio de documentación) en `http://localhost:5175` (usa `src/` directamente) |
| `pnpm docs:api` | Regenera `playground/generated/api.json`, los datos de API del sitio, desde los `.d.ts` que emite tsc (ADR-0037); `tests/api.test.ts` falla si quedó viejo |
| `pnpm docs:build` | Construye el sitio en `dist/docs` con la base `/matekit/` (GitHub Pages, `.github/workflows/pages.yml`) |
| `pnpm typecheck` | Verificación de tipos |
| `pnpm build` | Compila el paquete en `dist/` (ADR-0044): `tsc` con `tsconfig.build.json` (un `.js` y un `.d.ts` por módulo, `'use client'` primero) y las hojas públicas unidas por Vite con Roboto Flex y su OFL; no borra `dist/docs` |
| `pnpm check-package` | Prueba de humo del paquete (después de `pnpm build`): `pnpm pack`, instala el tarball fuera del repositorio y comprueba archivos, `exports`, directivas, el grafo de un Server Component, Node, tipos y una app de Vite; corre en `prepublishOnly` y en el CI. Publicar: `docs/publishing.md`, siempre con `pnpm publish` (no `npm`: solo pnpm aplica `publishConfig.engines`); la 0.1.0 salió el 2026-11-30 |
| `pnpm lint:css` | Revisa que el CSS de componentes use tokens para color, movimiento, tipografía y espaciado (este último salvo en los archivos de `SPACING_PENDING`, ADR-0016) |
| `pnpm test` | Pruebas de tokens, diagnósticos, textos por defecto e idioma del JSDoc público (Node) y de componentes (Vitest en Chrome) |
| `pnpm test:browser` | Solo las pruebas de componentes, en el Chrome del sistema; `MK_BROWSERS=firefox` o `webkit` (separados por coma) los corre en esos motores, que el CI prueba en cada push |
| `pnpm tokens` | Regenera `src/tokens/*.css`, `src/tokens/palettes/*.css` y `src/tokens/space.ts` y `breakpoints.ts` desde `tokens/*.json` (paletas: ADR-0008; espaciado y cortes de ventana: ADR-0016) |
| `pnpm icons` / `pnpm icons:fetch` | Regenera los iconos (ver ADR-0006) |
| `pnpm fonts:fetch` | Baja Roboto Flex de Google Fonts (ejes y subconjuntos fijados en `fonts/roboto-flex.json`, con versión y sumas: falla si cambió; `--update` acepta el cambio) y genera `src/fonts/roboto-flex/` (woff2 y `OFL.txt`) y `src/fonts.css` con el respaldo ajustado (ADR-0038) |
| `pnpm shapes` | Regenera las 35 formas decorativas (`shapes/material-shapes.json`, `src/atoms/Shape/shapes.ts` y la hoja opcional `src/shapes.css`), los datos del indicador de carga (`src/molecules/LoadingIndicator/loading-indicator-data.ts`) y los contornos del progreso circular ondulado (`src/molecules/ProgressIndicator/circular-wavy-data.ts`) con la portación de `scripts/lib/shapes/` (ADR-0011) |

## Estructura y capas (ADR-0002)

```
tokens/          datos de origen de los tokens (JSON) y su física (spring.ts)
scripts/lib/     color-schemes.ts, palette-css.ts y css.ts: generador de paletas, futuro
                 @matekit/theme (ADR-0009); no importan React, componentes ni tokens/
scripts/lib/shapes/  portación a TypeScript de androidx.graphics.shapes (con Morph),
                 MaterialShapes.kt, la animación de LoadingIndicator.kt y los contornos de
                 CircularWavyProgressModifiers.kt (Apache 2.0, con el aviso y el commit de
                 origen en cada archivo; ADR-0011); mismas reglas que scripts/lib/
shapes/          contornos SVG generados de las 35 formas decorativas (pnpm shapes)
fonts/           registro fijado de la fuente (roboto-flex.json: ejes, subconjuntos, versión, sumas y
                 medidas), que lee y escribe pnpm fonts:fetch; scripts/lib/font-tables.ts lee las tablas
                 de un WOFF2 o TTF (ADR-0038)
src/tokens/      CSS generado (y space.ts y breakpoints.ts para TypeScript): no editar a mano
src/atoms/       primitivas: StateLayer, FocusRing, Ripple, Interactive (el <a>, <button> o
                 elemento de render de ADR-0010, pública por ADR-0020), Icon, Shape, Divider, y
                 las de disposición Stack y Group (ADR-0017)
src/molecules/   controles y piezas con significado propio: Button, Checkbox, Badge,
                 LoadingIndicator, …
src/organisms/   combinan controles: Dialog, Menu, NavigationBar, List, …
src/icons/       iconos generados
src/fonts/       Roboto Flex alojada: un woff2 variable por subconjunto y su OFL.txt (generados,
                 versionados; pnpm fonts:fetch)
src/internal/    ayudas compartidas entre componentes, no exportadas (interactive.tsx: cx,
                 assertRenderElement, el error de render con el nombre del componente, y los
                 tipos de botón que también es enlace, ToggleButtonOrLinkProps;
                 navigation-item.tsx: base de los destinos de NavigationBar, NavigationRail y
                 NavigationSuite (ADR-0029); navigation-count.ts: el aviso de destinos de más,
                 contados en el render sobre los hijos (también dentro de los contenedores que se le
                 pasan: las secciones del rail);
                 merge-refs.ts: mergeRefs une varias ref con la limpieza de
                 React 19, sin hooks: memorizarla al llamarla, como Dialog y Menu;
                 accessible-name.ts: AccessibleNameProps, el nombre obligatorio por label,
                 aria-labelledby o aria-label de los indicadores, y hasAccessibleName, la
                 comprobación en el DOM de los avisos de nombre (ADR-0035); activity-pulse.css: el latido
                 de los indicadores indeterminados con movimiento reducido; layout-element.tsx:
                 el `<div>` (o `<header>`) o el elemento de `render` de Stack, Group y
                 TopAppBar; anchored-drag.ts: computeTarget y VelocityTracker, la decisión al soltar un
                 arrastre entre anclas portada de Compose, de BottomSheet y ModalNavigationRail; anchor-position.ts: la posición de una capa junto a su ancla, respaldo sin anchor positioning, de Menu y
                 Tooltip, ADR-0007 y ADR-0021, y al costado del ancla con JavaScript (placeBeside, el submenú, ADR-0040); roving-focus.ts: useRovingFocus, el foco
                 itinerante de una sola parada de Tab de ChipGroup, Tabs y Toolbar, ADR-0023 y
                 ADR-0027; nearest-scroller.ts: el contenedor que se desplaza más cercano, de las
                 partes cliente de TopAppBar y Toolbar; dev.ts: isDevelopment, los avisos solo en
                 desarrollo con `process.env.NODE_ENV` como React; diagnostics.ts: mkWarn y mkError,
                 los avisos y errores con formato único y código, y MatekitError con los tipos de
                 código, que sí se reexportan desde src/index.ts (ADR-0028);
                 open-state.ts: useOpenState, `open`/`defaultOpen`/`onOpenChange(open, reason)` de
                 los componentes con disparador (Menu, Tooltip, RichTooltip), ADR-0034;
                 settle-animations.ts: settleAnimations, la espera de la salida animada de Snackbar, Tooltip, Menu, Dialog y los sheets, que no se traba si una
                 transición se cancela (con `subtree`, también la de los descendientes: el FabMenu, ADR-0033); modal-dialog.ts: useModalDialog, el ciclo de vida modal
                 sobre `<dialog>` (showModal, foco inicial, Escape y scrim, vuelta de Tab, salida
                 y foco devuelto, con el motivo de cada pedido de cierre, y el aviso de capa sin
                 nombre) de Dialog, BottomSheet, SideSheet modal y ModalNavigationRail, ADR-0025,
                 ADR-0029, ADR-0034 y ADR-0035); typeahead.ts: la búsqueda por letra de
                 MenuContent y Select (ADR-0036); group-label.tsx y group-label.css: la base de la
                 etiqueta de grupo de MenuGroupLabel, SelectGroupLabel, SearchSuggestionGroupLabel y
                 NavigationRailSectionLabel (registro del id que nombra el grupo, con la pista opcional
                 `initialLabel` para que el HTML del servidor salga nombrado; clase `mk-group-label`
                 con `cursor: default` y `user-select: none`; `as="li"`); el aspecto de sección del
                 menú solo dentro de `.mk-menu` (ADR-0039, ADR-0036, ADR-0026, ADR-0029);
                 time-period.tsx y time-period.css: el selector de AM/PM (radiogroup) común a
                 TimeInput y TimeScroll (ADR-0042, ADR-0043)
src/strings/     índice de los textos por defecto de los componentes (defaultStrings y el tipo
                 MatekitStrings, públicos): reúne los strings.ts de cada carpeta (ADR-0028)
src/styles.css   hoja que importa la app: la fuente (src/fonts.css, generada) y styles-no-fonts.css
src/styles-no-fonts.css  tokens, átomos y el CSS de cada componente, sin la fuente (para la app que
                 pone otra familia; ADR-0038)
dist/            paquete compilado (`pnpm build`, no versionado) y el sitio en `dist/docs`
playground/      sitio de documentación en borrador y banco de pruebas manual (ver § Playground)
docs/research/   datos extraídos del kit de Figma y de Jetpack Compose
docs/diagnostics.md  catálogo de avisos y errores por código (en inglés: es salida de la librería)
docs/adr/        decisiones de arquitectura
```

Cada componente vive en su carpeta: `Nombre.tsx`, `nombre.css`, `Nombre.test.tsx` y, si pone textos
propios, `strings.ts`. Se exporta desde el `index.ts` de su capa y su CSS se importa en `src/styles-no-fonts.css`
(que `src/styles.css` importa después de la fuente).

## Cómo se escribe un componente

- **API por composición (ADR-0002):** las partes son subcomponentes con nombres planos
  (`DialogHeadline`, `TextFieldLabel`), no propiedades de contenido ni `Dialog.Headline`.
  Los casos simples se escriben corto (`<Button><AddIcon />Crear</Button>`).
- **Universal o interactivo (ADR-0003):** sin estado, efectos, contexto ni eventos, el
  módulo no lleva `'use client'`. Si necesita algo de eso, `'use client'` en la primera línea.
  Preferir resolver estados con CSS (pseudo-clases) para que el componente quede universal.
- **Elementos nativos primero:** `<button>`, `<input>`, `<dialog>`, API Popover. El
  comportamiento de teclado sigue la guía WAI-ARIA APG.
- **Partes ubicadas por la grilla:** el orden del DOM sigue al visual (es el de Tab y el del lector,
  WCAG 2.4.3). Si el uso puede escribir las partes en cualquier orden, el componente las reparte por
  tipo, como `SearchBar` (M1, ADR-0026).
- **Props:** se extienden los atributos del elemento nativo principal; `ref` como prop
  (React 19). Props opcionales tipadas como `T | undefined` (por `exactOptionalPropertyTypes`).
- **Nombres de la API (ADR-0034):**
  - `variant` es estilo o ubicación, como lo nombra Material (`filled`, `outlined`, `docked`,
    `floating`, `primary`/`secondary` de Tabs); `color` es un rol o esquema de color (`Fab color`,
    `FabMenu color` con los mismos valores que el Fab, `MenuContent color`, `Toolbar color`). En el
    DOM, `data-variant` y `data-color` igual. Como `HTMLAttributes` trae `color`, omitirlo.
  - Abrir y cerrar: un componente que se abre solo (tiene una parte disparadora: Menu, Tooltip,
    RichTooltip, SplitButton, FabMenu, Select) usa `open`/`defaultOpen`/`onOpenChange(open, reason)`; una
    superficie que abre la app (Dialog, BottomSheet, SideSheet, ModalNavigationRail) es controlada con
    `open` y pide cerrar con `onClose(reason)`, sin `defaultOpen` (nada adentro la abre). `onClose` es
    un pedido: la app decide cambiando `open`, o lo veta no cambiándolo. El motivo es un tipo exportado
    por familia (`MenuOpenChangeReason`, `DialogCloseReason`, …) con un vocabulario común donde se
    pisan (`escape`, `scrim`, `native`, `drag`, `handle`, `close-button`, `select`, `trigger`,
    `outside`, `tab`, `focus`, `focus-out`); lo mismo para otros ejes (`onStateChange(state, reason)`,
    `onExpandedChange(expanded, reason)`, tipos `<Componente><Prop>ChangeReason`). El estado
    controlado o no va con `useOpenState` de `src/internal/open-state.ts`.
  - El destino actual de una navegación (barra, rail, suite, `TabLink`, `ListItemAction`) es
    `current` (pone `aria-current="page"`); no `active`, que choca con `:active`. Otro "actual" usa
    otra palabra (`PaneScaffold pane`).
  - `onValueChange(value, event)` siempre con el evento como segundo argumento.
- **Átomos:** usar `StateLayer`, `FocusRing` y `Ripple` como hijos directos del elemento
  interactivo. Un control que es enlace, botón o `render` dibuja `<Interactive>` (ADR-0010,
  ADR-0020) y llama antes `assertRenderElement('Nombre', rest.render)`, como Button. Si el foco
  o el puntero están en otro elemento (por ejemplo un `<input>` oculto), activar con las
  variables `--mk-state-layer-opacity` y `--mk-focus-ring-visible`. Ejemplo completo:
  `src/molecules/Checkbox/`.
- **Avisos y errores (ADR-0028):** todo aviso o error nuevo pasa por `mkWarn` o `mkError` de
  `src/internal/diagnostics.ts` (`throw mkError(…)`; nunca `console.*` ni `throw new Error` sueltos),
  con un código `MK_…` declarado ahí, un `fix` concreto (el texto sale como
  `[matekit] <Component>: <what happened>. Fix: <how to fix it>. (<CODE>)`, en inglés) y su entrada
  en `docs/diagnostics.md`. El código nombra la causa (`MK_PART_OUTSIDE_PARENT`), y el componente solo
  si la causa existe en uno; un código publicado no se renombra. Error: un uso que no puede funcionar
  (siempre). Aviso: funciona pero está mal (solo en desarrollo, una vez; `once` con un objeto por
  instancia, o por texto: los valores variables van en los detalles, no en el texto).
  `tests/diagnostics.test.ts` comprueba que el catálogo y los códigos de `src/` coincidan. Las
  pruebas de los componentes comparan `code` (y si hace falta que el mensaje contenga `Fix:`), no el
  texto.
- **Textos por defecto (actualización del ADR-0028):** todo texto visible o anunciado que el componente
  pone por su cuenta (nombre de un botón, `aria-label`, región viva, texto oculto de una descripción,
  vacío o carga) va en el `strings.ts` de su carpeta, en inglés, con su interfaz (`SearchStrings`) y
  cada clave llamada como la prop que lo cambia, y se suma a `MatekitStrings` y `defaultStrings` en
  `src/strings/index.ts`. Siempre hay una prop para cambiarlo, con el valor del `strings.ts` por
  defecto (`closeLabel = snackbarStrings.closeLabel`) y su JSDoc dice el texto (`Por defecto "Close"`).
  Un texto con datos es una función (``formatRemoved: (text) => `Removed ${text}` ``), y un plural,
  una función que el idioma arma a su manera (`Intl.PluralRules` si hace falta), no una frase armada
  en el componente (única excepción, anterior: el nombre del botón de quitar de `InputChip`, que es
  `removeLabel` seguido de la etiqueta por `aria-labelledby`). Sin llamadas al cargar el módulo. `tests/strings.test.ts` (Node)
  falla si queda un texto escrito a mano en `src/` fuera de los `strings.ts` (letras del español, un
  literal en una clave o prop de texto, texto JSX, o una frase) o si un `strings.ts` no está en el
  índice; los comentarios no cuentan. La traducción completa al español es el ejemplo de la página
  Localization (`playground/examples/localization/es.ts`); las demás páginas usan los textos por defecto.
- **Límites de destinos de la navegación (ADR-0029):** `NavigationBar` 5; `NavigationRail` contraído 7;
  expandido y `ModalNavigationRail`, sin límite (se desplazan); `NavigationSuite` 5 (en una ventana
  compacta es una barra) y 7 con `layout="rail"`. Iguales en toda ventana; por arriba, aviso
  `MK_NAVIGATION_TOO_MANY_DESTINATIONS` (nunca error ni destinos ocultos). La barra reparte el ancho y
  achica los destinos hasta 24 px (WCAG 2.5.8) sin desbordar; `src/test/navigation-fit.test.tsx` lo mide.
- **Iconos:** los de `src/icons/` o cualquier SVG dentro de `<Icon>`. El componente define
  `--mk-icon-size` para el tamaño. Un estado activo o seleccionado rellena el icono con
  `filled` (todos lo aceptan). El grado -25 en tema oscuro es automático (ADR-0006): no
  cambiar el `fill` de los trazos `.mk-icon-grade-*` desde un componente.

## CSS (ADR-0005)

- CSS plano. Clases con prefijo `mk-` (`mk-switch`, `mk-switch-track`), variables internas
  con `--_` y variables públicas de personalización con `--mk-`.
- Todo dentro de `@layer matekit.components` (o `matekit.atoms`).
- **Color con contraste garantizado (ADR-0008):** combinar solo `on-X` sobre `X`, y el
  contenido (`on-surface`, `on-surface-variant`, `primary`, `outline`) sobre las superficies.
  Otro par (por ejemplo `tertiary` sobre `tertiary-container`) puede cumplir en el nivel
  estándar y fallar en el medio o el alto. `src/test/contrast.test.tsx` mide cada componente
  en todas las paletas, niveles y temas.
- Solo tokens `--md-sys-*` para color, tipografía, forma, elevación, estados, movimiento y
  espaciado (`gap`, `padding` y `margin` con `--md-sys-space-*`, ADR-0016); nada de colores,
  duraciones ni separaciones sueltos. `pnpm lint:css` lo verifica (también en CI); una
  excepción justificada lleva `/* lint-css-allow: motivo */` al final de la declaración. Movimiento: resortes
  `--md-sys-motion-spring-{fast,default,slow}-{spatial,effects}-{duration,easing}`.
- **Dentro de `Group`** (bloques conectados, ADR-0017): un componente con radio propio lee
  `--mk-group-corner-{start-start,start-end,end-start,end-end}` con su radio como respaldo (lo hacen
  List, Button e IconButton; Card todavía no). Los estados cambian la forma por las entradas del grupo
  en el hijo (`--mk-group-inner-radius` en `:active`, como el ButtonGroup, ADR-0031) o, si el estado
  pisa las cuatro esquinas, con un radio de estado que gana, como la List.
- **Forma:** radios con `--md-sys-shape-corner-*`; las variantes parciales de Compose
  (`CornerExtraLargeTop`, `CornerLargeEnd`) se arman combinando radios por esquina, sin tokens
  nuevos. Un radio que anima (cambio de forma al presionar o seleccionar) **no usa
  `--md-sys-shape-corner-full`**: vale 9999px y la interpolación hacia otro radio no se ve
  hasta el final. Para la forma redonda, usar la mitad del alto (`calc(var(--_height) / 2)`,
  como el Button).
- Estados en este orden: hover (solo dentro de `@media (hover: hover)`), foco, presionado,
  deshabilitado al final.
- **Alto contraste:** un bloque `@media (forced-colors: active)` al final de cada CSS. El
  navegador quita fondos y sombras (incluidas las sombras interiores usadas como borde) y
  fuerza colores del sistema: la forma se dibuja con `outline` o `border`, y los estados con
  colores del sistema (`Highlight`/`HighlightText` para seleccionado o activado, `GrayText`
  para deshabilitado, sin sumar opacidad), con `forced-color-adjust: none` donde haga falta.
  Ejemplos: Checkbox, Switch, TextField.

## Fuentes de verdad (ADR-0004)

1. Kit de Figma, ya extraído: `docs/research/05-medidas.md` (medidas y colores por estado) y
   `docs/research/03-tokens.md`.
2. Jetpack Compose, para lo que el kit no trae o donde tiene un error evidente: tokens en
   `androidx/androidx`, carpeta
   `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/`
   (leer con `gh api repos/androidx/androidx/contents/<ruta> -H "Accept: application/vnd.github.raw"`).
3. Un conflicto real entre ambos se verifica con una tercera fuente y se anota en
   `docs/research/07-jetpack-compose.md`.

**Comportamiento y accesibilidad en web:** la documentación de `@material/web`, la
librería web oficial de Google, en `material-components/material-web`, carpeta
`docs/components/` (`text-field.md`, `menu.md`, `dialog.md`, …; leer con
`gh api "repos/material-components/material-web/contents/docs/components/<archivo>.md" -H "Accept: application/vnd.github.raw"`).
Sirve para uso, teclado, roles, validación y posicionamiento. **No** para medidas ni colores:
es Material 3 anterior a Expressive (sin tamaños XS–XL, sin cambio de forma, sin Vibrant).

No llamar al conector de Figma salvo que falte un dato imprescindible: tiene límite de uso.

## Pruebas

- Pruebas en navegador real (`*.test.tsx` junto al componente) con `render`, `style` y
  `roleColor` de `src/test/render.tsx`, `userEvent` de `vitest/browser`, y los comandos
  `commands.pressDown(selector)` / `commands.pressUp()` para el estado presionado. Para el
  puntero en un punto del elemento (x, y desde su esquina superior izquierda):
  `commands.moveTo(selector, x, y)`, `commands.pressAt(selector, x, y)` (mueve y aprieta) y
  `commands.dragThrough(selector, puntos)` (aprieta en el primero y pasa por los demás sin
  soltar; después, `pressUp`). Para la rueda del mouse: `commands.wheel(selector, deltaY)` (sobre
  el centro del elemento; desplazamiento real, con su snapping y su `scrollend`). Están en `vitest.config.ts` y sus tipos en `src/test/commands.d.ts`.
- Probar: estructura y accesibilidad (roles, nombres, `aria-*`), teclado, medidas contra la
  fuente, colores por estado con `roleColor`, deshabilitado, y que las props nativas y `ref`
  lleguen al elemento.
- Antes de dar algo por terminado: `pnpm typecheck` y `pnpm test` en verde, y romper a
  propósito una regla CSS para confirmar que alguna prueba falla (luego restaurarla).
- Para esperar animaciones, `expect.poll`, no tiempos fijos.
- Alto contraste: sumar el componente a `src/test/forced-colors.test.tsx`, que emula el modo
  con `commands.forcedColors(true)` y compara contra los colores del sistema (`systemColor`).
- Accesibilidad automática: sumar una galería del componente (estados principales) a
  `src/test/a11y.test.tsx`, que corre axe-core (WCAG 2.2 A/AA) en tema claro y oscuro.
- Contraste: sumar el componente a `src/test/contrast.test.tsx` (4,5:1 texto, 3:1 iconos y
  bordes que identifican el control), que lo recorre en las 4 paletas, los 3 niveles de
  contraste y los 2 temas. axe no decide el contraste de elementos cubiertos por los
  átomos (StateLayer, Ripple, FocusRing), por eso existe esta prueba propia.
- **Motores:** el CI corre las pruebas en Chrome, Firefox y WebKit (`MK_BROWSERS`). Lo que
  ya se sabe de cada uno (comprobado el 2026-11-25):
  - Medidas: comparar posiciones restadas con `toBeCloseTo(x, 2)`; Firefox ubica en subpíxeles.
  - Foco de teclado: llegar con `userEvent.tab()`, no con `.focus()`; Firefox no muestra el foco
    visible en un elemento enfocado por script si el foco anterior no era de teclado.
  - WebKit activa `forced-colors` pero no reemplaza colores: probar ahí solo lo que el CSS de
    matekit define a mano.
  - Una prueba que no aplica en un motor se saltea con `test.skipIf(server.browser === '…')` y
    el motivo comprobado en un comentario, nunca en silencio.
  - WebKit en macOS no lleva el foco a los botones con Tab ni con clic (ajuste del sistema):
    en local, esas pruebas fallan; la referencia es el WebKit de Linux del CI.
  - WebKit con `<input type="radio">` nativos (comprobado el 2026-11-25, también en Linux): las
    flechas no dan la vuelta en los extremos (en el último, flecha abajo no hace nada; en el
    primero, flecha arriba tampoco), y el radio al que se llega con flechas pierde
    `:focus-visible`. `RadioButton` corrige lo segundo con `data-focus-visible`; lo primero es la
    conducta de Safari y se saltea en las pruebas.
  - WebKit en macOS tampoco lleva el foco con Tab a los `<input>` de casillas, radios y switches;
    a un `<summary>` sí (comprobado el 2026-11-25). Para probar el estado de foco de teclado en
    WebKit sin Tab: `el.focus({ focusVisible: true })` (un `.focus()` común no aplica
    `:focus-visible` en WebKit); el recorrido con Tab se prueba aparte y en local falla.
  - Grilla con filas `1fr` para centrar (List, comprobado el 2026-11-25): un `min-block-size` en un
    hijo que cruza esas filas hace que Chrome las agrande de más; usar el alto o nada.
  - `<details>`/`<summary>` (List): `display: grid` en el `<summary>`, Enter, Espacio y `name` (uno
    abierto a la vez) iguales en los tres motores.
  - Firefox: un segundo `commands.pressDown` en la misma prueba no activa `:active`
    (comprobado el 2026-11-25); una prueba por presionado.
  - `<input type="range">` (Slider, comprobado el 2026-11-25): en RTL, WebKit invierte las
    flechas izquierda y derecha; en vertical (`writing-mode: vertical-lr`), Firefox invierte la
    flecha derecha. El Slider resuelve las flechas en esos dos casos. WebKit no enfoca un
    `range` con el clic: el Slider lo enfoca al soltar el puntero.
  - Firefox, arrastres del Slider: pasan con los archivos de prueba de a uno y fallan cuando
    otros archivos corren en paralelo (ni el primer movimiento llega; el clic sí funciona; causa
    sin encontrar). En la corrida normal se saltean en Firefox; `MK_SERIAL=1` corre los
    archivos de a uno y los habilita (`inject('serial')`), y el CI los corre así en un paso
    aparte: `MK_BROWSERS=firefox MK_SERIAL=1 pnpm test:browser src/molecules/Slider`.
  - Una animación que sigue corriendo (por ejemplo el latido de movimiento reducido de los
    indicadores) cambia los píxeles según el instante: congelarla (`pause()` y `currentTime`)
    antes de leer píxeles o colores calculados. El circular fallaba de vez en cuando en Firefox
    por eso.
  - Animación SVG nativa (SMIL, LoadingIndicator): `begin` negativo, `accumulate="sum"` en
    `<animateTransform>`, `calcMode="spline"` en `d` y `visibility` discreta funcionan igual en
    los tres. Para probarla, congelar el reloj del `<svg>` con `pauseAnimations()` y
    `setCurrentTime(s)` y esperar el valor con `expect.poll` (`getBBox()`, `transform.animVal`,
    `getComputedStyle().visibility`).
  - CSS en SVG (indicadores de progreso, comprobado el 2026-11-25): `stroke-dasharray` con `calc()`
    sobre `cqw`, `pathLength`, `@property` animada o transicionada y `vector-effect:
    non-scaling-stroke` (mide los guiones en pantalla) andan igual en los tres; la propiedad CSS
    `d` no existe en WebKit. Firefox descarta un `calc()` sin unidades en `stroke-dasharray` (usar
    px). Dentro de un `@keyframes`, `var()` no se resuelve en `animation-timing-function`
    (comprobado en Chrome) ni en el valor de una propiedad registrada (Firefox). Para probar animaciones CSS:
    `el.getAnimations()`, `pause()` y `currentTime`. En WebKit, mover `currentTime` de una
    *transición* de una propiedad registrada no cambia el estilo calculado, y una captura de
    Playwright da la transición por terminada: probar las transiciones por su declaración.
  - CSS anchor positioning (Tooltip, comprobado el 2026-11-26): `position-area: top` con
    `flip-block` centra la capa sobre el ancla y la corre para quedar dentro de la ventana igual en
    los tres, salvo Firefox con el ancla en un contexto RTL, que la corre casi 300 px
    (`anchor-center` mal resuelto). `placeNextTo` lo detecta y corrige (ADR-0021).
    `popover="hint"` existe en los tres.
  - Indicador de Tabs (comprobado el 2026-11-26): con anchor positioning, cambiar `anchor-name` de un
    elemento a otro con `transition` en `left`/`right` anima en Chrome y WebKit y salta en Firefox. La
    Web Animations API con `translate` y `width`, un keyframe con `offset: 0` (final implícito) y un
    `linear()` de los tokens como `easing` da lo mismo en los tres; para probarla, `getAnimations()`,
    `pause()` y `currentTime`. El global `transition: none` de `render.tsx` no la afecta.
    `hidden="until-found"` (`onbeforematch`) existe en los tres (comprobado otra vez el 2026-11-29 con una sonda:
    un fragmento de texto `#:~:text=` al cargar revela el elemento en los tres, con `beforematch` que burbujea y
    llega con el atributo puesto, y el navegador lo saca después; `window.find()` no revela en ninguno; React 19.3
    escribe `hidden` como booleano, `hidden=""` también en el servidor: el `until-found` del `TabPanel` `findable`
    se pone en un efecto). Para simularlo en una prueba: despachar `beforematch` y después sacar el atributo. La
    ventana de las pruebas mide unos
    414 px: un componente más ancho hace que el clic desplace la página y corre las medidas.
  - Animaciones por desplazamiento (TopAppBar, comprobado el 2026-11-26): `animation-timeline:
    scroll()` y `view()`, `scroll-timeline` con nombre, `timeline-scope` y `animation-range` en px
    existen en los tres de Playwright y dan los mismos valores (el Firefox es un Nightly: Firefox
    estable sin verificar); `container-type: scroll-state` solo en Chrome. Para probarlas, fijar
    `scrollTop` y esperar dos o tres cuadros (`requestAnimationFrame`), sin pausarlas. Pasar una
    animación con el mismo nombre de una línea de tiempo de desplazamiento a una detenida
    (`paused` y `animation-delay` negativo) deja un tiempo actual cualquiera: usar otro nombre de
    `@keyframes`. En Chrome, una animación de `background-color` con `var()` de un token
    `light-dark()` no se recalcula al cambiar el tema: registrar el color con `@property` y sintaxis
    `<color>`. Una animación de `opacity` vuelve al elemento un contexto de apilado que, por orden en
    el árbol, tapa a un hermano posicionado anterior (`z-index` en los ítems de grilla lo ordena).
    Entre hermanos (Dialog a pantalla completa, comprobado el 2026-11-30 en los tres): `timeline-scope`
    en el padre y `scroll-timeline` con nombre en el hermano que se desplaza (`DialogContent`) tiñen la
    cabecera, que no es su ancestro.
  - Grilla con filas `auto` e ítems que las abarcan (TopAppBar, comprobado en Chrome el 2026-11-26):
    un ítem de 48 sobre dos filas `auto` (28 y 0) las dejó en 28 y 24; con filas `minmax(0, 1fr)`
    arriba y abajo y `min-block-size`, el centrado da lo esperado. Un ítem que abarca columnas
    `minmax(max-content, 1fr) auto minmax(max-content, 1fr)` aporta su ancho máximo y le quita lugar
    a la columna `auto` (de 204 libres le dejó 72, o 0): `contain: inline-size` en ese ítem lo evita.
  - Capa anclada del ancho del ancla (Search, comprobado el 2026-11-26): un `popover` trae `width:
    fit-content` del navegador; `position-area` con un solo valor (`bottom`, `block-end`) abarca todo el
    otro eje (`span-all`). `position-area: block-end center` con `justify-self: stretch` e
    `inline-size: auto` la deja del ancho del ancla y alineada con sus dos bordes igual en los tres,
    también en RTL (con `span-inline-end` y el ancho escrito, Firefox la corría unos 114 px en RTL).
    `<search>` tiene rol `search` en los tres (árbol de Playwright), pero los localizadores de Vitest
    (`getByRole('search')`) no lo encuentran. En un `<input type="search">` con texto, Chrome usa Escape
    para borrarlo y, dentro de un `<dialog>` modal, el diálogo no recibe el `cancel` (en los otros dos
    no se aisló: Search cancela ese Escape en todos).
    `aria-disabled` hace que el `click` de Playwright espere (usar `{ force: true }`).
  - Corrimientos dentro de un contenedor que se desplaza (Toolbar, comprobado el 2026-11-26): un
    elemento corrido hacia abajo o hacia el final de la línea con `translate` o con márgenes negativos
    agranda `scrollHeight`/`scrollWidth` en Chrome y Firefox (WebKit no); cambiar el `bottom` de un
    `position: sticky` a un valor negativo lo saca por el borde sin agrandar nada en los tres. Un
    `float` con `position: sticky; top: 50%` y un margen inferior negativo mayor que su alto queda
    centrado en lo visible y el texto no lo rodea, igual en los tres. Firefox, al enfocar un botón que
    está fuera de lo visible (una barra escondida), desplaza el contenedor antes del `focusin` (Chrome
    no).
  - Presentación por la ventana (NavigationSuite, comprobado el 2026-11-27): `page.viewport(w, h)`
    cambia el iframe y las media queries de ancho y de alto (`(width < 37.5rem), (height < 30rem)`)
    responden igual en los tres; esperar el tamaño nuevo con `expect.poll` sobre `innerWidth` e
    `innerHeight` y devolver la ventana a 414 × 896 al terminar. Una etiqueta centrada con
    `translate(-50%)` queda 0,08 px corrida en WebKit (redondeo de subpíxeles). Para probar el HTML
    del servidor, `renderToString` y `hydrate(host, ui)` de `src/test/hydrate.tsx` (`react-dom/server` está en
    `optimizeDeps` de `vitest.config.ts`: si Vite lo descubre a mitad de la corrida, recarga y deja
    dos copias de React). `hydrate` espera a que la hidratación termine y junta los errores recuperables:
    con `hydrateRoot` solo, una actualización temprana de la raíz salió una vez como error sin manejar en
    el CI de WebKit (2026-11-29) y hizo fallar la corrida con todas las pruebas en verde.
  - Paneles ocultos (PaneScaffold, comprobado el 2026-11-28): un contenedor que se desplaza conserva
    lo desplazado al pasar por `display: none` en los tres motores, **salvo en WebKit si su contenido usa
    container queries** (la `List`): vuelve a 0. Con `visibility: hidden` se conserva en los tres. Con
    `content-visibility: hidden` en el propio contenedor, Chrome lo pierde. En un hijo con
    `position: absolute` de una grilla, una línea `auto` (`grid-row: 1`) es el borde de la grilla, no la
    línea siguiente: escribir las dos (`1 / 2`). El reparto de pistas `minmax(0, X)` antes que las `fr`
    (agrandar por igual hasta el tope) da lo mismo en los tres.
  - Arrastres que sueltan con `commands.pressUp()` (sheet standard, comprobado el 2026-11-28): en Firefox
    con otros archivos en paralelo, entre el último movimiento y el soltar pasan más de 40 ms y la
    velocidad da 0, así que decide la distancia; un arrastre que solo llega por velocidad pasa solo o en
    Chrome y falla en la corrida completa. Llevarlo más allá de la mitad del recorrido hasta el ancla.
    Container queries con nombre (`@container mk-pane-scaffold (…)`) y anidadas en
    `@media (forced-colors: active)` responden igual en los tres al cambiar el ancho del contenedor sin
    cambiar la ventana.
  - Foco itinerante en WebKit de macOS (ButtonGroup, comprobado el 2026-11-28): Tab sí entra a un botón
    con `tabindex="0"` escrito (la parada de `useRovingFocus`), aunque no a uno sin él; las pruebas que
    solo entran al grupo pasan en local y falla la que sale con Tab a un `<button>` común. Un ensanche que
    se anima con relleno y margen compensado (ButtonGroup, standard) mide igual en los tres; Espacio
    mantenido con `userEvent.keyboard('[Space>]')` llega como un `keydown` y el `keyup` con `[/Space]`.
  - Rellenos fraccionarios (SplitButton, comprobado el 2026-11-28): un `padding` calculado de 11,24 px se
    lee como 11,24 en Chrome y como 11,2333 en Firefox (redondea a 1/60 px), y el ancho del elemento queda en
    47,984 en Chrome (1/64 px): comparar esos valores con `toBeCloseTo(x, 1)`.
  - Capa anclada al borde final (FabMenu, comprobado el 2026-11-28): `position-area: top span-right` con el
    ancla en un contexto RTL deja la capa corrida unos 106 px en Firefox (Chrome bien, WebKit sin comprobar); `right:
    anchor(right)` / `left: anchor(left)` elegidos con `:dir(rtl)` y `bottom: anchor(top)` la ubican igual en
    los tres. `:dir()` en un popover de la capa superior sigue la dirección de sus ancestros del DOM.
    `@starting-style` sobre los hijos de un popover que se abre dispara sus transiciones en los tres, y
    `getAnimations({ subtree: true })` las devuelve desde el contenedor.
  - Submenús (Menu, comprobado el 2026-11-29 con sondas en los tres): un `popover="auto"` dentro de un
    `popover="manual"` cierra al abrirse los demás `auto` de la página, se cierra con cualquier clic en el
    `manual` y no se cierra al ocultar el `manual` (queda `:popover-open` sin dibujarse; lo mismo un `manual`
    dentro de otro): la cascada del navegador es solo entre `auto`. En la capa superior, los valores lógicos de
    `position-area` (`inline-end`) siguen la escritura de la ventana, no la del elemento (en RTL quedaba del
    lado LTR, Chrome). Una capa anclada a un elemento de **otra capa anclada** (el submenú) falla distinto en
    cada motor: `position-area: left span-bottom` en RTL la corre unos 92 px en Firefox; con `top: anchor(top)`
    WebKit la deja 26 a 48 px más abajo si la capa de afuera se dio vuelta con `position-try`; en Chrome, el
    corrimiento por desplazamiento la dejaba lejos de su ancla en el sitio. Por eso el submenú se ubica con
    JavaScript (`placeBeside`, ADR-0040). El corrimiento de una capa anclada al desplazar un contenedor llega
    en el cuadro siguiente al evento `scroll` (Chrome y Firefox): medir después de `requestAnimationFrame`.
    Un popover hijo que se muestra antes que su popover padre (los efectos de React van de los
    hijos a los padres) queda debajo en la capa superior y sin ancla válida: esperar al padre.
  - Formularios con un control propio (Select, comprobado el 2026-11-29 con una sonda en los tres): un
    `<input type="hidden">` no participa de la validación (`willValidate` falso, `setCustomValidity` sin
    efecto, el formulario se envía vacío). Un `<select>` o un `<input>` de texto invisibles (`opacity: 0`,
    sin puntero, `aria-hidden`, `tabindex="-1"`) con `required` sí: `:invalid`, `checkValidity()` falso,
    `invalid`, envío frenado, `FormData`, fuera si están deshabilitados; el envío fallido los enfoca y un
    `onFocus` que pasa el foco a otro elemento lo deja ahí. Mensaje del `<select>`: "Please select an item
    in the list." (Chrome, Firefox), "Select an item in the list" (WebKit); el del input, "Please fill out
    this field." / "Fill out this field". `form.reset()` lleva cada control a su valor por defecto
    después del evento `reset` (el evento llega antes: esperar con `setTimeout`).
    Con un `<input type="time">` oculto (TimeInput, comprobado el 2026-11-30 en macOS), WebKit no deja
    pasar el foco con `onFocus` después del envío fallido (Chrome y Firefox sí); con `<input type="text">`
    oculto pasa en los tres.
  - Campos de texto chicos (TimeInput, comprobado el 2026-11-30): WebKit pone el cursor donde se suelta el
    clic y deshace un `select()` hecho en `focus`: cancelar el primer `mouseup` después del foco. Con un
    `<input>` cuyo ancho sale de `flex-basis`, Firefox y WebKit miden el contenedor por el ancho propio del
    input (dejaba un hueco): escribir `inline-size`. El WebKit de Playwright resuelve otro idioma que el
    Chrome del sistema (`Intl` da "am"/"pm"): fijar `locale` en las pruebas que leen nombres del idioma.
  - Scroll snapping y `scrollend` (ScrollField, comprobado el 2026-11-30 con sondas y pruebas en los tres):
    `scrollend` existe en los tres y llega también para desplazamientos por script; un `scrollTop` o un
    `scrollTo` (también con `overflow: hidden`) terminan en un punto de ajuste de `scroll-snap-type: y
    mandatory` en el mismo cuadro. La rueda del mouse (60 px) avanza un número en Chrome y Firefox y dos en
    WebKit. Chrome ancla el desplazamiento (`overflow-anchor`) al cambiar el tamaño de letra de un elemento
    de la lista y deja la posición 7 px fuera del punto de ajuste: `overflow-anchor: none`. Un `scrollTo`
    suave que se redirige antes de moverse falla distinto en cada motor: Chrome corta el anterior a mitad de
    camino sin ajustar ni mandar `scrollend` si se pide de nuevo la posición actual; WebKit a veces manda un
    `scrollend` antes de que arranque y después sigue; Firefox lo abandona si la lista se achica en el mismo
    cuadro. ScrollField espera a que la rueda quede quieta (200 ms) y la lleva al valor. En Firefox, el clic
    de Playwright desplaza un elemento a medias visible dentro de un contenedor antes de hacer clic (el
    valor llega por `scrollend`).
  - `position-try-order: most-block-size` (Select, comprobado el 2026-11-29): Chrome y Firefox eligen el
    lado con más lugar; WebKit dice soportarlo (`CSS.supports`) y no lo aplica (queda abajo aunque arriba
    haya más). Un `max-height` en porcentaje dentro de `position-area` se mide contra el área elegida en
    los tres; con un mínimo que no entra abajo, `flip-block` sube la capa igual en los tres.
  - `:hover` desde un popover abierto (Select, comprobado el 2026-11-29): Firefox lo pasa a los ancestros
    del DOM del popover aunque esté en la capa superior (el campo que contiene la lista toma su hover);
    Chrome y WebKit no. Un `:has([popover]:hover)` en la exclusión lo resuelve en los tres.
- Roboto Flex (F1, comprobado el 2026-11-29): WebKit en Linux (el del CI) no aplica
  `font-optical-sizing: auto` con el eje `opsz` (el ancho a 57 px da igual con y sin él); el de macOS sí.
  `src/test/fonts.test.tsx` saltea esa comprobación solo en WebKit sobre Linux.
- axe en Firefox (Select, comprobado el 2026-11-29): `axe.commons.text.accessibleText` (la regla
  `aria-input-field-name`) sobre un combobox **abierto** nombrado por `aria-labelledby` deja a Firefox sin
  memoria y tira abajo la página entera de pruebas: la corrida se corta con "The firefox page crashed" y
  todas las pruebas en verde. Cerrado, sin `aria-labelledby`, o en Chrome y WebKit, no pasa. La galería
  de `a11y.test.tsx` saltea esa regla solo en Firefox y solo con el Select abierto.
- Snackbar (comprobado el 2026-11-26): un `popover` dentro de un `<dialog>` modal abierto se puede
  usar en los tres motores (fuera del diálogo queda inerte). Un F6 real que la página no atrapa
  saca el foco del documento en Firefox: para probar que un componente no atrapa una tecla, despachar
  el evento a mano y mirar `defaultPrevented`. Para disparar `onPointerEnter`/`onPointerLeave` de
  React a mano, despachar `pointerover`/`pointerout` (React no escucha `pointerenter`).
- Relojes falsos (`vi.useFakeTimers`) con demoras propias (Tooltip, comprobado el 2026-11-26):
  `expect.poll` avanza el reloj falso en cada intento (el código de Vitest 5.1 llama a
  `vi.advanceTimersByTime(interval)`), y las acciones de `userEvent` también lo avanzan (tras un
  `hover`, una demora de 500 ms se cumplía con 499 ms de avance; el mecanismo no se buscó). Una
  demora medida a través de ellos sale más corta y varía. Para medir demoras: eventos despachados a
  mano y esperas cuadro a cuadro (`requestAnimationFrame`), como en `Tooltip.test.tsx`.
- **Fuente en las pruebas (ADR-0038):** `src/test/render.tsx` importa `styles.css`, carga cada cara de Roboto Flex
  antes de la primera prueba (si una no carga, fallan todas con el motivo) y cada prueba espera
  `document.fonts.ready`: Linux y macOS miden el texto con los mismos glifos. Medir texto vale, con la
  tolerancia de subpíxeles del motor (Firefox ubica en 1/60 px: `toBeCloseTo(x, 1)` para una posición que
  depende del ancho de una etiqueta). `src/test/fonts.test.tsx` comprueba la fuente en los tres motores.
- `src/test/render.tsx` aísla cada prueba: desmonta lo renderizado al terminar y deja el
  puntero en una esquina antes de empezar. No repetir eso en cada archivo. Para detectar
  dependencias de orden: `pnpm exec vitest run --sequence.shuffle --sequence.seed=<n>`.

## Playground

**Sitio de documentación en inglés (decidido con el autor el 2026-11-29):** el playground es el borrador del sitio
de `@matekit/react` (diseño en `docs/research/13-playground-documentacion.md`, maqueta en
`docs/research/data/playground-mockups/`) y sigue siendo el banco de pruebas manual. Textos de las páginas y de los
ejemplos en inglés; los comentarios de implementación del armazón (`playground/site/`), en español. Se publica en
`https://jrodrigopuca.github.io/matekit/` con `.github/workflows/pages.yml` en cada push a `main` (P4, en marcha).

- **Registro:** cada página es una entrada de `PAGES` en `playground/registry.tsx`, en el orden de lectura: `id` de
  URL (`#id`; **no cambiarlo**, lo usan capturas y notas), `label` (el nombre exportado si documenta un componente,
  un nombre común si junta varios), `group` **por tarea** (`start`, `foundations`, `actions`, `inputs`,
  `navigation`, `containment`, `feedback`, `examples`; la capa de `src/` va como insignia en la página, D4) y
  `keywords` para la búsqueda. Dentro del grupo, orden conceptual (el principal primero), no alfabético: arma
  "anterior y siguiente". La navegación, la búsqueda y el pager salen de ahí. Dos ayudas: `component(id, label,
  group, Page, doc, keywords)` para una página con `ComponentDoc` y `guide(id, label, group, Page, toc, keywords)`
  para una guía; `pageOfComponent(nombre)` da la página de un componente (las guías enlazan con eso).
- **Rutas:** `#pagina`, `#pagina/seccion` (el `id` de un `<h2>`/`<h3>` de la página) y `#pagina?parametros` (de
  prueba, como `#dialog?open=basic`); la raíz sin hash es Introduction; un id desconocido muestra "Page not found".
  En la guía Tokens la sección es una pestaña (`#tokens/motion` la elige; cambiar de pestaña reemplaza la URL con
  `replaceState`, sin entrada nueva en el historial ni foco al encabezado).
  Lógica pura en `playground/site/router.ts` (probada en `tests/site.test.ts`).
- **Página de componente:** el módulo exporta un `ComponentDoc` (datos) y la página es
  `<ComponentPage doc={…} />`, que fija el orden de las secciones (Overview, When to use, Anatomy, Examples, Try it,
  API, Default strings, Accessibility, Diagnostics, Design decisions, Test bench) y no dibuja las vacías; el índice
  "On this page" y la búsqueda salen de los mismos datos (`sectionsOf`). La API se dibuja de
  `playground/generated/api.json`: tras cambiar props o su JSDoc, o sumar o retitular un ADR (los enlaces de
  "Design decisions" salen de ahí), `pnpm docs:api` (si no, `pnpm test` falla). Los
  avisos se leen de `docs/diagnostics.md` (solo se listan los códigos) y los textos por defecto, de
  `defaultStrings`. Las guías usan `GuidePage` con su índice exportado (`introductionToc`).
- **Ejemplos:** `playground/examples/<id-de-página>/<Nombre>.tsx` con `export default function`, cargados con los dos
  `import.meta.glob` de `exampleFiles` (el módulo y su texto `?raw`): el código que se ve es el que corre. Importan de
  `@matekit/react` (alias a `src/index.ts` en `playground/vite.config.ts` y en `paths` de `tsconfig.json`), así se
  copian tal cual a una app. Reglas: en inglés, sin clases `pg-*` (estilos en línea con tokens) ni estado de la
  página, hasta unas 40 líneas, disposición con `Stack`, sin `<h2>`/`<h3>` propios (entrarían al índice de la
  página). Cada bloque tiene su límite de error.
- **Try it:** controles con `Knobs` (`EnumKnob`: ButtonGroup connected hasta 5 valores, Select si hay más;
  `BoolKnob`: Switch; `TextKnob`: TextField) y `TryItStage`, cuyo código dice "Generated from the controls".
- **Banco de pruebas:** las matrices de estados van en `testBench` (sección "Test bench" al final de la página),
  **con los ids del DOM de siempre** (`como-enlace`, `pg-loading-matrix`, …) aunque el texto pase al inglés; los
  parámetros de URL de prueba se nombran en `testBenchNote`. Una matriz ancha va en `.pg-grid` (o con
  `overflow-x: auto` propio), que se desplaza dentro de su contenedor y no la página.
- **Todas las páginas tienen la plantilla** (P3 cerrado el 2026-11-29): ya no hay páginas "Not migrated yet" ni
  `playground/strings-es.ts`; la traducción al español vive solo como ejemplo en
  `playground/examples/localization/es.ts`. Guías: Introduction, Theming, Localization, Server Components (grupo
  `start`), Tokens (`foundations`) y Sample screens (`examples`, semilla del ítem 24a: pantallas largas en
  `playground/examples/examples/`, sin el límite de 40 líneas). Los datos de las guías se leen de su fuente
  (`tokens/*.json`, `api.json`: la tabla Universal/Client sale de `client`, las variables `--mk-*` de
  `cssVariables`), no se copian a mano. `RangeKnob` (Slider) completa los controles de Try it.
- **Página para un componente nuevo:** (1) ejemplos en `playground/examples/<id>/` (`Overview.tsx` y 3 a 6 más, en
  inglés, importando de `@matekit/react`); (2) `playground/pages/<Nombre>Page.tsx` que exporta `<nombre>Doc:
  ComponentDoc` (partes, resumen si la primera oración del JSDoc no alcanza, `specUrl`, When to use, Anatomy, Try
  it con `Knobs`, Accessibility, `diagnostics` solo con los códigos que el código emite de verdad, `decisions` con
  sus ADR, `strings` si pone textos, `testBench` con las matrices) y la página `<ComponentPage doc={…} />`; (3) una
  entrada `component(…)` en `PAGES` con su grupo, orden y `keywords`; (4) `pnpm docs:api`. Los hechos salen del
  JSDoc, los ADR y las pruebas: si el JSDoc está mal o le falta algo (un `Defaults to`), se arregla en `src/`.
  Un disparador fijo en la ventana (el borde del Menu, las esquinas del Tooltip) se dibuja solo si la URL lo pide
  (`#menu?open=edge`, `#tooltip?corners`, escuchando `hashchange`); anchos fijos como `min(…, 100%)`.
- **Revisar** en tema claro y oscuro (Appearance, en la cabecera, también elige paleta, contraste, movimiento y
  dirección sobre `<html>`) y a 320 px sin desborde horizontal; a 390 y 1440 px contra la maqueta.

Para revisar visualmente, usar el playground que el autor suele tener abierto en
`http://localhost:5175` (recarga en caliente): comprobar con
`curl -s -o /dev/null -w "%{http_code}" http://localhost:5175/` y apuntar ahí las capturas.
Levantar otro servidor solo si ese no responde, y nunca detener el del autor.
