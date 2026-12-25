# Motores: lo comprobado en Chrome, Firefox y WebKit

Comportamientos de los navegadores que las pruebas y los componentes de matekit ya tuvieron que resolver,
agrupados por tema. Cada entrada dice qué componente lo encontró y cuándo se comprobó. Las reglas generales
(medidas, foco con Tab, `skipIf`, WebKit de macOS, fuente, aislamiento) están en `CLAUDE.md` § Pruebas.

Antes de tocar foco, capas ancladas, popovers, animaciones, controles nativos o desplazamiento, buscar acá el
tema. Lo nuevo se suma en su sección, con fecha y componente, y si no encaja en ninguna se agrega una.

## Foco y teclado

- WebKit con `<input type="radio">` nativos (comprobado el 2026-11-25, también en Linux): las
  flechas no dan la vuelta en los extremos (en el último, flecha abajo no hace nada; en el
  primero, flecha arriba tampoco), y el radio al que se llega con flechas pierde
  `:focus-visible`. `RadioButton` corrige lo segundo con `data-focus-visible`; lo primero es la
  conducta de Safari y se saltea en las pruebas.
- WebKit en macOS tampoco lleva el foco con Tab a los `<input>` de casillas, radios y switches;
  a un `<summary>` sí (comprobado el 2026-11-25). Para probar el estado de foco de teclado en
  WebKit sin Tab: `el.focus({ focusVisible: true })` (un `.focus()` común no aplica
  `:focus-visible` en WebKit); el recorrido con Tab se prueba aparte y en local falla.
- Firefox: un segundo `commands.pressDown` en la misma prueba no activa `:active`
  (comprobado el 2026-11-25); una prueba por presionado.
- Foco itinerante en WebKit de macOS (ButtonGroup, comprobado el 2026-11-28): Tab sí entra a un botón
  con `tabindex="0"` escrito (la parada de `useRovingFocus`), aunque no a uno sin él; las pruebas que
  solo entran al grupo pasan en local y falla la que sale con Tab a un `<button>` común. Un ensanche que
  se anima con relleno y margen compensado (ButtonGroup, standard) mide igual en los tres; Espacio
  mantenido con `userEvent.keyboard('[Space>]')` llega como un `keydown` y el `keyup` con `[/Space]`.
- Firefox en macOS: Inicio y Fin en un `<input>` de texto no mueven el cursor (convención del sistema;
  Chrome sí lo mueve), comprobado el 2026-11-30 con la Toolbar (M15). Una prueba del cursor usa las
  flechas; de Inicio y Fin, solo que el foco no sale del campo.
- Toolbar con un campo en el medio (M15, 2026-11-30): en WebKit de macOS falla la prueba de Tab por los
  tramos (Tab no lleva a los `<button>`, la falla conocida); las de flechas pasan en los tres.
- Etiqueta de un range (SliderLabel, M24, comprobado el 2026-11-30): en WebKit 27.2 de macOS, el clic en el
  `<label for>` de un `input type="range"` no lo enfoca; en Chrome y Firefox sí (la prueba se saltea en WebKit; el
  WebKit de Linux del CI no se comprobó).
- Contenido que se desplaza como parada de Tab (Dialog, M34, comprobado el 2026-12-01): en Firefox, `DialogContent` con
  desplazamiento es una parada de Tab aunque tenga campos adentro; Mayús+Tab desde el primer campo pasa por él antes de
  llegar a la cabecera. Chrome y WebKit van directo al botón (WebKit de macOS, además, no llega a botones con Tab).

- Foco itinerante y paradas que no se pueden enfocar (`useRovingFocus`, 2026-12-21, igual en los tres): si el
  `tabindex="0"` queda en un elemento `inert`, `hidden`, con `display: none` o con `visibility: hidden`, Tab saltea el
  grupo entero, y `focus()` sobre él no hace nada. `:disabled` no los cubre: se miran con `closest('[inert]')` y
  `checkVisibility({ visibilityProperty: true })`. Un cambio por CSS no dispara el `MutationObserver`; un
  `visibility` tampoco dispara el `ResizeObserver`, por eso se vuelve a elegir también al presionar Tab. En las
  pruebas, el `ResizeObserver` avisa una vez al empezar a observar: esperarlo antes de cambiar algo.

## Medidas y grilla

- Grilla con filas `1fr` para centrar (List, comprobado el 2026-11-25): un `min-block-size` en un
  hijo que cruza esas filas hace que Chrome las agrande de más; usar el alto o nada.
- Grilla con filas `auto` e ítems que las abarcan (TopAppBar, comprobado en Chrome el 2026-11-26):
  un ítem de 48 sobre dos filas `auto` (28 y 0) las dejó en 28 y 24; con filas `minmax(0, 1fr)`
  arriba y abajo y `min-block-size`, el centrado da lo esperado. Un ítem que abarca columnas
  `minmax(max-content, 1fr) auto minmax(max-content, 1fr)` aporta su ancho máximo y le quita lugar
  a la columna `auto` (de 204 libres le dejó 72, o 0): `contain: inline-size` en ese ítem lo evita.
- Rellenos fraccionarios (SplitButton, comprobado el 2026-11-28): un `padding` calculado de 11,24 px se
  lee como 11,24 en Chrome y como 11,2333 en Firefox (redondea a 1/60 px), y el ancho del elemento queda en
  47,984 en Chrome (1/64 px): comparar esos valores con `toBeCloseTo(x, 1)`.
- Corrimientos dentro de un contenedor que se desplaza (Toolbar, comprobado el 2026-11-26): un
  elemento corrido hacia abajo o hacia el final de la línea con `translate` o con márgenes negativos
  agranda `scrollHeight`/`scrollWidth` en Chrome y Firefox (WebKit no); cambiar el `bottom` de un
  `position: sticky` a un valor negativo lo saca por el borde sin agrandar nada en los tres. Un
  `float` con `position: sticky; top: 50%` y un margen inferior negativo mayor que su alto queda
  centrado en lo visible y el texto no lo rodea, igual en los tres. Firefox, al enfocar un botón que
  está fuera de lo visible (una barra escondida), desplaza el contenedor antes del `focusin` (Chrome
  no).
- Paneles ocultos (PaneScaffold, comprobado el 2026-11-28): un contenedor que se desplaza conserva
  lo desplazado al pasar por `display: none` en los tres motores, **salvo en WebKit si su contenido usa
  container queries** (la `List`): vuelve a 0. Con `visibility: hidden` se conserva en los tres. Con
  `content-visibility: hidden` en el propio contenedor, Chrome lo pierde. En un hijo con
  `position: absolute` de una grilla, una línea `auto` (`grid-row: 1`) es el borde de la grilla, no la
  línea siguiente: escribir las dos (`1 / 2`). El reparto de pistas `minmax(0, X)` antes que las `fr`
  (agrandar por igual hasta el tope) da lo mismo en los tres.
- Una `<table>` con `inline-size` fijo o `max-inline-size: 100%` (DatePicker, comprobado el 2026-12-03): WebKit no la
  achica por su máximo a 320 px (Chrome y Firefox sí), y en los tres una tabla (o un elemento con ancho fijo) aporta
  ese ancho a su tamaño mínimo, así que desborda un contenedor que se mide por su contenido (una grilla con
  `place-items: start`). Filas con `display: grid` y columnas `minmax(0, 48px)` aportan 0 al mínimo y 48 al máximo:
  el calendario mide 360 si entra y se achica si no, igual en los tres. Con `border-collapse: collapse`, la tabla
  ignora su `padding` (regla de CSS, no del motor).

## Capas: popover, anchor positioning y diálogos

- CSS anchor positioning (Tooltip, comprobado el 2026-11-26): `position-area: top` con
  `flip-block` centra la capa sobre el ancla y la corre para quedar dentro de la ventana igual en
  los tres, salvo Firefox con el ancla en un contexto RTL, que la corre casi 300 px
  (`anchor-center` mal resuelto). `placeNextTo` lo detecta y corrige (ADR-0021).
  `popover="hint"` existe en los tres.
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
- `position-try-order: most-block-size` (Select, comprobado el 2026-11-29): Chrome y Firefox eligen el
  lado con más lugar; WebKit dice soportarlo (`CSS.supports`) y no lo aplica (queda abajo aunque arriba
  haya más). Un `max-height` en porcentaje dentro de `position-area` se mide contra el área elegida en
  los tres; con un mínimo que no entra abajo, `flip-block` sube la capa igual en los tres.
- `:hover` desde un popover abierto (Select, comprobado el 2026-11-29): Firefox lo pasa a los ancestros
  del DOM del popover aunque esté en la capa superior (el campo que contiene la lista toma su hover);
  Chrome y WebKit no. Un `:has([popover]:hover)` en la exclusión lo resuelve en los tres.
- Snackbar (comprobado el 2026-11-26): un `popover` dentro de un `<dialog>` modal abierto se puede
  usar en los tres motores (fuera del diálogo queda inerte). Un F6 real que la página no atrapa
  saca el foco del documento en Firefox: para probar que un componente no atrapa una tecla, despachar
  el evento a mano y mirar `defaultPrevented`. Para disparar `onPointerEnter`/`onPointerLeave` de
  React a mano, despachar `pointerover`/`pointerout` (React no escucha `pointerenter`).
- `width` puesto por `:has()` según un descendiente que se quita (DatePickerDialog con DateInput, comprobado el
  2026-12-03): con `.mk-date-picker-dialog:has(> .mk-dialog-content .mk-date-input) { width: 328px }`, WebKit dejó el
  `<dialog>` abierto en 328 al cambiar el `DateInput` por el calendario (Chrome y Firefox volvieron a 360); el alto del
  encabezado, puesto por una regla con el mismo `:has()`, volvió en una corrida y quedó en 128 en otra. Se resolvió sin
  `:has()` (`width: fit-content`, el ancho del contenido, y el mismo encabezado en los dos modos).
- Capa anclada al contenedor de un campo con margen y `flip-block` (DateInputCalendar, comprobado el 2026-12-06): los tres
  motores de las pruebas (Chrome, Firefox y WebKit de Playwright) tienen anchor positioning (`supportsAnchorPositioning()`
  da `true`); `margin-block-start: 7px` con `position-area: block-end span-inline-end` deja la capa 7 debajo del
  contenedor, y cerca del borde inferior `flip-block` la sube con el margen dado vuelta (7 por encima), igual en los tres.
  El respaldo en JavaScript no corre en ninguno: se prueba como función (`fallbackPosition` con `gap`).
- `display: none` puesto por `:has()` según un atributo de un hijo directo que cambia (las acciones de DateInputCalendar
  con `:has(> .mk-date-picker:not([data-view='day']))`, comprobado el 2026-12-06): se aplica y se quita bien en los tres,
  también en WebKit (a diferencia del `width` del `<dialog>` de arriba), al pasar de los días a una lista y volver.
- Foco devuelto por un `<dialog>` modal abierto desde un botón (DateInputCalendar en una ventana compacta, comprobado el
  2026-12-06): en el WebKit de macOS un clic no enfoca el botón, así que el elemento enfocado al abrir era `<body>` y el
  foco volvía ahí. El componente enfoca su botón antes de abrir: vuelve al botón en los tres.
- `matchMedia('(width < 37.5rem), (height < 30rem)')` (sintaxis de rango, en rem; DateInputCalendar, comprobado el
  2026-12-06): responde igual que la media query del CSS en los tres, también con `page.viewport` cambiado en la prueba.
- El borde de un `<fieldset>` en el modo de colores forzados (TextField delineado, 2026-12-03): Chrome lo pinta
  `CanvasText` y Firefox con otro gris del sistema (`rgb(233, 233, 237)`): no comparar ese borde contra `CanvasText`.
- **Safari de iOS, pulsación larga en un enlace** (2026-12-23, iPhone 16, `Tooltip`): sale el menú del sistema aunque el
  `Tooltip` cancele `contextmenu`. Es el comportamiento esperado (ADR-0021, actualización del 2026-12-25).

## Animaciones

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
- Una propiedad registrada (`@property`, `<number>`) animada por `animation-timeline: scroll(nearest block)`
  (LinearProgressIndicator `timeline="scroll"`, M37, comprobado el 2026-12-02 en los tres de Playwright): da el avance
  exacto (0,5 a mitad del recorrido) y los `calc()` que dependen de ella se recalculan; una segunda animación con
  keyframes escalonados en la misma línea de tiempo (la amplitud de la onda) también. Le gana a la `transition` de la
  misma propiedad. Con `prefers-reduced-motion` la animación por desplazamiento sigue (solo se quitan las que se
  declaran dentro de la media query). El respaldo `@supports not (animation-timeline: scroll())` no se pudo probar: los
  tres la tienen.

- Líneas de tiempo de desplazamiento desde JavaScript (Carousel, ADR-0051, sonda del 2026-12-02 en Chrome 158 del
  sistema, Firefox 159 y WebKit 27.2 de Playwright): `new ScrollTimeline({ source, axis: 'inline' })` y `ViewTimeline`
  existen en los tres, y `el.animate(keyframes, { timeline, fill: 'both', easing: 'linear' })` con keyframes por elemento
  (`translate`, `clip-path: inset(… round 28px)` y una propiedad registrada `<number>`) da en cada posición el valor
  interpolado exacto (error 0 contra el cálculo en JavaScript, en seis posiciones), también en RTL: el avance cuenta desde
  el inicio de la línea (con `scrollLeft` negativo) y alcanza invertir el signo del corrimiento. El estilo calculado de
  `clip-path` sale en notación científica para valores ínfimos (`1.46549e-14px`, Chrome): leerlo con una expresión que
  acepte exponentes. **Firefox estable**: según `browser-compat-data` (`animation-timeline`, `scroll()`, `view()` y
  `ScrollTimeline`, leído el 2026-12-02) están desde Firefox 159, que salió el 2026-10-27 (calendario de
  whattrainisitnow.com; la estable del 2026-12-02 es la 161), Chrome 115 y Safari 26: dato de documentación, no corrido
  en un Firefox estable. Esto responde la duda abierta de la entrada de la TopAppBar.

- Una animación que se pausa deja `finished` pendiente y no hay ningún evento de pausa (`settleAnimations`, comprobado
  el 2026-12-21 en los tres con el Dialog: quedaba modal con la página inerte). Quien espera una animación ajena
  vuelve a mirar `playState` cada tanto.

## Controles nativos y formularios

- `<details>`/`<summary>` (List): `display: grid` en el `<summary>`, Enter, Espacio y `name` (uno
  abierto a la vez) iguales en los tres motores.
- `<input type="range">` (Slider, comprobado el 2026-11-25): en RTL, WebKit invierte las
  flechas izquierda y derecha; en vertical (`writing-mode: vertical-lr`), Firefox invierte la
  flecha derecha. El Slider resuelve las flechas en esos dos casos. WebKit no enfoca un
  `range` con el clic: el Slider lo enfoca al soltar el puntero.
- Firefox, arrastres del Slider: pasan con los archivos de prueba de a uno y fallan cuando
  otros archivos corren en paralelo (ni el primer movimiento llega; el clic sí funciona; causa
  sin encontrar). En la corrida normal se saltean en Firefox; `MK_SERIAL=1` corre los
  archivos de a uno y los habilita (`inject('serial')`), y el CI los corre así en un paso
  aparte: `MK_BROWSERS=firefox MK_SERIAL=1 pnpm test:browser src/molecules/Slider`.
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
- El `invalid` cancelado y el foco (ADR-0054, TextField, DateInput, TimeInput y Select; comprobado el 2026-12-05 con una
  sonda en Chrome, Firefox y WebKit de Playwright en macOS): con `preventDefault()` en el `invalid` de todos los
  controles inválidos, **ningún motor mueve el foco** al primero, ni con `requestSubmit()`, ni con el clic en el botón
  de enviar, ni con `form.reportValidity()` (sin cancelar, los tres enfocan el primero). Los tres despachan el
  `invalid` a cada control inválido, en el orden del árbol, con `isTrusted` verdadero, antes de decidir; `checkValidity()`
  del control o del formulario también lo despacha, confiable y cancelable, sin forma de distinguirlo del de un envío.
  `useNativeValidation` (`src/internal/native-validation.ts`) enfoca el primer control con `willValidate` y
  `validity.valid` falso de `form.elements` (no `:invalid`: un `<fieldset>` con un inválido adentro también lo cumple)
  y envuelve `checkValidity()` del control y del formulario para no marcar nada con él, como material-web. El foco
  dado por script a un control oculto pasa al visible con su `onFocus` en los tres, igual que el del navegador. Un
  control nativo ajeno inválido antes de los de matekit conserva su burbuja y su foco. `invalid` no burbujea, pero un
  oyente en captura sobre el formulario lo ve en los tres.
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
- Casilla nativa en posición absoluta (ListItemCheckbox, comprobado el 2026-11-30): con `inset: 0`, WebKit le
  deja su tamaño propio (12 × 12) y Chrome y Firefox la estiran: escribir `inline-size` y `block-size`.
- `field-sizing: content` en un `<textarea>` (TextFieldTextarea `maxRows`, M18, comprobado el 2026-11-30): anda en
  Chrome 158, Firefox 159 y WebKit 27.2 de Playwright (`CSS.supports` verdadero, crece con el texto, `max-block-size`
  lo limita, con solo un placeholder mide una línea). Con `field-sizing: content`, `rows` deja de fijar el alto: darlo
  con `min-block-size` (`1lh` sirve en los tres). Versiones mínimas sin buscar.
- Llevar un campo enfocado a la vista (Dialog y TextField, M34, comprobado el 2026-12-01): con `focus()` solo, Chrome
  de escritorio deja un campo que estaba fuera de la vista con margen (no contra el borde) y la etiqueta flotante del
  delineado no se corta; con `scrollIntoView({ block: 'start' })` queda contra el borde y la corta. El
  `scroll-margin-block-start` del control lo corrige en Chrome, Firefox y WebKit de Playwright. Lo que hace Chrome de
  Android al achicarse la ventana con el teclado no se puede emular. `matchMedia('(height < 15rem)')` (sintaxis de rango)
  responde en los tres.

## Desplazamiento horizontal y carruseles

Sondas del 2026-12-02 para el Carousel (ADR-0051), en Chrome 158 del sistema, Firefox 159 y WebKit 27.2 de Playwright;
fila de 380 con `scroll-snap-type: x mandatory`, ítems de 186 y separación 8.

- **Punto de ajuste de un elemento transformado:** si el elemento con `scroll-snap-align` lleva `translate` (animado por
  una línea de tiempo), Chrome y WebKit ajustan a su caja transformada (pedido 194, quedó en 189 y 193; al final, 523 y
  937 en lugar de 1164) y Firefox a la caja sin transformar (194, 388, 582). Con el `translate` y el `clip-path` en un
  hijo y el `scroll-snap-align` en el elemento quieto, los tres ajustan a la caja de diseño (194, 388, 582, 1164): el
  elemento que ajusta no se transforma nunca.
- `scroll-padding-inline` en el contenedor y `scroll-margin-inline-start` por ítem, también **negativo** (-60 px), mueven
  el punto de ajuste igual en los tres (el ítem 2 ajustó en 448 en lugar de 388); en RTL el ajuste da `scrollLeft`
  negativo (-194).
- **Rueda vertical** (`mouse.wheel(0, 120)`) sobre una fila que solo se desplaza en horizontal: desplaza la página
  (`scrollY` 120) y no la fila, en los tres. **Rueda horizontal** de 120: Chrome y WebKit avanzan un ítem (194); Firefox
  vuelve a 0 (el paso de la rueda de Playwright no pasa la mitad del ítem y el ajuste obligatorio lo devuelve; no se
  investigó más). La inercia del trackpad no se puede emular.
- **Arrastre con el mouse sin JavaScript:** no desplaza la fila en ninguno. Por script: con `scroll-snap-type: none`
  mientras se arrastra, `scrollLeft` queda donde se lo pone (250); al devolver el ajuste, los tres ajustan al punto más
  cercano en los cuadros siguientes (194). Cada `scrollLeft` por script manda su `scrollend` (11 en 11 pasos): un
  arrastre tiene que ignorarlos.
- **Foco:** `focus()` en un enlace de un ítem que asoma por el borde desplaza hasta un punto de ajuste en los tres (194);
  en uno lejano, a 970 en los tres. El navegador decide con la caja de diseño: un ítem que está entero en el diseño pero
  dibujado chico con `clip-path` no desplaza nada.
- **`clip-path` y el árbol de accesibilidad:** los ítems recortados (`inset(0 88px …)`) siguen en el árbol en los tres
  (`ariaSnapshot` de Playwright: 8 de 8 grupos).
- Un contenedor que se desplaza con enlaces adentro no queda con `tabIndex` 0 en ninguno (`tabIndex` -1 por defecto);
  enfocado a mano (`tabindex="0"`), flecha derecha lo desplaza un ítem con el ajuste en los tres.
- Lo nuevo de Chrome para carruseles solo con CSS (`::scroll-button()`, `::scroll-marker`, `scroll-marker-group`,
  `scroll-initial-target`, el evento `scrollsnapchange` y `container-type: scroll-state`) existe solo en Chrome;
  `interpolate-size` en Chrome y WebKit, no en Firefox.

- Con el Carousel ya hecho (entrega A, ADR-0051, comprobado el 2026-12-02 con sus pruebas en Chrome 158, Firefox 159 y
  WebKit 27.2):
  - Firefox hace parada de Tab a la fila que se desplaza **aunque tenga enlaces adentro** (como el `DialogContent` de
    M34): Tab desde el botón anterior iba a la fila y no al enlace. `tabindex="-1"` en la fila la saca del orden en los
    tres sin quitarle el desplazamiento.
  - Con `setPointerCapture` en la fila durante un arrastre con el mouse, el `click` al soltar no llega al enlace donde
    empezó el arrastre en ninguno de los tres (el arrastre corre en Firefox solo con `MK_SERIAL=1`, como el del Slider).
  - `el.animate()` sobre un `ScrollTimeline` anima también propiedades registradas (`<number>` y `<length>`) y lo que
    depende de ellas con `calc()` (la opacidad del texto del ítem) en los tres.
  - `scrollTo({ behavior: 'instant' })` deja `scrollLeft` en el destino en la misma llamada, también con
    `scroll-snap-type: x mandatory` (el destino es un punto de ajuste).
  - `document.elementsFromPoint` respeta el `clip-path` de un ancestro: un ítem en el relleno recortado de la fila no
    aparece en el punto.
  - axe (`color-contrast`) mide el texto con opacidad parcial: un texto a medio desvanecer en reposo falla aunque sea
    decorativo; con opacidad 0 no lo mide.

## Ventana, servidor e hidratación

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
- Media query con una lista y un `and` en el segundo término (NavigationSuite `compactLayout="none"`, ADR-0053,
  comprobado el 2026-12-05 en los tres de Playwright): `(width < 37.5rem), (height < 30rem) and (width < 52.5rem)`
  responde igual en la regla de la suite y en el `:root:has(…)` de las variables: a 844 × 390 la barra se ve con
  `bar` y 64 en `:root`, a 700 × 390 y a 390 × 844 sigue oculta.
- `useSyncExternalStore` con `getServerSnapshot` en `null` y un almacén que mide al suscribirse (`usePaneScaffold`,
  ADR-0053, comprobado el 2026-12-05 en los tres): el HTML del servidor sale con `null`, `hydrate()` termina sin errores
  recuperables ni `console.error`, y el valor medido llega en el render siguiente. `ResizeObserver` sobre la raíz del
  scaffold avisa después de que las container queries se resolvieron: `getComputedStyle` ya devuelve el valor nuevo de
  la variable y la `visibility` de cada panel en el mismo callback. Un `MutationObserver` sobre `data-current` de la raíz
  cubre el cambio de `pane`.

- Un elemento que cruza desde un Server Component puede llegar como nodo `react.lazy` (hallazgo 49 de mk-mail, comprobado el
  2026-12-21 con Next 16.4 y React 19.3): solo en una navegación del cliente, y según cómo el empaquetador reparta los
  módulos (no se ve al abrir la URL, y puede aparecer al cambiar un import). `isValidElement` da falso. `Children.map`,
  `forEach` y `toArray` lo resuelven solos; un hijo o una prop que se clona directo pasa por `resolveLazy`
  (`src/internal/lazy-element.ts`). En las pruebas, un `lazy()` cuya promesa resuelve a un elemento da el mismo nodo
  (`src/test/lazy-element.test.tsx`).

## CSS nuevo

- Style queries sobre propiedades personalizadas heredadas (NavigationSuite, ADR-0045, comprobado el 2026-11-30):
  `@container style(--x: v)` responde en los tres de Playwright (Firefox Nightly 159; estable sin verificar);
  `if()` no existe en Firefox. Una variable sin registrar en `:root` devuelve su texto (`calc(…)`) en
  `getPropertyValue`: medir el largo resuelto con un elemento de prueba.
- La misma style query desde el CSS de un componente (Button, toggle Tonal, M21, comprobado el 2026-11-30):
  `@container style(--mk-contrast-level: high)` sobre la variable que escribe cada esquema de color responde en
  Chrome, Firefox y WebKit de Playwright (la prueba de contraste de las 24 combinaciones pasa en los tres) y Vite la
  deja intacta en `dist/styles.css`. Como la consulta mira al padre, un botón que lleva `data-contrast` propio no
  se ve a sí mismo (caso sin uso conocido).
- `[hidden]` contra `display` (NavigationSuite, comprobado el 2026-11-30 en los tres): el `display: none` de la hoja
  del navegador para `[hidden]` pierde contra cualquier `display` de autor, aunque esté en `@layer`. Desde la 0.3.0 lo
  resuelve una sola regla en la capa final `matekit.hidden` (M28, ADR-0050, ver abajo), no una por componente.
- Style query de la suite desde la Toolbar (M17, 2026-11-30): `@container style(--mk-navigation-suite-layout: bar)`
  sin nombre de contenedor lee la variable heredada de `:root`. La regla que quita la zona segura solo se probó en
  Chrome (en Firefox y WebKit no se puede emular la zona segura, ver "Herramientas de prueba").
- Una variable publicada en el padre de un componente con `:where(:has(> .mk-x))` (TopAppBar,
  `--mk-top-app-bar-collapsed-height`, M36, comprobado el 2026-12-02 en los tres de Playwright): la heredan los hermanos,
  que la usan en `inset-block-start` de un `position: sticky` (queda justo debajo de la barra colapsada); `initial` deja
  la variable sin valor y `var()` usa el respaldo (`getPropertyValue` devuelve `''`).
- Una capa posterior gana a la anterior sin importar la especificidad también para `display` (el atributo `hidden`, M28,
  ADR-0050, comprobado el 2026-12-02 en los tres): `:where([class^='mk-'], [class*=' mk-'])[hidden]` en
  `matekit.hidden` oculta raíces con `display` de (0,4,0) en `matekit.components`, y el CSS sin capa de la app le sigue
  ganando. `[hidden='until-found' i]` queda afuera y el `TabPanel findable` conserva su caja.
- Una variable escrita por container queries con nombre y leída con una style query de la app (PaneScaffold,
  `--mk-pane-scaffold-panes`, ADR-0053, comprobado el 2026-12-05 en los tres de Playwright): la grilla la fija según
  `@container mk-pane-scaffold (…)` y la heredan sus hijos; `@container style(--mk-pane-scaffold-panes: 1)` y
  `@container not style(--mk-pane-scaffold-panes: 1)` responden al cambiar la ventana, sin JavaScript, y un scaffold
  anidado escribe la suya.
- SVG con `viewBox` al 100 % de un contenedor medido por una variable heredada (LoadingIndicator `size`, M19,
  comprobado el 2026-11-30): escala igual en los tres, también con las animaciones SMIL congeladas con
  `setCurrentTime`.

## Idioma y fechas (`Intl`)

Sonda del 2026-12-02 (Date picker, ítem 28a, ADR-0052) en Chrome 158, Firefox 159 y WebKit 27.2 de Playwright, con
Node 26.11 (ICU 78.3) para comparar con el servidor:

- `Intl.Locale.prototype.getWeekInfo()` existe en los tres; `firstDay` es ISO (1 lunes … 7 domingo) y respeta la
  extensión `-u-fw-mon`. Valores: `en-US` 7, `en-GB`, `es-AR`, `es-ES`, `de-DE`, `fr-FR` 1, `pt-BR` 7, `ar-EG` 6,
  `ar-SA`, `he-IL`, `ja-JP` 7, `fa-IR` 6; **`zh-CN` da 1 en Chrome, Firefox y Node y 7 en WebKit**. Versiones estables
  mínimas sin buscar (el getter viejo `weekInfo` no se probó).
- Calendario por defecto no siempre gregoriano: `fa-IR` usa el persa en los tres; **`ar-SA` usa `islamic-umalqura` en
  WebKit** y el gregoriano en Chrome, Firefox y Node. `calendar: 'gregory'` con `numberingSystem: 'latn'` da la fecha
  gregoriana con `0`–`9` en los tres; `numberingSystem: 'latn'` solo deja el calendario persa en `fa-IR`.
- `{ day: 'numeric' }` da "2日" en `ja-JP` y `zh-CN`: el número de una celda se escribe con `String(n)`.
- `formatToParts({ year: 'numeric', month: '2-digit', day: '2-digit' })` da el mismo orden y separador en los tres para
  los idiomas gregorianos probados (mes/día/año en `en-US`; día/mes/año con `/` o `.` en Europa y América Latina;
  año/mes/día en `ja`, `zh`, `fa`); el árabe lleva `U+200F` antes de cada `/`, y `-u-ca-buddhist` suma la era.
- **El texto formateado cambia entre motores:** `de-DE` con `{ weekday: 'short', month: 'short', day: 'numeric' }` da
  "Mi. 2. Dez." en WebKit y "Mi., 2. Dez." en Chrome, Firefox y Node; `ar-EG` y la fecha completa de `ja`/`zh` también
  difieren (palabra o espacio). Node coincide con Chrome. Consecuencias: no comparar textos de `Intl` exactos en pruebas
  que corren en los tres, y un texto de `Intl` hecho en el servidor puede no coincidir al hidratar en Safari.
- `typeof Temporal === 'object'` en los tres de Playwright y en Node 26; Safari estable sin verificar.
- `Date.UTC(5, 0, 1)` da el año 1905 (los años 0–99 se leen como 1900–1999): para años chicos, `setUTCFullYear`.
- `<input type="date">`: existe en los tres; `value = '2026-02-30'` queda `''`; `min` marca `rangeUnderflow`.
- El WebKit de Playwright resuelve `en-GB` como idioma del navegador y Chrome y Firefox `en-US` (como ya se vio con
  los nombres de AM/PM de `TimeInput`): fijar `locale` en las pruebas.
- `Temporal` en uso (DatePicker, ADR-0052, comprobado el 2026-12-03 en los tres de Playwright y Node 26.11):
  `PlainDate.add({ months })` recorta al último día del mes (31 de enero → 28 o 29 de febrero), `toZonedDateTime(zona)`
  da el primer instante del día también cuando el cambio de horario salta la medianoche (America/Santiago), y formatear
  `toZonedDateTime('UTC').epochMilliseconds` con `timeZone: 'UTC'` da la fecha civil en Intl. Quitar
  `globalThis.Temporal` simula un motor sin él, pero `temporalito` elige al cargarse: hay que quitarlo antes de importar
  matekit (`tests/date.test.ts`) o usar `temporalito/implementation` (`DatePicker.temporalito.test.tsx`).
- El mes solo (`{ month: 'short' }` y `{ month: 'long' }`, con `calendar: 'gregory'`), en los menu buttons y la lista de
  meses del `DatePicker variant="docked"` (ADR-0058, comprobado el 2026-12-06 en los tres de Playwright): da la forma
  suelta del idioma y el mismo texto en los tres para los probados: `en-US` "Dec" y "December", `es-AR` "dic" (sin
  punto) y "enero". El HTML del servidor no lo trae (se escribe al hidratar), así que no hay desajuste con Safari.

## Herramientas de prueba

- Arrastres que sueltan con `commands.pressUp()` (sheet standard, comprobado el 2026-11-28): en Firefox
  con otros archivos en paralelo, entre el último movimiento y el soltar pasan más de 40 ms y la
  velocidad da 0, así que decide la distancia; un arrastre que solo llega por velocidad pasa solo o en
  Chrome y falla en la corrida completa. Llevarlo más allá de la mitad del recorrido hasta el ancla.
  Container queries con nombre (`@container mk-pane-scaffold (…)`) y anidadas en
  `@media (forced-colors: active)` responden igual en los tres al cambiar el ancho del contenedor sin
  cambiar la ventana.
- Relojes falsos (`vi.useFakeTimers`) con demoras propias (Tooltip, comprobado el 2026-11-26):
  `expect.poll` avanza el reloj falso en cada intento (el código de Vitest 5.1 llama a
  `vi.advanceTimersByTime(interval)`), y las acciones de `userEvent` también lo avanzan (tras un
  `hover`, una demora de 500 ms se cumplía con 499 ms de avance; el mecanismo no se buscó). Una
  demora medida a través de ellos sale más corta y varía. Para medir demoras: eventos despachados a
  mano y esperas cuadro a cuadro (`requestAnimationFrame`), como en `Tooltip.test.tsx`.
- axe en Firefox (Select, comprobado el 2026-11-29): `axe.commons.text.accessibleText` (la regla
  `aria-input-field-name`) sobre un combobox **abierto** nombrado por `aria-labelledby` deja a Firefox sin
  memoria y tira abajo la página entera de pruebas: la corrida se corta con "The firefox page crashed" y
  todas las pruebas en verde. Cerrado, sin `aria-labelledby`, o en Chrome y WebKit, no pasa. La galería
  de `a11y.test.tsx` saltea esa regla solo en Firefox y solo con el Select abierto.
- Roboto Flex (F1, comprobado el 2026-11-29): WebKit en Linux (el del CI) no aplica
  `font-optical-sizing: auto` con el eje `opsz` (el ancho a 57 px da igual con y sin él); el de macOS sí.
  `src/test/fonts.test.tsx` saltea esa comprobación solo en WebKit sobre Linux.
- Zona segura (Toolbar, M17, comprobado el 2026-11-30): Chrome 158 emula `env(safe-area-inset-*)` con
  `Emulation.setSafeAreaInsetsOverride` por CDP, también dentro del iframe de Vitest (comando
  `commands.safeArea(insets | null)`). Firefox y WebKit no tienen forma desde Playwright: esas pruebas se saltean ahí.
- `click()` de Playwright sobre un `<input>` transparente tapado (List con Switch, Checkbox o RadioButton en la fila,
  M27, comprobado el 2026-11-30 en los tres): el `click()` de Playwright (y `userEvent.click` de Vitest, que lo usa)
  espera hasta el tiempo límite con "`<label>` intercepts pointer events" si otra capa (el `::after` de la etiqueta)
  está en el punto, aunque un mouse real active el control por la etiqueta. `document.elementFromPoint` en el centro
  del input lo detecta igual en los tres.
- Ejemplos del playground en pruebas (Snackbar, M12, 2026-11-30): importado desde una prueba de `src/`, un ejemplo
  resuelve `@matekit/react` al `dist/` por autorreferencia del paquete (Vitest no tiene el alias del playground):
  probaría código compilado viejo. No importar ejemplos en pruebas.
- Comandos de Vitest que reciben un selector (`commands.wheel`, `commands.dragThrough`, Carousel, comprobado el
  2026-12-02): actúan sobre el primer elemento del documento que lo cumple. Una prueba de hidratación que agrega su HTML
  del servidor a `document.body` y falla antes de sacarlo deja ese elemento primero y hace fallar pruebas posteriores
  que no tienen nada que ver (pasó con la rueda y el arrastre del carrusel): sacar el host en un `finally`.
- Orden de pintado con `document.elementsFromPoint` (ListItemCheckbox, M30, comprobado el 2026-12-01 en los tres): devuelve
  los elementos del punto de arriba hacia abajo, incluido un `<input>` transparente y las capas `aria-hidden`; sirve para
  probar `z-index` y contextos de apilado sin capturas.
- Clic de Playwright que no llega (DatePickerDialog, 2026-12-03, Firefox 159 de Playwright): en un archivo de pruebas,
  `userEvent.click` sobre el botón que abre el diálogo no produjo ningún `pointerdown` en la página (el elemento en ese
  punto era el botón, `elementsFromPoint` lo confirmó), y el mismo árbol en un archivo aparte sí abría. Causa sin
  encontrar; las pruebas del diálogo enfocan el disparador y usan el `click()` del DOM.
  Volvió a pasar el 2026-12-04 en el Firefox de Linux del CI (DateInput, "controlado"): el clic sobre un `<button>` común
  junto al campo no cambió el estado, dos veces seguidas, y en el Firefox de macOS pasaba siempre; mismo arreglo.
- Falla intermitente en el WebKit de Linux del CI (SplitButton, 2026-12-06, en el CI de la 0.6.1): "presionar el del
  menú abierto gana sobre abierto" dio `[20, 20, 20, 20]` en lugar de `[12, 20, 12, 20]` (la forma de abierto, sin la de
  presionado) y pasó al relanzar el trabajo, sin cambios. Es una prueba de tiempos con `commands.pressDown` justo después
  de abrir el menú. Si se repite, esperar a que la transición de abierto termine antes de presionar.
- `<input type="range">` y `:active` en WebKit (Slider, comprobado el 2026-12-22 en macOS y en el Linux de la imagen de
  Playwright, también con un `range` suelto): si el clic lleva el thumb al puntero, `:active` aparece y se pierde
  enseguida, con el botón todavía apretado (50 de 50); si el thumb ya estaba ahí, dura. En Chrome dura siempre. Hizo fallar
  el CI de la 0.8.0 dos veces, según si la prueba leía antes o después de la pérdida, y en Safari escondía el indicador de
  valor al arrastrar. El Slider lleva `data-pressed` mientras el puntero está apretado. No es la causa de la falla del
  SplitButton de arriba, que es un `<button>` (ahí `:active` dura).
- Captura del puntero en Firefox con otros archivos en paralelo (comprobado el 2026-12-21 con una caja suelta, sin
  matekit): `setPointerCapture` llamado en un `pointermove` no toma la captura en 19 de 40 casos, sin error
  (`hasPointerCapture` da falso); llamado en el `pointerdown` la toma en 40 de 40. Con los archivos de a uno, o en
  WebKit, siempre la toma. El arrastre del `BottomSheet` standard fallaba así 2 de cada 3 veces en paralelo. Pista sin
  comprobar para los arrastres del Slider, que se saltean en Firefox por algo parecido.

