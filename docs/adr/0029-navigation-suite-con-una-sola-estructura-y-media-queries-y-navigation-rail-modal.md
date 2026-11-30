# ADR-0029: NavigationSuite universal con una sola estructura que cambia de presentación con media queries (regla de Compose, sin rail expandido automático), y `ModalNavigationRail` sobre la base modal común

- Status: accepted (2026-11-27)
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres
  planos), [ADR-0003](0003-componentes-universales-e-interactivos.md) (qué es cliente),
  [ADR-0010](0010-enlaces-y-enrutadores-con-render.md) y
  [ADR-0020](0020-interactive-primitiva-publica.md) (destinos como enlace, botón o `render`),
  [ADR-0016](0016-escala-de-espaciado-y-cortes-de-ventana.md) (cortes de ventana escritos en rem),
  [ADR-0025](0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md)
  (`useModalDialog`, que anunciaba esta variante) y
  [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md) (textos por defecto
  en inglés).
- Drivers:
  - Ítem 23 del plan: un componente que elige entre barra y rail según la ventana, sin cambiar
    `NavigationBar` ni `NavigationRail` (decidido con el autor el 2026-11-25: quien quiera elegir a
    mano los sigue usando); los destinos se escriben una vez; elección forzada opcional; sin
    JavaScript si se puede. Y la variante modal del rail, que reemplaza en el playground al Dialog
    que hacía de menú de páginas.
  - Compose, `androidx/androidx` en `androidx-main`:
    `compose/material3/material3-adaptive-navigation-suite/src/commonMain/kotlin/androidx/compose/material3/adaptive/navigationsuite/NavigationSuiteScaffold.kt`
    (commit `85f242ae80`, 2026-11-05): `NavigationSuiteScaffoldDefaults.navigationSuiteType`;
    `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt`
    (`de12189a63`, 2026-11-11): `ModalWideNavigationRail`, `WideNavigationRailDefaults`;
    `tokens/NavigationRailExpandedTokens.kt` y `NavigationRailCollapsedTokens.kt` (v41.1.19,
    `76990c62ac`); `samples/.../NavigationRailSamples.kt` (`a2bc0e4eae`); textos en
    `material3/src/androidMain/res/values/strings.xml`. Datos y diferencias en
    `docs/research/07-jetpack-compose.md` § NavigationRail.
  - El kit no trae el rail modal (solo `Navigation Rail` y `Navigation Rail: Expanded`).
  - Sonda del 2026-11-27 en Chrome, Firefox y WebKit (las pruebas de paridad de
    `NavigationSuite.test.tsx`, corridas antes de decidir): ver "Por qué una sola estructura".

## Decisión

### NavigationSuite: una sola estructura y media queries

`NavigationSuite` es universal (sin `'use client'`): un `<nav class="mk-navigation-suite">` con
`NavigationSuiteHeader`, `NavigationSuiteItem`, `NavigationSuiteItemIcon` y
`NavigationSuiteItemLabel`. El destino es el de la `NavigationBar` (la base compartida
`navigationItem` con la clase `mk-navigation-bar-item`, más `mk-navigation-suite-item`), y el CSS
cambia de presentación con media queries:

- El destino del rail contraído **es** el destino vertical de la barra en una columna de 96 (el kit
  lo dice: "igual que el elemento vertical de la barra"; con 96 de ancho, las columnas `1fr` de la
  barra miden 20, el relleno del rail). Así la suite reutiliza todo el CSS del destino de la barra
  (colores, átomos, indicador, insignia, alto contraste) y solo cambia el contenedor (fila abajo o
  columna al inicio) y, en la barra de una ventana baja, la disposición horizontal del destino.
- Cada presentación es un juego de variables `--_…` que el contenedor fija y leen él y sus destinos;
  sin variables, es el rail. CSS no puede unir una media query con un selector de atributo, así que
  los juegos de la barra se escriben dos veces (para `auto` dentro de la media query y para `bar`
  sin ella). Las pruebas comparan las dos copias con la barra real.
- El bloque superior (`NavigationSuiteHeader`, la clase de `NavigationRailHeader`) solo se ve en el
  rail, como `primaryActionContent` en Compose.

**Por qué una sola estructura** (y no las otras dos opciones):

| Opción | A favor | En contra |
|---|---|---|
| **Una estructura, CSS por media query** (elegida) | Universal; el HTML del servidor ya es correcto (sin salto al hidratar); un solo `<nav>` para `ref`, props e `id` de los destinos; el CSS del destino es el de la barra | Duplica dos juegos de variables; acopla la suite al CSS de la barra (lo vigilan las pruebas de paridad) |
| Las dos estructuras (una `NavigationBar` y un `NavigationRail`) y ocultar una con `display: none` | Sin CSS propio; el rail podría expandirse | Destinos duplicados en el DOM (un `id` propio se repite, cada `ref` de un destino apunta a dos elementos, efectos de hijos como un `Tooltip` montados dos veces); `ref` y props del contenedor sin un elemento claro |
| Elegir en el cliente (`matchMedia`) | Un solo DOM con los componentes reales | Cliente; en el servidor no se sabe la ventana: o salto al hidratar o un primer render "neutro" que también salta; el CSS lo resuelve sin eso |

La sonda (las pruebas de paridad, en los tres motores) comprobó que la estructura única mide como
`NavigationBar` vertical, `NavigationBar` horizontal y `NavigationRail` contraído (con bloque
superior) a 0,05 px; que `page.viewport` cambia la presentación sin volver a renderizar; que el HTML
de `renderToString` ya muestra la barra antes de hidratar y `hydrateRoot` no cambia nada ni avisa;
y que al cruzar un corte no se anima la disposición (solo el color de las etiquetas). Única
diferencia entre motores: la etiqueta del rail se centra con `translate(−50 %)` y WebKit la
redondea 0,08 px.

### Regla de elección

`layout="auto"` (por defecto) sigue a Compose (`navigationSuiteType`, verificado en el código):
ancho compact (< 600) → barra con destinos verticales; si no, alto compact (< 480; Compose suma el
modo mesa, que la web no tiene) → barra con destinos horizontales, **con cualquier ancho** desde 600
(no solo el medium); si no → rail contraído. `layout="bar"` fija la barra (destinos verticales bajo
600 de ancho, horizontales desde 600) y `layout="rail"` el rail contraído.

**Desde 1200 (`WINDOW_WIDTH.large`) no se expande el rail.** Compose nunca elige solo
`WideNavigationRailExpanded` (y su default usa la clase de ventana V1, que ni siquiera distingue
large); expandir es una decisión del usuario (el botón de menú) y un rail de 220 fijo le quita al
contenido el ancho que el scaffold de paneles (ítem 24) quiere para el tercer panel desde 1200. La
suite tampoco tiene `expanded`: quien quiera el rail expandido en el lugar usa `NavigationRail`, y
para expandir sobre el contenido está el rail modal.

### ModalNavigationRail

Componente cliente aparte (no una prop de `NavigationRail`, que sigue universal) con
`open`/`onClose`/`closeOnScrimClick` como el Dialog, sobre `useModalDialog` (foco atrapado, página
inerte, Escape y scrim, Tab que da la vuelta, salida con `settleAnimations`, foco devuelto), sin
copiar el ciclo modal. Es el `ModalWideNavigationRail` de Compose con `hideOnCollapse = true`: un
`<dialog>` de alto completo contra el borde de inicio (en RTL, el derecho) que entra y sale
deslizándose con el resorte DefaultSpatial (scrim con DefaultEffects); con movimiento reducido, un
fundido. Adentro, un `<nav>` con las partes del rail expandido (`NavigationRailHeader`,
`NavigationRailItem`…), así que comparte destino (`navigation-item.tsx`), `aria-current`, enlaces y
`render`. `surface-container`, radio 16 en las cuatro esquinas (`ModalContainerShape =
CornerLarge`), sin sombra (el Surface del modal no usa `ModalContainerElevation`), ancho del rail
expandido (220, `--mk-navigation-rail-expanded-width` hasta 360) sin pasar de la ventana menos 48,
zonas seguras arriba, abajo y del lado del borde.

- **Cierre al elegir:** `closeOnSelect`, por defecto `true`. En Compose el componente no cierra solo
  (el ejemplo de `hideOnCollapse` lo pide en el `onClick` del destino), pero en la web elegir un
  destino casi siempre es navegar y el rail tiene que dejar ver la página nueva; no depende de
  `defaultPrevented` (el `Link` de un enrutador lo llama) y no cuenta los clics que abren otra
  pestaña ni los destinos con `aria-disabled`. `closeOnSelect={false}` deja el cierre a la app.
- **Foco inicial:** el destino actual (`aria-current`); `data-autofocus` le gana.
- **`ModalNavigationRailClose`:** el icon button cuadrado de 56 del bloque superior con `menu_open`
  (espejado en RTL). Textos por defecto de Compose: diálogo "Navigation rail"
  (`label`), botón "Close rail" (`closeLabel`), en `NavigationRail/strings.ts`.
- **El rail modal no viene de fábrica en NavigationSuite:** la suite es universal y el modal
  necesita estado; la app pone su botón de menú en `NavigationSuiteHeader` y su `ModalNavigationRail`
  con los mismos destinos (datos que se dibujan dos veces, receta en `#navigation-suite`).
- Sin arrastre para cerrar (Compose lo tiene con `hideOnCollapse`): queda como mejora, con
  `computeTarget` y `VelocityTracker` de `BottomSheet/sheet-drag.ts` en el eje horizontal.

### Playground

El menú de páginas en pantallas chicas pasa del Dialog centrado al `ModalNavigationRail`. Los grupos
y el filtro se conservan como contenido de la app dentro del rail (el filtro en el bloque superior;
por grupo, un `role="group"` con su encabezado y `NavigationRailItem` sin icono), sin agrandar el
componente. URLs (`#id`) y foco (a la página actual al abrir, al botón al cerrar) iguales.

## Consecuencias

- La suite depende del CSS del destino de la barra y del bloque superior del rail: un cambio ahí
  cambia la suite. Las pruebas de paridad (barra vertical, horizontal en `auto` y en `bar`, rail)
  fallan si se separan.
- La app ubica la suite (abajo o al inicio) con las mismas media queries, escritas en rem; lo va a
  resolver el scaffold de paneles (ítem 24).
- Sin `align="middle"`, `collapsedLabels` ni rail expandido en la suite: si hacen falta, se suman
  como variables del juego del rail.
- Revisar si: Firefox y los demás motores sostienen container style queries (`@container style()`),
  que quitarían la duplicación de los juegos de la barra; o si una app necesita la suite expandida
  desde 1200 (entonces, un `layout="rail-expanded"` con el CSS del destino del rail).

## Actualización (2026-11-27)

- **Radio solo del lado del contenido** (aprobado por el autor): las esquinas pegadas al borde de
  inicio van en 0 y las del contenido en 16, con esquinas lógicas (en RTL se invierten). Se aparta de
  Compose (`CornerLarge` en las cuatro) porque el rail toca el borde arriba, abajo y al inicio, y con
  radio ahí asomaba el scrim; así queda igual que el SideSheet modal. Anotado en
  `07-jetpack-compose.md`.
- **Arrastrar para cerrar** (aprobado por el autor), como `ModalWideNavigationRail` con
  `hideOnCollapse`: el gesto pasa al rail solo si, pasados 8 px, es horizontal y hacia el borde de
  inicio (uno vertical desplaza los destinos; con mouse, uno hacia el contenido sigue seleccionando
  texto, y en un campo de texto nunca arrastra). Sigue al puntero y al soltar decide con
  `computeTarget` y los umbrales de Compose para el rail: la mitad del ancho
  (`positionalThreshold = distance * 0.5`) o 125 px/s (`AnchoredDraggableMinFlingVelocity`). Cerrar
  se pide a `onClose`; si el padre no cierra, vuelve. La lógica del BottomSheet pasó a
  `src/internal/anchored-drag.ts` (`sheet-drag.ts` la reexporta; el BottomSheet no cambió). Táctil:
  `touch-action: pan-y pinch-zoom` en el diálogo deja el gesto horizontal a los eventos de puntero
  y el vertical al navegador, sin `touchmove` no pasivo (comprobado con toques reales por CDP en
  Chrome contra el playground). Con movimiento reducido, el rail sigue al dedo; al soltar vuelve
  en el acto o se funde donde quedó (`data-released`). Después de un arrastre con mouse, el clic
  que sigue no elige el destino, y se cancela el arrastre nativo del enlace (`dragstart`).
- **Aviso de destinos de más** (aprobado por el autor; diagnóstico del ADR-0028,
  `MK_NAVIGATION_TOO_MANY_DESTINATIONS`): en desarrollo y una vez por componente, `NavigationBar` con
  más de 5, `NavigationSuite` con más de 5 (puede ser una barra; con `layout="rail"`, más de 7) y
  `NavigationRail` contraído con más de 7 (guías de Material: 3 a 5 y 3 a 7); el rail expandido y el
  modal no avisan (se desplazan). El mensaje propone menos destinos, un `ModalNavigationRail` o un
  `Menu`, y los detalles traen `count` y `max`. Solo por arriba: con menos de 3 Material sugiere
  pestañas, pero uno o dos destinos funcionan y no hay arreglo dentro del componente. Se cuenta en el
  render sobre los hijos de React (`src/internal/navigation-count.ts`: directos, arrays, fragmentos y
  envueltos de a uno, como en un `Tooltip`) para no pasar los componentes a cliente; no ve los
  destinos que dibuja otro componente, límite anotado en el JSDoc y en `docs/diagnostics.md`.
- **Límites de destinos documentados y destinos que siempre entran** (decidido con el autor, después
  de comparar con Material Components Android, que lanza un error con 6 en la barra y 8 en el rail
  contraído; con Compose `NavigationBar`, que reparte con `weight(1f)` sin ancho mínimo y nunca
  desborda; y con MUI, que desborda):

  | Componente y presentación | Compacta (< 600) | Mediana (600–839) | Ancha (≥ 840) |
  |---|---|---|---|
  | `NavigationBar` | 5 | 5 | 5 |
  | `NavigationSuite` (`auto` o `bar`) | 5 | 5 | 5 |
  | `NavigationSuite layout="rail"` | 7 | 7 | 7 |
  | `NavigationRail` contraído | 7 | 7 | 7 |
  | `NavigationRail` expandido, `ModalNavigationRail` | sin límite (se desplaza) | ídem | ídem |

  El límite no cambia con la ventana a propósito: los mismos destinos tienen que servir cuando la
  ventana se achica. Siguen siendo avisos (`mkWarn`, solo en desarrollo): ni error ni destinos
  ocultos. Está en el JSDoc de cada componente, en `docs/diagnostics.md`
  (`MK_NAVIGATION_TOO_MANY_DESTINATIONS`, con la tabla), en una nota en cada página del playground y
  en `CLAUDE.md`.
- **La barra ya no desborda.** La auditoría medida (`src/test/navigation-fit.test.tsx`: barra
  vertical y horizontal, rail contraído y expandido, la suite en las tres presentaciones y el rail
  modal, con 1 a 8 destinos, a 320, 360, 600, 840 y 1300 de ancho y 400 de alto) encontró que la
  barra (y la suite como barra) desbordaba la página con 6 destinos a 320 o 7 a 360: el destino tenía
  48 de ancho mínimo y una grilla con pistas fijas (56 del indicador en la vertical, 60 más la
  etiqueta en la horizontal), así que el indicador salía del destino y tapaba al vecino. Ahora los
  rellenos del indicador y la separación son `minmax(0, …)` (ceden antes de salirse) y el mínimo del
  destino es 24 × 48: 24 de ancho es el área táctil mínima de WCAG 2.5.8 (nivel AA, 24 × 24 px CSS);
  el alto sigue en 48 o más. Con esto la barra reparte el ancho como Compose y entra hasta
  ⌊ancho / 24⌋ destinos (13 a 320), muy por arriba del límite que avisa. El rail (contraído y
  expandido) y el modal no tenían desbordes: las etiquetas largas ya se recortaban y la separación
  era la del kit (4 contraído, 0 expandido). Con pocos destinos, la barra los reparte en partes
  iguales, como Compose; no hay separaciones raras porque los destinos están pegados.
- **Sin señal de "hay más" en el rail que se desplaza.** Material no la define; el rail docked no tiene
  fondo, así que la sombra con `background-attachment: local` (que necesita un fondo que la tape) no
  sirve, y una máscara atada a `scroll()` quedaría como mejora progresiva sin verificar en Firefox
  estable. El caso es raro: con el límite de 7, el rail contraído entra en unos 600 px de alto (con
  el bloque superior, unos 750); el foco con Tab desplaza hasta cada destino; y el último destino a
  medias en el borde ya muestra que sigue. Se revisa si un uso real lo pide.
- **Sin "Más"**: un destino "Más" que abra el resto no es un patrón de Material (es de iOS); el resto va
  en un `ModalNavigationRail` o en un `Menu`. Descartado por ahora (plan).
- Actualización (2026-11-28, ítem 30 del plan, [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)): Los destinos de `NavigationBar`, `NavigationRail` y `NavigationSuite` pasan de `active` a `current` (`src/internal/navigation-item.tsx`). `onClose` del `ModalNavigationRail` recibe el motivo (`ModalNavigationRailCloseReason`: `select`, `close-button`, `drag`, `escape`, `scrim`, `native`).

## Actualización (2026-11-29, ítem 24d del plan): `NavigationRailSection`

Contexto: el rail expandido y el `ModalNavigationRail` no tienen límite de destinos (ver arriba), así que una
app con muchos (el menú de páginas del sitio, con unas 40) quiere agruparlos y nombrar los grupos. Ni el kit
ni Compose definen secciones en el rail (`docs/research/07-jetpack-compose.md` § NavigationRail › Secciones
del rail); la única medida de Material es el Navigation Drawer obsoleto del kit
(`docs/research/05-medidas.md` § Navigation rail › Secciones).

Decisión (API acordada con el autor el 2026-11-29):

- **Partes, no una prop `label`:** `NavigationRailSection` (el grupo) y `NavigationRailSectionLabel` (su
  título), como los grupos del Menu, el Select y el Search (ADR-0039): el título es una parte sobre la base
  interna común `src/internal/group-label.tsx` (`GroupLabel`, `useGroupLabel`), con su clase propia
  (`mk-group-label mk-navigation-rail-section-label`) y su comprobación de contexto (fuera de una sección,
  `MK_PART_OUTSIDE_PARENT`). Una sección sin título vale (un grupo solo visual).
- **Marcado:** el rail no tiene semántica de lista (los destinos son hijos directos del `<nav>`), así que la
  sección es un `<div role="group" aria-labelledby>` y el título el `<div>` de la base (sin `as`). Sin
  título ni `aria-label`/`aria-labelledby` propio, la sección no lleva rol (un grupo sin nombre solo agrega
  ruido al lector). No es una parada de Tab: el orden de foco y `current` no cambian.
- **Cliente, con el rail universal:** la sección y su título comparten el id por contexto, así que son
  `'use client'` (en `NavigationRailSection.tsx`); `NavigationRail`, sus destinos y el bloque superior siguen
  universales. Desde un Server Component la sección es un límite cliente y los destinos que recibe como hijos
  se siguen dibujando en el servidor. Se evaluó una sección universal (buscar el título entre los hijos y
  darle un id con `useId`, sin registro ni contexto): no podía avisar de un título suelto (el aviso necesita
  contexto) y dejaba sin nombre una sección cuyo título dibuja un componente propio. Para no perder lo bueno
  de esa idea, la base acepta una pista opcional (`useGroupLabel(own, initialLabel)`): la sección busca su
  título entre los hijos directos y los fragmentos y arranca con ese id, así el HTML del servidor ya sale con
  `aria-labelledby` (sin la pista, el registro corre en un efecto y el HTML del servidor salía sin nombre hasta
  hidratar); el registro manda después de montar. Menu, Select y Search no la pasan.
- **Título más chico y en Tertiary, no el del kit** (decidido con el autor el 2026-11-29, después de ver las
  tres variantes en el rail modal del sitio). El drawer del kit y Compose (`NavigationDrawerTokens`:
  `HeadlineFont` Title Small, `HeadlineColor` On Surface Variant) le dan al título el mismo tamaño, peso y
  color que a la etiqueta de los destinos (Title Small y Label Large valen 14/20, 500): sin iconos, como en el
  sitio, se leía como un destino más. Las librerías web que resuelven esto achican el título (Primer
  `NavList` `GroupHeading` y Fluent v9 `NavSectionHeader`: 12 px semibold; MUI `ListSubheader`: 14 px con
  `color="primary"` como opción). Label Medium (12/16, 500) es esa medida en la escala de Material, y
  Tertiary lo separa del destino actual, que usa Secondary Container. El contraste (4,5:1 sobre surface y
  surface-container) se prueba en las 24 combinaciones de paleta, tema y contraste. El peso es el de Label
  Medium Emphasized de la escala Expressive (`--md-sys-typescale-label-medium-weight-emphasized`, 600, el
  semibold de Primer y Fluent): el autor lo pidió después de ver 500, 600 y 700 en el sitio.
  - Tradeoff accepted: conflicto con el kit y con Compose en tipografía y color del título.
  - Revisit if: Material publica secciones para el rail expandido con otra medida.
- **El divisor lo pone el componente**, como un borde de un pseudoelemento (el componente no conoce a sus
  hermanos): entre una sección y el destino o la sección de al lado, nunca junto a `NavigationRailHeader` ni
  en los extremos.
- **Medidas** (el drawer llevado al rail): título de 56 con relleno 20, **Label Medium Emphasized (600) en Tertiary**, con el texto donde empieza el contenido de
  los destinos (36 del borde: 20 del destino + 16 de su relleno; en el drawer, 12 + 16); divisor de 1 en
  Outline Variant con 36 de sangría a cada lado y sin separación.
- **Rail contraído** (decisión propia): el título no se ve (alto 0, sigue en el árbol de accesibilidad y
  nombra el grupo) y el divisor queda del ancho de los indicadores (56) con 4 arriba y abajo, la separación
  entre destinos; al expandir, el título crece con el resorte espacial y aparece en la segunda mitad, como las
  etiquetas ocultas del contraído.
- **Aviso de destinos:** el del rail contraído (`MK_NAVIGATION_TOO_MANY_DESTINATIONS`) cuenta también los
  destinos de adentro de las secciones (`countDestinations` recorre los contenedores que se le pasan).
- **`NavigationSuite` no las usa:** 5 o 7 destinos no necesitan grupos y en una ventana compacta es una barra.

Consecuencias: el menú de páginas del sitio (`playground/PageNav.tsx`, rail modal) usa las secciones y pierde
el título y el `Divider` armados a mano (`.pg-nav-rail-group`, `.pg-nav-rail-divider`); el panel lateral
ancho sigue siendo una `List` por grupo (no es un rail). La medida sale de un componente obsoleto del kit: se
revisa si Material publica secciones para el rail expandido.
- Actualización (2026-11-30, M5 de mk-mail, `0.2.0`): **`NavigationSuite labels="hidden"`** (tipo
  `NavigationSuiteLabels`, `visible` por defecto), el equivalente de `NavigationRail collapsedLabels="hidden"` en
  la suite (Reply muestra solo iconos). Compose no tiene un `alwaysShowLabel` en la API nueva (queda en la vieja,
  `NavigationSuiteScope.item`): un `NavigationSuiteItem` sin `label` es de solo icono (`NavigationSuiteScaffold.kt`,
  commit `85f242ae80`). Medidas: el rail, el destino sin etiqueta del kit (indicador 56 × 56, radio 28, relleno 4; el
  mismo de `collapsedLabels="hidden"`); la barra, el de Compose (`NavigationItem.kt`: con `label == null`,
  `TopIconOrIconOnlyMeasurePolicy` con `noLabelCentered`; `ShortNavigationBar.kt`: sin relleno de destino): el
  indicador vertical de 56 × 32 centrado en los 64, **también en la barra de una ventana baja** (sin etiqueta no hay
  destino horizontal). El kit no tiene barra sin etiqueta. La etiqueta queda en el DOM con el patrón de
  `VisuallyHidden` (ADR-0046): sigue siendo el nombre del destino (en el rail, `NavigationRail` la deja transparente
  porque se expande; la suite no). Los juegos de variables de la barra sin etiqueta pesan (0,3,0) y ganan a los de la
  barra horizontal sin depender del orden. `NavigationBar` y `ModalNavigationRail` no cambian (el hallazgo es de la
  suite; queda como pregunta). Pruebas: 5 en `NavigationSuite.test.tsx` (el rail mide como el `NavigationRail` sin
  etiquetas; la barra compact, la baja y `layout="bar"` a 400 y 900; los nombres accesibles; el HTML del servidor),
  falsificadas quitando el juego de la barra de `auto` (fallan 2).
- Actualización (2026-11-30, M6 y M14 de mk-mail): lo que flota con la suite (su forma en `:root`, la parte
  `NavigationSuiteBarFab` y el snackbar encima) se decidió en el [ADR-0045](0045-lo-que-flota-con-la-navigation-suite-forma-en-root-fab-de-la-barra-y-snackbar-encima.md).
  `NavigationSuiteHeader` sigue siendo solo del rail; el JSDoc ya no dice que Compose no pone la acción con la barra
  (sí la pone, encima, y eso es `NavigationSuiteBarFab`).
- Actualización (2026-11-30, M16 del plan, hallado por mk-mail, para la 0.2.0): **la suite se puede ocultar.** En un
  teléfono, dentro de una conversación, la barra quedaba debajo del composer y dejaba unos 200 px para los mensajes
  (390 × 500; menos con el teclado abierto). Compose tiene dos mecanismos (`NavigationSuiteScaffold.kt`, commit
  `85f242ae80` del 2026-11-05): el tipo `NavigationSuiteType.None` (no dibuja nada, sin animación) y el estado
  `NavigationSuiteScaffoldValue.Hidden` (`state.hide()`/`show()`, imperativo, que desliza la navegación con el resorte
  DefaultSpatial y le devuelve los insets al contenido cuando termina).
  - API: `layout="none"` (el tipo None, en toda ventana: una tarea a pantalla completa) y `compactLayout="none"`
    (`NavigationSuiteCompactLayout`: `bar`, por defecto, o `none`), que con `layout="auto"` oculta la suite solo donde
    `auto` elegiría la barra (menos de 600 de ancho o de 480 de alto) y deja el rail en las demás. Es lo que una app de
    Compose escribe a mano (`if (compacta && enConversación) None else …`); en la web, con la media query, sigue
    siendo universal y sin JavaScript (el HTML del servidor no cambia al hidratar). Con otra `layout`, `compactLayout`
    no hace nada y no llega al DOM.
  - Descartados: la prop nativa `hidden` (ya la trae `HTMLAttributes`; usarla con otro sentido confunde, y hoy el
    `display: flex` de la suite le gana al `[hidden]` del navegador: anotado como pregunta abierta); el estado animado
    de Compose (pide una API imperativa y animar la pista de la grilla del `PaneScaffold`; la suite es universal);
    ocultar solo con CSS de la app (repetiría las media queries que el ADR-0045 evita).
  - Comportamiento: `display: none`, así que el landmark, los destinos y el FAB de la barra salen del árbol de
    accesibilidad, del Tab y de la grilla; sin transición (como el tipo None; igual con movimiento reducido). Si el foco
    estaba en un destino al ocultarse, el navegador lo suelta en la página: la app lo lleva al título de la pantalla
    nueva, como en toda navegación (JSDoc y página). `:root` pasa a `--mk-navigation-suite-layout: none` y
    `--mk-navigation-suite-bottom-inset: 0px` (actualización del ADR-0045), y el `PaneScaffold` arma los paneles como
    sin suite: sin columna del rail y con la zona segura de abajo de vuelta en los paneles.
  - Pruebas: `NavigationSuiteHidden.test.tsx` (13: `none` a 400 × 800, 800 × 400, 900 × 800 y 1300 × 900 contra el
    panel sin suite, el FAB, el snackbar a 12 de la ventana, el HTML del servidor; `compactLayout` en las dos ventanas
    compactas, el rail a 900, el cambio de ventana sin JavaScript, sin efecto con `rail`, el servidor); 8 fallaban
    antes del cambio.
  - Revisit if: una app necesita la animación de Compose (`hide()`/`show()`); o el teclado en pantalla se puede
    consultar desde CSS en los tres motores (ocultar solo con el teclado abierto).
- Actualización (2026-11-30, tanda 3 del 0.2.0, extras de la tanda 1):
  - **`NavigationBar labels="hidden"`** (`NavigationBarLabels`: `visible` por defecto, sin atributo, o `hidden`, con
    `data-labels`): solo iconos, por coherencia con `NavigationSuite labels="hidden"` (M5) y `NavigationRail
    collapsedLabels="hidden"`. Mismo destino que la barra de la suite sin etiquetas: el indicador vertical de 56 × 32
    centrado en los 64 (Compose, `ShortNavigationBarItem` con `label == null`, `NavigationItem.kt`
    `noLabelCentered`), en las dos disposiciones (`layout="horizontal"` sin etiqueta no tiene destino horizontal). La
    etiqueta queda en el DOM, oculta a la vista como `VisuallyHidden`, y es el nombre accesible. El kit no trae barra
    sin etiqueta. Pruebas: 3 en `NavigationBar.test.tsx` (las 3 fallaban antes), un caso en
    `navigation-fit.test.tsx` (1 a 8 destinos, 320 a 1300, sin desbordes) y la galería de axe.
  - **El atributo nativo `hidden` en la `NavigationSuite`** oculta como `layout="none"`, con cualquier `layout`: el
    `display: flex` de la base le ganaba al `[hidden] { display: none }` de la hoja del navegador (que está fuera de
    las capas y pierde contra cualquier regla de autor), así que la suite seguía a la vista y su forma en `:root`.
    Ahora `.mk-navigation-suite[hidden] { display: none }`, `:root` con `none` y `0px` (ADR-0045) y el
    `PaneScaffold` como sin suite. 4 pruebas en `NavigationSuiteHidden.test.tsx` (`auto` a 400 y 900, `bar`, `rail`;
    fallaban las 4). El mismo problema existe en cualquier componente de matekit que fije `display` en su raíz (casi
    todos); no se generaliza acá.
