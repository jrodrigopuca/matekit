# Plan: resto del primer conjunto de componentes

Escrito el 2026-11-24. Cada componente lo resuelve un agente, de a uno y en este orden; se
revisa la entrega (pruebas, tipos, prueba de falsación y capturas) antes de pasar al
siguiente. Convenciones en [`CLAUDE.md`](../../CLAUDE.md).

## Hecho

| Componente | Capa | Notas |
|---|---|---|
| Tokens (color, tipografía, forma, elevación, estados, movimiento) | tokens | ADR-0004 |
| Paletas (verde, azul, naranja) y niveles de contraste (estándar, medio, alto) | tokens | ADR-0008; `light-dark()`, `data-palette`, `data-contrast`, `prefers-contrast` |
| StateLayer, FocusRing, Ripple, Icon | átomos | ADR-0003, ADR-0006 |
| Button | molécula | universal; incluye toggle |
| Checkbox | molécula | interactivo (indeterminado) |
| Switch | molécula | universal; resuelto por agente y revisado el 2026-11-24 |
| IconButton | molécula | universal; comparte la base de CSS con el Button; resuelto por agente y revisado el 2026-11-24 |
| TextField | molécula | cliente (ids por contexto); filled, outlined y multilínea; resuelto por agente y revisado el 2026-11-24 |
| Dialog | organismo | cliente (`showModal`); salida animada, foco atrapado, alerta; resuelto por agente y revisado el 2026-11-24 |
| Menu | organismo | cliente (popover, foco, teclado APG); Standard y Vibrant; anchor positioning con respaldo en JS (ADR-0007); resuelto por agente y revisado el 2026-11-24 |
| NavigationBar y Badge | organismo y molécula | universales; vertical y horizontal; enlaces, botones o `render={<Link />}` para el enrutador (ADR-0010); insignia pequeña y grande; resuelto por agente y revisado el 2026-11-25 |
| FAB y FAB extendido | molécula | universales; FAB 56/80/96 y extendido 56/80/96 (sin el FAB de 40, obsoleto), seis colores, `lowered`; el extendido se contrae con `expanded` (grilla de 0fr a 1fr); enlaces o `render` (ADR-0010, lógica compartida con NavigationBar en `src/internal/interactive.tsx`); medidas y colores del kit; resuelto por agente y revisado el 2026-11-25 |
| NavigationRail | organismo | universal; contraído (96) y expandido (220, ajustable hasta 360), docked y floating, alineación top y middle, etiquetas ocultas en el contraído; transición con resortes en CSS (grilla de pistas interpoladas); destino compartido con NavigationBar (`src/internal/navigation-item.tsx` y la base de `navigation-bar.css`); resuelto por agente y revisado el 2026-11-25 |
| RadioButton y RadioGroup | molécula | cliente (excepción al ADR-0003, ADR-0012): el grupo reparte por contexto `name` (generado si falta), el valor (`value`/`defaultValue`, `onValueChange(value, event)`), `disabled` y `required`; `useRadioGroup()` para componer radios propios; `orientation`; `RadioGroup` es un `<fieldset role="radiogroup">` (nombre por `RadioGroupLabel`, un `<legend>`); inputs nativos (flechas y envío del navegador), con `data-focus-visible` para el foco por flechas que WebKit no marca; anillo y punto en CSS, el punto crece con el resorte FastSpatial de Compose; capa al presionar según el kit, confirmada con los tokens de `@material/web`; comparación de librerías en `docs/research/10-radio-group-en-librerias.md`; resuelto por agente el 2026-11-25 |
| Divider y DividerSubhead | átomo | universal; `<hr>` (rol separator implícito; la vertical con `aria-orientation`, aceptada por axe), `inset` al inicio o a ambos lados con márgenes lógicos (RTL) y `--mk-divider-inset`, `decorative` lo oculta; se estira en flex y grid (`align-self`/`justify-self: stretch`); `DividerSubhead` envuelve el encabezado del usuario con la línea decorativa; `MenuDivider` lo usa (solo conserva su margen); resuelto por agente el 2026-11-25 |
| Slider y RangeSlider | molécula | cliente (excepción al ADR-0003, ADR-0014): control dibujado con el `<input type="range">` nativo e invisible encima (thumb de 12, así el navegador ubica los valores donde está el handle, de 6 a L − 6, igual en los tres motores según una sonda); standard, `centered` y `RangeSlider` con `RangeSliderStart`/`RangeSliderEnd` (dos inputs nativos recortados con `clip-path` en el punto medio, sin cruzarse, con el "flip" de `@material/web` cuando están iguales; un `name` y un nombre accesible por handle); 5 tamaños del kit, vertical con `writing-mode` (el mismo CSS lógico sirve para RTL), `ticks`, controlado y no controlado (`onValueChange`), reinicio del formulario; handle de 4 que pasa a 2 al presionar y con foco (anillo y 4 más de separación, InsetRing de Compose) con resortes sobre propiedades registradas; indicador de valor al presionar, arrastrar y con foco de teclado, con `format` (función o `Intl.NumberFormat`) y `aria-valuetext` igual; flechas izquierda y derecha propias en vertical y RTL, donde los motores no coinciden; pasos sobre la pista activa en `on-primary` (Compose y `@material/web`, no el `secondary-container` del kit); conflictos en `07-jetpack-compose.md`; resuelto por agente el 2026-11-25 |
| Card | molécula | universal (ADR-0015): superficie (`<div>`) en elevated, filled y outlined; interactiva con `CardPrimaryAction` (enlace, botón o `render`, ADR-0010) dentro del título, con el área extendida a toda la tarjeta por un `::after` y los otros controles encima, enfocables por separado (sin interactivos anidados); foco en el borde de la tarjeta; sin estado deshabilitado (el kit no lo tiene; quitado el 2026-11-25: con la acción principal como `<button disabled>`, la tarjeta solo deja de reaccionar); partes `CardHeader`, `CardHeadline` (`<h3>`, `level`), `CardSubhead`, `CardMedia`, `CardContent` y `CardActions`; fluida y adaptada a su propio ancho con container queries (vertical con la imagen al costado desde 37,5rem, horizontal apilada bajo 20rem, acciones apiladas bajo 15rem; `adaptive={false}` lo desactiva), imagen con `aspect-ratio` 360/188 y `object-fit: cover`, textos que cortan línea sin recortarse; grillas con CSS grid (`auto-fill`, mostrado en el playground); sin arrastre (la API lo deja abierto); conflictos con Compose en `07-jetpack-compose.md`; resuelto por agente el 2026-11-25 |
| List | organismo | universal (ADR-0018): `List` (`<ul role="list">`, por VoiceOver en Safari sin viñetas; `variant` standard o segmented sobre `Group`; `dividers` como borde, sin `<hr>`) y `ListItem` (`<li>`, `align` middle o top) con partes de frase (`ListItemLeading` icono, avatar, imagen o video; `ListItemOverline`, `ListItemHeadline`, `ListItemSupporting`, `ListItemTrailing`); elementos que son enlaces o botones con `ListItemAction` dentro del texto principal (área extendida al `<li>` como la Card, IconButton secundario encima; `current` pone `aria-current` y el seleccionado del kit, para lista y detalle); selección con el Checkbox, RadioButton o Switch envolviendo el texto (su `<label>` da el nombre, `subgrid` lo ubica al final y un `::after` hace que toda la fila lo active; casilla o radio marcados = seleccionado, el switch no); acordeón con `ListItemDetails`/`ListItemSummary` (`<details>`/`<summary>`, elegido con una sonda en los tres motores; indicador de 32 × 40); Tab por elemento (sin `listbox`); forma por estado de Compose (4, hover 12, foco/presionado/seleccionado 16, también en la segmentada); anillo por dentro; fluida con container queries (apoyo recortado a 2 líneas con `--mk-list-item-supporting-lines`, texto final debajo bajo 20rem, imagen o video arriba bajo 15rem); sin Draggable ni Swipe (la API los deja abiertos: `[data-dragged]` en StateLayer y colores por variables); conflictos con Compose en `07-jetpack-compose.md`; pendiente comprobar VoiceOver a mano; resuelto por agente el 2026-11-25 |
| Chips (assist, filter, input, suggestion) y ChipGroup | molécula | ADR-0019: assist y suggestion universales (botón, `href` o `render`, ADR-0010; el suggestion también toggle, como en el kit), filter, input y `ChipGroup` cliente; `ChipGroup` es un `role="toolbar"` con nombre obligatorio, una parada de Tab y flechas (vuelta, Inicio/Fin, RTL, saltea deshabilitados, también entre la acción y el quitar del input), como el chip-set de `@material/web`; selección simple o múltiple por contexto (`selectionMode`, `value`/`onValueChange`, `useChipGroup()`) con filtros `aria-pressed` en los dos modos; input con quitar "Quitar <etiqueta>" (`aria-labelledby`, `removeLabel`), Supr y Retroceso, `onRemove` controlado por el uso y el foco al chip siguiente, al anterior o al grupo; `removeOnly`; `ChipAvatar` (redondea el chip, kit y `@material/web`) y `ChipLabel`; rellenos del kit por configuración; `layout` wrap (8 y 16) o scroll (una fila, relleno 8, barra fina); texto largo recortado con puntos suspensivos y el nombre completo; icono de inicio seleccionado en `on-secondary-container` (no `primary`, por ADR-0008); sin arrastre ni la forma por estado de `ChipsTokens.kt`; conflictos en `07-jetpack-compose.md`; pendiente comprobar VoiceOver y NVDA a mano; resuelto por agente el 2026-11-26 |
| Interactive | átomo | universal (ADR-0020, complementa ADR-0010): `Interactive` e `InteractiveProps` públicos, el `<a>`, el `<button type="button">` o el elemento de `render` con el contrato de `render` como API pública (clases combinadas, también la función de `NavLink`; props y `ref` del elemento ganan; hijos reemplazados; error con un componente en vez de un elemento); sin estilos, átomos, activo ni deshabilitado; `interactiveElement` reemplazado: Button, IconButton, los FAB, los destinos de NavigationBar y NavigationRail, `CardPrimaryAction`, `ListItemAction` y los chips de una acción dibujan `<Interactive>` y conservan el nombre en el error con `assertRenderElement` (interno, como `ToggleButtonOrLinkProps` y `LinkModeExclusions`); sus 364 pruebas sin cambios; 29 pruebas nuevas, con un control propio con StateLayer, Ripple y FocusRing en las tres formas (el control quita el `outline` nativo); página del playground `#interactive`; resuelto por agente el 2026-11-26 |
| Tooltip (plain y rich) | organismo | cliente (ADR-0021; temporizadores, eventos y coordinador, como el Menu): `Tooltip` envuelve al disparador sin agregar elementos (props y `ref` combinadas, anidable en `MenuTrigger`); sin `text` muestra el nombre del disparador (`label`, `aria-label` o su texto) oculto para la accesibilidad, con `text` es su descripción (`aria-describedby`), nunca su nombre; `RichTooltip` con `RichTooltipTrigger`, `RichTooltipContent`, `RichTooltipSubhead`, `RichTooltipSupporting` y `RichTooltipActions`: sin acciones es un tooltip, con acciones un diálogo no modal que se abre con un clic (Tab entra desde el disparador, Escape devuelve el foco); puntero con 500/600 ms (material-components-web; Compose no tiene demora con el mouse) y el vecino al instante si hay uno visible, foco de teclado al instante y persistente, Escape sin mover el foco (no cierra un Dialog que lo contiene), presionar lo oculta, se puede pasar el puntero encima (WCAG 1.4.13), táctil con pulsación larga de 500 ms y 1500 ms después de soltar; uno a la vez; `popover="manual"` (`hint` existe en los tres motores, descartado por el estado doble); arriba y centrado con anchor positioning, abajo si no entra y dentro de la ventana; posicionamiento del Menu movido a `src/internal/anchor-position.ts` y compartido (las 51 pruebas del Menu sin cambios; la reexportación `Menu/position.ts` se borró el 2026-11-26 y la prueba importa del módulo interno), con una comprobación del centrado que corrige el `anchor-center` de Firefox en RTL; medidas del kit (plain 4/8, radio 4, hasta 200; rich hasta 312, radio 12, elevación 2) y lo que falta de Compose; conflictos en `07-jetpack-compose.md`; chips recortados con el texto completo en el playground (`#tooltip`); sin tooltip en disparadores deshabilitados (decidido con el autor el 2026-11-26: no tiene sentido explicar un control que no se puede usar); `Group` ignora los hijos con `popover` al contar el primero y el último (el popover del tooltip es hermano del disparador); pendiente comprobar VoiceOver y NVDA a mano, sin prioridad por ahora (el autor, 2026-11-26); resuelto por agente el 2026-11-26 |
| Snackbar | organismo | ADR-0022: cola sin estado de módulo (`createSnackbarQueue()`, universal: `show` devuelve una promesa con `'action'`, `'dismiss'`, `'timeout'` o `'cancel'`, uno a la vez y en orden, `signal`, `dismiss`, `clear`); `SnackbarHost` cliente que la dibuja y la reparte a `useSnackbar()` en sus hijos (pueden ser de servidor), anidable (gana el más cercano; uno dentro de un `Dialog` modal funciona); partes universales `Snackbar`, `SnackbarMessage`, `SnackbarAction` y `SnackbarClose`; región viva `role="status"` que existe siempre en el host y recibe el texto un cuadro después (se vacía al irse); foco que no se roba, F6 entra a la acción y vuelve, orden de Tab donde está el host, el foco vuelve al irse, Escape adentro lo descarta; duraciones de Compose (corta 4 s, larga 10 s, indefinida por defecto con acción y con cerrar) que se detienen con el puntero, el foco y la pestaña oculta; `popover="manual"` abajo a 12 de la ventana, centrado o `align="start"`, de 344 a 600 de ancho y a todo el ancho bajo 600 px, `--mk-snackbar-offset`; acción larga con `actionOnNewLine`; escala y opacidad con resortes (solo opacidad con movimiento reducido); medidas del kit y lo que falta de Compose, conflictos en `07-jetpack-compose.md` (sin tooltip en el cerrar); pendiente comprobar VoiceOver y NVDA a mano; resuelto por agente el 2026-11-26 |
| Tabs | organismo | ADR-0023: cliente (excepción al ADR-0003) `Tabs` (`value`/`defaultValue` obligatorio, `onValueChange(value, event)`), `TabList` (`role="tablist"`, `variant` primary o secondary, `layout` fixed o scrollable), `Tab` (`<button role="tab">`) y `TabPanel` (`hidden` y montado; `unmount` desmonta el contenido y deja el panel), con ids y `aria-controls`/`aria-labelledby` generados; activación automática por defecto y `activation="manual"`; contenido corto (`<Tab value="a"><FlightIcon />Vuelos</Tab>`, `TabLabel`, insignia sobre el icono con su texto después de la etiqueta), aviso por consola si una pestaña de solo icono no tiene nombre; navegación entre páginas con `TabNav` (`<nav>`, cliente solo por el movimiento) y `TabLink` universal (`href` o `render`, `aria-current="page"`, Tab por enlace); indicador por pestaña animado con FLIP (Web Animations, resorte DefaultSpatial; fundido con movimiento reducido), elegido con una sonda (Firefox no anima el cambio de ancla de anchor positioning); scrollable sin barra, 52 a los lados, mínimo 90, la elegida centrada con `scrollTo` en la barra, anillo por dentro; fixed en una línea con puntos suspensivos (scrollable para más de cuatro); foco itinerante sacado del `ChipGroup` a `src/internal/roving-focus.ts` (las 39 pruebas del ChipGroup sin cambios); medidas del kit y lo que falta de Compose, conflictos en `07-jetpack-compose.md` (alto 64 y no 72, indicador del kit); pendiente comprobar VoiceOver y NVDA a mano; resuelto por agente el 2026-11-26; la espera de la salida pasó a `src/internal/settle-animations.ts` y la comparten Tooltip, Menu y Dialog (2026-11-26: una transición cancelada, por ejemplo al activar el movimiento reducido a mitad de la salida, dejaba los cuatro abiertos con `data-closing`, el Dialog invisible y modal con la página inerte; comprobado en los tres motores, con pruebas de salida cancelada en cada uno) |
| Top app bar | organismo | ADR-0024: universal, con una parte cliente aislada (`TopAppBarScroll`); `TopAppBar` (`<header>`, `banner` solo fuera de `<main>`/secciones; `render`) con `size` `sm`, `md` y `lg` (el medium y el large son los flexible de Expressive: título de varias líneas y barra que crece, 112/136 y 120/152 con subtítulo), `centered` y `scrollBehavior` (`pinned` por defecto en el small, `exit-until-collapsed` en el medium y el large, `enter-always`, `none`); partes `TopAppBarLeading`, `TopAppBarTitle` (`<h1>`, `level`), `TopAppBarSubtitle` y `TopAppBarActions`; otro hijo ocupa el lugar del título (search bar del ítem 21, imagen de 40 del small con imagen); primer hijo del contenedor que se desplaza (ventana o panel), sin conectar nada: `position: sticky` y animaciones atadas a `scroll(nearest block)` (sonda en los tres motores: existen igual; `scroll-state()` solo en Chrome) para el color (Surface → Surface Container) y el colapso, con la fila de iconos `sticky` dentro de la barra; títulos cruzados como Compose con una copia `aria-hidden` e `inert` (un solo encabezado para el lector); la parte cliente mide el alto real, hace de respaldo sin `animation-timeline` (misma animación detenida con `animation-delay`) y `enter-always` (sigue lo desplazado, se acomoda al terminar, vuelve con el foco; el medium y el large colapsan al small); colores registrados como `<color>` para que el cambio de tema llegue a la animación; con movimiento reducido el acomodo salta; borde inferior CanvasText en alto contraste; acciones que no entran: documentado (hasta tres y un `Menu` de más opciones, en el playground `#top-app-bar`); mejora opcional anotada con el autor el 2026-11-26: menú de más opciones automático como el `AppBarRow` de Compose Expressive (indicador de desborde; pide medir en el cliente), solo si un proyecto real lo pide; sin sombra al desplazar (kit; Compose solo pinta el color); conflictos en `07-jetpack-compose.md`; pendiente comprobar VoiceOver y NVDA a mano; resuelto por agente el 2026-11-26 |
| Sheets (bottom sheet modal y side sheet) | organismo | ADR-0025: cliente (`showModal`, estado, arrastre); base modal común sacada del Dialog a `src/internal/modal-dialog.ts` (`useModalDialog`: `showModal`, foco inicial, Escape y scrim con `onClose` controlado, Tab que da la vuelta, salida con `settleAnimations`, foco devuelto), que usan `Dialog`, `BottomSheet` y el `SideSheet` modal, y que usará el NavigationRail modal (ítem 23); `BottomSheet` (`<dialog>`, 640 como máximo y centrado, radio 28 arriba, Surface Container Low, scrim al 32 %) con estados parcial (si el sheet pasa la mitad de la ventana; la mitad a la vista) y expandido en `data-state`, `skipPartiallyExpanded`, `BottomSheetHandle` (botón que expande, contrae o cierra, como el toque del asa de Compose, con el nombre según la acción), `BottomSheetTitle` y `BottomSheetContent`; arrastre con eventos de puntero (mouse, táctil y lápiz) que sigue al puntero y decide al soltar con `computeTarget` de Compose (56 px, 125 px/s), cerrar como pedido a `onClose` (si el padre no cierra, vuelve); desplazamiento anidado decidido al pasar los 8 px (parcial, o hacia abajo con el contenido arriba de todo, mueve el sheet; un `touchmove` no pasivo frena el desplazamiento nativo; comprobado con toques reales en Chrome); `SideSheet` modal (`<dialog>` contra el borde final, en RTL el izquierdo, 320 o la ventana menos 48, radio 16 del lado del contenido) o standard (`modal={false}`, `<aside>` complementario con divisor), con `SideSheetHeader`, `SideSheetBack`, `SideSheetTitle`, `SideSheetClose`, `SideSheetContent` y `SideSheetActions`; zonas seguras con `env(safe-area-inset-*)`; movimiento reducido con fundido y sin deslizarse; el bottom sheet standard (no modal) queda para el scaffold (ítem 24); estado controlado o no (agregado el 2026-11-26 con el autor, modelo de Vaul, actualización del ADR-0025): `state`/`defaultState`/`onStateChange(state, reason)` con `reason` `drag`, `handle`, `focus` o `resize`, una llamada por cambio asentado, veto si el padre no actualiza `state`, `partial` sin parcial se muestra expandido y avisa `resize`; avance del arrastre y de las animaciones en `--mk-bottom-sheet-progress` (lo visible del alto, 0 a 1, sin render por cuadro; lo heredan el contenido y el `::backdrop`), con ejemplos en `#sheets`; resuelto por agente el 2026-11-26 |
| Search (search bar y search view) | organismo | ADR-0026: cliente (estado del combobox; `SearchBarLeading`/`SearchBarTrailing` universales); `Search` (raíz `<search>`, texto `value`/`defaultValue`/`onValueChange`, `onSubmit`, `onSelect`, `view` `auto`/`docked`/`full-screen`), `SearchBar` (píldora de 56 con el `<input type="search">`, props nativas y `ref` al input, nombre obligatorio, botón de borrar propio), `SearchView` (`listbox`; `loading`, "Sin resultados", región viva cortés a los 500 ms), `SearchSuggestion` (`<li role="option">` con las partes de `ListItem`, `value`/`textValue`, `disabled`) y `SearchSuggestionGroup` (`<ul role="group">` con nombre visible; desde la revisión del ADR-0039, la parte `SearchSuggestionGroupLabel` en lugar de la prop `label`); combobox APG con `aria-activedescendant` (flechas con vuelta, Enter elige o busca y envía el `<form>` con `requestSubmit`, Escape cierra y luego borra, Alt+Flecha abajo); sugerencias filtradas por el uso; docked: popover anclado en `block-end center` y estirado (del ancho de la barra; con `span-inline-end` Firefox la corría en RTL), a 2, radio 12, Level3; pantalla completa: `<dialog>` con `useModalDialog`, su propia barra (volver, campo, borrar), barra que se estira desde su lugar con FLIP y FastSpatial (sin desplazamiento con movimiento reducido), zonas seguras; `auto` elige por la clase de ventana (compact a pantalla completa, `WINDOW_WIDTH.medium`); dentro del TopAppBar a 8 de los lados, Surface Container y Surface Container Highest al desplazar (misma animación por desplazamiento y respaldo), sin tocar el TopAppBar; no envuelve el TextField (decidido con el autor); anillo de foco de la barra solo con teclado (marca `data-pointer-focus` tras un `pointerdown`, se quita al volver a entrar sin puntero o con una tecla de navegación); quitar sugerencias con `onRemove(value)` en `SearchSuggestion` (Supr sobre la activa, "Se quitó …" en la región viva, la activa pasa a la vecina cuando el uso la saca, descripción oculta "Supr para quitar"; Retroceso no quita; con el puntero, una acción de la app fuera de la lista; receta `useRecentSearches` con `localStorage` en el playground; Search no guarda nada, decidido con el autor); conflictos en `07-jetpack-compose.md` § Search; pendiente comprobar VoiceOver, NVDA y el teclado de iOS a mano; resuelto por agente el 2026-11-26 |
| Toolbars (docked y floating) | organismo | ADR-0027: cliente (excepción al ADR-0003, como el ChipGroup) `Toolbar` (`role="toolbar"`, nombre obligatorio con `AccessibleNameProps`, `variant` floating o docked, `color` standard o vibrant, `orientation` vertical solo en la floating) con `useRovingFocus` sin cambios (una parada, flechas en el eje, RTL, vuelta, Inicio y Fin; `disabled` se saltea y `aria-disabled` sigue siendo parada; un campo de texto conserva su Tab; en la vertical, arriba y abajo no abren el menú); colores de los botones del kit por variables públicas nuevas que leen IconButton (`--mk-icon-button-selected-*`) y Button (`--mk-button-{unselected,selected}-*`); `position: sticky` en su contenedor (docked y horizontal abajo, la vertical como `float` al costado), zonas seguras, y adentro se desplaza a lo ancho si no entra (recomendado: hasta cinco y un Menu de más acciones); seleccionados redondos como el kit (`--mk-icon-button-selected-round`, `--mk-button-selected-round`); la vertical a cualquier costado (`side`) con su alto limitado a lo visible del contenedor (medido); `ToolbarLayout` cliente para el FAB acompañante (su propia parada de Tab) con `expanded`/`defaultExpanded`/`onExpandedChange`: contraída, la barra se recorta hacia el FAB, queda `inert` y el FAB crece a 80 con su tamaño real (el md de `fab.css`, sin moverse ni salirse), y el foco de teclado en el FAB la expande (controlado e ignorado, aviso en desarrollo con `src/internal/dev.ts`); `scrollBehavior="collapse"` contrae al bajar 40 y expande al subir 40; la docked no tiene FAB (ni el kit ni Compose lo definen); `scrollBehavior="exit-always"` en una parte cliente aislada (`ToolbarScroll`, el algoritmo de `enter-always` del TopAppBar) que corre el `bottom` del sticky (no `translate`, que agranda la página), vuelve con el foco y no se esconde con el foco adentro; `nearestScroller` sacado a `src/internal/nearest-scroller.ts`; resuelto por agente el 2026-11-26 y completado el 2026-11-27 |
| NavigationSuite y NavigationRail modal | organismo | ADR-0029: `NavigationSuite` universal (`<nav>`, `layout` `auto`/`bar`/`rail`) con `NavigationSuiteHeader` (solo en el rail), `NavigationSuiteItem` (enlace, botón o `render`, `aria-current`), `NavigationSuiteItemIcon` y `NavigationSuiteItemLabel`; una sola estructura cuyo CSS cambia de presentación con media queries (sin JavaScript ni salto al hidratar), porque el destino del rail contraído es el vertical de la barra en una columna de 96; regla de Compose verificada en `NavigationSuiteScaffold.kt` (ancho < 600 barra vertical; si no, alto < 480 barra horizontal con cualquier ancho; si no, rail contraído, también desde 1200: no expande solo); sonda y pruebas de paridad contra NavigationBar y NavigationRail reales en los tres motores (incluida la hidratación con `renderToString`); `ModalNavigationRail` cliente sobre `useModalDialog` (rail expandido en un `<dialog>` desde el borde de inicio, `surface-container`, radio 16, sin sombra, DefaultSpatial en los dos sentidos, fundido con movimiento reducido, zonas seguras, foco inicial en el destino actual, `closeOnSelect` por defecto, `ModalNavigationRailClose` con `menu_open`; textos de Compose "Navigation rail" y "Close rail"); el menú de páginas del playground pasó del Dialog al rail modal con filtro y grupos como contenido de la app; NavigationBar, NavigationRail, Dialog y sheets sin cambios; el mismo día, con el autor, radio solo del lado del contenido y arrastrar hacia el borde para cerrar (umbrales de Compose, `computeTarget` compartido con el BottomSheet en `src/internal/anchored-drag.ts`); resuelto por agente el 2026-11-27 |
| Aviso de destinos de más | interno | Actualización del ADR-0029 (diagnóstico del ADR-0028): `MK_NAVIGATION_TOO_MANY_DESTINATIONS`, solo en desarrollo y una vez por componente, cuando `NavigationBar` tiene más de 5 destinos, `NavigationSuite` más de 5 (más de 7 con `layout="rail"`) o `NavigationRail` contraído más de 7; el expandido y el modal no avisan; solo por arriba (con menos de 3 no hay arreglo dentro del componente); propone menos destinos, `ModalNavigationRail` o `Menu`, con `count` y `max` en los detalles; cuenta en el render sobre los hijos de React (`src/internal/navigation-count.ts`) para no pasar los componentes a cliente, sin ver los destinos que dibuja otro componente (límite documentado); el mismo día, con el autor: límites documentados por componente y presentación (JSDoc, catálogo con tabla, nota en el playground, `CLAUDE.md`) y la barra que no desborda (auditoría medida en `src/test/navigation-fit.test.tsx`; destino de 24 × 48 como mínimo, WCAG 2.5.8, y rellenos que ceden); sin "Más" (descartado por ahora); resuelto por agente el 2026-11-27 |
| Scaffold de paneles y bottom sheet standard | organismo | ADR-0030: `PaneScaffold` universal (`variant` `list-detail` o `supporting`, `current` tipado por caso) y `Pane` (`name`, `surface`, `render`); 1 panel bajo 840, 2 desde 840 y 3 desde 1200 medidos sobre el ancho del propio scaffold (container queries con nombre sobre la raíz y la grilla en un hijo; actualización del 2026-11-28 con el autor: por ventana, con la barra lateral del playground mostraba 2 paneles de 187 en 512) y `:has()`, sin JavaScript ni salto al hidratar; rail o barra sigue a la ventana; reparto de Compose con una grilla (pista `minmax(0, 360)` por panel, 412 desde 1200, y `1fr` extra para el de más prioridad; medido: 840 entre márgenes da 360 + 24 + 456, 1200 da tres de 384); paneles ocultos montados con `visibility` (con `display: none`, WebKit perdía lo desplazado de una `List`); desde 600 de ancho del scaffold, márgenes del kit (24/24/16, 0 junto al rail) y superficie Surface Container Lowest con radio 28 arriba en todos menos la lista, y el `TopAppBar` del panel de su color; en compacta, pegados a los bordes; cada panel se desplaza con su barra; `NavigationSuite` hija ubicada sola (rail al inicio, barra abajo); zonas seguras una sola vez (arriba fuera del panel, costados en los márgenes salvo junto al rail, abajo dentro del panel salvo sobre la barra); aviso `MK_PANE_NOT_IN_VARIANT`. `BottomSheet modal={false}` cliente: `<aside>` asomado 56 (`--mk-bottom-sheet-peek-height`) o expandido, 640 centrado, elevación 3 del kit, oculto solo con `onClose`, arrastre y `computeTarget` reutilizados sin `<dialog>`, asa como botón, foco que expande, movimiento reducido; los paneles reciben el asomo como relleno; `BottomSheetProps` pasa a unión (`BottomSheetModalProps`). El `SideSheet` standard no se usa como panel de apoyo (ADR-0030). Fuera: historial, atrás predictivo, Reflow, Levitate, divisor arrastrable, animación al cambiar de panel; resuelto por agente el 2026-11-28 |
| Button groups (standard y connected) | organismo | ADR-0031: cliente (excepción al ADR-0003, como ChipGroup y Toolbar) `ButtonGroup` (`role="toolbar"`, nombre obligatorio con `AccessibleNameProps`, `variant` standard o connected, `orientation`) con `useRovingFocus` sin cambios (una parada de Tab, flechas, vuelta, Inicio y Fin, RTL); selección opcional por contexto (`selectionMode` single o multiple, `value`/`defaultValue`/`onValueChange`, `required` en single, `useButtonGroup()`) con toggles `aria-pressed` en los dos modos, en las partes cliente `ButtonGroupItem` y `ButtonGroupIconItem` (tonal por defecto en el connected); connected sobre `Group` (2 de separación) con radios del kit por tamaño (interiores 4/8/8/16/20, exteriores la mitad del alto o el interior en square, elegido redondo entero animado con FastSpatial); **Button e IconButton leen ahora `--mk-group-corner-*`** (propuesta del ADR-0017; Card no, por sus radios por esquina en tres disposiciones); conflicto con el kit en las interiores con la interacción (el kit crece; Compose, los tokens y labs de `@material/web` achican al presionar a 4/4/4/12/16 y no cambian con hover ni foco): ganan las tres, anotado en `07-jetpack-compose.md`; standard con separación por el tamaño de los hijos (18/12/8/8/8, `:has()`), envuelve, y ensanche al presionar de Compose (15 %, vecinos ceden hasta su relleno) medido en JavaScript y animado en CSS con relleno y margen compensado; aviso `MK_BUTTON_GROUP_FOREIGN_CHILD`; sin desborde a un menú (Compose `overflowIndicator`) ni textos propios; página `#button-group`; resuelto por agente el 2026-11-28 |
| Split button | organismo | ADR-0032: cliente solo por el contexto (excepción acotada al ADR-0003) `SplitButton` (`variant` filled, tonal, elevated u outlined; `size` xs a xl; `disabled` de las dos partes; un `Group` sin rol), `SplitButtonAction` (un Button `<button>`) y `SplitButtonTrigger` (un `MenuTrigger` con un Button y `ExpandMoreIcon`) dentro de un `Menu` que escribe el uso con su `MenuContent`, sin código nuevo de popover ni de foco; nombre del disparador `label`, por defecto "More options" (`strings.ts`), que también nombra al menú; dos paradas de Tab (acción y menu button de APG: Enter, Espacio y flecha abajo abren en el primero, flecha arriba en el último, foco devuelto); forma sobre Group con exteriores redondas e interiores 4 / 4 / 4 / 8 / 12 que crecen a 8 / 12 / 12 / 20 / 20 con hover y presionado solo en el tocado (kit, tokens de Compose y labs de `@material/web` coinciden: sin el conflicto del ButtonGroup), foco sin cambio, disparador abierto (`aria-expanded`) redondo entero con la capa al 10 % y la flecha girada 180° (resorte espacial, 0 con movimiento reducido), presionado gana sobre abierto; rellenos de Compose (acción 10 y 12 del lado interior en XS y S; disparador 48 / 48 / 56 / 96 / 136 con icono 22 / 22 / 26 / 38 / 50 y centrado óptico 0,11 × diferencia de radios calculado en CSS, que sigue a la forma); RTL por propiedades lógicas; alto contraste con el contorno del Button y el abierto en Highlight; `useMenu` exportado desde `Menu.tsx` (no público) para el error con nombre propio; galerías de axe, contraste y alto contraste; resuelto por agente el 2026-11-28 |
| FAB menu | organismo | ADR-0033: cliente `FabMenu` (un `Menu` con `variant` primary, secondary o tertiary por contexto), `FabMenuTrigger` (un `MenuTrigger` con un `Fab` `<button>`, `size` sm/md/lg, `lowered`), `FabMenuContent` (un `MenuContent` sin superficie) y `FabMenuItem` (un `MenuItem` de acción), sin código nuevo de popover ni de foco: patrón menu button de APG (Enter, Espacio y flecha abajo abren en el de arriba, flecha arriba en el más cercano al FAB, Escape, elegir y volver a tocar devuelven el foco, Tab y clic afuera cierran) en vez del disclosure de Compose (botones en el recorrido), anotado en `07-jetpack-compose.md`; nombre único `label`, por defecto "More actions" (`strings.ts`), que no cambia al abrir; columna en la capa superior anclada encima del FAB y alineada a su borde final con `anchor()` físicos por `:dir()` (`position-area` en RTL quedaba corrido en Firefox), 4 entre elementos y 8 hasta el FAB; elementos del kit (56, redondos, 24 de relleno, icono 24, Title Medium, `X-container`, sin sombra: los tokens de Compose traen sombra con estado y el kit y el código no, se sigue al kit y queda para confirmar); FAB que se transforma en el botón de cerrar (56 redondo en `X`, icono de cerrar de 20, elevación 3) con FastSpatial y color con FastEffects, arriba y al final de su lugar sin moverlo (TopEnd de Compose, márgenes en md y lg); escalonado de Compose (entero animado con SlowEffects, truncado y con umbral 1) calculado en el render (`fabMenuStagger`) y aplicado por variables a cada elemento, que crece desde el borde final con `clip-path` y aparece con opacidad; `settleAnimations` con `subtree` (el Menu lo usa con `data-settle-subtree`) para esperar la salida de los elementos; movimiento reducido sin recorte (fundido escalonado); elemento deshabilitado propio (on-surface sobre surface); RTL; alto contraste con contorno ButtonText, abierto en Highlight y deshabilitado en GrayText; galerías de axe, contraste y alto contraste; página `#fab-menu`; resuelto por agente el 2026-11-28 |
| Nombres y patrones de la API (ítem 30) | transversal | ADR-0034: `variant` = estilo o ubicación, `color` = rol o esquema de color (`Fab`/`ExtendedFab` `color`, `FabMenu color` con los valores del Fab: `primary-container` … `tertiary-container`, `MenuContent color="vibrant"` como la `Toolbar`; `data-color` en el DOM; Tabs, NavigationRail y Toolbar conservan `variant` por ser tipo o ubicación); abrir y cerrar con motivo: con disparador (Menu, Tooltip, RichTooltip, SplitButton, FabMenu) `open`/`defaultOpen`/`onOpenChange(open, reason)`, sin él (Dialog, BottomSheet, SideSheet, ModalNavigationRail) `open` controlado y `onClose(reason)` como pedido que la app puede vetar, tipos de motivo exportados con vocabulario común (`escape`, `scrim`, `native`, `drag`, `handle`, `close-button`, `select`, `trigger`, `outside`, `tab`, `focus`…), `useOpenState` en `src/internal/open-state.ts` y `onRequestClose(reason)` en `useModalDialog`; `current` en los destinos de navegación y `TabLink` (antes `active`), `PaneScaffold pane` (antes `current`); `Search onValueChange(value, event)`; `ToolbarLayoutExpandedChangeReason`; JSDoc tocado en inglés (PaneScaffold cuenta por su ancho; tamaños del FAB en `FabMenuTrigger`); reglas en `CLAUDE.md` |
| Avisos y accesibilidad (ítem 31) | transversal | ADR-0035: el Dialog describe solo a pedido, con la parte nueva `DialogSupporting` (el "supporting text" del kit, `aria-describedby`) o el `aria-describedby` de la app; `DialogContent` ya no describe y pasa a universal (`DialogSlots.tsx`); los sheets y el rail modal ya no describían. Avisos nuevos medidos en el DOM un cuadro después, una vez por instancia: `MK_SURFACE_UNNAMED` (Dialog, BottomSheet y SideSheet modales, ModalNavigationRail abiertos sin nombre; en `useModalDialog` con `unnamed`), `MK_FIELD_UNNAMED` (`TextFieldInput`/`TextFieldTextarea` sin `TextFieldLabel`, `<label>`, `aria-label` ni `aria-labelledby`; el `placeholder` no cuenta; código propio por causa y arreglo distintos, reusable por el Select) y `MK_TAB_LABEL_TRUNCATED` (`TabList`/`TabNav` `fixed` con `scrollWidth - clientWidth > 1` en una etiqueta, tras cada cambio de tamaño y `document.fonts.ready`; actualización del ADR-0023); `hasAccessibleName` en `src/internal/accessible-name.ts`; catálogo en `docs/diagnostics.md`; playground sin `aria-describedby=""` y el formulario de `#examples` todo outlined (Material: el de menos énfasis donde hay muchos campos); pendiente: en `#tabs` a 320 px el `TabNav` y el secondary con icono y etiqueta recortan de verdad (el aviso sale); resuelto por agente el 2026-11-28 |
| Select (ítem 32) | organismo | ADR-0036: cliente `Select` armado por partes como el TextField (decidido con el autor el 2026-11-29): `SelectLabel`, `SelectLeading` (universal), `SelectSupporting` (ayuda y mensaje de error con `error`) y la lista `SelectContent` (nombre del `MenuContent`) con `SelectOption` (`value`, `textValue`, `disabled`) y `SelectGroup` (`role="group"` con la etiqueta de sección del kit; el título, `SelectGroupLabel` desde la revisión del ADR-0039, antes la prop `label`); el texto del valor y los ids de etiqueta y ayuda se calculan en el render recorriendo los hijos, así el HTML del servidor ya muestra el valor y el `<select>` oculto trae la opción `selected` (prueba de `renderToString` e hidratación sin errores); si el texto no sale de las props (opción envuelta o con elementos sin `textValue`), se lee del DOM y avisa `MK_OPTION_TEXT_UNRESOLVED`; la lista vive dentro de la caja y el hover de la caja excluye `[popover]` (Firefox pasa el `:hover` de la capa superior a los ancestros); combobox de solo lectura de APG (`<div role="combobox" tabindex="0">`, foco siempre en el campo, activa por `aria-activedescendant` y `aria-selected`, elegida con `data-selected`); teclado de APG (cerrado: flechas, Enter, Espacio, Alt+Flecha abajo, Inicio, Fin y letras abren; abierto: flechas sin vuelta, Inicio, Fin, Re Pág/Av Pág de 10, búsqueda por letra compartida con el Menu en `src/internal/typeahead.ts`, Enter, Espacio y Alt+Flecha arriba eligen, Escape cierra sin cambiar, Tab elige y sigue); puntero (clic en la caja abre o cierra, en una opción elige sin sacar el foco, afuera cierra, el puntero mueve la activa); `value`/`defaultValue`/`onValueChange(value, event)` y `open`/`defaultOpen`/`onOpenChange(open, reason)` con `trigger`, `select`, `escape`, `tab`, `outside`, `focus-out`; `placeholder` como prop (como en `TextFieldInput`); caja del TextField sin copiar su CSS (ganchos `.mk-text-field-control`, `data-populated`, `data-disabled` en `text-field.css`), 56 de alto como el TextField; lista con el CSS del Menu (`.mk-menu`, `.mk-menu-item`; `menu.css` acepta `[data-selected]`) del ancho de la caja, debajo y arriba si no entran cuatro filas, alto hasta 48 del borde (Compose), anclaje y salida del Menu; flecha girada 180° con el resorte espacial (0 con movimiento reducido); formulario con un `<select>` nativo oculto (`name`, `form`, `required`, `disabled`; `FormData`, `:invalid`, el globo del navegador con el foco pasado al campo, `form.reset()` a `defaultValue`), elegido con una sonda en los tres motores frente a `<input type="hidden">` (no valida) y un input de texto (mensaje de "llenar"); `onInvalid` e `inputRef`; `MK_FIELD_UNNAMED` también para el Select; RTL, alto contraste y galerías de axe, contraste y alto contraste; `#select` en el playground y el falso select de `#examples` reemplazado; pendiente comprobar a mano que el globo de validación sigue visible tras pasar el foco al campo y el anuncio en lectores de pantalla reales; resuelto por agente el 2026-11-29 (partes y texto en el servidor, el mismo día) |
| JSDoc público en inglés (ítem 33) | transversal | Actualización del ADR-0028: el JSDoc de todo lo que ve quien usa la librería (componentes, props, tipos, hooks, `createSnackbarQueue`, `defaultStrings` y los `strings.ts`, `MatekitError` y sus códigos, los tipos públicos de `src/internal/`: `ToggleButtonOrLinkProps`, `LayoutElementProps`, `AccessibleNameProps`, `NavigationItemOwnProps`) pasado al inglés con el mismo contenido, los valores por defecto como "Defaults to `x`." y los textos de los ejemplos en inglés; los comentarios de implementación siguen en español. La forma marca cuál es cuál: en `src/` fuera de `src/internal/` todo `/** … */` es público, y lo que documentaba algo interno (funciones y tipos no exportados, módulos como `tab-fit.ts`, `progress.ts`, `tooltip-behavior.ts`) pasó a `//` sin traducir; también en los generadores (`build-icons.ts`, `build-shapes.ts`, `build-tokens.ts`, regenerados: solo cambian comentarios). `tests/jsdoc-language.test.ts` (Node) falla si un `/** … */` de esos archivos (y de los de `PUBLIC_INTERNAL`) tiene letras del español o una palabra muy común del español fuera del código entre comillas invertidas, rutas y etiquetas de idioma; resuelto por agente el 2026-11-29 |
| Diagnósticos (avisos y errores) | interno | ADR-0028: `src/internal/diagnostics.ts` universal con `mkError` (`throw mkError(…)`, siempre) y `mkWarn` (solo en desarrollo, una vez por objeto `once` o por texto); formato `[matekit] <Component>: <what happened>. Fix: <how to fix it>. (<CODE>)` en inglés con `{ component, code, docs, ...detalles }`; 9 códigos por causa (`MK_PART_OUTSIDE_PARENT`, `MK_RENDER_NOT_ELEMENT`, `MK_TRIGGER_NOT_ELEMENT`, `MK_TOOLTIP_NO_TEXT`, `MK_SNACKBAR_HOST_MISSING`, `MK_SNACKBAR_DURATION_INVALID`, `MK_INTERNAL_INVARIANT`, `MK_TAB_UNNAMED`, `MK_TOOLBAR_EXPAND_IGNORED`); `MatekitError` y los tipos de código públicos; catálogo en inglés `docs/diagnostics.md` sincronizado por `tests/diagnostics.test.ts`; los 18 errores y 2 avisos migrados (el de Tabs pasa a aviso solo en desarrollo; los disparadores dejan `Children.only` para que salga el error de matekit); sin `setLogger`; resuelto por agente el 2026-11-27 |
| Textos por defecto en inglés | interno | Actualización del ADR-0028: un `strings.ts` por componente con textos (Search, BottomSheet, SideSheet, Snackbar, InputChip), con su interfaz y cada clave llamada como la prop que lo cambia; los textos con datos son funciones (`formatRemoved`, `formatCount`, que cada idioma arma con sus plurales); índice `src/strings/index.ts` con `defaultStrings` y el tipo `MatekitStrings`, exportados desde `src/index.ts` como base de una traducción (sin efectos al cargar); sin props nuevas (todas existían); `tests/strings.test.ts` (Node) busca textos escritos a mano en `src/` (letras del español, claves de texto, texto JSX, frases) fuera de los `strings.ts` y comprueba que cada uno esté en el índice; el playground los pasa en español desde `playground/strings-es.ts`; fuera por ahora: fijarlos una vez para toda la app; resuelto por agente el 2026-11-27 |
| Escala de espaciado, cortes de ventana, Stack y Group | tokens y átomos | ADR-0016 y ADR-0017; `--md-sys-space-*` (el nombre de `@material/web` labs, con los 18 pasos y la numeración de Compose `MeasurementTokens.kt`: `200` = 16) generado por `pnpm tokens`, con `SPACE`/`SpaceStep` en TypeScript; cortes de `WindowSizeClass.kt` como `WINDOW_WIDTH`/`WINDOW_HEIGHT` (JSON y TypeScript, sin variables CSS); `pnpm lint:css` revisa `gap`, `padding` y `margin` en todo archivo menos los 12 de `SPACING_PENDING`; `Stack` universal (`direction`, `gap` tipado en la escala, `wrap`, `align`, `justify`, `switchAt` con el patrón "switcher" elegido por una sonda en los tres motores, `render`); `Group` universal (`orientation`, `render`; esquinas por posición en `--mk-group-corner-*` registradas sin herencia, a partir de `--mk-group-gap`, `--mk-group-outer-radius` y `--mk-group-inner-radius`, que el uso define también por estado; sin roles propios; contorno en alto contraste); ejemplos de List segmentada y botones conectados en el playground; Button y Card todavía no leen las variables (propuesta en ADR-0017); resuelto por agente el 2026-11-25 |
| Playground: navegación y disposición | playground | navegación agrupada por capa (átomos, moléculas, organismos, disposición y tokens, ejemplos) en `playground/PageNav.tsx`, hecha con `List` + `ListItemAction` (`current`), `Stack` y un `TextField` para filtrar por nombre (sin tildes; Enter abre la primera); desde 52,5rem (`WINDOW_WIDTH.expanded`) panel lateral fijo, debajo un `Dialog` que se abre con un `IconButton` (foco en la página actual al abrir, vuelve al botón al cerrar); ajustes de la cabecera en grilla de dos columnas a 320 px; matrices anchas con `overflow-x: auto` propio; sin desborde horizontal en las 22 páginas a 320, 600, 900 y 1400 px en Chrome, Firefox y WebKit, claro y oscuro; URLs iguales, ahora también con atrás y adelante (`hashchange`); enlace "Saltar al contenido"; resuelto por agente el 2026-11-25 |
| 32 iconos | icons | ADR-0006 |
| Formas decorativas (entrega 1): portación de `androidx.graphics.shapes`, 35 formas y átomo Shape | átomo | ADR-0011; universal, recorta con `mask-image` (se estira al tamaño del elemento); `pnpm shapes` genera `shapes/material-shapes.json`, el tipo `ShapeName`, `SHAPES` y las máscaras; resuelto por agente el 2026-11-25 |
| LoadingIndicator (formas decorativas, entrega 2): portación de `Morph` | molécula | ADR-0011; universal, SVG con SMIL (`<animate>` y `<animateTransform>`) sin JavaScript; indeterminado (7 formas, giro y resorte de Compose, a menos de 0,2 dp de Compose) y determinado (`value`); `contained`; con movimiento reducido, quieto en la primera forma y latiendo en opacidad con el mismo latido que los indicadores de progreso (`src/internal/activity-pulse.css`, ajuste del 2026-11-25), el determinado sin latir; `pnpm shapes` genera `loading-indicator-data.ts`; resuelto por agente y revisado el 2026-11-25 |
| LinearProgressIndicator y CircularProgressIndicator | molécula | ADR-0013; universales, SVG y CSS sin JavaScript: el lineal calcula los tramos con `100cqw` (se adapta a cualquier ancho, onda de 40 y 20 px sin estirarse, RTL girando 180° como Compose) y el circular usa guiones con `pathLength`; determinado (`value`, con transición de 500 ms) e indeterminado (tiempos de `ProgressIndicator.kt`), plano y `wavy` (onda entre 10 % y 95 %, desplazamiento de una onda por segundo, contornos del circular con `pnpm shapes`), `thickness` 4 u 8, separación de 4 y punto final que se achica; con movimiento reducido, sin desplazamientos y el indeterminado quieto latiendo en opacidad; en WebKit la onda del circular cambia sin transición (sin propiedad CSS `d`); conflictos con el kit en `07-jetpack-compose.md`; resuelto por agente el 2026-11-25 |
| Playground como documentación, P2: infraestructura y pilotos | playground | ADR-0037; `pnpm docs:api` genera `playground/generated/api.json` desde los `.d.ts` que emite tsc (analizador propio, formas solo cuando cambia el elemento, defaults de la frase del JSDoc, variables CSS del JSDoc validadas contra el CSS) y `tests/api.test.ts` lo frena si quedó viejo; armazón en `playground/App.tsx` y `playground/site/` con TopAppBar (búsqueda `Search` sobre páginas, props y secciones con `/` y Ctrl/Cmd+K; tema; Appearance como SideSheet standard o BottomSheet con tema, contraste, paleta, movimiento y dirección sobre `<html>`, guardado en localStorage), rutas `#pagina/seccion?parametros` con los `#id` de siempre, raíz en Introduction, "Page not found", foco al `<h1>` (después de cerrarse una capa modal), grupos por tarea en `playground/registry.tsx`, índice "On this page" (al costado o plegado según el ancho del contenido) y anterior/siguiente; `ComponentPage` y `GuidePage` con ejemplos en `playground/examples/<id>/` (`?raw`, copiar, límite de error) importando de `@matekit/react` por alias; pilotos Button, Select, Dialog, Introduction y Localization (con `strings-es.ts` movido a `examples/localization/es.ts`); las otras 32 páginas montadas con "Not migrated yet"; `pnpm docs:build` con base `/matekit/` y `.github/workflows/pages.yml` (acciones oficiales de Pages fijadas por commit), comprobado sirviendo `dist/docs` bajo `/matekit/`; sin desborde a 320, claro y oscuro; resuelto por agente el 2026-11-29 |
| Playground como documentación, P3: todas las páginas con la plantilla | playground | Tres tandas (2026-11-29, agente): 1) Actions e Inputs (13 páginas); 2) Navigation y Containment (11, con marcos para las demos que dependen de la ventana o del contenedor); 3) Feedback (`snackbar`, `tooltip`, `progress-indicator`, `loading-indicator` y `badge` nueva, que antes solo figuraba en la entrada del indicador de carga), Foundations (`layout`, `shapes`, `icons` e `interactive` como `ComponentPage`; `tokens` como guía con roles de color, escala tipográfica, forma, elevación, estado, resortes, espaciado y cortes de ventana leídos de `tokens/*.json`), `examples` ("Sample screens", el formulario de contacto en inglés y en archivo, semilla del 24a) y dos guías nuevas en Get started: `theming` (atributos, claro y oscuro, paletas, contraste, movimiento, tokens y variables `--mk-*` sacadas de `api.json`, familia y `styles-no-fonts.css`, capas) y `server-components` (Universal o Client con la tabla generada del campo `client`, partes de servidor dentro de padres cliente, `render` con Next.js y React Router, notas de SSR e hidratación). Ejemplos en inglés en `playground/examples/<id>/`, Try it con `Knobs` (nuevo `RangeKnob`), matrices al banco de pruebas con sus ids (`pg-progress-*`, `pg-loading-*`) y `#snackbar?open=…`, `#tooltip?open=…` y `#tooltip?corners` (este último solo dibuja las esquinas si la URL lo pide). Fuera: `playground/strings-es.ts`, `NotMigratedPage`, el ayudante `legacy`, `migrated`, `.site-legacy` y el CSS de las páginas viejas; los grupos de `ICONS` pasan al inglés (`icons/icons.json`) y se completa JSDoc (`Defaults to` de `wavy`, `contained`, `actionOnNewLine`, `wrap`; `ref` de `Snackbar`). Barrido con Playwright de las 42 páginas a 320 y 1440, claro y oscuro, sin desborde ni errores de consola |
| Tipografía (F1): Roboto Flex alojada en el paquete | tokens y estilos | ADR-0038; `pnpm fonts:fetch` baja de la API CSS2 de Google Fonts seis subconjuntos variables (`wght` 100–1000, `opsz`, `GRAD`; 375,8 KB en total, latin 119,4) con versión (`v31`, Roboto Flex 3.200) y SHA-256 fijadas en `fonts/roboto-flex.json` y `OFL.txt` de google/fonts; genera `src/fonts.css` con `font-display: swap`, `unicode-range` y el respaldo `Roboto Flex Fallback` sobre Arial con `size-adjust` 99,03 % y `*-override` calculados de las tablas del woff2 (`scripts/lib/font-tables.ts`); `styles.css` = fuente + `styles-no-fonts.css`; tokens `"Roboto Flex", "Roboto Flex Fallback", "Roboto", system-ui, sans-serif`; pruebas de navegador con la fuente cargada (`render.tsx`) y `src/test/fonts.test.tsx` en los tres motores; el sitio sin Google Fonts (comprobado: ningún pedido a terceros bajo `/matekit/`) y la Introduction con la sección Typography (2026-11-29) |
| Menu: grupos, etiqueta de sección, texto de apoyo y formas por posición (ítem 34) | organismo | ADR-0039 (y actualización del ADR-0007): `MenuGroup` (`role="group"` nombrado por su etiqueta), `MenuGroupLabel` (la etiqueta de sección del kit, 32 y Label Large, On Surface Variant u On Tertiary Container en Vibrant; la comparte el `SelectGroup`, que antes la copiaba) y `MenuItemSupporting` (Body Medium en el color del token, elemento de 64; descripción del elemento por `aria-describedby`, fuera del nombre y de la búsqueda por letra), cliente en `Menu.tsx`; con grupos, `MenuContent` no pinta y cada grupo es la superficie (fondo, elevación 3, 2 arriba y abajo), separados 2, con forma por posición por CSS (`groupShape` de Compose); el contenedor se agranda 16 px con margen negativo para no cortar la sombra y no toma el puntero (un clic entre grupos es afuera); teclado y búsqueda por letra sin cambios a través de los grupos; reabierta y aplicada la forma por posición de los elementos (`itemShape`: 12 arriba en el primero y abajo en el último, de su grupo o del menú, también en el `Select`), evaluada en `07-jetpack-compose.md` § Menu; Compose `Menu.kt` `23acf55b06`, `MenuDefaults.kt` `63794cfe9e`, tokens `160825094a`; sin el cambio de forma del grupo con el puntero; ejemplos Groups y Supporting text y casos `#menu?open=groups` y `groups-vibrant`; resuelto por agente el 2026-11-29 |
| List: estilo del arrastrado (ítem 35) | organismo | Actualización del ADR-0018: `[data-dragged]` en el `ListItem` (lo pone la app; matekit no arrastra) con el estilo de `ReorderListTokens` (`76990c62ac`, 2026-11-24): Tertiary Container y contenido On Tertiary Container, Corner Large, elevación 4 y `z-index` sobre los vecinos, por encima del seleccionado, con la capa del 16 % en toda fila (antes solo se veía en la de selección) y la casilla y el radio en On Tertiary Container; contorno Highlight en alto contraste; medido en contraste, alto contraste y axe; nota "Reordering" y banco de pruebas en `#list`; resuelto por agente el 2026-11-29 |
| Menu: submenús (ítem 36) | organismo | ADR-0040 (y actualización del ADR-0007): `MenuSub` (sin elemento, `open`/`defaultOpen`/`onOpenChange(open, reason)` con `MenuSubOpenChangeReason`: `trigger`, `hover`, `escape`, `arrow`, `replaced`, `select`, `tab`, `outside`, `parent`), `MenuSubTrigger` (`menuitem` con `aria-haspopup`, `aria-expanded` y `aria-controls`, flecha `arrow_right` nueva en el set de iconos, dada vuelta en RTL, y el estado Active del kit con la capa al 8 %) y `MenuSubContent` (la misma superficie que `MenuContent`, grupos incluidos, con el color del menú de arriba por defecto); `popover="manual"` dentro del menú en el DOM y no `auto` (sonda en los tres motores: `auto` cierra popovers ajenos y no cierra en cascada con un menú `manual`); al costado del elemento contra el borde del menú, alineado arriba, del otro lado o hacia arriba si no entra (`MenuAnchorPosition.End` de Compose), ubicado con JavaScript (`fallbackBesidePosition`/`placeBeside`, con el desplazamiento y el cambio de tamaño; anclado a otra capa anclada, anchor positioning falló distinto en cada motor: `position-area` lógico sigue a la ventana, Firefox en RTL, WebKit con el menú dado vuelta, Chrome al desplazar), y dentro de la ventana lo que no entra; teclado APG (flecha hacia el submenú, Enter, Espacio y clic abren y enfocan el primero; flecha de vuelta y Escape cierran un nivel; flechas, Inicio, Fin y letras dentro del nivel; Tab, elegir y el clic afuera cierran todo); puntero con 400 ms de `md-sub-menu` para abrir sin mover el foco, triángulo de gracia hacia el submenú y cierre a los 400 ms si no llega; sin límite de niveles (probado con dos); `MK_PART_OUTSIDE_PARENT` para las partes sueltas; galerías de axe, contraste y alto contraste; ejemplo "Submenus" y casos `submenus`, `submenus-vibrant` y `edge` con submenú en `#menu`; resuelto por agente el 2026-11-29 |
| NavigationRail: secciones (ítem 24d) | organismo | Actualización del ADR-0029: `NavigationRailSection` (`role="group"` nombrado por su título; sin título, sin rol) y `NavigationRailSectionLabel` (sobre la base común `src/internal/group-label.tsx`, fuera de su sección `MK_PART_OUTSIDE_PARENT`), cliente por el contexto con el rail universal; la base gana una pista del id inicial para que el HTML del servidor salga nombrado. Medidas del Navigation Drawer obsoleto del kit llevadas al rail: título de 56 con relleno 18, Title Small en On Surface Variant (ese mismo día, con el autor, pasó a Label Medium Emphasized (600) en Tertiary y relleno 20: con el tamaño y el color de los destinos se leía como uno más; Primer y Fluent usan 12 px, MUI ofrece `primary`), a 36 del borde (donde empieza el contenido de los destinos); divisor de 1 en Outline Variant con 36 de sangría y sin separación, puesto por el CSS entre una sección y lo que tiene al lado; contraído, título oculto (sigue nombrando) y divisor de 56 con 4 arriba y abajo. Compose no define secciones (07-jetpack-compose.md). El aviso de destinos del rail contraído cuenta los de adentro de las secciones. Pruebas en Chromium, Firefox y WebKit (rail y a11y), alto contraste, contraste en las 24 combinaciones, HTML del servidor. El menú de páginas del sitio (rail modal) las usa y pierde el título y el divisor armados a mano. 2026-11-29, agente |
| Dialog a pantalla completa (ítem 24b) | organismo | ADR-0041 (y actualización del ADR-0025): prop `view` del mismo `Dialog` (`DialogView`: `basic`, `full-screen`, o `'auto'`: pantalla completa bajo 600 px de ancho o 480 de alto, los cortes del NavigationSuite, con una media query, mismo HTML en el servidor y el cliente; nombre elegido por el autor, antes `fullScreen`), `DialogHeader` (universal: 56 de alto, cerrar a 8, título Title Large a 56, acción al final) y `DialogClose` (cliente: `onClose('close-button')`, nombre "Close" en `strings.ts`); `DialogCloseReason` suma `close-button`. Llena la ventana en `surface` sin forma ni scrim, entra desde abajo (reducido: fundido), áreas seguras con `env()`, la cabecera pasa a `surface-container` al desplazar el contenido (animación por desplazamiento con línea de tiempo con nombre) y en alto contraste lleva un borde inferior. `auto` en ventana grande: básico de 560 con la misma cabecera. Medidas de los tokens `md.comp.full-screen-dialog` de `@material/web` (el kit no lo dibuja y Compose no lo implementa; 07-jetpack-compose.md). Pruebas en Chromium, Firefox y WebKit (Dialog y a11y), alto contraste, contraste en las 24 combinaciones (cabecera plana y desplazada), HTML del servidor. 2026-11-30, agente |
| Time picker, fase 1: TimeInput y TimePickerDialog (ítem 28b) | molécula y organismo | ADR-0042 (proposed): `TimeInput` cliente, la entrada por teclado del kit (`Keyboard picker`) y de Compose: valor `"HH:mm"` en 24 horas (el de `<input type="time">`), `value`/`defaultValue`/`onValueChange(value, event)`, dos `<input>` de texto con `role="spinbutton"` (teclado APG y escritura de React Aria: paso automático al minuto, Re Pág/Av Pág de 2 h y 15 min, inicial de AM/PM), período como radiogroup, `hourCycle` (12 o 24) y `locale` con el reloj y los nombres de `Intl` (el del navegador después de hidratar, sin desajuste), partes `TimeInputLabel` y `TimeInputSupporting`, `error`, `disabled`, formulario con un `<input>` de texto oculto (`name`, `required`, `reset`; `type="time"` falló en WebKit de macOS), aviso `MK_TIME_VALUE_INVALID`; `TimePickerDialog` universal, el Dialog con las medidas del kit (título Label Medium, ancho del contenido, campos que se achican a 320 px). Página "Time picker" (grupo inputs). La rueda, en la fila siguiente |
| Time picker, fase 2: ScrollField y TimeScroll (ítem 28b) | moléculas | ADR-0043 (proposed): `ScrollField` genérico como `spinbutton` (el contenedor que se desplaza, lista `aria-hidden`) dibujado con scroll snapping de CSS, valor al terminar el desplazamiento (`scrollend`), teclado APG (flechas, páginas, Inicio/Fin, dígitos; `wrap` solo de teclado), clic en un número, HTML del servidor centrado con `translate`, medidas de Compose (100 × 120, lugares de 52, Display Large Emphasized el elegido); `TimeScroll` con el valor, las props y el formulario de `TimeInput` y el período común (`src/internal/time-period.tsx`); el botón de modo del `TimePickerDialog` lo compone la app (iconos `keyboard` y `swipe_vertical`). Ejemplos en la página "Time picker". Sin vuelta infinita (mejora futura de prioridad baja) |
| Publicación del paquete: `@matekit/react@0.1.0` preparado | transversal | ADR-0044 (2026-11-30): `pnpm build` (`scripts/build-package.ts`) compila `src/` archivo por archivo con `tsc` (`tsconfig.build.json`; `'use client'` queda primera en los 38 módulos cliente) y une las hojas públicas con Vite sin transformarlas (`dist/styles.css`, `styles-no-fonts.css`, `shapes.css`, `palettes/*.css`, Roboto Flex con su OFL en `dist/fonts/roboto-flex/`); `exports` acotado, `engines` del paquete (`>=22.12`) por `publishConfig`; `LICENSE` Apache-2.0, `NOTICE`, README en inglés (lo de desarrollo pasó a `CONTRIBUTING.md`) y `CHANGELOG.md`; prueba de humo `pnpm check-package` (tarball instalado fuera del repositorio: archivos, directivas, grafo de un Server Component, Node, tipos con `tsc`, app de Vite) en `prepublishOnly` y en el trabajo `package` del CI. Publicación manual con `pnpm publish`: pasos en `docs/publishing.md`. Falta: que el autor publique y etiquete `v0.1.0`. |
| Search: orden del DOM de las partes (M1, hallado por mk-mail, para `0.1.1`) | organismo | Actualización del ADR-0026 (2026-11-30): `SearchBar` reparte sus hijos y dibuja inicio, `<input>`, borrar y `SearchBarTrailing` en ese orden en el DOM (antes las partes iban todas antes del input y la grilla las ubicaba: Tab llegaba al botón del final antes que al campo, WCAG 2.4.3), escritas en cualquier orden y dentro de fragmentos; una parte envuelta en un componente propio queda antes, como en la 0.1.0 (JSDoc). Igual docked, a pantalla completa y con `view="auto"`, dentro del `TopAppBar`, en RTL y en el HTML del servidor. 8 pruebas nuevas en `Search.test.tsx` ("orden del DOM y de Tab"); las 7 primeras fallaban antes del arreglo (la de fragmentos se sumó después). Libera el rodeo de mk-mail: ninguno (lo había dejado visible) |
| PaneScaffold: solo los paneles que existen ocupan pista (M2, hallado por mk-mail, para `0.1.1`) | organismo | Actualización del ADR-0030 (2026-11-30): las plantillas de dos y tres pistas piden con `:has()` sus paneles (antes solo el `extra`): un solo `Pane` llena el ancho desde 840 (antes quedaba una franja vacía de 360/412 en `supporting` con solo `main` y en `list-detail` con un panel), detalle o principal con extra y sin el secundario dan esos dos, lista y extra sin detalle quedan en una columna con el actual. 16 pruebas nuevas ("solo los paneles que existen"; 15 fallaban antes, la de paneles completos es la guarda de lo que no cambia) a 840, 1000, 1300 y 1600, los dos casos, con y sin extra, y por container query. Libera el rodeo `.single-pane` de mk-mail |
| PaneScaffold: landmarks, un `main` visible en todo ancho (M3, hallado por mk-mail, para `0.1.1`) | organismo | Actualización del ADR-0030 (2026-11-30): receta nueva, sin cambio de componente: cada panel es un `<section>` con nombre y el que es `pane` lleva `role="main"` (atributo, no otro elemento: no vuelve a montar el panel); la `NavigationSuite` queda fuera del `main`. Descartados `<main>` en la raíz (la suite y un `<aside>` quedarían adentro) y que el componente ponga el rol (universal, y con el App Router los paneles llegan como `children` opacos). JSDoc de `PaneScaffold` y `Pane`, página del playground (Anatomy con la receta y Accessibility). 6 pruebas nuevas ("landmarks"): la receta vieja deja al teléfono sin `main` y la nueva da exactamente un `main` visible, el panel actual, a 400, 700, 900 y 1300, y lo mueve sin volver a montar |
| List: selección de filas que son enlaces (M4, hallado por mk-mail, para `0.2.0`) | organismo | Actualización del ADR-0018 (2026-11-30): parte universal `ListItemCheckbox` dentro de `ListItemLeading` (un `<input type="checkbox">` nativo transparente sobre el inicio, 40 × 40 como mínimo, con nombre obligatorio y el contenido `aria-hidden`; marcada, círculo `primary` con check de 20 en `on-primary`, el avatar de Reply y el check del kit) y la fila seleccionada con la casilla del inicio marcada (también un `Checkbox` común ahí). Sin prop `selected` ni `aria-selected` (no existe en `listitem`; `listbox` volvería inerte el enlace); el lector lo sabe por la casilla marcada. Anillo hacia afuera en el color del anillo de la fila. 15 pruebas en `ListItemCheckbox.test.tsx` (fallaban todas antes: la parte no existía), contraste (4 paletas × 3 niveles × 2 temas), alto contraste y axe. Libera los rodeos de mk-mail `.email-item[data-selected]` (`app/app.css`) y `SelectAvatar` (`components/inbox/SelectAvatar.tsx`) |
| NavigationSuite: sin etiquetas (M5, hallado por mk-mail, para `0.2.0`) | organismo | Actualización del ADR-0029 (2026-11-30): `labels="hidden"` (`NavigationSuiteLabels`): rail con el indicador de 56 × 56 del kit (igual a `NavigationRail collapsedLabels="hidden"`), barra con el de 56 × 32 centrado de Compose (`label == null`), también en una ventana baja; la etiqueta queda oculta a la vista como nombre accesible. 5 pruebas en `NavigationSuite.test.tsx`. Libera: mk-mail puede pasar `labels="hidden"` (hoy deja las etiquetas visibles, truncadas) |
| Lo que flota con la suite (M6 y M14, hallados por mk-mail, para `0.2.0`) | organismo | ADR-0045 (2026-11-30): `:root` recibe `--mk-navigation-suite-layout` (`bar`/`rail`) y `--mk-navigation-suite-bottom-inset` con `:has()` y las mismas media queries (sin JavaScript; style queries comprobadas en los tres motores); parte `NavigationSuiteBarFab` (el `primaryActionContent` de Compose: 16 sobre la barra, al final, solo con la barra); el snackbar del host sube por ese inset si la app no fija `--mk-snackbar-offset` (encima del FAB, que no se mueve: `Scaffold.kt` de Compose). 21 pruebas en `NavigationSuiteBarFab.test.tsx`. Libera los rodeos de mk-mail `.compose-fab-slot` y su media query y el bloque `--mk-snackbar-offset: 64px` (`app/app.css`) |
| VisuallyHidden (M10, hallado por mk-mail, para `0.2.0`) | átomo | ADR-0046 (2026-11-30): componente universal con `render` (`<span>` por defecto; `layoutElement` suma `span`), en el árbol de accesibilidad y sin paradas de Tab, con `revealOnFocus` para un enlace para saltar (sin ella, un `h1` que enfoca el enrutador no aparece). Página `#visually-hidden`. 7 pruebas en `VisuallyHidden.test.tsx`. Libera la clase `.visually-hidden` de mk-mail (`app/app.css`, `InboxListPane.tsx`, `ComingSoon.tsx`) |
| Search: pantalla completa en un teléfono acostado (M13, hallado por el autor en Android, para `0.1.1`) | organismo | Actualización del ADR-0026 (2026-11-30): `view="auto"` pasa a docked solo con `(min-width: 37.5rem) and (min-height: 30rem)`; bajo 480 de alto (844 × 390, con el teclado en pantalla) es pantalla completa, el mismo corte que `Dialog view="auto"` y `NavigationSuite`. JSDoc, página del sitio y CHANGELOG. Prueba nueva a 844 × 390 (fallaba antes: `docked`) y 844 × 480; Search en los tres motores (WebKit: solo las fallas conocidas de Tab de macOS) |
| Toolbar: un campo de texto corta la barra en tramos (M15, hallado por mk-mail, para `0.2.0`) | organismo | Actualización del ADR-0027 (2026-11-30): los botones antes y después de un campo (o de otro control que usa las flechas: `Select`, slider, `contenteditable`, roles `textbox`/`combobox`/`spinbutton`/`slider`) tienen una parada de Tab por tramo; las flechas recorren todos los botones salteando el campo, que conserva las suyas. Opción `boundary` de `useRovingFocus` (sin límites, un tramo: ChipGroup, Tabs y ButtonGroup no cambian); los botones de dentro de un campo (`.mk-text-field`, `.mk-search-bar`) dejan de ser paradas y conservan su Tab. APG admite un solo control así y último; React Aria le roba el cursor al campo, Radix no lo contempla, MUI no tiene teclado. 4 pruebas nuevas en `Toolbar.test.tsx` (3 fallaban antes; la del campo deshabilitado es la guarda); ejemplo "With a text field" y notas de teclado en `#toolbar`. Libera: mk-mail no tenía rodeo (hallazgo 14: Enviar y "More send options" quedan en el Tab sin cambiar su código, `components/messages/ChatPane.tsx:289`) |
| ButtonGroup connected y toggle Tonal en contraste medio y alto (M21, hallado por mk-mail, para `0.2.0`) | molécula | Actualizaciones del ADR-0031 y del ADR-0008 (2026-11-30): el toggle Tonal sin elegir pasa a Surface Container Highest con On Surface Variant en contraste medio y alto (el kit y `FilledTonalButtonTokens` de Compose usan Secondary Container, que en esos niveles queda a 1,4–2,5:1 de Secondary); el elegido queda a 7,2:1 o más del resto y el estándar no cambia. Cada esquema publica `--mk-contrast-level` y `button.css` lo lee con una style query. Prueba nueva en `contrast.test.tsx` (24 combinaciones: 3:1 entre los contenedores del elegido y del resto, texto e iconos; fallaban las 16 de medio y alto). Libera: mk-mail no tenía rodeo (hallazgo 21; con la paleta naranja clara en alto, el no elegido pasa de `rgb(94, 67, 51)` a `rgb(211, 195, 188)`) |
| NavigationSuite oculta (M16, hallado por mk-mail, para `0.2.0`) | organismo | Actualizaciones del ADR-0029 y del ADR-0045 (2026-11-30): `layout="none"` (`NavigationSuiteType.None` de Compose, toda ventana) y `compactLayout="none"` (`NavigationSuiteCompactLayout`: con `auto`, oculta solo donde sería la barra; universal, por media query). `display: none` (fuera del árbol de accesibilidad y del Tab, sin transición), `:root` con `none` y `0px`, el `PaneScaffold` como sin suite (la zona segura de abajo vuelve a los paneles). 13 pruebas en `NavigationSuiteHidden.test.tsx` (8 fallaban antes). Ejemplo "Hiding it" en `#navigation-suite`. Libera: mk-mail no tenía rodeo (hallazgo 15); puede pasar `compactLayout={enConversación ? 'none' : 'bar'}` en `components/AppShell.tsx:119` |
| Recetas de tema guardado y de chat (M22 y M20, hallados por mk-mail, para `0.2.0`) | documentación | Sin componente nuevo (decidido: solo receta; el almacenamiento y los valores son de la app). Theming: "Restore a saved theme before the first paint" (script en línea del `<head>`, `suppressHydrationWarning`, `useSyncExternalStore`, CSP, cookie) y `--mk-contrast-level`. El sitio aplica la apariencia guardada antes de pintar: `playground/site/appearance-script.ts` inyectado por `vite.config.ts` (`transformIndexHtml`), probado en `tests/site.test.ts`; con Playwright, al empezar el `<body>` el `<html>` ya tiene `data-theme`, `data-palette` y `data-contrast` guardados (sin el script, ninguno). Sample screens: "Chat" (`role="log"` con `aria-live="off"`, `VisuallyHidden role="status"` que anuncia solo lo entrante, composer en `Toolbar`). Libera: mk-mail puede seguir con su `APPEARANCE_SCRIPT` (`lib/settings.ts:124`, `app/layout.tsx:36` y `:39`), que es la receta; el log de `ChatPane.tsx:208` y `:264` ya es la receta de chat |
| Iconos de correo y chat (M7, hallado por mk-mail, para `0.2.0`) | átomo e iconos | Actualización del ADR-0006 (2026-11-30): grupo nuevo Communication con 11 iconos del mismo commit (`inbox`, `mail`, `drafts`, `send`, `reply`, `attach_file`, `article`, `chat_bubble`, `group`, `person`, `schedule`; 9 con relleno), el set pasa de 36 a 47 sin cambiar los trazos anteriores. Descartado `filled` en `Icon` para SVG propios (no puede saber la forma rellena; la app pasa `filled` con el mismo booleano que `current`): ejemplo "Your own icon with a filled version" en `#icons`. 1 prueba nueva en `Icon.test.tsx` (fallaba antes: los componentes no existían). Libera `components/icons.tsx` de mk-mail entero (los cuatro trazos copiados, con los mismos nombres: `InboxIcon`, `ArticleIcon`, `ChatBubbleIcon`, `GroupIcon`) y su import en `components/destinations.tsx:4`; ahora con `filled={current}` |
| Chips: chip sin acción (M8, hallado por mk-mail, para `0.2.0`) | molécula | Declinado; actualización del ADR-0019 (2026-11-30): el kit, Compose (`onClick` obligatorio en los cuatro chips de `Chip.kt`) y `@material/web` definen los chips como interactivos; un chip que no hace nada se ve presionable. Descartado que `AssistChip` sin `onClick` ni `href` sea un `<span>` (`type="submit"`, `popovertarget`, `commandfor` o el `onClick` de un `Tooltip` lo vuelven interactivo). Receta en `#chips` ("Attachments": `AssistChip href download`; un valor sin acción es texto o una `List`). 1 prueba guarda en `Chip.test.tsx`. Libera: mk-mail no tiene que cambiar nada (su lista de adjuntos sin acción ya es la receta, `components/detail/EmailDetailPane.tsx:92`) |
| Card con `render` (M9, hallado por mk-mail, para `0.2.0`) | molécula | Actualización del ADR-0015 (2026-11-30): `render` como Stack, Group y VisuallyHidden (`layout-element.tsx`, que suma el ejemplo del error: `render={<article />}`): el elemento pasado es la superficie con la clase, los `data-*`, las props y la ref; `.mk-card-layout` adentro; sigue siendo superficie (enlace o botón con `CardPrimaryAction`). La ref acepta `Ref<HTMLDivElement> \| Ref<HTMLElement>` (sin ruptura). 4 pruebas nuevas en `Card.test.tsx` (las 3 que corren fallaban antes; la cuarta es de tipos); ejemplo "As an article" en `#card`. Libera: mk-mail puede dar `render={<article />}` a cada mensaje del hilo (`components/detail/EmailDetailPane.tsx:74`) |
| List: avatar de otro tamaño (M11, hallado por mk-mail, para `0.2.0`) | organismo | Actualización del ADR-0018 (2026-11-30): variable `--mk-list-item-avatar-size` (40 por defecto, kit y `ListTokens`); el Reply de Compose pone 32 en las sugerencias (`ReplyAppBars.kt`). Se hereda de la lista, un ítem o el `SearchView`; `ListItemCheckbox` la sigue (área `min(40px, 100%)`: 32 en un avatar de 32, sobre los 24 de WCAG 2.5.8). 2 pruebas nuevas (fallaban las dos); ejemplo "Avatar size" en `#list`. Libera: mk-mail puede usar avatares de 32 en las sugerencias (`components/inbox/InboxListPane.tsx:121`), hoy de 40 (hallazgo 11) |
| Snackbar con acción al navegar (M12, hallado por mk-mail, para `0.2.0`) | documentación | Actualización del ADR-0022 (2026-11-30): sin cambio de API; receta con `show({ signal })` y un `AbortController` por visita a la ruta (ejemplo "Dismiss on navigation" y JSDoc de `signal`). Prueba nueva en `Snackbar.test.tsx` (pasó al escribirla: el comportamiento existía; falsificada sin el `abort()`). Libera: mk-mail no tenía rodeo; puede pasar la señal en `components/messages/ChatPane.tsx:158`, `components/compose/ComposeProvider.tsx:96` y `components/detail/EmailActionsMenu.tsx:15` |
| Toolbar: lo de encima de la docked y la zona segura con la suite (M17, hallado por mk-mail, para `0.2.0`) | organismo | Actualizaciones del ADR-0027 y del ADR-0045 (2026-11-30): parte universal `ToolbarDock` (el sticky pasa al contenedor; lo de encima, fuera del `role="toolbar"`; con `exit-always` se esconde el conjunto), como el slot `bottomBar` del `Scaffold` de Compose; la docked y la floating no suman la zona segura de abajo con `--mk-navigation-suite-layout: bar` ni la del inicio con `rail` (style query; `NavigationSuiteScaffold.kt` consume esos insets), salvo dentro de `<dialog>`/popover. 9 pruebas en `ToolbarDock.test.tsx` (4 fallaban antes) con zonas seguras emuladas por CDP (comando `safeArea`, solo Chromium). Ejemplo "With content above" en `#toolbar`. Libera el `div.composer-dock` de mk-mail (`components/messages/ChatPane.tsx:268`–`:271`, `app/app.css:446`) |
| TextFieldTextarea que crece (M18, hallado por mk-mail, para `0.2.0`) | molécula | ADR-0049 (2026-11-30; primero como actualización del ADR-0035): `maxRows` con `field-sizing: content` y `min`/`max-block-size` en `1lh`, sin script (comprobado en Chrome 158, Firefox 159 y WebKit 27.2 de Playwright); ejemplo de campo sin etiqueta con `aria-label` y placeholder. 5 pruebas en `TextFieldTextarea.test.tsx` (3 fallaban antes). Libera el `useLayoutEffect` de `components/messages/ChatPane.tsx:127` (y `MAX_LINES`) |
| LoadingIndicator con tamaño (M19, hallado por mk-mail, para `0.2.0`) | molécula | Actualización del ADR-0011 (2026-11-30): prop `size` y `--mk-loading-indicator-size` (pública y heredada; 48 por defecto); la forma conserva la escala 38/48 como con `Modifier.size` de Compose (sin tamaños con nombre: `LoadingIndicatorTokens` solo trae 48 y 38). Sigue universal. 2 pruebas nuevas en `LoadingIndicator.test.tsx` (fallaban las dos). Libera: mk-mail no tenía rodeo; puede pasar `size={32}` en `components/messages/ChatPane.tsx:258` |
| Button destructivo (M23, hallado por mk-mail, para `0.2.0`) | molécula | ADR-0047 (2026-11-30): `color="error"` (`ButtonColor`), que no está en Material 3 (ni en el kit, ni en los tokens de Compose, ni en `@material/web`; Compose deja abiertos los `ButtonColors`): Filled `error`/`on-error`, Tonal `error-container`/`on-error-container`, y Outlined, Elevated y Text con contenido `error` (y el borde del Outlined). Solo pares garantizados; un toggle conserva sus colores y el deshabilitado no cambia. Sin variables públicas de color por ahora. `SnackbarActionProps` omite `color`. 9 pruebas nuevas en `Button.test.tsx` (7 fallaban antes), más contraste (24 combinaciones, con el borde a 3:1), axe y alto contraste. Libera el rodeo `.mk-button.danger-button` de mk-mail (`app/app.css:575`, `components/settings/SettingsPane.tsx:125` y `:328`) |
| Slider: etiqueta visible (M24, hallado por mk-mail, para `0.2.0`) | molécula | Actualización del ADR-0014 (2026-11-30): `SliderLabel` (un `<label for>` del input nativo, que lo nombra) y `RangeSliderLabel` (nombra el grupo), arriba del control en un elemento de afuera (`.mk-slider-field`) porque el input invisible cubre el control; aspecto de `RadioGroupLabel`; el kit y Compose no dibujan etiqueta. Sin etiqueta el DOM no cambia. 10 pruebas en `SliderLabel.test.tsx` (no importaba antes), a11y, contraste y alto contraste. Libera el `span#text-size-label` con `aria-labelledby` de mk-mail (`components/settings/SettingsPane.tsx:194`) |
| Grupo de casillas (M25, hallado por mk-mail, para `0.2.0`) | molécula | ADR-0048 (2026-11-30): `CheckboxGroup` (`<fieldset>`, `error` repartido por contexto a las casillas, `disabled` nativo, `orientation`), `CheckboxGroupLabel` (`<legend>`) y `CheckboxGroupSupporting` (`aria-describedby` del grupo, color de error); no guarda los valores. 9 pruebas en `CheckboxGroup.test.tsx` (fallaban todas antes), a11y, contraste y alto contraste. Libera el `fieldset`/`legend` de mk-mail (`components/settings/SettingsPane.tsx:273`), que además ponía `aria-invalid` en un fieldset (ARIA no lo admite en `group`) |
| TimeInput compacto (M26, hallado por mk-mail): declinado | documentación | Actualización del ADR-0042 (2026-11-30): ni el kit ni Compose (`TimeInputTokens`: 96 × 72, un tamaño) ni `@material/web` tienen uno; receta "Compact rows" en `#time-picker` (ítem de lista que abre `TimePickerDialog`, o `type="time"` en un `TextField`). Libera: mk-mail no tenía rodeo |
| Switch y Playwright en una lista (M27, hallado por mk-mail, para `0.2.0`) | organismo | Actualización del ADR-0018 (2026-11-30): en una fila de selección, el control (Checkbox, Switch, RadioButton) sube sobre el `::after` de la etiqueta (`z-index: 2`) y su input recibe el puntero; antes el `click()` de Playwright esperaba "label intercepts pointer events" hasta el tiempo límite. Fuera de una lista ya andaba; `ListItemCheckbox` no cambia. 1 prueba nueva en `List.test.tsx` (`elementFromPoint` en los tres y `click()` sin `force`; fallaba antes). Libera: el `click({ force: true })` de quien prueba con Playwright |
| NavigationBar sin etiquetas y NavigationSuite con `hidden` (extras de la tanda 1, para `0.2.0`) | organismo | Actualizaciones del ADR-0029 y del ADR-0045 (2026-11-30): `NavigationBar labels="hidden"` (`NavigationBarLabels`, el destino de 56 × 32 centrado de `ShortNavigationBarItem` con `label == null`, en las dos disposiciones; 3 pruebas, fallaban las 3, y un caso en `navigation-fit.test.tsx`); el atributo `hidden` oculta la suite como `layout="none"` (`:root` con `none`/`0px`, PaneScaffold como sin suite; 4 pruebas, fallaban las 4). Sin rodeo en mk-mail |
| ListItemCheckbox: un hijo posicionado tapaba la marca (M30, hallado por mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0018 (2026-12-01): el contenido y el check son contextos de apilado en el nivel 0 (el check después): lo posicionado del contenido, aun con `z-index`, queda debajo del check, y el check debajo de la capa, el input y el anillo. 1 prueba en `ListItemCheckbox.test.tsx` con `elementsFromPoint` y una foto con `z-index: 5` (fallaba: quedaba arriba de todo, también del input). Libera: el avatar de mk-mail puede volver a apilar con `position` (`app/app.css:22-23`, comentario sobre `.avatar`; hoy usa grid y anda) |
| List: elegido y actual se distinguen (M31, hallado por mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0018 (2026-12-01): la fila elegida con la casilla del inicio pasa a Primary Container con contenido, capas y anillo en On Primary Container (Reply de Compose: elegido `primaryContainer`, abierto `secondaryContainer`, elegido gana); la actual sigue en el Secondary Container del kit; las dos cosas se ve elegida; el `Checkbox` común del inicio marcado, caja On Primary Container. Criterio como M21: los X-container dan 1,0:1 entre sí en las 24 combinaciones (en la naranja clara estándar son el mismo color), así que lo que identifica al elegido es el check (3:1); el color es una pista más. Prueba "M31" en `contrast.test.tsx` (24 combinaciones; fallaban las 24 antes) y 1 en `ListItemCheckbox.test.tsx`; ejemplo "Selecting rows that are links" con el correo abierto. Libera: nada en mk-mail (no tenía rodeo) |
| Toolbar: el campo de texto toma el espacio libre (M33, hallado en mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0027 (2026-12-01): `.mk-toolbar[aria-orientation='horizontal'] > .mk-text-field` con `flex: 1 1 auto; min-inline-size: 0` (la floating, sin sobrante, lo deja en 280; la vertical no cambia). 3 pruebas en `Toolbar.test.tsx` (docked de 390 y 640, vertical; fallaba la de 640: 108 px de hueco). Ejemplos "With a text field", "With content above" y la pantalla Chat sin `style={{ flex: 1, minWidth: 0 }}`. Libera: `.composer-field` en `mk-mail/app/app.css:380-383` |
| Dialog a pantalla completa en una ventana muy baja (M34, hallado por el autor en Android, para `0.3.0`) | organismo | Actualización del ADR-0041 (2026-12-01): por debajo de 15rem de alto la cabecera queda encima del contenido y se esconde como la TopAppBar `enter-always` (`Dialog` lleva el corrimiento con `matchMedia`, `scroll` y `scrollend`; vuelve con el foco), con `scroll-padding` del alto de la cabecera en `DialogContent`; el control de un campo delineado con etiqueta lleva `scroll-margin-block-start: 8px` (la etiqueta flotante ya no se corta al llevarlo al borde de ningún contenedor; revisados sheets, paneles y página). 6 pruebas en `Dialog.test.tsx` (fallaban 4). Libera: en mk-mail, el `rows={8}` del mensaje (`components/compose/ComposeDialog.tsx:113`) puede pasar a `maxRows`, que es de la app y no un rodeo |
| El final del contenido bajo el FAB de la barra (M39, hallado por mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0045 (2026-12-01): `--mk-navigation-suite-fab-inset` en `:root` (el FAB con 16 abajo y 16 arriba: 88, 112 o 128; `0px` sin FAB de la barra, como rail u oculta) y el `PaneScaffold` lo reserva al final de cada panel. 8 pruebas en `NavigationSuiteBarFab.test.tsx` (fallaban 7: el último botón quedaba 72 px debajo del borde del FAB). Libera: el relleno de `.groups, .email-list` en `mk-mail/app/app.css:844-852` ("matekit finding (34)") |
| FabMenu en el encabezado del rail (M40, hallado por mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0033 (2026-12-01): en `NavigationRailHeader` o `NavigationSuiteHeader` la columna se abre debajo del FAB, alineada a su borde inicial (Compose `horizontalAlignment = Start`), con el recorte desde el inicio y el escalonado desde el FAB hacia abajo (`--_enter-delay-below`); abierto en md o lg, el botón de cerrar queda arriba al inicio. Ejemplo "In a navigation rail". 5 pruebas en `FabMenu.test.tsx` (fallaban 5). Libera: nada en mk-mail (no tenía rodeo; `GroupsFabMenu` en el rail se ve bien sin cambios) |
| Aviso de DialogSupporting fuera de DialogContent (M41, hallado por mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0035 (2026-12-01): aviso nuevo `MK_PART_MISPLACED` (en desarrollo, una vez por instancia, medido en el DOM con `closest`; `details.container`), entrada en `docs/diagnostics.md`, JSDoc y página de Dialog. 2 pruebas en `Dialog.test.tsx` (fallaba 1). Libera: nada en mk-mail (lo corrigió en `2adacfb`) |
| RadioGroup con error y texto de ayuda (M29, anotado con el autor, para `0.3.0`) | molécula | Actualización del ADR-0012 (2026-12-02): `error` en el grupo, repartido por contexto a los radios (aspecto de error de matekit por analogía con el Checkbox del kit, que no tiene radio de error) y a `useRadioGroup()`; `aria-invalid` en el `radiogroup` (ARIA 1.2 no lo admite en `radio`); `RadioGroupSupporting` como `aria-describedby` del grupo, en error con `error`. 10 pruebas en `RadioGroup.test.tsx` (fallaban todas), galerías de a11y, contraste y alto contraste, ejemplo "Supporting and error text". Libera: nada en mk-mail (sus grupos de radios no muestran ayuda) |
| Altura colapsada de la TopAppBar en una variable (M36, hallado por mk-mail, para `0.3.0`) | organismo | Actualización del ADR-0024 (2026-12-02): `--mk-top-app-bar-collapsed-height` en el padre de la barra (`:where(:has(> .mk-top-app-bar))`, lo heredan los hermanos): 64 px para el small pinned y para el medium y el large que colapsan, 0 px para lo que se va, nada para medium o large pinned. 11 pruebas en `TopAppBar.test.tsx` (fallaban 10), ejemplo "Content under the bar". Libera: el `inset-block-start: 64px` de `.reading-progress` en `mk-mail/app/app.css:685` y el comentario "matekit finding" de `components/articles/ArticleReader.tsx:81-82` |
| LinearProgressIndicator que sigue el desplazamiento (M37, hallado por mk-mail, para `0.3.0`) | molécula | Actualización del ADR-0013 (2026-12-02): `timeline="scroll"` anima el valor con `animation-timeline: scroll(nearest block)`, sin JavaScript; decorativo (`aria-hidden`, sin rol ni nombre, que los tipos rechazan); sigue con movimiento reducido (la onda no); sin animaciones por desplazamiento, el `value` de respaldo o se oculta. 5 pruebas en `LinearProgressIndicator.test.tsx` (fallaban 5), ejemplo "Following the scroll". Libera: en `mk-mail/components/articles/ArticleReader.tsx`, el estado `progress` (línea 35), el `onScroll` (56-60) y el `label`/`value` de la línea 84 (pasa a `timeline="scroll"`) |
| Título de la Card en grillas editoriales (M38, hallado por mk-mail, para `0.3.0`) | molécula | Actualización del ADR-0015 (2026-12-02): el título en `CardContent` sigue en Body Large (kit; Compose no tiene tipografía de tarjeta); receta en el JSDoc de `CardHeadline` y el ejemplo "A stronger title in the content" (tokens de Title con una clase o `style`). 4 pruebas en `Card.test.tsx` (guardas). Falta del kit: el título del bloque de texto por estilo. Libera: nada (mk-mail dejó el del kit; puede aplicar la receta en `components/articles/ArticleCard.tsx:35`) |
| El atributo `hidden` en todos los componentes (M28, anotado con el autor, para `0.3.0`) | transversal | ADR-0050 (2026-12-02): capa final `matekit.hidden` con una regla para toda clase `mk-` (salvo `until-found`); `Checkbox`, `RadioButton`, `Switch` y `Slider` llevan `hidden` a su raíz; se quitan las reglas propias de NavigationSuite y SideSheet. 26 pruebas en `src/test/hidden.test.tsx` (fallaban 22); guías Introduction ("Hiding a component") y Theming (capas). Libera: nada en mk-mail |
| Recetas: SplitButton en una toolbar (M32), panel de apoyo en un teléfono (M42) y toggle cuyo texto cambia (M43), halladas por mk-mail, para `0.3.0` | documentación | Actualizaciones del ADR-0032 y del ADR-0030 (2026-12-02). M32: ejemplos "In a toolbar" (SplitButton) y "With a text field" (Toolbar, ahora con `SplitButton`), 1 prueba en `Toolbar.test.tsx`. M42: receta "Reaching the supporting pane on a phone" en PaneScaffold (URL por panel o `pushState`). M43: ejemplo "Toggle whose text changes" y nota del toggle en Button (texto fijo, o el visible primero y el contexto con `VisuallyHidden`), el ejemplo "Toggle" con texto fijo, 1 prueba en `Button.test.tsx`. Libera: nada (mk-mail ya hace lo que dicen las recetas) |
| `Text`: la escala tipográfica para el texto suelto (pedido por el autor el 2026-12-13, `0.7.0`) | átomo | ADR-0059: `variant` con los 15 estilos, elemento por defecto según el estilo y `level` para corregirlo, `emphasized`, y `adaptive` por el contenedor más cercano con la ventana de respaldo; CSS generado por `pnpm tokens`; cada `Pane` pasa a ser contenedor. 12 pruebas en `Text.test.tsx` y 1 en `PaneScaffold.test.tsx`, en los tres motores; página `#text` revisada en claro y oscuro a 320, 390 y 1440 (2026-12-21) |

## Orden y motivo

| # | Componente | Capa | Depende de | Por qué en este lugar |
|---|---|---|---|---|
| 1 | Switch | molécula | átomos, iconos | Reutiliza casi todo el patrón del Checkbox: entrega rápida que prueba el método |
| 2 | IconButton | molécula | Button, Icon | Lo usan TextField (iconos), NavigationRail (menú) y Dialog |
| 3 | TextField | molécula | IconButton | El más usado en formularios; el más complejo de las moléculas |
| 4 | Dialog | organismo | Button | Primer organismo; `<dialog>` nativo |
| 5 | Menu | organismo | Icon | Posicionamiento y teclado: el de más riesgo técnico |
| 6 | NavigationBar | organismo | Icon | Navegación en pantallas chicas |
| 7 | NavigationRail | organismo | IconButton, Icon | Navegación en pantallas medianas y grandes |

## Criterios comunes (aplican a todos)

- [ ] Medidas y colores por estado según `docs/research/05-medidas.md`; lo que falte, de
      Jetpack Compose, citando el archivo en un comentario del CSS.
- [ ] API por composición con nombres planos; props nativas y `ref` llegan al elemento
      principal; `className` y `style` al contenedor.
- [ ] `'use client'` solo si hace falta (ADR-0003), justificado en un comentario.
- [ ] Teclado y roles según WAI-ARIA APG; foco visible con `FocusRing`.
- [ ] Tema claro y oscuro correctos; movimiento con los resortes; con
      `prefers-reduced-motion`, sin desplazamientos.
- [ ] Modo de alto contraste (`forced-colors: active`): forma visible y estados distinguibles
      con colores del sistema; cubierto en `src/test/forced-colors.test.tsx`.
- [ ] Sin violaciones de axe-core en tema claro y oscuro (`src/test/a11y.test.tsx`) y con el
      contraste mínimo verificado (`src/test/contrast.test.tsx`).
- [ ] Pruebas en navegador que cubren lo anterior; `pnpm typecheck` y `pnpm test` en verde;
      una prueba de falsación hecha.
- [ ] Página en el playground con la plantilla (`ComponentDoc` y `ComponentPage`, ejemplos en `playground/examples/<id>/`, entrada en `playground/registry.tsx`; ver `CLAUDE.md` § Playground) y `pnpm docs:api` corrido; exportado en `src/index.ts`; CSS importado en `src/styles.css`.
- [ ] Datos nuevos o conflictos anotados en `docs/research/`; decisiones que cuesten
      revertir, como ADR.
- [ ] Sin commits. Entrega: resumen, archivos cambiados, mensaje de commit propuesto,
      pendientes y dudas.

## 1. Switch

Fuente: `05-medidas.md` § Switch; Compose `SwitchTokens.kt`.

```tsx
<Switch defaultChecked>Wi-Fi</Switch>
<Switch checked={on} onChange={(e) => setOn(e.target.checked)} icons>Modo avión</Switch>
```

- [ ] `<input type="checkbox" role="switch">` nativo dentro de un `<label>`; Espacio lo
      alterna; el texto es su nombre accesible.
- [ ] Pista de 52 × 32 con radio completo; área táctil de 48; capa de estado circular de 40
      centrada en el control deslizante (handle).
- [ ] Handle: 16 desactivado, 24 activado o con icono, 28 al presionar; se desplaza y cambia
      de tamaño con el resorte rápido espacial.
- [ ] Prop `icons`: marca (`check`) activado y cruz (`close`) desactivado, de 16 px.
- [ ] Colores de los 10 estados de la tabla de `05-medidas.md`, incluido hover activado
      (handle `primary-container`) y deshabilitado.
- [ ] Determinar si puede ser universal (sin indeterminado, probablemente sí).

## 2. IconButton

Fuente: `05-medidas.md` § Icon button; Compose `IconButtonTokens.kt`,
`{XSmall,Small,Medium,Large,XLarge}IconButtonTokens.kt`, `FilledIconButtonTokens.kt`,
`FilledTonalIconButtonTokens.kt`, `OutlinedIconButtonTokens.kt`.

```tsx
<IconButton label="Buscar"><SearchIcon /></IconButton>
<IconButton variant="filled" selected={fav} label="Favorito"><StarIcon filled={fav} /></IconButton>
```

- [ ] `<button>` nativo; `label` obligatorio como nombre accesible (`aria-label`).
- [ ] Estilos `standard` (por defecto), `filled`, `tonal`, `outlined`; 5 tamaños; anchos
      `narrow`, `default`, `wide`; forma redonda o cuadrada con cambio de forma al presionar.
- [ ] Toggle con `selected` (`aria-pressed`) con los colores de Compose.
- [ ] Reutilizar del Button lo que se pueda (forma, estados, átomos) sin duplicar CSS sin
      necesidad.
- [ ] Universal, como el Button.

## 3. TextField

Fuente: `05-medidas.md` § Text field; Compose `FilledTextFieldTokens.kt` y
`OutlinedTextFieldTokens.kt`. Indicador con foco de 2 px (ADR-0004), no 3. Comportamiento y
accesibilidad: `@material/web` `docs/components/text-field.md` (tipos de input, textarea,
prefijo y sufijo, contador de caracteres, validación).

```tsx
<TextField variant="outlined" error={!!err}>
  <TextFieldLeading><SearchIcon /></TextFieldLeading>
  <TextFieldLabel>Buscar</TextFieldLabel>
  <TextFieldInput value={q} onChange={(e) => setQ(e.target.value)} />
  <TextFieldTrailing><IconButton label="Borrar"><CancelIcon /></IconButton></TextFieldTrailing>
  <TextFieldSupporting>{err ?? 'Mínimo 3 letras'}</TextFieldSupporting>
</TextField>
```

- [ ] `filled` (radio 4 arriba, `surface-container-highest`, indicador inferior) y
      `outlined` (radio 4, borde, etiqueta que corta el borde).
- [ ] Etiqueta en reposo (Body Large) que flota (Body Small) con foco o con texto, animada;
      `<label>` asociado al input; texto de ayuda asociado con `aria-describedby`.
- [ ] Estados: hover, foco, error (`aria-invalid`), deshabilitado, con los colores de la tabla.
- [ ] `TextFieldInput` acepta las props de `<input>`; prever `multiline` (textarea) o dejarlo
      anotado como pendiente.
- [ ] Preferir CSS para la etiqueta flotante (`:focus-within`, `:placeholder-shown`) para
      intentar que sea universal; si no alcanza, justificar `'use client'`.

## 4. Dialog

Fuente: `05-medidas.md` § Dialog; Compose `DialogTokens.kt`. Comportamiento y accesibilidad:
`@material/web` `docs/components/dialog.md` (apertura y cierre, valor de retorno, alertas).

```tsx
<Dialog open={open} onClose={() => setOpen(false)}>
  <DialogIcon><DeleteIcon /></DialogIcon>
  <DialogHeadline>¿Eliminar archivo?</DialogHeadline>
  <DialogContent>No se puede deshacer.</DialogContent>
  <DialogActions>
    <Button variant="text" onClick={() => setOpen(false)}>Cancelar</Button>
    <Button variant="text" onClick={remove}>Eliminar</Button>
  </DialogActions>
</Dialog>
```

- [ ] `<dialog>` nativo abierto con `showModal()`: foco atrapado, Escape cierra, fondo
      inerte; `onClose` se llama al cerrar por Escape o por clic en el fondo (scrim).
- [ ] Nombre accesible desde `DialogHeadline` (`aria-labelledby`) y descripción desde
      `DialogContent`.
- [ ] Medidas: ancho 312 del kit; mínimo y máximo, verificarlos en Compose (`DialogTokens.kt`
      o `AlertDialog.kt`; se recuerdan 280 y 560, sin confirmar); radio 28,
      `surface-container-high`, rellenos y tipografía de la tabla; con icono, todo centrado.
- [ ] Entrada y salida animadas con resortes; el fondo, `scrim` con su opacidad de Compose.
- [ ] Interactivo (`showModal`), con las partes de contenido universales.

## 5. Menu

Fuente: `05-medidas.md` § Menu (versión Expressive, Standard y Vibrant). `MenuTokens.kt` de
Compose describe el menú anterior: no usarlo para colores ni forma. Comportamiento y
accesibilidad: `@material/web` `docs/components/menu.md` (submenús y posicionamiento con
Popover, fijo o en el documento).

```tsx
<Menu>
  <MenuTrigger><IconButton label="Más"><MoreVertIcon /></IconButton></MenuTrigger>
  <MenuContent>
    <MenuItem leading={<EditIcon />} onSelect={edit}>Editar</MenuItem>
    <MenuDivider />
    <MenuItem leading={<DeleteIcon />} onSelect={remove}>Eliminar</MenuItem>
  </MenuContent>
</Menu>
```

- [ ] **Primero, verificar** el soporte de la API Popover y de CSS anchor positioning en
      Chrome, Safari y Firefox actuales; si anchor positioning no alcanza, posicionar con
      JavaScript y anotar la decisión como ADR.
- [ ] Patrón APG "menu button": Enter, Espacio y flecha abajo abren y enfocan el primero;
      flechas con vuelta; Inicio y Fin; búsqueda por letra; Escape cierra y devuelve el foco.
- [ ] Contenedor radio 16, `surface-container-low`, sombra nivel 3; elementos de 48 de alto
      con capa de estado; seleccionado con `tertiary-container` y radio 12; tema `vibrant`.
- [ ] Revisar si la API `leading={…}` respeta la composición del ADR-0002 o conviene
      `MenuItemLeading`; decidir y justificar.

## 6. NavigationBar

Fuente: `05-medidas.md` § Navigation bar; Compose `NavigationBarTokens.kt`,
`NavigationBarVerticalItemTokens.kt`, `NavigationBarHorizontalItemTokens.kt`.

```tsx
<NavigationBar>
  <NavigationBarItem href="/" active icon={<HomeIcon />}>Inicio</NavigationBarItem>
  <NavigationBarItem href="/favs" icon={<StarIcon />}>Favoritos</NavigationBarItem>
</NavigationBar>
```

- [ ] 64 de alto, `surface-container`, elementos repartidos; vertical (icono sobre etiqueta)
      y horizontal.
- [ ] Indicador activo 56 × 32 radio 16 en `secondary-container`; icono relleno al activarse
      si existe esa variante; `aria-current="page"`.
- [ ] Elementos como enlaces (`<a>`) o botones según se pase `href`; integrable con el
      enrutador del proyecto (Next.js `Link`) sin depender de él.
- [ ] Insignia (badge) pequeña y grande.

## 7. NavigationRail

Fuente: `05-medidas.md` § Navigation rail; Compose `NavigationRailCollapsedTokens.kt`,
`NavigationRailExpandedTokens.kt`, `NavigationRail*ItemTokens.kt`.

- [ ] Contraída (96 de ancho) y expandida (220), docked y floating, con el bloque superior
      (botón de menú y FAB opcional).
- [ ] Elementos verticales en la contraída y horizontales en la expandida; mismas reglas de
      activo, enlaces y accesibilidad que NavigationBar, compartiendo código.
- [ ] Transición entre contraída y expandida con resortes.

## Segunda etapa (planificada el 2026-11-25)

Todos tienen página en el kit de Figma (se extrae con el conector antes de lanzar cada agente,
como se hizo con el FAB y el rail) y tokens en Compose (`compose/material3/.../tokens/`). Los
criterios comunes de arriba aplican a todos. Se ignoran las variantes XR.

Orden: primero lo que completa formularios y estados (lo que más usa una aplicación), después
contenido, después estructura de pantalla, y al final lo más complejo. Dentro de cada tanda, de
menor a mayor riesgo.

### Tanda A: formularios y estados

**8. Radio button** (molécula, universal). `<RadioGroup>` sobre `<fieldset>`/`role="radiogroup"`
con `RadioButton` sobre `<input type="radio">`: las flechas del navegador ya mueven la selección.
Tokens `RadioButtonTokens.kt`. Mismo patrón que el Checkbox (input oculto, área de 48, átomos
activados por variables). Riesgo bajo.

**9. Divider** (átomo, universal). `<hr>` completo, con sangría inicial o en ambos lados
(`DividerTokens.kt`). Lo usan Lists y Cards; `MenuDivider` pasa a usarlo. Riesgo bajo.

**10. Indicadores de progreso lineal y circular** (molécula, universal; hecho, ver "Hecho" y ADR-0013). Determinado e
indeterminado, y las versiones onduladas de Expressive (`LinearProgressIndicatorTokens.kt`,
`CircularProgressIndicatorTokens.kt`, `WavyProgressIndicator.kt`). `role="progressbar"` como
el LoadingIndicator. Riesgo medio: la onda animada (SVG o CSS) y el movimiento reducido.

**11. Slider** (molécula, cliente; hecho, ver "Hecho" y ADR-0014). Sobre `<input type="range">`
mientras alcance (teclado y accesibilidad nativos); rango de dos valores, marcas y el handle
angosto de Expressive (`SliderTokens.kt`). Riesgo medio: estilizar `range` igual en los tres
motores (`::-webkit-slider-thumb` y `::-moz-range-thumb`), o dibujar el control y dejar el input
invisible encima, como el Switch.

### Tanda B: contenido

**12. Card** (molécula, universal; hecho, ver "Hecho" y ADR-0015). Elevated, filled y outlined (`ElevatedCardTokens.kt`,
`FilledCardTokens.kt`, `OutlinedCardTokens.kt`); como superficie o interactiva (enlace o botón
con `href`/`render`, ADR-0010, sin anidar interactivos). Riesgo bajo.

**13. Disposición: escala de espaciado, Stack y Group** (agregado el 2026-11-25, antes de
List; hecho, ver "Hecho", ADR-0016 y ADR-0017). Muchos diseños de Material 3 agrupan el contenido en bloques, no en grillas rígidas, y
Expressive repite un patrón de bloques conectados (List segmentada del kit: separación 2, radio
16 afuera y 4 adentro; grupos de botones conectados de la tanda D). Investigación previa en
[`docs/research/11-disposicion-adaptable-compose.md`](../research/11-disposicion-adaptable-compose.md)
(clases de tamaño de ventana, paneles, navegación adaptable y espaciado en Compose). Cuatro piezas:
- **Escala de espaciado** como tokens, tomada de `tokens/MeasurementTokens.kt` de Compose
  (versión 41.1.19, commit `76990c62ac` del 2026-11-20; interna en Compose, pero ya la usan List,
  Chips, Buttons, AppBar y Toolbars): 0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 36, 40, 48, 56,
  64 y 72, con la numeración de Compose (`Space25` = 2, `Space100` = 8…). JSON y CSS generado
  como los demás tokens; nombre de las variables y regla en `pnpm lint:css` (espaciado con
  variables en `gap`, `padding` y `margin`) a decidir en un ADR.
- **Cortes de ventana** de Compose (`window-core/WindowSizeClass.kt`) como datos documentados
  (JSON y constantes de TypeScript para `matchMedia`), no como variables CSS (las media y
  container queries no aceptan `var()`): ancho 600, 840, 1200 y 1600; alto 480 y 900. Solo para
  la disposición de la página; los componentes se adaptan con container queries.
- **`Stack`** (átomo o molécula, universal): flex con dirección, `gap` en la escala, `wrap`,
  `align` y `justify`, y cambio de dirección por el espacio disponible (por el contenedor, no
  la ventana; la investigación propone el patrón "switcher" con `flex-basis`, que acepta una
  variable y no necesita un contenedor extra). Elemento configurable (`render` o `as`) para no
  agregar `<div>` sin semántica. El equivalente al `weight` de Compose va en el hijo, no en el
  Stack.
- **`Group`** (universal): bloques conectados con separación mínima y forma según la posición
  (esquinas exteriores grandes, interiores chicas), horizontal o vertical, para que List
  segmentada, tarjetas agrupadas y los Button groups no repitan la lógica de las esquinas. Que
  la forma por posición funcione con CSS (`:first-child`, `:last-child`, `:only-child`) y que
  los hijos puedan animar su forma (Button groups la hacen crecer al presionar). Valores de
  Compose: List segmentada (`segmentedShapes`) 16 afuera, 4 adentro y separación 2; grupo de
  botones conectado 8 adentro (4 al presionar) y separación 2; grupo estándar, separación 12.
Riesgo medio: elegir una API chica que no compita con CSS plano, y que Group sirva de verdad a
List y a Button groups (revisar los dos antes de cerrarla).
Pendiente (2026-11-25):
- Migrar el espaciado de los componentes existentes a `--md-sys-space-*`: los 12 archivos de
  `SPACING_PENDING` en `scripts/lint-css.ts` (Divider, Badge, Card, Checkbox, RadioButton, Slider,
  Switch, TextField, Dialog, Menu, NavigationBar, NavigationRail; 47 declaraciones). Al migrar
  cada uno, sacarlo de la lista (el lint lo pide). Las medidas del kit fuera de la escala llevan
  `lint-css-allow` con el motivo.
- Que Button, IconButton y Card lean las esquinas de Group (`--mk-group-corner-*` con su radio
  como respaldo; ADR-0017): Button e IconButton hecho con el ítem 25 (2026-11-28, ADR-0031); Card
  queda para cuando haga falta agrupar tarjetas (combina radios por esquina en la imagen y en tres
  disposiciones).

**14. List** (organismo, universal; hecho, ver "Hecho" y ADR-0018). `List` y `ListItem` con partes (`ListItemLeading`,
`ListItemHeadline`, `ListItemSupporting`, `ListItemTrailing`), una, dos y tres líneas, y
elementos interactivos (`ListTokens.kt`). Usa Divider, Checkbox, Radio y Switch como contenido
final; la segmentada usa `Group` (13). Responsive: ancho fluido, textos que cortan línea o se
recortan según el caso, elementos finales que se reacomodan en anchos chicos, y un uso razonable
en paneles de lista y detalle. Riesgo bajo a medio: la semántica (lista de enlaces, de acciones
o de selección).

Pendiente de la List (2026-11-25):
- Comprobar a mano con VoiceOver en Safari que la lista se anuncia como lista (con `role="list"`; no
  se pudo automatizar: Playwright no expone el árbol de accesibilidad de WebKit).
- Draggable y Swipe del kit: ítem propio (gestos, reordenar con teclado). La API los deja abiertos
  (ADR-0018).
- En una fila de selección con un control secundario, presionarlo también dispara la onda de la fila.

**Playground: navegación y disposición** (hecho el 2026-11-25, ver "Hecho"; pedido por el autor el
2026-11-25). Con más de 20 páginas, la barra de navegación de la cabecera (una fila de enlaces
sin envoltura) mide unos 1740 px y desborda en horizontal en todas las páginas; a 320 px también
se salen controles sueltos (por ejemplo `label.pg-field` en la página de la Card). Objetivos:
- Navegación que escale con la cantidad de páginas: agrupada (por ejemplo átomos, moléculas,
  organismos, tokens y ejemplos), con la página actual marcada, y adaptada al ancho (panel lateral
  en pantallas anchas, menú o panel desplegable en las chicas). Usar los componentes de matekit
  donde sirvan (List con elementos que son enlaces y `aria-current`, NavigationRail, Menu, Stack),
  como prueba de uso real, sin forzarlos.
- Sin desborde horizontal de la página a 320 px en ninguna página; los selectores de tema, paleta,
  contraste y movimiento se reacomodan.
- Mantener las URLs de las páginas (las capturas y los enlaces de las notas las usan).
- Opcional: buscar o filtrar páginas.
No cambia la librería; si un componente no alcanza para el playground, se anota como pendiente en
el plan en lugar de agrandarlo para este uso.

Pendiente del playground (2026-11-25), lo que los componentes no cubrieron y se resolvió en el
playground:
- En pantallas chicas el índice se abre en un `Dialog` centrado (alto completo con
  `--mk-dialog-width` y una clase propia). Lo que corresponde en Material 3 Expressive es el
  NavigationRail expandido modal (reemplaza al navigation drawer, sobre el contenido y con scrim),
  que `NavigationRail` no tiene (solo docked y floating, sin scrim ni foco atrapado). Además, el
  rail está pensado para pocos destinos: no agrupa por secciones ni desplaza 22 destinos. Al
  sumar la variante modal (ítem de navegación adaptativa de la tanda C), probarla con este índice.
- Menu no se usó: es para acciones (`role="menu"`), no para un índice de enlaces agrupado.
- axe (best-practice, no WCAG) marca `skip-link` en los enlaces `#pagina` del índice dentro del
  diálogo: los toma por enlaces de salto sin destino. Es el enrutado por hash del playground, no la
  List; en el panel lateral no aparece.

**15. Chips** (molécula; hecho, ver "Hecho" y ADR-0019). Assist, filter, input y suggestion (`AssistChipTokens.kt`,
`FilterChipTokens.kt`, `InputChipTokens.kt`, `SuggestionChipTokens.kt`). Filter como toggle
(`aria-pressed`) o en grupo de selección; input con botón de quitar. Riesgo medio: la
navegación con teclado de un grupo de chips.

**Interactive: primitiva pública de elemento interactivo** (átomo, universal; hecho, ver "Hecho" y
ADR-0020; antes de Tooltip; decidido con el autor el 2026-11-26). Exportar como átomo universal la lógica de `src/internal/interactive.tsx`
(ADR-0010): con `href` un `<a>`, sin `href` un `<button type="button">`, con `render` el elemento
que se pase (el `Link` del enrutador), combinando clases (también la `className` función de
`NavLink`), props y `ref`. Motivo: StateLayer, FocusRing y Ripple ya son públicos, y quien arme un
control propio necesita también la pieza que elige el elemento, sin copiar la lógica.
- API chica: `Interactive` y `InteractiveProps`, nada más (sin estilos, sin átomos incluidos,
  sin activo ni reglas de deshabilitado, que siguen en cada componente). El tipo auxiliar
  `ToggleButtonOrLinkProps` queda interno por ahora.
- Migrar a `Interactive` los componentes que hoy usan `interactiveElement` (Button, IconButton,
  FAB, la base de los destinos de NavigationBar y NavigationRail, Card, List y Chips): refactor
  sin cambio de comportamiento, cubierto por sus pruebas actuales.
- Documentarlo junto a los átomos como base para controles propios, con un ejemplo con
  StateLayer, FocusRing y Ripple, y con las reglas de `render` como contrato público.
- ADR nuevo que complementa al 0010 (el contrato de `render` pasa a ser API pública).
Riesgo bajo.

**16. Tooltip** (organismo, cliente; hecho, ver "Hecho" y ADR-0021). Plain y rich (`PlainTooltipTokens.kt`,
`RichTooltipTokens.kt`), con Popover y anchor positioning como el Menu (ADR-0007), y el patrón
APG de tooltip (hover y foco, Escape, sin contenido interactivo en el plain). El posicionamiento
del Menu (`src/organisms/Menu/position.ts`, ADR-0007) se mueve a `src/internal/` y lo usan los
dos, sin copiarlo (decidido con el autor el 2026-11-26: lo van a necesitar también el FAB menu y
Search; exponerlo como API pública se revisa al preparar la publicación). Riesgo medio:
mostrar y ocultar con demora sin parpadeos y en dispositivos táctiles.

**17. Snackbar** (organismo, cliente; hecho, ver "Hecho" y ADR-0022). Mensaje con acción opcional y botón de cerrar
(`SnackbarTokens.kt`), en la capa superior (Popover), con región viva (`role="status"`) y una
cola para varios mensajes. Riesgo medio: la API de la cola sin acoplarse a un estado global.

### Tanda C: estructura de pantalla

**18. Tabs** (organismo, cliente; hecho, ver "Hecho" y ADR-0023). Primary y secondary (`PrimaryNavigationTabTokens.kt`,
`SecondaryNavigationTabTokens.kt`), con el patrón APG de pestañas (`tablist`, flechas, Inicio y
Fin, activación automática o manual) y el indicador animado. Variante de enlaces para navegar
entre páginas (no pestañas). Foco itinerante: si Tabs llega antes que Toolbars (22), saca a
`src/internal/` el foco itinerante del `ChipGroup` (una sola parada de Tab y flechas, RTL,
Inicio y Fin, ADR-0019) y lo usan los dos (decidido con el autor el 2026-11-26). Riesgo medio.

**19. Top app bar** (organismo, universal con una parte cliente aislada; hecho, ver "Hecho" y ADR-0024). Small, medium y large, y las "flexible" de Expressive
(`AppBarSmallTokens.kt`, `AppBarMediumFlexibleTokens.kt`, `AppBarLargeFlexibleTokens.kt`), con
título, subtítulo y acciones; el cambio al desplazar (fondo y tamaño) con CSS
(`animation-timeline: scroll()` donde exista) o con un respaldo. Riesgo medio a alto.

**20. Sheets** (organismo, cliente; hecho, ver "Hecho" y ADR-0025). Bottom sheet modal y side sheet (`SheetBottomTokens.kt`),
sobre `<dialog>` como el Dialog; el arrastre para cerrar del bottom sheet es lo que agrega
riesgo. Riesgo alto.

**21. Search** (organismo, cliente; hecho, ver "Hecho" y ADR-0026). Search bar y search view (`SearchBarTokens.kt`,
`SearchViewTokens.kt`), con el patrón APG de combobox para las sugerencias. Riesgo alto.
En la barra superior (configuración Search del kit, ADR-0024): la search bar va como hijo directo de
`TopAppBar`, que la ubica en el lugar del título; falta su relleno de 8 a los lados
(`AppBarTokens.SearchLeadingSpace`/`SearchTrailingSpace`) y su color al desplazar
(`SearchOnScrollContainerColor`, Surface Container Highest).

**22. Toolbars** (organismo, cliente con partes universales; hecho, ver "Hecho" y ADR-0027). Docked y floating de Expressive (`DockedToolbarTokens.kt`,
`FloatingToolbarTokens.kt`, `VibrantToolbarTokens.kt`), con el patrón APG de toolbar (una sola
parada de Tab y flechas). Foco itinerante: reutilizar el que se haya sacado del `ChipGroup` a
`src/internal/` con Tabs (18); si todavía no se sacó, sacarlo acá (decidido con el autor el
2026-11-26). **Ya sacado** con Tabs (2026-11-26): `src/internal/roving-focus.ts` (`useRovingFocus`,
con `orientation` horizontal, vertical o `both`, `loop`, `preferred` y `activate`; ADR-0023); falta
ver si la Toolbar necesita paradas deshabilitadas enfocables (`aria-disabled`, que APG admite).
**Resuelto (2026-11-26):** no hizo falta cambiar el módulo: `aria-disabled` no es `:disabled` y ya
queda como parada. El 2026-11-27 se sumaron la forma redonda de los seleccionados, `expanded` hacia el
FAB, la vertical al inicio y su alto medido (ADR-0027). Riesgo medio.

**Diagnósticos: avisos y errores con un formato único** (antes de NavigationSuite; decidido con el
autor el 2026-11-27; hecho, ver "Hecho" y ADR-0028; por pedido del autor, los mensajes y el catálogo
quedaron en inglés con "Fix:" en lugar de "Solución:"). Hoy hay unos 18 `throw new Error` (partes fuera de su componente, `render`
que no es un elemento, valores inválidos) y dos avisos en consola (Tabs, que sale también en
producción, y Toolbar), cada uno escrito a su manera. Objetivo: que sirvan al dev, para depurar y a
un agente LLM.
- `src/internal/diagnostics.ts` (no público): `mkWarn(código, mensaje, detalles)` para usos que
  funcionan pero están mal (solo en desarrollo con `isDevelopment()` de `src/internal/dev.ts`, una
  vez por instancia o por clave) y `mkError(código, mensaje, detalles)` que lanza un `MatekitError`
  con `code` para usos que no pueden funcionar (siempre).
- Formato único: `[matekit] <Componente>: <qué pasó>. Solución: <cómo arreglarlo>. (<CÓDIGO>)`, y
  como segundo argumento un objeto estructurado `{ component, code, docs, ...detalles }`. Códigos
  estables y neutros (por ejemplo `MK_TOOLBAR_EXPAND_IGNORED`); mensajes en español.
- Catálogo `docs/diagnostics.md`: por código, la causa, la solución y el ADR o JSDoc.
- Migrar los mensajes existentes (cada uno con su código y su "Solución"), limitar a desarrollo el
  aviso de las Tabs, y que las pruebas comparen el código en lugar del texto.
- Regla nueva en `CLAUDE.md`: todo aviso o error nuevo pasa por `mkWarn`/`mkError` y se suma al
  catálogo.
- Fuera por ahora: redirigir o silenciar los mensajes (`setLogger`), salvo que un proyecto lo pida.
Riesgo bajo.

**Textos por defecto en inglés** (antes de NavigationSuite; decidido con el autor el 2026-11-27;
hecho, ver "Hecho" y la actualización del ADR-0028).
Las salidas de la librería van en inglés (ADR-0028); los textos visibles por defecto de los
componentes también. Hoy quedan en español, entre otros: Search ("Borrar búsqueda", "Se quitó …",
"1 sugerencia"/"N sugerencias", "Buscando…", "Sin resultados", "Cerrar búsqueda", "Supr para
quitar"), BottomSheet (asa: "Expandir", "Contraer", "Cerrar"), SideSheet ("Cerrar", "Volver"),
Snackbar ("Cerrar") e InputChip ("Quitar <etiqueta>").
- Un `strings.ts` en la carpeta de cada componente con sus textos por defecto tipados, y un índice
  central `src/strings/index.ts` que los reúne en un solo objeto tipado (para ver todos los textos,
  para una prueba que verifique que no quedan textos visibles escritos a mano en los componentes, y
  como base de un mecanismo para fijarlos para toda la app o de un paquete de idioma, más adelante).
- Los textos con datos, como funciones (`removed: (text) => …`), para que cada idioma ordene las
  palabras; los plurales con `Intl.PluralRules` o una función por idioma.
- Las props que ya permiten cambiarlos se mantienen; el playground los muestra en español pasando
  las props, como haría una app.
- Fuera por ahora: fijar los textos una sola vez para toda la app (contexto o configuración), que se
  decide al preparar la publicación.
Riesgo bajo.

**23. NavigationSuite: navegación adaptable** (organismo, universal, con la variante modal del rail cliente; agregado el 2026-11-25; hecho, ver "Hecho" y ADR-0029).
Componente nuevo que elige solo entre barra y rail según la ventana, como
`NavigationSuiteScaffold` de Compose (`docs/research/11-disposicion-adaptable-compose.md` § 3).
NavigationBar y NavigationRail no cambian: quien quiera elegir a mano los sigue usando
directamente, y `NavigationSuite` es una opción más, no un reemplazo (decidido con el autor el
2026-11-25).
- Regla por defecto, la de Compose: ancho compact, barra con elementos verticales; alto compact
  (o ancho medium con alto compact), barra con elementos horizontales; el resto, rail contraído.
  Compose nunca elige solo el rail expandido ni el drawer: decidir si matekit lo hace desde 1200.
- Los destinos se escriben una sola vez (por ejemplo `NavigationSuiteItem`, sobre la base
  compartida de `src/internal/navigation-item.tsx`) y el componente los presenta como barra o
  rail.
- Elección forzada opcional (por ejemplo `layout="bar" | "rail" | "auto"`) para quien quiera la
  regla automática en general pero fijar la presentación en una pantalla.
- Con media queries (los cortes de ventana del ítem 13), sin JavaScript si se puede: barra y
  rail tienen distinto DOM, así que evaluar si alcanza con renderizar una estructura cuyo CSS
  cambia de presentación, o si hace falta elegir en el cliente (y cómo evitar el salto al
  hidratar).
- **Variante modal del NavigationRail** (agregado el 2026-11-25, encontrado al rehacer el
  playground): el rail expandido sobre el contenido, desde el borde de inicio, de alto completo,
  con scrim y foco atrapado, que en Expressive reemplaza al navigation drawer (Compose
  `ModalWideNavigationRail` o el nombre vigente; verificar). Es lo que corresponde en pantallas
  chicas cuando hay más destinos de los que entran en una barra. Relacionado con el side sheet de
  Sheets (20): evaluar si comparten base (`<dialog>` como el Dialog). **Decidido con Sheets
  (2026-11-26, ADR-0025):** comparten el ciclo de vida modal, ya sacado a
  `src/internal/modal-dialog.ts` (`useModalDialog` y `useRegisteredId`, que usan Dialog, BottomSheet
  y el SideSheet modal); no un componente de panel lateral, porque el contenido no se parece
  (cabecera y acciones frente a destinos). El rail modal dibuja su `<dialog>` sobre el hook, contra el
  borde de inicio, con la entrada por `translate` del side sheet modal (`side-sheet.css`, con
  `--_hidden` invertido para el inicio) y su scrim al 32 %. Si necesita cerrar arrastrando hacia el
  borde (Compose lo tiene), reutilizar `computeTarget` y `VelocityTracker` de
  `src/organisms/BottomSheet/sheet-drag.ts` en el eje horizontal.
- **Al terminar, reemplazar en el playground** el Dialog centrado que hoy hace de menú de
  páginas en pantallas chicas (`playground/PageNav.tsx`) por esta variante modal (decidido con el
  autor el 2026-11-25: el Dialog queda hasta entonces).
Riesgo medio.

**24. Scaffold de paneles** (organismo, universal, con el bottom sheet standard cliente; agregado el 2026-11-25; hecho, ver "Hecho" y ADR-0030). Paneles de lista y
detalle y de contenido con panel de apoyo, como `ListDetailPaneScaffold` y
`SupportingPaneScaffold` de Compose (§ 2 de la misma investigación): 1 panel en compact y
medium, 2 en expanded y 3 desde 1200; el secundario de 360 (412 desde 1200), el principal con
el resto y 24 entre paneles; la app indica el panel actual (sin historial ni "atrás predictivo").
Lo que no entra: ocultar (Hide, por defecto en lista y detalle), debajo (Reflow, columna CSS) o
flotando (Levitate, reutilizando Sheets o Dialog). El bottom sheet standard (no modal, el de
`BottomSheetScaffold` de Compose, con asomo de 56) quedó fuera de Sheets (ADR-0025) y se decide acá,
reutilizando el arrastre de `BottomSheet` sin el `<dialog>`; el side sheet standard ya existe
(`SideSheet modal={false}`) y puede ser el panel de apoyo. Con media queries para la cantidad de paneles
y la List (14) diseñada para vivir en un panel de 360. El divisor arrastrable es opcional y de
prioridad baja. Riesgo medio. Cada panel que se desplaza lleva su `TopAppBar` como primer hijo
(ADR-0024): la barra usa el contenedor más cercano, sin conexión; una barra fuera del contenedor que
se desplaza queda plana y sin colapso. Zonas seguras (anotado con el autor el 2026-11-26): decidir
acá qué toca el borde de la pantalla y aplicar `env(safe-area-inset-*)` (muesca, PWA a pantalla
completa con `viewport-fit=cover`) a lo que corresponda, empezando por el TopAppBar arriba de todo
y los paneles en los costados; si no se resuelve en este ítem, al preparar la publicación.

### Tanda D: botones de Expressive

**25. Button groups** (organismo; hecho, ver "Hecho" y ADR-0031). Standard y connected (`StandardButtonGroupSmallTokens.kt`,
`ConnectedButtonGroupSmallTokens.kt`), con el cambio de forma por posición (esquinas interiores
más chicas que crecen al presionar), sobre `Group` (13); de ahí sale también el reemplazo de
los segmented buttons.
Pendiente del ítem 25 (2026-11-28): desborde del standard a un menú (`overflowIndicator` de
Compose) si una app lo pide; esperar al 75 % del ensanche antes de volver, como Compose; comprobar a
mano con VoiceOver y NVDA el anuncio de los toggles en el `role="toolbar"`; confirmar en m3.material.io
(si se vuelve legible) el conflicto de las esquinas interiores.
**26. Split button** (organismo, cliente solo por el contexto; hecho, ver "Hecho" y ADR-0032) (`SplitButton*Tokens.kt`).
Pendiente del ítem 26 (2026-11-28): confirmar con el autor los rellenos del lado interior (acción 10 y 12 en XS
y S por Compose y labs; centrado óptico del disparador por la fórmula de Compose, 0,76 px distinto del kit en
Small) o leerlos del kit por tamaño; comprobar a mano con VoiceOver y NVDA el anuncio del disparador.
**27. FAB menu** (organismo, cliente; hecho, ver "Hecho" y ADR-0033) (`FabMenu*Tokens.kt`), que
reutiliza el Menu. Con esto la Tanda D queda completa (2026-11-28).
Pendiente del ítem 27 (2026-11-28): confirmar con el autor la sombra de los elementos con hover, foco o
presionado (los tokens de Compose la traen y el kit no; hoy sin sombra); comprobar a mano con VoiceOver y NVDA
el anuncio del FAB y del menú; desplazamiento de la columna si una app pide más acciones de las que entran.

### Coherencia antes de cerrar: lo que pidió la revisión de UX/UI (anotado con el autor el 2026-11-28)

Sale de `docs/research/12-revision-ux-ui.md` (agente ux-ui, 2026-11-28; los cinco hallazgos principales
comprobados en el código). El autor decidió arreglar todos los casos nombrados. Va antes de la
adaptabilidad (24a arma una app de ejemplo con la API ya unificada) y en este orden: primero los
nombres, después los avisos, el Select y por último el JSDoc (para traducir una sola vez). La librería
no está publicada: los cambios de nombres no rompen a nadie, y no se dejan alias de compatibilidad.

**30. Nombres y patrones de la API** (§ D1, D2, D4, D6 y detalles menores; hecho el 2026-11-28, ver "Hecho" y ADR-0034; con el autor, las modales quedaron con `onClose(reason)` en lugar de `onOpenChange`). Escribir cada regla en
`CLAUDE.md` ("Cómo se escribe un componente") y aplicarla en todos los componentes, pruebas y playground:
- `variant` = estilo o ubicación (como lo nombra Material); `color` = rol o esquema de color. `Fab`
  pasa a `color` (`primary-container` … `tertiary`), `FabMenu` a `color` con los **mismos valores que el
  Fab** (hoy `variant="primary"` dibuja `primary-container`: que el valor diga el color que se ve),
  `Menu` a `color="vibrant"` como la `Toolbar`. Revisar el resto de la tabla de D1 (Tabs, NavigationRail).
- Abrir y cerrar: una regla escrita y el motivo en todos (el autor, 2026-11-28: unificar, pero
  `onClose` es más expresivo para lo que solo pide cerrar). Un componente que se abre solo (tiene parte
  disparadora: Menu, Tooltip/RichTooltip, SplitButton, FabMenu) avisa con `open`/`defaultOpen`/
  `onOpenChange(open, reason)`; una superficie que abre la app (Dialog, BottomSheet, SideSheet,
  ModalNavigationRail) pide cerrar con `open` controlado y `onClose(reason)`, sin `defaultOpen`; la app
  decide (puede negarse, por ejemplo confirmar antes de perder un formulario si el motivo es `'scrim'`).
  Vocabulario de motivos compartido donde coinciden (`'escape' | 'scrim' | 'drag' | 'close-button' |
  'outside' | 'select' | 'trigger' | …`), como ya hacen `onStateChange` y `onExpandedChange`.
- Destino actual: un solo nombre, `current` (dice lo que hace, `aria-current`, y no choca con `:active`),
  en NavigationBar, NavigationRail, NavigationSuite, TabLink y ListItemAction; `PaneScaffold` libera la
  palabra (`pane` o `visiblePane`).
- `Search` pasa el evento como segundo argumento de `onValueChange`, como RadioGroup, Slider, ChipGroup,
  ButtonGroup y Tabs.
- JSDoc: `PaneScaffold` dice en la primera línea que cuenta paneles por su propio ancho (no la ventana,
  a diferencia de NavigationSuite); `FabMenuTrigger` repite que los tamaños del FAB (`sm`/`md`/`lg`,
  56/80/96) no son los de Button.
- Un ADR nuevo con las reglas (o la actualización de los ADR afectados), la entrada en
  `docs/diagnostics.md` si cambia algún texto, y la revisión de `playground/strings-es.ts`.
Riesgo medio: toca casi todos los organismos; el CI en los tres motores es la red.

**31. Avisos y accesibilidad** (§ U1, U2, U3 y D5; hecho el 2026-11-28, ver "Hecho" y ADR-0035).
- Dialog: dejar de usar todo `DialogContent` como descripción por defecto (con un formulario o una lista
  el lector lee todo al abrir); describir solo si la app lo pide (un párrafo propio o una parte de texto).
  Aviso en desarrollo cuando un Dialog, un BottomSheet o un SideSheet modal queda sin nombre accesible
  (código por causa, por ejemplo `MK_SURFACE_UNNAMED`, como pide el ADR-0028).
- `TextField` sin `TextFieldLabel` ni `aria-label`/`aria-labelledby`: aviso (el `<input>` queda sin
  nombre).
- `TabList layout="fixed"` que recorta etiquetas: aviso que sugiere `scrollable` (medido en el cliente,
  una vez).
- Playground: el ejemplo de formulario usa un solo estilo de campo (§ U3).
- Cada aviso con su entrada en `docs/diagnostics.md` y su prueba.

**32. Select** (§ T1; organismo, cliente; hecho el 2026-11-29, ver "Hecho" y ADR-0036). Faltaba en el plan. La caja del TextField (filled y
outlined, etiqueta flotante, ayuda, error, `required`, deshabilitado) con el patrón APG de combobox de
solo lectura ("select-only combobox": flechas, Inicio y Fin, búsqueda por letra, Enter y Espacio,
Escape), la lista con `MenuContent`/`MenuItem` y el anclaje del Menu (ADR-0007), y el valor dentro de un
`<form>` (`name`, un `<input type="hidden">` o un `<select>` nativo oculto; decidir con una sonda en los
tres motores, incluida la validación nativa con `required`). Kit: página Text fields o Menu (buscar
"dropdown" / "exposed dropdown menu"); Compose: `ExposedDropdownMenuBox`. Antes de la Tanda E.
Riesgo medio a alto.

**33. JSDoc público en inglés** (hecho el 2026-11-29, ver "Hecho"; § D3; decidido con el autor el
2026-11-28, ADR-0028 actualizado y regla de idioma de `CLAUDE.md`). Pasar al inglés el JSDoc de todo lo exportado (componentes, props, tipos y
funciones de `src/index.ts`), sin tocar los comentarios de implementación. Mecánico pero amplio: por
capas (átomos, moléculas, organismos), con una prueba en `tests/` que detecte JSDoc público en español si
se puede hacer sin falsos positivos (las letras del español, como hace `tests/strings.test.ts`). Después
del 30, para traducir una sola vez.

### Playground como documentación (anotado con el autor el 2026-11-29)

Antes de la adaptabilidad: el autor quiere poder **usar** el playground, que sea cómodo de recorrer y
sirva como documentación. Decidido con el autor el 2026-11-29: es el borrador del sitio de documentación
de `@matekit/react`, **en inglés** (como el JSDoc y los mensajes), y las tablas de props se **generan de las
declaraciones** (`.d.ts` emitidas por tsc, que conservan el JSDoc; TypeScript 7 no tiene API de JavaScript),
sin dependencias nuevas. Las páginas siguen sirviendo de banco de pruebas manual (matrices de estados,
capturas por `#id`, que no cambian).

**P1. Diseño de las páginas y la navegación** (agente ux-ui). Arquitectura de información: plantilla de
página (qué es y cuándo usarlo, ejemplos vivos con su código, API generada, textos por defecto, teclado y
accesibilidad, decisiones con enlace al ADR, y dónde quedan las matrices de estados), navegación (grupos,
búsqueda entre páginas y props, orden), pantallas chicas, tema y controles de la cabecera. Entrega: una
especificación y maquetas como archivos locales.
**P2. Infraestructura y páginas piloto** (agente senior-dev; hecho el 2026-11-29, ver "Hecho" y ADR-0037). Script que genera los datos de API desde las
declaraciones (ADR nuevo), ejemplos en archivos propios mostrados con su código fuente (`?raw`, así el
código que se ve es el que corre), la plantilla y la navegación de P1, y tres páginas piloto (Button,
Select, Dialog) con prueba de que la API generada coincide con los tipos.
**P3. El resto de las páginas** con la plantilla, en inglés (incluye `playground/strings-es.ts`: decidir en
P1 si queda como ejemplo de traducción).
Avance: **tanda 1 hecha el 2026-11-29** (agente, sin cerrar P3): los grupos Actions e Inputs con la plantilla, en inglés y con ejemplos en archivos: `icon-button`, `button-group`, `split-button`, `fab`, `fab-menu`, `menu`, `toolbar`, `text-field`, `checkbox`, `radio-button`, `switch`, `slider` y `chips` (ids del DOM y `#menu?open=…` intactos). **Tanda 2 hecha el 2026-11-29** (agente, sin cerrar P3): los grupos Navigation y Containment con la plantilla: `navigation-suite`, `navigation-bar`, `navigation-rail`, `tabs`, `top-app-bar`, `search`, `card`, `list`, `sheets`, `divider` y `pane-scaffold` (ids `pg-rail*`, `#tabs?seccion=…` y `#sheets?open=…` intactos, este último también al cambiar el hash). Las demos que dependen del tamaño van en marcos: NavigationSuite decide por la ventana (lo dice la página); PaneScaffold cuenta por su propio ancho y la columna de la documentación (unos 796 px) queda bajo el corte de dos paneles, así que el marco de Try it elige 600/840/1200 px, se desplaza dentro de sí y muestra el ancho medido. Las barras fijas de Tabs que se cortan a 320 siguen mostrando `MK_TAB_LABEL_TRUNCATED` a propósito. Quedan Feedback y Foundations, y las guías nuevas Theming y Server Components. **Tanda 3 hecha el 2026-11-29: P3 cerrado** (ver "Hecho"): Feedback, Foundations, Sample screens y las guías Theming y Server Components; `strings-es.ts` borrado.
**P4. Publicación en GitHub Pages** en `https://jrodrigopuca.github.io/matekit/` (decidido con el autor el
2026-11-29). **Hecho:** el sitio está publicado y se despliega en cada push a `main`. El flujo de despliegue (build del playground con la base `/matekit/` y la acción oficial de Pages)
se prepara en P2; activar Pages en la configuración del repositorio lo hace el autor. Los avisos de la
librería siguen enlazando al catálogo del repositorio (`CATALOG_URL`), donde viven el código y la
documentación (confirmado con el autor el 2026-11-29).

Respuestas del autor a la especificación de P1 (`docs/research/13-playground-documentacion.md`, 2026-11-29):
grupos por tarea con la capa como insignia; la raíz sin `#` muestra Introduction; los enlaces de los avisos
van al catálogo del repositorio.

### Tipografía: qué fuentes y quién las carga (anotado con el autor el 2026-11-29; prioridad alta)

El autor lo marcó como muy importante y no debe quedar de lado: decidir antes de publicar el paquete (y antes
de que el sitio de P4 sea la cara pública). Hoy no hay una decisión, solo un estado heredado:

- Los tokens dicen `--md-ref-typeface-brand` y `--md-ref-typeface-plain` = `Roboto, system-ui, sans-serif`
  (`src/tokens/typescale.css`, del kit: Roboto en todos los estilos, `docs/research/03-tokens.md`), con pesos
  400, 500 y 600 (el 600 es de los estilos "emphasized" de Expressive).
- **La librería no carga ninguna fuente**: si la app no trae Roboto, se ve `system-ui`. Solo el playground la
  pide a Google Fonts (`playground/index.html`, Roboto 400/500/600 por CDN).
- Las pruebas evitan depender de la fuente porque la del CI (Linux) es más ancha (CLAUDE.md, Pruebas).
- Los iconos no son fuente (SVG generados, ADR-0006), así que no entran acá.

**F1. Decidir y aplicar** (con un ADR; investigación con fuentes verificadas, no de memoria):
- **Qué familia o familias:** Roboto (la del kit), Roboto Flex (variable: peso, ancho, tamaño óptico y grado
  en un solo archivo; útil para los "emphasized" y el grado de tema oscuro), la tipografía de marca que use
  Material 3 Expressive hoy (verificar cuál es y su licencia), o una pila del sistema; una o dos familias
  (marca y texto, como separan los tokens).
- **Quién la carga:** nosotros (la librería trae `@font-face` y archivos propios, o un paquete aparte como
  `@matekit/fonts`), la app (documentado, con la variable para cambiarla y un respaldo bien elegido), o un
  término medio (CSS opcional `@matekit/react/fonts.css`, como `shapes.css`). Pesa: tamaño del paquete,
  licencia (OFL), privacidad (un CDN de terceros hace pedidos desde el navegador del usuario: RGPD),
  rendimiento (`font-display`, subconjuntos por idioma, `preload`, ejes variables), SSR (salto al cargar,
  `size-adjust` en el respaldo para que no se mueva el diseño) y temas (cambiar la fuente con la variable).
- **Pruebas:** si la fuente se fija, cargarla también en las pruebas para que el CI y el local midan igual, y
  revisar si alguna prueba puede volver a medir texto.
- **Sitio (P4):** que use la decisión final (no un CDN de terceros si se decide no depender de uno).

**Decidido con el autor el 2026-11-29** (después de `docs/research/14-tipografia.md`, que recomendaba Roboto con
Flex opcional, y de inspeccionar m3.material.io, que usa sus fuentes de marca): **Roboto Flex es la fuente
principal** (marca y texto), **alojada por matekit** dentro del paquete, sin CDN. Google Sans Flex queda documentada
como opción que la app pone con las variables. Los archivos se bajan con un script fijado (como `pnpm icons:fetch`),
sin dependencias nuevas, con su licencia OFL al lado.
**Hecho el 2026-11-29** (ver "Hecho" y ADR-0038): F1 aplicado como se decidió.
**F2 (después, opcional):** usar el eje de grado (`GRAD`) para los estados (hover, presionado, seleccionado) y el tema
oscuro, como hace el sitio de Material; cambia el aspecto de muchos componentes, así que va aparte y con una prueba
visual antes.

### Adaptabilidad: lo que falta para decir "responsive" sin asteriscos (anotado con el autor el 2026-11-28)

Después de la coherencia (ítems 30 a 33) y del playground como documentación (P1 a P3; decidido con el
autor el 2026-11-29). Con NavigationSuite, PaneScaffold,
Search `auto`, el bottom sheet standard y las container queries de Card, List y Stack, la estructura
adaptativa existe, pero se probó componente por componente y solo en los navegadores de Playwright.

**24a. Ejemplo de app y prueba en dispositivos** (playground, grupo `examples`). Una pantalla armada
con todo junto (NavigationSuite, PaneScaffold de lista y detalle, TopAppBar por panel, List, Search,
bottom sheet standard, Snackbar) para ver el conjunto al cambiar de tamaño, de 320 a 1600 y en
horizontal. Con ella, la prueba a mano en dispositivos reales contra el servidor de desarrollo
(iPhone con Safari y como PWA con `viewport-fit=cover`, un Android con Chrome, una tableta): zonas
seguras reales (hoy solo simuladas con variables), arrastre táctil de los sheets y del rail modal
(solo probado con mouse), teclado en pantalla con Search y TextField, y orientación. Lo que aparezca
se anota por componente. Va primero: es lo que más incertidumbre saca.
**24b. Dialog a pantalla completa** (variante del Dialog, ítem 4; hecho, ver "Hecho" y ADR-0041: quedó como prop `view`, `'full-screen'` o `'auto'` por media query de ancho o alto, con `DialogHeader` y `DialogClose`). Material 3 la usa en ventanas
compactas para formularios largos (barra con cerrar y la acción, sin scrim); leer
`FullScreenDialog`/`DialogTokens` en Compose y el kit (página Dialogs) antes de decidir si es una
prop (`fullScreen`, o `auto` por ventana como Search) o un componente aparte. Riesgo bajo a medio.
**24c. Lo que el PaneScaffold dejó fuera** (ADR-0030), solo si 24a o un proyecto real lo pide:
panel de apoyo debajo del principal en una ventana de un panel (Reflow de Compose) en vez de
ocultarse, dos paneles apilados con una ventana alta, panel flotante (Levitate, o superpuesto como
`vaadin-master-detail-layout`), divisor arrastrable, y plegables con bisagra.

**24d. `NavigationRailSection`** (anotado con el autor el 2026-11-29; hecho, ver "Hecho" y la actualización del ADR-0029: la API quedó en partes, `NavigationRailSection` + `NavigationRailSectionLabel`, no una prop `label`). Un grupo con título dentro del rail
expandido y del `ModalNavigationRail` (ADR-0029: sin límite de destinos, así que una app querrá agruparlos y
nombrarlos), por ejemplo `<NavigationRailSection label="Foundations">` con los destinos adentro, `role="group"`
nombrado por su título y el divisor entre secciones puesto por el componente. Hoy el menú de páginas del sitio
(`playground/PageNav.tsx`) lo arma a mano con un `<span>` de título y `Divider`. Antes de decidir la API: ni el
kit ni el rail de Compose definen secciones; las medidas del título de sección y del divisor están en el navigation
drawer que el kit marca como obsoleto (sección "Deprecated" de la página Navigation): leerlas de ahí, revisar si
Compose sumó algo al rail expandido, y anotar la decisión (y el conflicto, si lo hay) en
`07-jetpack-compose.md`. Cuando exista, el menú del sitio lo usa. Riesgo bajo.

### Mejoras de Expressive en Compose (anotado con el autor el 2026-11-29)

Sale de `docs/research/15-novedades-expressive-compose.md` (código de androidx al 2026-11-29, Material 3
1.6.0-alpha02). Van antes de la Tanda E (decidido con el autor).

**34. Grupos en el Menu** (prioridad alta, riesgo bajo a medio; hecho el 2026-11-29, ver "Hecho" y ADR-0039; la forma
por posición de los elementos se reabrió y se aplicó). Como `DropdownMenuGroup`,
`DropdownMenuGroupLabel` y `supportingText` de Compose (`Menu.kt`): grupos de opciones, cada uno con su
superficie y forma por posición, separados 2; título de grupo de 32 (Label Large; el kit lo dibuja: "Etiqueta
de sección" en `05-medidas.md` § Menu), reutilizando lo que se pueda del `SelectGroup`; texto de apoyo en
`MenuItem`. Con un ADR. Evaluar en el mismo ítem (el autor, 2026-11-29: "evaluar la complejidad y si vale la
pena") si se reabre la decisión de no redondear el último elemento del menú, ahora que Compose tiene formas
por posición públicas (`itemShape`); anotar el resultado en `07-jetpack-compose.md`.
**35. Estilo de arrastrando en List** (prioridad baja, riesgo bajo; el autor, 2026-11-29: aplicarlo; hecho el 2026-11-29, ver
"Hecho" y la actualización del ADR-0018). `[data-dragged]`
ya existe sin estilo: `Tertiary Container`, `CornerLarge` y elevación 4 (`ReorderListTokens`; el `On Surface` de
`ListTokens` no es lo que dibuja el componente). matekit no implementa el arrastre.
**36. Submenús en el Menu** (prioridad media, riesgo medio a alto; hecho el 2026-11-29, ver "Hecho" y ADR-0040). Popup anidado al costado final del elemento,
abierto con clic o hover (el kit tiene el estado "Active (submenú abierto)"); teclado APG con flechas laterales y
popovers anidados. Con su propio ADR.

### Tanda E: lo más complejo

**28a. Date picker** (`DatePickerModalTokens.kt`; kit: página Date & time pickers): calendario con el patrón
APG de grilla, entrada de texto y localización (`Intl`). Riesgo alto. **Fase 1 hecha: ADR propuesto** (2026-12-02,
ADR-0052, status proposed: investigación de Compose, APG, React Aria e `Intl` con una sonda en los tres motores; API,
valor `"YYYY-MM-DD"`, teclado, lector, HTML del servidor, RTL, entregas A (calendario y diálogo) y B (entrada de texto)
y trece decisiones abiertas para el autor). Rango, docked y pantalla completa, después. Aceptado el 2026-12-02 con las
trece recomendaciones (el icono `today` del kit en la 13), entrada flexible y funciones de conversión; el 2026-12-03, el
autor decidió construirlo sobre `Temporal` (riesgo de Safari aceptado) y subir el piso de Node a 26 (ADR-0044).
**Entrega A hecha (2026-12-03, para `0.4.0`): `DatePicker`, `DatePickerDialog`, `DatePickerHeader`,
`DatePickerHeadline`**, las funciones `parseDateValue`, `dateValueToDate`, `dateValueToPlainDate` y
`dateValueToTimestamp`, `MK_DATE_VALUE_INVALID` y `MK_TEMPORAL_UNAVAILABLE`, el icono `today` y la página
`#date-picker` (lo que cambió al implementar está en la actualización del ADR-0052). **Entrega B hecha (2026-12-03, para
`0.4.0`): `DateInput`, `DateInputLabel` y `DateInputSupporting`** (entrada flexible con cualquier separador, el año de dos
dígitos en una ventana de 80 años antes a 19 después, validación con textos propios) y el modo de texto en el
`DatePickerDialog` con el botón de modo que compone la app (actualización del ADR-0052). **`DateInputTrailing` hecho
(2026-12-06, para `0.5.0`, ADR-0056):** el icono o botón al final del campo (M44). **Docked: ADR-0058** (aceptado el
2026-12-06 con sus cinco recomendaciones; medidas en `05-medidas.md` § "Docked input date picker [desktop]"), en dos
entregas. **Entrega A hecha (2026-12-06, para la próxima versión): `DatePicker variant="docked"`**: la tarjeta del kit
(360, radio 16, Surface Container High, sin elevación ni encabezado), la fila de selección de 64 con los selectores de
mes y de año (anterior, menu button con `aria-expanded`, siguiente), las listas de meses y de años (`listbox` de APG con
foco itinerante y búsqueda por letra; Escape vuelve a los días), `min`/`max`/`isDateDisabled` en los meses y en las
flechas, cinco textos nuevos en `strings.ts` (`previousYearLabel`, `nextYearLabel`, `monthsLabel`,
`formatMonthMenuLabel`, `formatYearMenuLabel`) y los motivos `previous-year`, `next-year` y `month` de
`onMonthChange`; ejemplo "Docked variant" y `variant` en Try it. **Entrega B hecha (2026-12-06, para la próxima
versión): `DateInputCalendar`**, una parte del `DateInput` (organismo registrado como parte final: el botón
`calendar_today` en el lugar de `DateInputTrailing`) que abre debajo del campo una capa no modal (`role="dialog"`,
popover anclado como `Menu`, 7 debajo de la ayuda, arriba si no entra) que es la tarjeta del kit (anula la del
calendario docked) con Cancel y OK de 56 solo en la vista de días; borrador que solo OK pasa al campo
(`onValueChange` con el clic); foco de APG (entra a la fecha elegida o a hoy, vuelve al botón); `open`/`defaultOpen`/
`onOpenChange` con `DateInputCalendarOpenChangeReason`; `min`/`max`/`isDateDisabled`/`locale`/`today` del campo; y,
en una ventana compacta (menos de 600 de ancho o 480 de alto, los cortes de `Dialog view="auto"`, elegida al abrir), un
`DatePickerDialog` modal. 25 pruebas en `DateInputCalendar.test.tsx` y las galerías de axe, contraste y alto
contraste, en los tres motores; ejemplo "Docked calendar" (el viejo queda como "Your own calendar button"). Pendiente
también: el rango
(`DateRangePicker`, pantalla completa), con su fase.
**28b. Time picker** (`TimePickerTokens.kt`, `TimePicker.kt`; decidido con el autor el 2026-11-29; **fase 1, la entrada por teclado, hecha el 2026-11-30**: ver "Hecho" y ADR-0042; **fase 2, la rueda, hecha el 2026-11-30**: `ScrollField` y `TimeScroll`, ADR-0043, con el mismo valor y las mismas props, dentro del mismo `TimePickerDialog` con el botón de modo que compone la app; **pendiente, prioridad baja: la vuelta infinita** de la rueda, de 59 a 00, y el dial si alguien lo pide). Compose tiene
tres modos: dial (`Picker`), texto (`Input`) y la rueda nueva (`Scroll`, `TimeScroll` sobre el componente genérico
`ScrollField`, `4f86826719` del 2026-04-10 y `ab1c0f3800` del 2026-06-30). Orden: **texto primero, después la rueda**
y el dial solo si alguien lo pide. La rueda se hace como componente propio (`ScrollField`), expuesta como
`role="spinbutton"` y dibujada con scroll snapping de CSS. **Sin vuelta infinita por ahora** (de 23 a 00): queda
como mejora futura de prioridad baja (el autor: "lo importante es tener la rueda de selección"); hoy solo el teclado da
la vuelta, con un salto (ADR-0043). El kit no tiene la
rueda (solo `Dial picker` e `Input`, revisado el 2026-11-29): la fuente es Compose (ADR-0004). Riesgo medio a alto.
**29. Carousel**. Riesgo alto; se planifica en detalle cuando lleguemos (los requisitos que dejó mk-mail están en M35). **Fase 1 hecha: ADR propuesto** (2026-12-02, ADR-0051, status proposed: investigación de Compose, MDC, APG y sondas en los tres motores; API, teclado, lector, HTML del servidor y decisiones abiertas para el autor); aceptado el 2026-12-02 con las siete recomendaciones. **Fase 2, entrega A hecha (2026-12-02, para `0.4.0`): multi-browse y uncontained** (`Carousel`, `CarouselItem`, `CarouselItemText`, `CarouselPrevious`, `CarouselNext`, el port de los keylines y la página `#carousel`; lo que cambió al implementar está en la actualización del ADR-0051). **Entrega B hecha (2026-12-02, para `0.4.0`): hero y hero centrado** (`layout="hero"` y `"center-aligned-hero"`, 316 y 252 por defecto; actualización del ADR-0051). **Full screen sigue fuera** (Material lo recomienda vertical: desplazamiento anidado y alto de la ventana), como multi-aspect ratio y el carrusel de Tablet. **28a y 29 pasan a la próxima iteración**
(decidido con el autor el 2026-11-30: los dos son de riesgo alto; primero publicar y probar la librería en una app).

### Lo que encontró mk-mail (anotado con el autor el 2026-11-30)

`@matekit/react@0.1.0` se publicó el 2026-11-30 y el ejemplo de app vive en otro repositorio,
[mk-mail](https://github.com/jrodrigopuca/mk-mail): un port del Reply de Compose con Next.js (exportación estática en
GitHub Pages) que instala el paquete de npm. El autor: "priorizaría ir experimentando y probando los límites de la lib y
con eso ir mejorándolo". El detalle de cada hallazgo, con evidencia y el rodeo que usa la app, está en
`mk-mail/docs/matekit-findings.md`; al resolver uno, quitar el rodeo de mk-mail.

Errores (para un `0.1.1`):

- **M1. Search** (hecho el 2026-11-30, ver "Hecho"): `SearchBarLeading`/`SearchBarTrailing` quedan antes del `<input>` en el DOM y la grilla los ubica: Tab
  va al botón del final antes que al campo (WCAG 2.4.3). Dibujarlos en orden.
- **M2. PaneScaffold con un solo panel** (hecho el 2026-11-30, ver "Hecho"): desde 840 reserva la pista del panel que falta (360/412 vacíos). Condicionar las
  reglas de dos y tres paneles con `:has()`, como ya hace el `extra`.
- **M3. Landmarks** (hecho el 2026-11-30, ver "Hecho"; se cambió la receta): con la receta de la doc (`Pane render={<main />}` en el detalle), en un teléfono el detalle está oculto
  y la página queda sin `main`. Revisar la receta (o el componente) y documentarla.
- **M13. Search en un teléfono acostado** (hallado por el autor en Chrome de Android el 2026-11-30; hecho ese día para
  `0.1.1`, ADR-0026): `view="auto"` miraba solo el ancho y a 844 × 390 mostraba la lista docked, que el teclado dejaba
  en una franja. Ahora también es pantalla completa con menos de 480 de alto, como Dialog y NavigationSuite.

API y faltantes (para un `0.2.0`; en 0.x una minor puede romper):

- **M4. `ListItem` seleccionado** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `ListItemCheckbox`) para selección múltiple (Reply: tocar el avatar), con los colores del kit, sin pisar
  variables privadas.
- **M5. `NavigationSuite` sin etiquetas** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `labels="hidden"`) (lo que `NavigationRail` ya tiene con `collapsedLabels="hidden"`).
- **M6. Saber si la suite es barra o rail desde CSS** (hecho el 2026-11-30 para `0.2.0` con M14, ver "Hecho") sin repetir su media query (Reply muestra el FAB solo con la barra).
- **M7. Iconos de una app de correo** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": grupo Communication; `filled` en `Icon` descartado) (inbox, article, chat, group, send, schedule, attach) o `filled` para iconos propios
  dentro de `Icon` (ADR-0006).
- **M8. Chip sin acción** (declinado el 2026-11-30, ver "Hecho": receta de adjuntos) (adjuntos de solo lectura).
- **M9. `Card` con `render`** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho") (por ejemplo `<article>`).
- **M10. Utilidad para ocultar visualmente** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `VisuallyHidden`) (un título que solo lee el lector).
- **M11. Avatar de 32** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `--mk-list-item-avatar-size`) en `ListItemLeading` (sugerencias de búsqueda).
- **M12. Snackbar con acción al navegar** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho")**:** documentar cómo cancelarlo con `signal`.
- **M14. El snackbar tapa el FAB** (hallado en mk-mail el 2026-11-30, 0.1.1; hecho ese día para `0.2.0` con M6, ver "Hecho"; el `Scaffold` de Compose M3 no sube el FAB: pone el snackbar encima): en un teléfono, "Draft saved" queda encima
  del `ExtendedFab` de Compose. En Compose el `Scaffold` sube el FAB mientras hay un snackbar; en matekit `SnackbarHost`
  y el FAB no se conocen y la app no sabe desde CSS si hay uno visible. Va con M6 (coordinar lo que flota con la barra
  de la suite): decidir si `SnackbarHost` publica su alto (una variable CSS en un ancestro, un atributo) o si hace falta
  una pieza de layout que reúna FAB y snackbar.

Hallados al armar Direct Messages en mk-mail (2026-11-30, con 0.1.1; hallazgos 14–19 de
`mk-mail/docs/matekit-findings.md`). Van en el `0.2.0` (el orden de las tandas está abajo, después de M27), con M7–M9, M11 y M12
(decidido con el autor el 2026-11-30):

- **M15. `Toolbar` con un campo de texto: el foco itinerante esconde las acciones** (el más importante; hecho el 2026-11-30 para `0.2.0`, ver "Hecho": el campo corta la barra en tramos). Desde el
  campo, Tab sale de la toolbar; Enviar y "More send options" quedan con `tabindex=-1` y solo se llega con Mayús+Tab
  hasta Adjuntar y después flechas. Revisar el patrón APG de toolbar con un control de texto (las flechas no pueden
  mover el foco fuera de un campo que las usa) y decidir: sacar los campos del foco itinerante, o que un campo corte la
  toolbar en paradas de Tab.
- **M16. `NavigationSuite` sin forma de ocultarse** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `layout="none"` y `compactLayout="none"`) (Compose tiene `NavigationSuiteType.None`): en el teléfono con el
  teclado abierto, la barra queda bajo el composer y deja unos 200 px de mensajes (390 × 500).
- **M17. `Toolbar` docked** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `ToolbarDock`)**:** sin lugar para contenido encima (sugerencias, "New messages"; mk-mail usa un `div`
  sticky), y suma la zona segura de abajo aunque la barra de navegación ya la toma (posible hueco doble en iPhone, sin
  verificar).
- **M18. `TextFieldTextarea` que crece con el texto** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `maxRows`) hasta N líneas (mk-mail mide con JS; evaluar `field-sizing:
  content` con respaldo) y un ejemplo de campo con solo placeholder y `aria-label`.
- **M19. `LoadingIndicator` sin tamaño** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `size`)**:** 48 es grande al lado de un avatar de 32 (el "escribiendo…" de un chat).
- **M20. Receta de chat en la doc** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": pantalla "Chat" de Sample screens): `role="log"` y cómo anunciar los mensajes entrantes sin repetir los propios.

Hallados al armar Settings en mk-mail (2026-11-30, con 0.1.1; hallazgos 20–26 de `mk-mail/docs/matekit-findings.md`):

- **M21. `ButtonGroup` conectado en contraste alto** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho"): el elegido y los demás casi no se distinguen (`rgb(62,39,24)` contra
  `rgb(94,67,51)`, los dos con texto blanco, unos 1,4:1 entre sí); en contraste estándar se distinguen. Error de
  accesibilidad justo en el modo pensado para ver mejor: revisar los roles del conectado en alto contraste contra el kit
  y Compose, y probar en las 24 combinaciones que el elegido se distinga (no solo el texto contra su fondo).
- **M22. Tema guardado antes de pintar** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho"): no hay receta para aplicar `data-theme`/`data-palette`/`data-contrast`
  guardados antes de la primera pintura con HTML del servidor o exportación estática (mk-mail usa un script en el
  `<head>` y `suppressHydrationWarning`). **El sitio de documentación tiene el problema** (`playground/site/appearance.ts`
  lo aplica en un `useEffect`: pinta el tema del sistema y después cambia). Documentar la receta y usarla en el sitio.
- **M23. `Button` destructivo** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `color="error"`, ADR-0047)**:** sin color de error ni variables públicas de color (mk-mail pisa las privadas para
  "Sign out").
- **M24. `Slider` con etiqueta visible** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `SliderLabel`), como `TextField`, `Select` y `TimeInput` (mk-mail: un `span` y
  `aria-labelledby`).
- **M25. Grupo de casillas** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": `CheckboxGroup`, ADR-0048) con título, ayuda y error, como `RadioGroupLabel` (mk-mail usa `fieldset`/`legend`).
- **M26. `TimeInput` compacto** (declinado el 2026-11-30, ver "Hecho": receta "Compact rows")**:** solo existe el formato grande del kit; dos juntos ocupan unos 330 px en un teléfono.
- **M27. Pruebas con Playwright sobre `Switch`** (hecho el 2026-11-30 para `0.2.0`, ver "Hecho": el input recibe el puntero)**:** `click()` en el input no se resuelve (opacidad 0 debajo de la
  etiqueta); documentar `click({ force: true })` o hacer que el input reciba el puntero.
- **M28. El atributo `hidden` en todos los componentes** (anotado con el autor el 2026-11-30, **prioridad baja**; hecho el 2026-12-02 para `0.3.0`, ver "Hecho": capa `matekit.hidden`, ADR-0050): casi
  todos los componentes que fijan `display` en su raíz reciben `hidden` (llega con las props nativas) y lo ignoran,
  porque el `[hidden]` del navegador pierde contra el `display` de autor; solo `NavigationSuite` lo respeta (tanda 3).
  Una regla transversal lo resolvería para todos (sin tocar `hidden="until-found"`). La renderización condicional de
  React sigue siendo lo normal: `hidden` sirve para ocultar sin desmontar (conservar estado y scroll), solo con CSS
  (sin diferencias entre servidor e hidratación) o para que lo encuentre la búsqueda del navegador. Para la próxima
  iteración.
- **M29. `RadioGroup` con `error` y texto de ayuda** (anotado con el autor el 2026-11-30, de la tanda 3; hecho el 2026-12-02 para `0.3.0`, ver "Hecho"): que quede
  igual que `CheckboxGroup` (ADR-0048): `error` por contexto a los radios y una parte `RadioGroupSupporting` como
  `aria-describedby` del grupo, que toma el color de error. Para la próxima iteración.

Hallados al actualizar mk-mail a `0.2.0` (2026-11-30; hallazgos 27–29 de `mk-mail/docs/matekit-findings.md` y uno visto
en la revisión de las capturas). Para la próxima iteración, con M28 y M29:

- **M30. `ListItemCheckbox`: un hijo posicionado tapa la marca** (hecho el 2026-12-01 para `0.3.0`, ver "Hecho")**.** Con un avatar que usa `position`, al marcar la fila
  toma el aspecto de elegida pero sigue mostrando la foto (mk-mail apila el avatar con grid). Darle a la marca un
  `z-index` propio, con una prueba con un hijo posicionado.
- **M31. Elegido y actual se ven igual** (hecho el 2026-12-01 para `0.3.0`, ver "Hecho"; los dos `secondary-container`): con dos paneles, el correo abierto solo se
  distingue de los elegidos por la marca del avatar. Reply usa `primaryContainer` para los elegidos; revisar contra el
  kit y Compose qué par corresponde a cada estado y el caso en que una fila es las dos cosas.
- **M32. `Toolbar` y `SplitButton`** (hecho el 2026-12-02 para `0.3.0`, ver "Hecho")**:** con un campo, la toolbar da una parada de Tab por tramo (M15), así que el
  disparador del `SplitButton` se alcanza con flechas desde Enviar. Es lo decidido, pero documentarlo en la página del
  `SplitButton` y en la receta del composer.
- **M33. El `TextField` no se estira dentro de una `Toolbar`** (hecho el 2026-12-01 para `0.3.0`, ver "Hecho")**:** en el composer de mk-mail (390 × 500) el campo ocupa
  menos de la mitad del ancho y deja un hueco entre el campo y Enviar. Revisar el `flex` de un campo dentro de la toolbar
  (que tome el espacio libre) y el ejemplo "With a text field".

Hallado por el autor en Chrome de Android, con el teléfono acostado y el teclado abierto (2026-11-30, captura): de unos
1080 px de alto, la barra de Chrome toma ~160, la cabecera de "New message" ~150 y el campo queda en ~25 (solo se ven
sus bordes).

- **M34. Diálogo a pantalla completa en una ventana muy baja** (decidido con el autor el 2026-11-30; hecho el 2026-12-01 para `0.3.0`, ver "Hecho"):
  - La cabecera usa el comportamiento `enter-always` de la `TopAppBar` (ADR-0024: se esconde al desplazar hacia abajo y
    vuelve al subir; Compose `TopAppBarDefaults.enterAlwaysScrollBehavior`, de memoria) **solo por debajo de ~15rem de
    alto**. Ni el kit ni Compose tienen un diálogo a pantalla completa, y los tokens `md.comp.full-screen-dialog`
    suponen una cabecera fija: aplicarlo al diálogo en ventanas bajas es decisión de matekit, a documentar en el ADR-0041.
    Con `interactive-widget=resizes-content` la ventana se achica con el teclado y la media query lo ve.
  - `scroll-padding` en `DialogContent` (y revisar otros contenedores que se desplazan) del alto que sobresale la
    etiqueta de un campo delineado: al llevar el campo al borde, la etiqueta queda cortada bajo la cabecera
    (reproducido a 844 × 170).
  - En mk-mail (no es de matekit): el campo del mensaje con `maxRows` en lugar de 224 px fijos.

Hallados al armar Articles en mk-mail (2026-11-30, con 0.2.0; hallazgos 30–33 de `mk-mail/docs/matekit-findings.md`):

- **M35. Carousel** (el ítem 29, ver arriba; entregas A, multi-browse y uncontained, y B, hero y hero centrado, hechas el 2026-12-02 para `0.4.0`; full screen fuera): los requisitos que dejó mk-mail, para planificarlo:
  - los cuatro tipos de Material 3 (multi-browse, uncontained, hero, full-screen) y sus keylines: ítems que cambian de
    tamaño y recorte al desplazar (no se logra solo con CSS), radio 28, texto que se oculta en los ítems chicos;
  - teclado: una parada de Tab, flechas, Inicio/Fin, el foco desplaza hasta mostrar el ítem;
  - lector de pantalla: `aria-roledescription` "carousel"/"slide", "n of N" traducible (strings), los ítems recortados
    no quedan ocultos;
  - botones anterior/siguiente que se deshabilitan en los extremos y respetan RTL; arrastre con el mouse; rueda o
    trackpad sin capturar el desplazamiento vertical; `prefers-reduced-motion`;
  - una parte cliente aislada, como la `TopAppBar`. mk-mail lo aproxima con una fila con scroll snapping y botones.
- **M36. Altura colapsada de la `TopAppBar` en una variable** (64 px; hecho el 2026-12-02 para `0.3.0`, ver "Hecho": `--mk-top-app-bar-collapsed-height`): mk-mail la escribe a mano para dejar sticky debajo
  la barra de progreso de lectura.
- **M37. `LinearProgressIndicator` que siga el desplazamiento solo con CSS** (`animation-timeline: scroll()`; hecho el 2026-12-02 para `0.3.0`, ver "Hecho": `timeline="scroll"`, decorativo): hoy el
  progreso de lectura vuelve a renderizar en cada scroll.
- **M38. `CardHeadline` dentro de `CardContent`** (hecho el 2026-12-02 para `0.3.0`, ver "Hecho": se queda el del kit, con receta) es Body Large: en una grilla editorial el título pesa igual que el
  resumen. Revisar contra el kit qué título corresponde a cada variante de tarjeta.

Hallados al armar Groups en mk-mail (2026-11-30, con 0.2.0; hallazgos 34–38 de `mk-mail/docs/matekit-findings.md`). Con
Groups, mk-mail completó todas sus secciones:

- **M39. El final del contenido queda debajo del `NavigationSuiteBarFab`** (hecho el 2026-12-01 para `0.3.0`, ver "Hecho")**:** a 390 × 844, desplazado al final, el último
  botón terminaba en y=724 y el FAB empieza en 708 (también en el inbox). mk-mail rellena a mano con
  `--mk-navigation-suite-bottom-inset` menos 64. Publicar una variable con el espacio del FAB, o que el scaffold lo
  reserve solo (ADR-0045).
- **M40. `FabMenu` en el encabezado del rail** (hecho el 2026-12-01 para `0.3.0`, ver "Hecho": se abre debajo, alineado al inicio)**:** la columna se abre hacia abajo, encima del rail y del contenido, con los
  ítems escalonados y alineados al final (tapa la primera tarjeta a 1440). Decidir cómo se abre desde el rail (Compose y
  la guía de Material, ADR-0033) o documentar que en el rail va un `Fab` y el menú solo con la barra.
- **M41. Aviso para `DialogSupporting` fuera de `DialogContent`** (hecho el 2026-12-01 para `0.3.0`, ver "Hecho": `MK_PART_MISPLACED`)**:** queda sin márgenes y matekit no avisa; es fácil de
  cometer porque `DialogHeadline` sí va directo en el `Dialog`. Un `MK_*` en desarrollo (ADR-0028).
- **M42. Receta para llegar al panel de apoyo en un teléfono** (`PaneScaffold variant="supporting"`; hecho el 2026-12-02 para `0.3.0`, ver "Hecho"): una URL propia o
  cambiar `pane`, con el atrás del navegador (mk-mail usa `/groups/<id>/about/`).
- **M43. Nombre de un `Button` toggle cuyo texto cambia** (Join → Joined; hecho el 2026-12-02 para `0.3.0`, ver "Hecho"): documentar cómo nombrarlo sin romper WCAG 2.5.3
  (mk-mail suma el nombre del grupo con `VisuallyHidden`).
- **M44. `DateInput` con un ícono al final** (hallado por mk-mail el 2026-12-05 en "New event" de Groups, hallazgo 39;
  hecho el 2026-12-06 para la `0.5.0`, ADR-0056: `DateInputTrailing`, ver el punto 4 de M47): el patrón de Compose para una fecha en un formulario es un `OutlinedTextField` con
  el ícono de calendario al final que abre el `DatePickerDialog`. El `TextField` tiene `TextFieldTrailing`, pero
  `DateInput` solo acepta `DateInputLabel` y `DateInputSupporting`, así que mk-mail pone el `IconButton` al lado del
  campo (`components/groups/EventDialog.tsx`, `.event-date` en `app/app.css`). Pedido: una parte `DateInputTrailing`
  (o un `IconButton` como hijo) ubicada como el ícono final del `TextField`, con su foco y el estado de error del
  campo. Libera: la fila `.event-date` de mk-mail.
- **M45. Los tipos de `Temporal` llegan con el paquete** (hallado por mk-mail el 2026-12-05, hallazgo 40; hecho el
  2026-12-05 para `0.4.1`, actualización del ADR-0052): una app con `lib` hasta es2023 (la de Next.js) daba
  `Cannot find name 'Temporal'`, y con `skipLibCheck` el `Temporal.PlainDate` de `dateValueToPlainDate` quedaba sin
  resolver. `src/date-value.ts` lleva `/// <reference lib="esnext.temporal" preserve="true" />`, y `pnpm check-package`
  compila una app con `lib` es2023 que usa `Temporal`. Libera: `"esnext.temporal"` en el `tsconfig.json` de mk-mail.
- **M46. El título de la `TopAppBar` con el inicio oculto** (hallado por mk-mail el 2026-12-05, hallazgo 41; para la
  `0.5.0`: iba a una `0.4.2` de arreglos chicos, pero el autor decidió el 2026-12-05 sacarlos con la `0.5.0`;
  actualización del ADR-0024): con el botón de volver oculto por la receta de
  `PaneScaffold` (`display: none` en una ventana ancha), el título y el subtítulo quedaban a 8 y no a 16, desalineados
  del contenido (correo abierto, conversación y "About this group" en dos paneles). El título lleva siempre los 8 de más
  y el inicio los descuenta con un margen negativo, como el `max()` de Compose. Libera: nada en mk-mail (se arregla
  solo al actualizar).
- **M47. Lo que encontró la revisión de UX/UI de mk-mail** (2026-12-05; informes del agente de UX/UI y la evaluación
  técnica del senior-dev, con la fuente de Compose y del kit en cada propuesta). Decidido con el autor:
  - **Arreglos sin API nueva (hechos el 2026-12-05; salen con la `0.5.0`, sin una `0.4.2` aparte):** las pestañas toman el color del panel con superficie (B3; variable
    `--_tab-list-container`, que el `PaneScaffold` reescribe como `--_top-app-bar-flat`; Compose `TabRow`
    `containerColor`); `box-sizing: border-box` en `CarouselItemText` (hallazgo 12: el relleno de la app lo sacaba
    de la superficie); la regla de `outline` (texto en `on-surface`, `on-surface-variant` o `primary` con 4,5:1, que la
    prueba de paletas exige ahora también a `primary`; `outline` 3:1, para bordes, iconos y texto grande;
    actualización del ADR-0008). El `ScrollField` no cambia: su texto en `outline` es Display Medium, texto grande,
    como en Compose.
  - **Para la `0.5.0`, en este orden:** (1) el `PaneScaffold` informa cuántos paneles muestra (una variable de CSS y un
    hook; ADR; confirmar antes el `ThreePaneScaffoldValue` de Compose), que resuelve la navegación de mk-mail en un
    teléfono acostado, el ítem "abierto" sin detalle y el FAB extendido. **Hecho el 2026-12-05 (ADR-0053):**
    `--mk-pane-scaffold-panes` desde las container queries de `pane-scaffold.css`, `usePaneScaffold()` (con
    `PaneScaffoldState`) en la parte cliente `PaneScaffoldGrid.tsx`, y `compactLayout="none"` con la barra a la vista en
    una ventana baja desde 840 de ancho; pruebas en `PaneScaffoldPanes.test.tsx` y `NavigationSuiteHidden.test.tsx`,
    en los tres motores; también el caso del teléfono acostado en "Hiding it" y en el JSDoc de `compactLayout` (de la
    lista de Documentación de abajo); (2) `TextField` que muestra los errores de
    validación del navegador como error de Material (material-web `text-field.md`). **Hecho el 2026-12-05 (ADR-0054):**
    `useNativeValidation` en `src/internal/native-validation.ts`, común a `TextFieldInput`, `TextFieldTextarea`,
    `DateInput`, `TimeInput` y `Select` (sin burbuja, el `validationMessage` en la ayuda o en una línea propia, foco al
    primer inválido, revalidación al cambiar, `form.reset()` limpia, `checkValidity()` no marca, el `error` de la app
    gana); pruebas en `TextFieldValidation.test.tsx`, las de cada componente y `src/test/form-validation.test.tsx`, y
    las galerías de axe, contraste y alto contraste, en los tres motores; ejemplo "Browser validation" en la página
    de TextField. Quedan con la burbuja, fuera del alcance del ADR, `TimeScroll` y `DatePicker` (también tienen un
    input oculto con `required`) (sumados el 2026-12-06 para la `0.5.0`, decisión del autor: ver la actualización del ADR-0054); (3) valores con tipo en los grupos
    (`RadioGroup`, `ButtonGroup`; que `required` angoste el tipo). **Hecho el 2026-12-06 (ADR-0055):** `RadioGroup`,
    `ButtonGroup`, `ChipGroup`, `Tabs` y `Select` genéricos en `T extends string = string` (también sus tipos de props),
    con la inferencia desde `value` y `onValueChange` y `defaultValue` en `NoInfer`; en `ButtonGroup` de una selección,
    `required` angosta con un segundo parámetro `R extends boolean` (`true` da `T`; un `boolean` o nada, `T | null`), para
    que `required={flag}` siga compilando con un handler en línea; los ítems y los hooks (`useRadioGroup`,
    `useButtonGroup`, `useChipGroup`) siguen con `string`. Pruebas de tipos en `src/test/selection-value.test-d.tsx`
    (las compila `pnpm typecheck`) y un `ButtonGroup` tipado en el consumidor de `pnpm check-package`; `pnpm docs:api`
    muestra `T`, `T | null` y `T[]` y los parámetros de tipo arriba de la tabla (`@typeParam`); ejemplos tipados en
    ButtonGroup (Overview) y RadioButton (Controlled); (4) `DateInputTrailing` (M44; confirmar la cita de
    Compose y el kit). **Hecho el 2026-12-06 (ADR-0056):** la cita se confirmó a medias (el kit trae el icono final del
    `Text field` y el `Docked input date picker`; Compose no tiene un campo de fecha con icono: es un patrón de app);
    `DateInputTrailing`, parte universal en `src/molecules/DateInput/DateInputSlots.tsx` con la clase de
    `TextFieldTrailing` (el lugar de 48, el relleno de 4 del texto y el color de error salen de `text-field.css`, sin CSS
    nuevo), que el `DateInput` reparte justo después del input en el DOM, escrita en cualquier orden y dentro de
    fragmentos (como `SearchBarTrailing`, M1); sin botón de calendario armado: ejemplo "With a calendar button" en
    `#date-picker`. Pruebas en `DateInputTrailing.test.tsx` (medidas contra un `TextField` con `TextFieldTrailing`, orden
    del DOM, de Tab y del HTML del servidor, color de error con fecha inválida, `required` vacío al enviar y `error`) y
    las galerías de axe, contraste y alto contraste. El calendario pegado (docked) quedó para después, abajo; (5) el `Carousel` avisa cuando todos los ítems entran (`data-scrollable`; hecho el 2026-12-06, actualización del ADR-0051: las flechas se ocultan solas y el foco pasa a la fila); (6) el landmark `main`
    automático en el panel visible. **Hecho el 2026-12-06 (ADR-0057):** `Pane` sigue universal y dibuja su elemento con
    la parte cliente `PaneElement.tsx`, que lee del contexto de `PaneScaffoldGrid` (ahora también con el panel actual y
    `mainLandmark`) si es el actual y le suma `role="main"` con `cloneElement` (cambia el atributo, no el elemento: no
    vuelve a montar el panel); sale en el HTML del servidor y funciona con paneles opacos. Un `role` propio gana (la
    receta del ADR-0030 sigue igual) y un `render` que ya es landmark (`<main>`, `<nav>`, `<aside>`, `<search>`,
    `<header>`, `<footer>`) lo conserva; `PaneScaffold mainLandmark={false}` lo apaga. Pruebas "landmarks" de
    `PaneScaffold.test.tsx` sin `role` en los paneles (400, 700, 900 y 1300, directos y opacos; servidor e hidratación;
    cambio de `pane` con lo desplazado y el estado; `role` explícito, `<main>`, `<nav>`, `mainLandmark={false}`, fuera
    del scaffold) y axe con `landmark-one-main` sobre la página; los ejemplos vivos del sitio llevan
    `mainLandmark={false}` porque el sitio ya tiene su `<main>`. Libera en mk-mail: los `isCurrent` de
    `EmailDetailPane`, `GroupMainPane`, `GroupDetailsPane` y `ChatPane`, y la deducción por ruta de `ChatListPane`;
    (7) iconos `ArchiveIcon`, `MarkEmailReadIcon`, `PersonAddIcon`, `GroupAddIcon` y
    `EventIcon` (hecho el 2026-12-06: `pnpm icons:fetch` con los cinco en `icons/icons.json`, en el commit fijado de Material Symbols).
  - **Después (sin versión):** `Avatar` (antes, extraer la página Avatars del kit) y navegación con flechas entre filas
    de `List`; el **calendario pegado al campo** (`Docked input date picker [desktop]` del kit, `51954:18567`: el
    `DateInput` con el icono de calendario que abre el calendario debajo, ADR-0056 punto 3): medidas extraídas y
    ADR-0058 aceptado el 2026-12-06 (sin `DateField`: una parte del `DateInput`); entrega A (`DatePicker
    variant="docked"`) y entrega B (`DateInputCalendar`) hechas el 2026-12-06 (ver 28a).
  - **Documentación:** el caso del teléfono acostado en "Hiding it" y en el JSDoc de `compactLayout`; recetas de
    validación de formularios y de selección múltiple; `WINDOW_WIDTH.expanded` como corte de dos paneles; ejemplos de
    Attachments y de un formulario en la SideSheet; por qué unos controles usan `onChange` y otros `onValueChange`. **Hecha el 2026-12-06 para la
    `0.5.0`** (decisión del autor de sumarla): guía nueva Forms (`#forms`: validación, foco, `setCustomValidity`, `error`
    y la regla de `onChange` contra `onValueChange`), "Acting on the selection" en List, "Attachments as rows" en Chips y
    "A form in a side sheet" en Sheets, con los JSDoc de `SideSheetContent`, `DateInput` `inputRef` y
    `ListItemCheckbox`. `WINDOW_WIDTH.expanded` ya lo nombra el JSDoc de `PaneScaffold`.

- **M48. El hero del `Carousel` con pocos ítems** (documentación hecha el 2026-12-06, en `Unreleased`: página del Carousel, sección Hero, y JSDoc de `CarouselLayout`; medido, 3 ítems a 1300 usan 929; el modo que reparta el ancho sigue sin decidir) (hallazgo 42 de mk-mail, 2026-12-06; prioridad baja): con 3 ítems a
  1440, el hero deja vacío lo que sobra, como Compose (`heroKeylineList`), y para llenar la fila la app tendría que medir
  y pasar `itemSize` en px (no acepta un valor relativo). mk-mail destacó un cuarto artículo. **Por ahora, documentación:**
  qué pasa con pocos ítems en una ventana ancha. Un modo que reparta el ancho cuando todo entra se aparta de Compose y se
  decide con un ADR, si hace falta.
- **M49. Doc: el primer Escape en la barra de selección lo toma el tooltip** (hecho el 2026-12-06, en `Unreleased`) (hallazgo 43 de mk-mail, 2026-12-06): en la
  receta "Acting on the selection" (List), con el foco en un botón de la barra con `Tooltip`, el primer Escape cierra el
  tooltip (WCAG 1.4.13) y recién el segundo limpia la selección; desde una casilla de la lista limpia al primero. Es
  correcto; falta decirlo en la receta (una línea).
- **M50. Doc: "Attachments as rows" dentro de una `Card` o un acordeón** (hecho el 2026-12-06, en `Unreleased`) (hallazgo 44 de mk-mail, 2026-12-06): dentro de
  `CardContent` (16 de relleno) o del contenido de `ListItemDetails`, las filas suman su propio relleno y el icono queda 16
  más adentro que el texto. mk-mail lo compensa con un margen negativo hecho con el token. Decirlo en la receta (con el
  ajuste), o, si se repite, una variable pública para el relleno de las filas.
- **M51. `MarkEmailUnreadIcon`** (hecho el 2026-12-06, en `Unreleased`) (hallazgo 45 de mk-mail, 2026-12-06; prioridad baja): la 0.5.0 sumó `MarkEmailReadIcon`
  pero no su par (`mark_email_unread`), que pide la barra de selección cuando todo lo elegido ya está leído. mk-mail usa
  `MailIcon`. Se suma con `pnpm icons:fetch` y la lista fija de la prueba de `Icon`.

**Orden decidido con el autor el 2026-11-30**, partiendo la segunda tanda en dos:

- **Tanda 2 del `0.2.0`, teclado y accesibilidad primero** (hecha el 2026-11-30): M15 (`Toolbar` que esconde acciones al teclado), M21
  (`ButtonGroup` en contraste alto), M16 (ocultar la suite; el inset de ADR-0045 vuelve a `0px`) y M22 con M20 (las
  recetas de tema sin parpadeo y de chat, y el sitio con la primera).
- **Tanda 3 del `0.2.0`, API que suma** (hecha el 2026-11-30; M8 y M26 declinados con receta)**:** M7, M8, M9, M11, M12, M17, M18, M19, M23, M24, M25, M26, M27, y
  `labels="hidden"` también en `NavigationBar` (pregunta de la tanda 1), más el atributo `hidden` en `NavigationSuite`.

Diferencias con Compose que son decisión de matekit: sin navigation drawer ni rail expandido permanente en la suite
(ADR-0029). Se vuelve a charlar si mk-mail lo necesita.

### Próxima iteración: `0.3.0` (armada con el autor el 2026-12-01)

Lo pendiente de lo que encontró mk-mail (M28–M43), en dos tandas de trabajo como el `0.2.0` (primero errores y
accesibilidad, después API y documentación) que **salen juntas en una sola versión, `0.3.0`** (decidido con el autor el
2026-12-01: nadie depende todavía del paquete, así que un `0.2.1` intermedio no le sirve a ningún usuario). Lo de riesgo
alto va después, cada uno con su planificación, para un `0.4.0`.
Cada tanda sigue el mismo método: prueba que falla antes, ADR cuando cambia una decisión, la entrada en el CHANGELOG y,
por ítem, el rodeo de mk-mail que libera (archivo y línea); al publicar, mk-mail se actualiza y quita esos rodeos.

- **Tanda 1, errores y accesibilidad** (hecha el 2026-12-01)**:**
  - M30 (`ListItemCheckbox`: un hijo posicionado tapa la marca),
  - M31 (elegido y actual se ven igual en `List`),
  - M33 (el `TextField` no se estira en una `Toolbar`),
  - M34 (diálogo a pantalla completa en una ventana muy baja: cabecera `enter-always` y `scroll-padding`),
  - M39 (el contenido queda debajo del FAB de la barra),
  - M40 (`FabMenu` en el rail),
  - M41 (aviso de `DialogSupporting` fuera de `DialogContent`).
- **Tanda 2, API y documentación** (hecha el 2026-12-02)**:**
  - M29 (`RadioGroup` con `error` y texto de ayuda, como `CheckboxGroup`),
  - M36 (altura colapsada de la `TopAppBar` en una variable),
  - M37 (`LinearProgressIndicator` que sigue el desplazamiento con CSS),
  - M38 (peso del `CardHeadline` en grillas editoriales),
  - M28 (el atributo `hidden` en todos los componentes; prioridad baja),
  - recetas: M32 (`SplitButton` en una toolbar con campo), M42 (panel de apoyo en un teléfono), M43 (toggle cuyo texto
    cambia).
- **Riesgo alto, después del `0.3.0` (para un `0.4.0`), cada uno con su planificación y su ADR:**
  - **Carousel** (ítem 29), con los requisitos de M35; mk-mail lo usa en la franja "Featured" de Articles y quita su
    aproximación.
  - **Date picker** (ítem 28a): calendario con el patrón APG de grilla, entrada de texto y localización (`Intl`); mk-mail
    podría usarlo en "New event" de Groups.

### Cómo seguir (estado al 2026-12-06, después de la `0.6.1`)

**Dónde quedó.** La `0.6.1` está publicada en npm, con el tag `v0.6.1` y el CI en verde. Pasan las 4017 pruebas en
Chrome, Firefox y WebKit, y `check-package`. mk-mail usa la `0.6.1` (commit `6623904`): "New event" con
`DateInputCalendar`, probado a 390 y a 1440 en Chrome. De los hallazgos de mk-mail
(`mk-mail/docs/matekit-findings.md`) no queda ningún error abierto: el 43 y el 44 figuran "Abierto (doc)". El
comportamiento es correcto, y sus recetas salieron en la `0.5.0` (M49 y M50). No hay apuro por una `0.6.2`.

**Después de la `0.6.1`** (2026-12-21): `0.7.0` publicada en npm con `Text` (ADR-0059), con el tag `v0.7.0`. Probada en mk-mail, en
12 rutas a 390, 700, 1000 y 1440 (claro) y a 390 y 1440 (oscuro), en Chrome:

- cambiar solo la versión no cambia nada (72 de 72 iguales; mk-mail no tiene `@container` de tamaño sin nombre);
- 13 títulos pasados a `Text`: el único cambio es el espaciado entre letras de Title Medium (0,15 px, el del kit), que el
  `font:` a mano omitía;
- `adaptive` no sirvió en el título del artículo: en un teléfono baja a `title-large`, igual que los subtítulos del
  cuerpo. Queda `headline-medium` fijo.

mk-mail ya usa la `0.7.0` (hallazgo 48 en `matekit-findings.md`: lo de `adaptive`, documentado en la página de `Text`).

Las pruebas automáticas que se sumaron a mk-mail ese día (Playwright, en su CI) encontraron dos cosas para matekit:

- **Error, arreglado en la `0.7.1`**, publicada ese día y ya en uso en mk-mail (hallazgo 49): `Tooltip`, `RichTooltipTrigger`, `MenuTrigger` y `render` lanzaban un
  error si el elemento les llegaba como `React.lazy`, que es como React puede entregarlo desde un Server Component en una
  navegación del cliente; el `Pane` actual perdía el `main`. Lo resuelve `src/internal/lazy-element.ts`.
- **Hecho en la `0.8.0`**, publicada el 2026-12-22 y ya en uso en mk-mail (hallazgo 50): el `ButtonGroup` connected pasa a otra fila lo que no entra, como en
  Compose (ADR-0031, actualización del 2026-12-21). La `0.8.0` arregla además el arrastre rápido del `BottomSheet`
  standard y el `Slider` presionado en Safari, hallados por el CI (`docs/motores.md`).

**La `0.7.2`** (2026-12-21, publicada y ya en uso en mk-mail) arregla dos errores que encontró una revisión externa,
reproducidos en los tres motores:

- una barra o un grupo cuya primera acción no se puede enfocar quedaba fuera del alcance de Tab (ADR-0027);
- una capa cuya animación de salida se pausaba quedaba abierta, y un `Dialog` dejaba la página inerte
  (`src/internal/settle-animations.ts`).

De esa revisión queda la prueba en teléfonos; el `ButtonGroup` a 320 px salió en la `0.8.0`.

**La `0.9.0`** (2026-12-22, publicada y ya en uso en mk-mail) suma las flechas optativas entre las filas de `List` (`arrowKeys`,
ADR-0018, actualización de ese día). La
bandeja de mk-mail la usa con `scroll-padding-block-start` en el panel, por la barra fija.

**La `0.10.0`** (preparada el 2026-12-24) suma `temporalito` como dependencia común (ADR-0052): el calendario anda en los
navegadores sin `Temporal`, que en un iPhone 16 real volteaba la página de mk-mail. Con ella, mk-mail puede sacar su carga.
La `0.10.1` (2026-12-25) saca el polyfill de un `DateInput` sin calendario en Next.js.

**Lo primero en la próxima iteración, antes de sumar API:**

1. **Prueba en dispositivos reales.** Empezada el 2026-12-23 en un iPhone 16 con iPhone Mirroring; falta lo que eso no
   permite: el teclado en pantalla, el teléfono acostado, VoiceOver y el calendario con la `0.10.0`. Usar `mk-mail/docs/device-checklist.md`, que ya tiene solo lo que necesita un
   equipo (29 puntos, 13 para una pasada corta): el resto lo prueba Playwright en el CI de mk-mail.

   Lo que falle va a `matekit-findings.md`, como siempre.
2. **La prueba intermitente de `SplitButton` en el WebKit de Linux** (`docs/motores.md`). Si vuelve a fallar en el CI,
   buscar la causa en vez de repetir el job.

**Pendientes, de más a menos pedido.** Cada uno arranca con un ADR propio:

| Ítem | Qué falta antes de escribir código | Quién lo pide |
|---|---|---|
| `Avatar` | Extraer la página Avatars del kit (`55595:3788`, todavía no abierta: `docs/research/02-kit-figma.md`) a `05-medidas.md`. Es una llamada al conector de Figma, que tiene límite de uso. Ver también qué tiene Compose (no hay un `Avatar` en material3) y su relación con `Shape` y el chip con avatar. | M47; mk-mail usa iniciales armadas a mano |
| Páginas del sitio a 320 px con la letra del navegador al 200 % | Se desbordan 42 de 48 (medido el 2026-12-22; a tamaño normal, ninguna): títulos de una palabra larga, tablas de la API y enlaces de anterior y siguiente. La cabecera ya está arreglada. Es del sitio, no necesita ADR. | Medición propia |
| `TopAppBar size` según el ancho | Un ADR que resuelva cómo se cruza con el colapso al desplazar (ADR-0024) y qué se mide, el contenedor o la ventana. Es el único cambio de tamaño que muestran las pantallas de ejemplo del kit (Home y Library, ADR-0059). | Salió de la investigación de `Text`; ninguna app todavía |
| Modo del hero del `Carousel` que reparta el ancho | Decidir si se aparta de Compose (M48). Hoy está documentado como en Compose. | Prioridad baja; mk-mail lo rodeó con un cuarto ítem |
| `Carousel` a pantalla completa (y vertical) | El ADR-0051 lo deja "si una app lo pide", y ninguna lo pidió. El kit trae el layout (`05-medidas.md` § Carousel); falta medirlo en detalle y ver `fullScreen` en Compose. | Nadie todavía |
| Date picker: rango y pantalla completa | Fases siguientes del ítem 28a (`DateRangePicker`). | Nadie todavía |

**Método, igual que hasta ahora.** Cada ítem sigue los mismos pasos:

1. Un ADR aceptado por el autor.
2. Un brief a un agente senior-dev con las fuentes (kit, Compose, material-web).
3. Verificación: `typecheck`, `lint:css`, `pnpm test`, Firefox y WebKit en lo tocado, `build` con `check-package`,
   capturas y una regla rota a propósito.
4. La entrada en el CHANGELOG (`Unreleased`).
5. Probarlo en mk-mail antes de publicar.

Para publicar: `docs/publishing.md`, siempre con `pnpm publish`.

### Fuera de esta etapa

Color dinámico en tiempo de ejecución (ADR-0009), paleta de referencia (`md.ref.palette`) y XR. La
publicación del paquete quedó preparada aparte (ADR-0044, `docs/publishing.md`).

## Fuera de este plan

**Destino "Más" en la barra (descartado por ahora, 2026-11-27).** Un destino que abra los que no
entran no es un patrón de Material (es de iOS; Material Components Android lanza un error con más de 5
y Compose los aprieta): los que sobran van en un `ModalNavigationRail` o en un `Menu`, y la barra avisa
en desarrollo por arriba de 5 (ADR-0029). Se vuelve a charlar si un proyecto lo necesita.

**Puntero propio como el de design.google (descartado, 2026-11-29).** Un círculo que sigue al mouse con
`mix-blend-mode: exclusion` (invierte lo que tiene debajo), crece sobre lo interactivo y oculta el puntero
del sistema (`cursor: none`). No es de Material 3 sino del sitio de Google Design. Se descartó con el autor
por accesibilidad (anula los punteros grandes del sistema y se pierde sobre los tonos medios de las
paletas) y porque un elemento fijo queda debajo de la capa superior (Menu, Dialog, sheets): habría que
subirlo cada vez que se abre una capa. No es prioritario. Se vuelve a charlar solo si el autor lo trae.

**XR (decidido el 2026-11-25).** El kit trae componentes y variantes para XR (por ejemplo
`XR Navigation Rail` y su elemento). No se implementan por ahora: se dejan para una etapa
posterior, cuando la librería tenga versiones estables y haya un proyecto para XR. Mientras
tanto, al extraer datos del kit se ignoran las variantes XR. Revisar si aparece un proyecto
que lo necesite.

Los componentes que faltaban pasaron a la "Segunda etapa" de arriba. Queda fuera el color dinámico
(ADR-0004). La compilación y la publicación de `@matekit/react` están preparadas (ADR-0044); `@matekit/theme`, con el
generador de `scripts/lib/` y su comando (ADR-0009), quedó fuera de 0.1.0 (decidido con el autor el 2026-11-30).

**Formas decorativas (ADR-0011).** Las 35 formas de Expressive (`03-tokens.md` § Formas
decorativas; Compose `MaterialShapes.kt` sobre `androidx.graphics.shapes`):

- [x] Átomo `Shape` que recorta su contenido con una de las 35 formas (avatares, imágenes,
  fondos de iconos). Se hizo con `mask-image` y no con `clip-path: path()`, que no se adapta
  al tamaño del elemento (ADR-0011).
- [x] Contornos generados al compilar (`pnpm shapes`), como los iconos, a partir de una
  portación a TypeScript de `RoundedPolygon` en `scripts/lib/shapes/` (Apache 2.0, con el aviso
  de licencia); sin cálculo en el navegador ni dependencia del conector de Figma.
- [x] Indicador de carga de Expressive (entrega 2 del ADR-0011): `Morph` y lo que necesita,
  pasos de transición entre las 7 formas precalculados y animados con `<animate>`, y versión
  estática con `prefers-reduced-motion`. Molécula `LoadingIndicator`, indeterminada y
  determinada, con y sin contenedor.
- Cambio de forma por posición (esquinas interiores más chicas) en grupos de botones
  conectados, botón dividido y botones segmentados, cuando se hagan.
- No se adopta `corner-shape` (esquinas superelípticas): Material 3 usa esquinas circulares.
