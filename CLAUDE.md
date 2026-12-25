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
- **Herramientas:** pnpm (no npm), Node 26 o superior (el paquete pide `>=26` desde la 0.4.0, por `Temporal`),
  TypeScript 7 en modo estricto.
- **Dependencias:** la única del paquete es `temporalito` (ADR-0052). No agregar ninguna sin pedirlo. Si hace falta una, versión exacta con al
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
| `pnpm tokens` | Regenera `src/tokens/*.css`, `src/tokens/palettes/*.css` y `src/tokens/space.ts` y `breakpoints.ts` desde `tokens/*.json` (paletas: ADR-0008; espaciado y cortes de ventana: ADR-0016), y el CSS de `Text` (`src/atoms/Text/text.css`: los 15 estilos y la escalera de `adaptive`, ADR-0059) |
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
                 elemento de render de ADR-0010, pública por ADR-0020), Icon, Shape, Divider, las
                 de disposición Stack y Group (ADR-0017), VisuallyHidden y Text (la escala
                 tipográfica para el texto fuera de los componentes, ADR-0059)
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
                 el `<div>` (o `<header>`, el `<span>` de VisuallyHidden, o el `<p>`, `<span>` o `<h1>` a `<h6>`
                 de Text) o el elemento de `render` de Stack, Group, TopAppBar, VisuallyHidden, Card y Text; anchored-drag.ts: computeTarget y VelocityTracker, la decisión al soltar un
                 arrastre entre anclas portada de Compose, de BottomSheet y ModalNavigationRail; anchor-position.ts: la posición de una capa junto a su ancla, respaldo sin anchor positioning, de Menu y
                 Tooltip, ADR-0007 y ADR-0021, y al costado del ancla con JavaScript (placeBeside, el submenú, ADR-0040); roving-focus.ts: useRovingFocus, el foco
                 itinerante de una sola parada de Tab de ChipGroup, Tabs y Toolbar, ADR-0023 y
                 ADR-0027; con `boundary`, un campo corta las paradas en tramos con su propia parada
                 de Tab (Toolbar, M15); nearest-scroller.ts: el contenedor que se desplaza más cercano, de las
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
                 TimeInput y TimeScroll (ADR-0042, ADR-0043); hidden.css: la regla del atributo
                 `hidden` en la capa `matekit.hidden` (M28, ADR-0050); carousel-keylines.ts: el port puro
                 de los keylines del carrusel de Compose (Arrangement, Keylines, Strategy, posición de
                 ajuste y estado de cada ítem; Apache 2.0, ADR-0051), que usa la parte cliente del Carousel;
                 date.ts: la aritmética del date picker sobre `Temporal`, el primer día de la semana del
                 idioma, los formatos de `Intl` gregorianos con 0–9 y los nombres de los meses solos
                 (`monthNames`, del docked, ADR-0058) (ADR-0052); temporal.ts:
                 `temporal`, el nativo o el de `temporalito` (dependencia común desde la 0.10.0): en `src/`, nunca el
                 `Temporal` global, salvo como tipo; date-input.ts: la lectura flexible del `DateInput` (orden y separador del idioma,
                 cualquier separador, 8 dígitos, ISO, año de dos dígitos con la ventana de 80 años antes a 19
                 después), pura y sin `Temporal` (ADR-0052); native-validation.ts: `useNativeValidation`, el
                 error de validación del navegador en el campo (sin burbuja, `validationMessage` en la ayuda o en
                 una línea propia, foco al primer inválido, revalidación al cambiar, `reset` limpia,
                 `checkValidity()` no marca) de TextFieldInput, TextFieldTextarea, DateInput, TimeInput, Select,
                 TimeScroll y DatePicker (ADR-0054)
src/date-value.ts las funciones públicas y puras del valor `"YYYY-MM-DD"`; las que usan `Temporal`, en
                 src/date-value-temporal.ts: `DateInput` y lo puro no importan (ni por otro módulo)
                 `temporalito`, porque Next.js no recorta dentro de un módulo (ADR-0052)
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
  Preferir resolver estados con CSS (pseudo-clases) para que el componente quede universal. Lo poco que
  necesite del cliente va en una parte cliente aislada junto al componente, que sigue universal
  (`TopAppBarScroll`, ADR-0024; `PaneScaffoldGrid`, la grilla del `PaneScaffold` con el contexto de
  `usePaneScaffold` y del panel actual, ADR-0053; `ListArrowKeys`, el `<ul>` de `List arrowKeys`, ADR-0018; `PaneElement`, el elemento de cada `Pane`: `Pane` lo arma con
  `layoutElement` y la parte cliente solo le suma `role="main"` si es el panel actual, ADR-0057).
- **Una variante con superficie propia que también va dentro de una capa** (`DatePicker variant="docked"`, ADR-0058): la
  superficie la pone el componente, porque se usa suelto; la capa que lo contiene la anula con su selector y pone sus
  acciones debajo (como `DatePickerDialog` con el modal).
- **Una parte de una molécula que vive en una capa superior** (`DateInputCalendar`, ADR-0058): el organismo se registra
  al cargar su módulo con la función de la molécula (`registerDateInputTrailingPart`) y lee de su contexto interno lo que
  necesita; la molécula no lo importa (ADR-0002).
- **Un hijo o una prop que se clona** (`Tooltip`, `MenuTrigger`, `render`): pasarlo por `resolveLazy`
  (`src/internal/lazy-element.ts`) antes de `isValidElement`; desde un Server Component puede llegar como nodo
  `React.lazy`. Recorrer con `Children.*` ya lo resuelve. Sumar el caso a `src/test/lazy-element.test.tsx`.
- **Elementos nativos primero:** `<button>`, `<input>`, `<dialog>`, API Popover. El
  comportamiento de teclado sigue la guía WAI-ARIA APG.
- **Partes ubicadas por la grilla:** el orden del DOM sigue al visual (es el de Tab y el del lector,
  WCAG 2.4.3). Si el uso puede escribir las partes en cualquier orden, el componente las reparte por
  tipo, como `SearchBar` (M1, ADR-0026).
- **Lo que flota con la suite (ADR-0045):** una pieza que deba evitar la barra de la `NavigationSuite` lee
  `--mk-navigation-suite-bottom-inset`, `--mk-navigation-suite-fab-inset` (el lugar del FAB de la barra sobre ella;
  el `PaneScaffold` ya lo reserva al final de sus paneles) o `--mk-navigation-suite-layout` (`bar`, `rail`, o `none`
  con la suite oculta) de `:root`; no repetir la media query. Lo que va pegado debajo de una `TopAppBar` es un
  hermano sticky en `var(--mk-top-app-bar-collapsed-height, 0px)`, que la barra publica en su padre (ADR-0024).
- **Lo que depende de cuántos paneles muestra un `PaneScaffold` (ADR-0053):** lee `--mk-pane-scaffold-panes` (`1`,
  `2` o `3`, los que se ven) con una style query, o `usePaneScaffold()` en la lógica de la app; no repetir la
  container query de 52.5rem. Un cambio en la condición de `compactLayout="none"` va en las dos reglas de
  `navigation-suite.css` y en la de `--_bottom` de `pane-scaffold.css`. El landmark `main` lo pone solo el `Pane`
  actual (ADR-0057): no calcular `role` por panel; con un `<main>` propio alrededor, `mainLandmark={false}` (los
  ejemplos del sitio lo llevan, porque el sitio ya tiene su `<main>`).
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
  - Un grupo que reparte un valor (`RadioGroup`, `ButtonGroup`, `ChipGroup`, `Tabs`, `Select`) es genérico en
    `T extends string = string` (ADR-0055): `value` y `onValueChange` con `T`, `defaultValue` con `NoInfer<T>`, los
    ítems con `value: string`, el contexto con texto y la conversión a `T` en el borde. Un componente genérico documenta
    cada parámetro con `@typeParam` (lo usa `pnpm docs:api`), y sus pruebas de tipos van en `src/test/*.test-d.tsx`, que
    compila `pnpm typecheck` y no corre Vitest.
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
  cambiar el `fill` de los trazos `.mk-icon-grade-*` desde un componente. Un icono propio con relleno
  es un componente de la app que recibe `filled` y elige el trazo; `Icon` no lo hace (ADR-0006).

## CSS (ADR-0005)

- CSS plano. Clases con prefijo `mk-` (`mk-switch`, `mk-switch-track`), variables internas
  con `--_` y variables públicas de personalización con `--mk-`.
- Todo dentro de `@layer matekit.components` (o `matekit.atoms`).
- **Color con contraste garantizado (ADR-0008):** combinar solo `on-X` sobre `X`, y el
  contenido sobre las superficies: texto en `on-surface`, `on-surface-variant` o `primary` (4,5:1);
  `outline` garantiza solo 3:1, así que es para bordes, iconos y texto grande (24 px, o 18,66 en negrita),
  no para texto de cuerpo (`tests/palettes.test.ts`). Otro par (por ejemplo `tertiary` sobre `tertiary-container`) puede cumplir en el nivel
  estándar y fallar en el medio o el alto. `src/test/contrast.test.tsx` mide cada componente
  en todas las paletas, niveles y temas. Si un par necesita otros roles en contraste medio o alto, leer
  `--mk-contrast-level` (lo escribe cada esquema) con `@container style(--mk-contrast-level: high)`, como
  el toggle Tonal (ADR-0031); no repetir los selectores de `data-contrast`.
- El atributo `hidden` lo resuelve una sola regla en la capa final `matekit.hidden` (`src/internal/hidden.css`,
  ADR-0050) para toda clase `mk-`, salvo `hidden="until-found"`: no hace falta una regla por componente. Un
  componente cuyas props nativas van a un control interno lleva `hidden` a su raíz, como `className` y `style`
  (Checkbox, RadioButton, Switch, Slider).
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
  el centro del elemento; desplazamiento real, con su snapping y su `scrollend`). Para las zonas seguras:
  `commands.safeArea({ bottom: 34 })` las emula por CDP (solo Chromium; en Firefox y WebKit, `describe.skipIf`
  con el motivo) y `commands.safeArea(null)` las saca en `afterEach`. Están en `vitest.config.ts` y sus tipos en
  `src/test/commands.d.ts`. No importar ejemplos del playground desde pruebas de `src/`: resuelven
  `@matekit/react` al `dist/`.
- Orden de pintado y `z-index`: `document.elementsFromPoint` en el punto (los tres motores; `ListItemCheckbox`, M30).
- Playwright no hace clic en un elemento con `aria-disabled` (espera a que se habilite): para comprobar que no hace
  nada, el `click()` del DOM y un cuadro de espera.
- La ventana de las pruebas es de 414 × 896 (compacta): lo que cambia con la clase de ventana (`DateInputCalendar`,
  `Dialog view="auto"`) se prueba con `page.viewport` y se restaura en `afterEach`.
- Un elemento con `scroll-snap-align` no se transforma: Chrome y WebKit ajustan a su caja transformada (el Carousel
  corre la superficie de adentro, `docs/motores.md`).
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
  - El resto de lo comprobado por motor (foco y teclado, medidas y grilla, capas ancladas y popovers,
    animaciones, controles nativos y formularios, servidor e hidratación, CSS nuevo, herramientas de prueba)
    está en `docs/motores.md`, por tema: leer la sección antes de tocar ese tema y sumar ahí lo nuevo, con
    fecha y componente.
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
  dirección sobre `<html>`) y a 320 px sin desborde horizontal, también con la letra del navegador al 200 % (Chrome con
  `--blink-settings=defaultFontSize=32`); a 390 y 1440 px contra la maqueta.

Para revisar visualmente, usar el playground que el autor suele tener abierto en
`http://localhost:5175` (recarga en caliente): comprobar con
`curl -s -o /dev/null -w "%{http_code}" http://localhost:5175/` y apuntar ahí las capturas.
Levantar otro servidor solo si ese no responde, y nunca detener el del autor.
