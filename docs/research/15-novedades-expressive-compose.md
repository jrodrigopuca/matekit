# Novedades de Material 3 Expressive en Jetpack Compose y qué tomar en matekit

Revisión del 2026-11-29. Punto de partida: la charla del equipo de Material Android "Build beautiful,
premium, adaptive apps with Material" (YouTube `zRBi6oBtpoo`, canal Android Developers; título leído
con el oEmbed de YouTube) y el resumen que pasó el autor. **La charla no se usó como fuente**: cada
dato de abajo sale del código de `androidx/androidx` (rama `androidx-main`, leído con `gh api`) o de
`material-components/material-components-android`. Lo que el resumen dice y no apareció en el código
está marcado.

Versiones en `libraryversions.toml` al leer: Material 3 `1.6.0-alpha02`, Material 3 Adaptive
`1.4.0-alpha03`, Navigation 3 `1.3.0-alpha06`. Rutas relativas a
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/` salvo que se diga otra
cosa.

## Respuesta corta

1. **Menú con grupos, etiqueta de sección y texto de apoyo** (prioridad alta, riesgo bajo a medio). Es
   lo único del "paquete de expansión" que matekit no tiene y que el kit ya dibuja (etiqueta de sección
   de 32, `05-medidas.md` § Menu). Compose lo trae con `DropdownMenuPopup`, `DropdownMenuGroup`,
   `MenuDefaults.DropdownMenuGroupLabel` y `supportingText` en el `DropdownMenuItem` Expressive. El Select
   ya tiene la etiqueta de grupo (`SelectGroup`): se reutiliza. Ítem nuevo del plan.
2. **Cambiar el plan del time picker de la Tanda E** (prioridad alta como decisión, riesgo medio). Compose
   tiene ahora tres modos: esfera (`Picker`), texto (`Input`) y **rueda** (`Scroll`, `TimeScroll` sobre un
   componente nuevo y genérico, `ScrollField`). Propuesta: separar el ítem 28 en date picker y time picker,
   y hacer el time picker con texto y rueda primero; la esfera, después y solo si se pide. `ScrollField`
   como molécula propia (rol `spinbutton`), que también sirve para años o unidades.
3. **Submenús** (prioridad media, riesgo medio a alto). Compose los muestra con un `DropdownMenuPopup`
   anidado a la derecha (`MenuAnchorPosition.End`); el kit tiene el estado "Active (submenú abierto)".
   Va después del punto 1 y con su propio ADR (teclado APG con flechas a los lados, popovers anidados).
4. **Estado arrastrado de la List con estilo** (prioridad baja, riesgo bajo). Compose define forma
   (Corner Large), elevación (Level 4) y colores (Tertiary Container) del elemento arrastrado; matekit
   deja `[data-dragged]` abierto pero sin estilo. Darle estilo permite que una librería de arrastre de la
   app se vea como Material sin que matekit implemente el arrastre.
5. **No adoptar**: la Styles API (en web ya está resuelta con variables `--mk-*`, `@layer` y atributos
   `data-*`, y en Compose está en pleno rediseño: Material 3 la sacó de sus componentes el 2026-11-11) ni
   Navigation 3 (es el enrutador de Android). De Navigation 3 solo valen dos ideas chicas para 24a/24c.
   Search y Lists ya están cubiertos: matekit se escribió sobre los mismos commits.

## Tabla por punto

| Punto | Qué agregó Compose | Archivo y commit | matekit hoy | Hueco | Recomendación | Prioridad |
|---|---|---|---|---|---|---|
| Compose primero | MDC-Android (Views) en modo mantenimiento: "no more planned feature releases for Views". La última versión es 1.14.0 (2026-05-13), que trajo los estilos Expressive a Views | `material-components-android` `README.md` (`46daa1536b`, 2026-05-19) y la nota de la versión `1.14.0` | Compose ya es la segunda fuente (ADR-0004); MDC se usó como tercera para FAB | Ninguno | Nada que cambiar. MDC queda como tercera fuente histórica, sin novedades por venir | — |
| Lists | `ListItem` y `SegmentedListItem` Expressive en cuatro formas (sin interacción, clic, selección única, selección múltiple), `onLongClick`, formas por estado, `elevation` con `draggedElevation`, alineación automática (centrada en los cortos, arriba en los altos) | `ListItem.kt` (`a4587705ec`, 2026-11-20), `ListItemDefaults.kt` (`d70f2bdb44`, 2026-11-19), `tokens/ListTokens.kt`, `ReorderListTokens.kt`, `RevealListTokens.kt` (`76990c62ac`, 2026-11-24) | Cubierto (ítem 14, ADR-0018), leído sobre **los mismos commits** (`07-jetpack-compose.md` § List): estándar y segmentada, partes, acción, selección, acordeón, forma por estado | Estado arrastrado sin estilo; alineación explícita (`align="top"`); sin pulsación larga; sin acciones al deslizar | Estilo de `[data-dragged]` (punto 4). Lo demás no: ver detalles | Baja |
| Search | `AppBarWithSearch` (barra de búsqueda como barra superior, con `navigationIcon` y `actions`), `TopSearchBar`, vistas expandidas docked y a pantalla completa, `SearchBarScrollBehavior` (`enterAlways`) | `SearchBar.kt` (`76990c62ac`, 2026-11-24) | Cubierto (ítem 21, ADR-0026), leído sobre **el mismo commit**: `Search` como hijo directo de `TopAppBar` entre `TopAppBarLeading` y `TopAppBarActions` (`playground/examples/search/InTopAppBar.tsx`), colores al desplazar y `enter-always` del `TopAppBar` | Ninguno de API. El resumen habla de "slots dedicados"; en matekit son las partes del `TopAppBar` | Nada | — |
| Menus | `DropdownMenuPopup` (capa sin contenedor), `DropdownMenuGroup` (cada grupo es una superficie, separados 2), formas por posición del grupo y del elemento, forma del grupo que cambia con el hover, `DropdownMenuGroupLabel` (32 de alto, Label Large), `supportingText` (Body Medium), `DropdownMenuItemTrailingLabel` (atajo de teclado), `SelectableDropdownMenuItem` y `CheckableDropdownMenuItem`, submenús | `Menu.kt` (`23acf55b06`, 2026-10-19), `MenuDefaults.kt` (`63794cfe9e`, 2026-08-31), `tokens/SegmentedMenuTokens.kt` (`76990c62ac`), `samples/…/MenuSamples.kt` (`GroupedMenuSample`, `MenuWithCascadingMenusSample`) | Parcial: un solo contenedor, `MenuItem` con `type` `item`/`radio`/`checkbox`, `MenuItemLeading`, `MenuItemTrailing` (sirve para el atajo), `MenuDivider`, Standard y Vibrant | Sin grupos ni etiqueta de sección, sin texto de apoyo, sin submenús, sin formas por posición | Grupos, etiqueta y apoyo (punto 1); submenús aparte (punto 3) | Alta (grupos), media (submenús) |
| Time picker | Modo `Scroll`: `TimeScroll` (dos `ScrollField`, horas y minutos) y `VibrantTimePickerDialog`; `ScrollField` genérico (rueda infinita, flechas arriba y abajo, valor anunciado); colores `vibrantColors()` para `TimePicker`, `TimeInput` y `TimeScroll` | `ScrollField.kt` (creado en `4f86826719`, 2026-04-10; último `a7db202ce7`, 2026-10-23), `TimePicker.kt` (`5e7904ae97`, 2026-11-19; modo rueda en `ab1c0f3800`, 2026-06-30), `TimePickerDialog.kt` (`184bf5683b`, 2026-09-28) | Sin hacer: Tanda E, ítem 28, "riesgo alto; se planifica en detalle cuando lleguemos" | Todo; el plan solo nombra `TimePickerTokens.kt` | Partir el ítem 28 y empezar el time picker por texto y rueda (punto 2) | Alta (decisión), media (trabajo) |
| Styles API | API experimental de `foundation` para estilos por estado (presionado, hover, foco), animados, que se pasan como parámetro. En rediseño: `Style` y `styleable()` obsoletos a favor de `CommonStyle` y `StyleResolver`. Material 3 **quitó** sus componentes `Styleable*` (Card, Checkbox, RadioButton, SearchBar, ShortNavigationBar, WideNavigationRail) y conserva solo fábricas internas | `compose/foundation/foundation/src/commonMain/…/foundation/style/` (`6a790e0034`, 2026-10-21, "Deprecate the `styleable()` based API"; `1d736a3fe9`, 2026-10-28); en Material 3, `de12189a63` (2026-11-11, "Remove ComponentProperties and Styleable components") y `style/StylePropertyFactories.kt` (`1b7c5a051a`, 2026-11-14), todo `internal` | Personalización por variables `--mk-*` (45 en `src/`), clases `mk-*` estables, `@layer` (un estilo de la app fuera de capa gana siempre) y estados en `data-*` (ADR-0005) | Ninguno real: lo que la Styles API busca en Compose (cambiar un componente más allá de sus parámetros, también por estado) en web ya lo da la cascada | No adoptar. A lo sumo, documentar en la guía Theming cómo cambiar un estado (`:hover`, `[data-selected]`) desde la app | — |
| Adaptive y Navigation 3 | `ListDetailSceneStrategy` y `SupportingPaneSceneStrategy`: escenas de Navigation 3 que arman los scaffolds de paneles a partir de la pila de destinos (metadatos `listPane`, `detailPane`, `extraPane`), con `detailPlaceholder`, `BackNavigationBehavior`, divisor arrastrable (`paneExpansionDragHandle`), `preferredPaneSize` por destino y animación por metadatos | `compose/material3/adaptive/adaptive-navigation3/…/navigation3/ListDetailSceneStrategy.kt` (cambios de API: `0a51b44179`, 2026-01-27, divisor; `916520a405` y `4d48f64994`, 2026-01-29, tamaño y animación; `1fa955064d`, 2026-03-10); el módulo pasó a rc01 en `4c9a3bce14` (2026-05-28); `adaptive-navigation/…/BackNavigationBehavior.kt` | `PaneScaffold` (ADR-0030) y `NavigationSuite` (ADR-0029); `11-disposicion-adaptable-compose.md` § Qué no traer ya dejó afuera las escenas de Navigation 3 y el historial | La pila de destinos es del enrutador de la app; quedan dos ideas: un panel de detalle vacío y el ancho preferido de un panel | No adoptar Navigation 3. Sumar a 24a una receta de "detalle vacío" y evaluar en 24c una variable pública del ancho del panel | Baja |

## Detalles

### Menús (punto 1 y 3)

Lo que hay en el código (`Menu.kt`, `MenuDefaults.kt`, `SegmentedMenuTokens.kt`):

- **Capa y grupos.** `DropdownMenuPopup` es solo la capa: posición, animación (escala 0,8 → 1 con
  FastSpatial y opacidad con FastEffects, como el menú que matekit ya tiene) y una columna sin fondo. Cada
  `DropdownMenuGroup` es una superficie propia, con `MenuDefaults.groupStandardContainerColor`
  (`StandardMenuTokens.ContainerColor`) o `groupVibrantContainerColor` (`VibrantMenuTokens.ContainerColor`),
  relleno vertical de 2 y sombra del menú. Entre grupos, `MenuDefaults.GroupSpacing` = 2
  (`SegmentedGap`).
- **Formas por posición.** `MenuDefaults.groupShape(index, count)`: el primero Large arriba y Small abajo,
  los del medio Small (`GroupShape`), el último al revés, uno solo Large (`ContainerShape`). Dentro del
  grupo, `itemShape(index, count)`: el primero Medium arriba y Extra Small abajo, los del medio Extra
  Small, el último al revés; seleccionado Medium. Es el "grupo conectado" que matekit ya resuelve con
  `Group` (ADR-0017): las esquinas exteriores grandes y las interiores chicas.
- **Hover del grupo.** `MenuGroupShapes(shape, inactiveShape)`: un grupo que ya tuvo el puntero y lo perdió
  pasa a `inactiveShape` (`InactiveContainerShape` = Small), con FastSpatial. En el ejemplo
  `GroupedMenuSample` todos los grupos comparten la misma fuente de interacción. Es un detalle de
  movimiento; se puede dejar para después.
- **Etiqueta de sección.** `DropdownMenuGroupLabel`: Label Large, 32 de alto mínimo, relleno 12 al inicio y
  4 al final. El kit da 32 de alto, relleno interior 6, 12, 0, 12 y On Surface Variant (`05-medidas.md`
  § Menu). El ejemplo de Compose pone un divisor después de la etiqueta, con
  `HorizontalDividerPadding` = 12 a los lados y 2 arriba y abajo.
- **Texto de apoyo y atajo.** `supportingText` en el `DropdownMenuItem` Expressive y en los seleccionables
  (`SegmentedMenuTokens.ItemSupportingTextFont` = Body Medium, el elemento suma 2 arriba y abajo
  con apoyo); `DropdownMenuItemTrailingLabel` en Label Large para el atajo de teclado.
- **Submenús.** `MenuWithCascadingMenusSample`: dentro de un elemento, otro `DropdownMenuPopup` con
  `rememberDropdownMenuPopupPositionProvider(MenuAnchorPosition.End)`, abierto si el elemento está marcado
  **o con el puntero encima**. No se leyó el teclado del ejemplo.
- **Sin rastro en el código:** el resumen habla de "interactive feedback". Lo único nuevo de ese tipo es el
  cambio de forma del grupo con el hover; las capas de estado y la onda ya estaban.

Qué falta en matekit (`src/organisms/Menu/`): `MenuContent` es un solo contenedor con radio Large; no hay
`MenuGroup` ni etiqueta, `MenuItem` no tiene texto de apoyo y no hay submenús. `MenuItemTrailing` ya
sirve para el atajo.

Propuesta para el ítem nuevo (se decide con el autor al planificarlo):

- `MenuGroup` (`role="group"`, nombre por su etiqueta, como `SelectGroup` del ADR-0036) y `MenuGroupLabel`.
  Con grupos, `MenuContent` deja de pintar su fondo y cada grupo es la superficie, con las esquinas por
  posición resueltas con CSS (`:first-child`, `:last-child`, `:only-child`), sin pasar índices como
  Compose. La búsqueda por letra y las flechas recorren todos los elementos, como hoy.
- `MenuItemSupporting` como parte (ADR-0002), con el mismo patrón que `ListItemSupporting`.
- **Conflicto que hay que anotar en `07-jetpack-compose.md` § Menu:** ahí quedó "Radio del último
  elemento: sin aplicar". Compose ahora tiene las formas por posición como API pública (`itemShape`) y el
  kit dice "el último elemento lleva radio 16 abajo". Con grupos, conviene revisarlo contra el kit.
- Submenús en otro ítem, con ADR: APG "Menu and Menubar" (Flecha derecha abre y entra, Flecha izquierda
  y Escape cierran el submenú y vuelven al elemento padre, `aria-haspopup` y `aria-expanded` en el
  elemento), un popover anidado anclado al elemento con la posición de ADR-0007 (y su respaldo en
  JavaScript), abrir con el puntero después de una demora, y el estado "Active" del kit. El riesgo está en
  el foco entre dos popovers y en la vuelta al cerrar todo, no en el dibujo.

### Time picker (punto 2): qué cambia en la Tanda E

Lo que hay en el código:

- `TimePickerDisplayMode` (`TimePickerDialog.kt`) tiene `Picker` (la esfera), `Input` (los campos) y
  `Scroll`, que el KDoc define como "vertical scroll wheels (e.g. [ScrollField])".
- `TimeScroll(state, shapes, …)` y una variante con `toggle` para cambiar de modo, con colores
  `TimePickerDefaults.vibrantColors()` por defecto; `VibrantTimePickerDialog` con
  `TimePickerDialogDefaults.vibrantShape` (Corner Extra Large) y `vibrantContainerColor` (Surface
  Container). La implementación (`TimeScrollImpl`) arma dos `ScrollField`: 24 o 12 horas y 60 minutos, con
  el estado compartido con los otros modos (`TimePickerState`).
- `ScrollField(state, contentDescription, …, field)`: una rueda sobre un `VerticalPager` que da vueltas
  sin fin (100 000 páginas), se acomoda al centro, 120 de alto (`ScrollFieldHeight`), elementos de 52
  (`ItemHeight`, interno), forma Large, fondo Surface Container Lowest, valores en Outline y el elegido en
  On Surface, de Display Medium a Display Large Emphasized con FastSpatial. Flechas arriba y abajo mueven
  de a uno; para el lector, un rango con `stateDescription` y `setProgress`. El KDoc pide que
  `contentDescription` diga el rango porque la rueda no tiene bordes.

Qué cambia en el plan (ítem 28, hoy "Date y time pickers" juntos y de riesgo alto):

- **Separar el time picker del date picker.** No comparten casi nada (el date picker es la grilla APG y el
  calendario con `Intl`; el time picker son campos o ruedas) y el time picker, con la rueda, ya no es el
  más difícil de los dos.
- **Orden dentro del time picker:** 1) `Input` (dos campos y AM/PM: lo más accesible y lo que ya sabe
  hacer el TextField); 2) `Scroll` sobre una molécula `ScrollField`; 3) la esfera, solo si un proyecto la
  pide (arrastre en círculo, teclado propio y anuncio: lo más caro en web).
- **`ScrollField` en web:** `role="spinbutton"` con `aria-valuenow`, `aria-valuetext`, `aria-valuemin` y
  `aria-valuemax` (APG "Spinbutton": flechas, Re Pág/Av Pág, Inicio y Fin), y la rueda con
  `scroll-snap-type: y mandatory` en un contenedor que se desplaza. La vuelta sin fin es lo que cuesta: o
  se repite la lista y se recoloca al terminar de desplazar, o se acepta una rueda con bordes y se
  documenta la diferencia. Hace falta una sonda en los tres motores antes del ADR (`scrollend`, el
  acomodo con el puntero y con la rueda del mouse, y cómo lo anuncian VoiceOver y NVDA).
- **Contraste:** los valores no elegidos en Outline sobre Surface Container Lowest pasan por la regla de
  ADR-0008 (Outline está permitido sobre superficies), pero hay que medirlos en `contrast.test.tsx`.
- **Antes de planificarlo:** abrir la página "Date & time pickers" del kit (sigue sin extraer, ver
  `README.md` § Pendiente de recolectar) y comprobar si dibuja la rueda y el diálogo Vibrant. Si el kit no
  los trae, la regla de ADR-0004 dice que Compose sirve "para lo que el kit no trae": se puede hacer, pero
  anotándolo.

### Lists (punto 4)

matekit escribió la List sobre los mismos commits que hoy están en `androidx-main` (`ListItem.kt`
`a4587705ec` y `ListItemDefaults.kt` `d70f2bdb44`; ver `07-jetpack-compose.md` § List), así que lo que el
resumen llama "listas evolucionadas" ya está: variantes estándar y segmentada, más interacción (acción,
selección única y múltiple, acordeón) y forma por estado. Lo que queda:

- **Arrastrado.** `ListItemDefaults.colors()` toma el color del elemento arrastrado de
  `ReorderListTokens` (fondo Tertiary Container, contenido On Tertiary Container), la forma de
  `ReorderListTokens.ItemShape` (Corner Large) y la elevación de `ListTokens.ItemDraggedContainerElevation`
  (Level 4). Ojo: `ListTokens.ItemDraggedLabelTextColor` dice On Surface, pero el componente no lo usa
  (usa `ReorderListTokens`); seguir al componente. Propuesta: estilo para `.mk-list-item[data-dragged]`
  con esos valores y una receta en el sitio con una librería de arrastre de la app. matekit no hace el
  arrastre.
- **Alineación automática.** Compose centra si el alto disponible del contenido es menor que
  `(88 + 72) / 2 − 10 − 10` = 60 y alinea arriba si no (`ListItemVerticalAlignment`). En CSS una regla
  no puede depender del alto final del elemento sin medirlo en el cliente, y la List es universal
  (ADR-0018). Se mantiene `align="top"` explícito.
- **Pulsación larga** (`onLongClick`): en web no es un gesto estándar y choca con la selección de texto y
  el menú contextual del sistema. No se adopta; el equivalente es un `Menu` en el elemento.
- **Deslizar para ver acciones:** `RevealListTokens.kt` existe en los tokens (botones Primary y Secondary
  Container, Corner Large), pero **ningún componente de Material 3 lo usa** (búsqueda de código en
  `androidx/androidx`: el archivo de tokens es el único que lo nombra). No hay qué copiar.
- **Hallazgo aparte, no del resumen:** `PrecisionPointer.kt` cambia rellenos de List, Menu, Button y otros
  cuando hay un puntero preciso (mouse). Está detrás de una bandera apagada por defecto
  (`ComposeMaterial3Flags.isPrecisionPointerComponentSizingEnabled`) y no achica: la List pasa de 10 a 12
  arriba y abajo. Es el equivalente de `@media (pointer: fine)`. No se adopta hasta que sea estable y el
  kit lo muestre.

### Search

Nada nuevo desde el ítem 21. `AppBarWithSearch` (`navigationIcon` antes de la barra y `actions` después)
es lo que matekit arma con `TopAppBarLeading`, `Search` y `TopAppBarActions`; `SearchBarScrollBehavior`
con `enterAlways` es el `scrollBehavior="enter-always"` del `TopAppBar`, que Search ya sigue
(`search.css`, respaldo y `enter-always`). Las diferencias con el kit ya están en
`07-jetpack-compose.md` § Search. El último cambio funcional de `SearchBar.kt` antes de ese commit fue
justamente sacar sus componentes `Styleable*` (`de12189a63`).

### Styles API

En Compose, un componente se personaliza con sus parámetros (`colors`, `shapes`) y con `Modifier`. La
Styles API (`androidx.compose.foundation.style`, `@ExperimentalFoundationStyleApi`) suma un objeto de
estilo que lee el estado del componente (presionado, hover, foco o uno propio), anima los cambios solo y
se pasa como parámetro. El KDoc de `Style.kt` dice que el tipo `Style` "will be removed before the Styles
API is stable" y que es transitorio desde "the experimental 1.11 version of this API"; el reemplazo es
`CommonStyle` con un `StyleResolver` (`rememberStyleResolver`, 2026-10-28). Material 3 había empezado a
exponerla en varios componentes y la sacó el 2026-11-11 "in preparation for the alpha release"; hoy solo
le quedan fábricas internas (`style/StylePropertyFactories.kt`).

En web, eso es la cascada: matekit expone variables `--mk-*` (45 en `src/`), clases `mk-*` estables, estados
como atributos (`data-selected`, `data-dragged`, `data-color`) y todo su CSS en `@layer`, así que la regla
de la app gana sin `!important` (ADR-0005). No hay nada que traer. Lo útil es mostrarlo: una sección en la
guía Theming del sitio con un ejemplo de cambiar un estado desde la app.

### Material Adaptive con Navigation 3

`ListDetailSceneStrategy` y `SupportingPaneSceneStrategy` arman un `ListDetailPaneScaffold` o
`SupportingPaneScaffold` a partir de la pila de destinos de Navigation 3: cada destino declara en sus
metadatos a qué panel pertenece, y la estrategia decide cuántos se muestran según la ventana. Además:
`detailPlaceholder` (qué mostrar en el detalle si la pila no tiene uno), `BackNavigationBehavior` (cuántos
destinos salta "atrás": el último, hasta que cambie lo que se ve, hasta que cambie el panel actual o el
contenido), `paneExpansionDragHandle` (el divisor arrastrable), `preferredPaneSize` por destino (en dp o
fracción) y la animación por metadatos.

Navigation 3 es el enrutador de Android: en web lo es el de la app, y `11-disposicion-adaptable-compose.md`
ya dejó afuera las escenas y el historial. Dos ideas sirven:

- **Detalle vacío.** Con dos paneles y nada elegido, Compose muestra un `detailPlaceholder`. En matekit es
  contenido de la app dentro del `Pane` de detalle; vale una receta en la pantalla de ejemplo de 24a
  ("Select a message"), sin API nueva.
- **Ancho preferido del panel.** `preferredPaneSize` deja que un destino pida otro ancho. El
  `PaneScaffold` fija 360 (412 desde 1200) sin variable pública. Si 24a o un proyecto lo pide, una
  variable `--mk-pane-scaffold-pane-width` sobre la pista `minmax(0, …)`. Se anota en 24c junto al
  divisor arrastrable, que ya está ahí.

`BackNavigationBehavior` no aplica: el botón Atrás del navegador sigue el historial de la app. Si el
`TopAppBar` de un panel de detalle tiene "volver", lo decide la app.

## Lo que no se encontró en el código

- **"Material Views 1.14 es la última versión":** el código no lo dice así. El README de
  MDC-Android dice que la librería está en modo mantenimiento y que no hay más versiones con funciones
  nuevas planeadas para Views; la última publicada es 1.14.0.
- **"Adaptación automática" de las listas:** lo único que encaja es la alineación vertical por alto y las
  container queries que matekit ya tiene. No hay otro comportamiento adaptable en `ListItem.kt`.
- **"Slots dedicados para acciones y navegación" en Search:** existen desde antes (`AppBarWithSearch`, ya
  leído para el ítem 21); no hay cambios después de `76990c62ac`.
- **"Interactive feedback" de los menús:** solo el cambio de forma del grupo con el hover (ver arriba).
- No se revisaron `NavigationTransitions.kt` ni `InteractiveScrollbar.kt`, que aparecieron en la carpeta y
  no están en el resumen.

## Preguntas para el autor

1. ¿Sumamos el ítem "MenuGroup, etiqueta y texto de apoyo" antes de la Tanda E, y los submenús como ítem
   aparte con su ADR?
2. ¿Partimos el ítem 28 en date picker y time picker, con el time picker en el orden texto, rueda y esfera
   (esta última solo si se pide)?
3. Para la rueda: ¿aceptamos una rueda con bordes si la vuelta sin fin sale cara o frágil en algún motor,
   o la vuelta es obligatoria?
4. ¿Abrimos la página "Date & time pickers" del kit con el conector de Figma (consume el límite de uso)
   para confirmar la rueda y el diálogo Vibrant antes de planificar?
5. ¿Damos estilo a `[data-dragged]` en la List ahora (es chico) o esperamos a que un proyecto pida
   reordenar?
6. ¿Revisamos la decisión "radio del último elemento: sin aplicar" del menú cuando se hagan los grupos?
