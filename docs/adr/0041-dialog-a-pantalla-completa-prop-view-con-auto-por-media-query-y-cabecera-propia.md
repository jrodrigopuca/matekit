# ADR-0041: Dialog a pantalla completa como prop `view` del mismo Dialog (`basic`, `full-screen`, `auto`), con `auto` por media query y una cabecera propia (`DialogHeader`, `DialogClose`)

- Status: accepted (2026-11-30, por el autor)
- Complementa: [ADR-0025](0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md)
  (la base modal `useModalDialog`, que no cambia), [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (`onClose(reason)`: `DialogCloseReason` suma `close-button`, del vocabulario común),
  [ADR-0035](0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md) (nombre y descripción, sin
  cambios), [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes planas),
  [ADR-0003](0003-componentes-universales-e-interactivos.md) (la cabecera es universal; el botón de cerrar,
  cliente), [ADR-0016](0016-escala-de-espaciado-y-cortes-de-ventana.md) (el corte de ventana compacta, 600) y
  [ADR-0024](0024-top-app-bar-sticky-en-su-contenedor-animaciones-por-desplazamiento-y-parte-cliente-aislada.md)
  (la TopAppBar, que se evaluó para la barra y no se usa).
- Drivers:
  - Ítem 24b del plan: Material usa el diálogo a pantalla completa en ventanas compactas para formularios o
    tareas largas (barra con cerrar y la acción, contenido que llena la ventana, sin scrim).
  - El kit de Figma no lo dibuja (`docs/research/05-medidas.md` § Dialog: la página Dialogs solo trae Basic,
    List, Scrollable list y XR Dialog; buscado por el autor el 2026-11-29).
  - Compose no lo implementa (2026-11-30): no hay `FullScreenDialog` ni `FullScreenDialogTokens` en
    `compose/material3/material3` (ni en el historial de `tokens/`), ni ejemplos con
    `DialogProperties(usePlatformDefaultWidth = false)` en sus samples; `DialogTokens.kt` (commit
    `76990c62ac`, 2026-11-24) es solo el básico.
  - Fuente de las medidas: los tokens oficiales `md.comp.full-screen-dialog` que publica `@material/web`
    (`tokens/versions/latest/sass/_md-comp-full-screen-dialog.scss`, commit `763a97326f`, 2026-04-06,
    "Google Material 3 34.0.21"): contenedor `surface`, `corner-none`, elevación 0; cabecera de 56 en
    `surface` que pasa a `surface-container` al desplazar (`header.on-scroll.container.color`), icono de 24 en
    `on-surface`, título Title Large en `on-surface`, acción Label Large en `primary`. Los tokens de
    `action-bar.*` están marcados "should not have been created" y no se usan.
  - Tercera fuente de uso: MDC-Android `docs/components/Dialog.md` (anatomía: contenedor, cabecera, icono de
    cerrar, título, botón de texto, divisor opcional; "no specific Material implementation"; "the only dialogs
    over which other dialogs can appear") y la guía de Android "Show a dialog fullscreen or as an embedded
    fragment" (pantalla completa en pantallas chicas, diálogo en las grandes: `Theme.Holo.DialogWhenLarge`).
  - La guía de m3.material.io (Dialogs › full-screen) no se pudo leer: el sitio solo entrega el título sin
    JavaScript. Lo que no está en las fuentes de arriba es decisión propia y se marca abajo.
- Decision:
  - **Una prop del mismo `Dialog`, no un componente aparte:** `view?: DialogView` con
    `DialogView = 'basic' | 'full-screen' | 'auto'` (por defecto `basic`). El nombre lo eligió el autor el
    2026-11-30 en lugar del `fullScreen: boolean | 'auto'` de la primera versión (que no llegó a publicarse y
    se quitó sin transición): sigue a `Search view` (ADR-0026) y a `NavigationSuite layout` (ADR-0029), un
    valor por presentación más `auto`. El ciclo de vida, el nombre, la descripción, el foco y los motivos de cierre son los mismos; solo
    cambian la caja y la cabecera. Un componente aparte habría duplicado las partes (`FullScreenDialogHeadline`…)
    o las habría compartido por un contexto común, y `auto` exige que el mismo árbol sirva en las dos
    presentaciones. En el DOM, `data-view="full-screen"` o `"auto"` (sin atributo en el básico), el mismo nombre de atributo
    que Search.
  - **`auto` es CSS:** una media query `(width < 37.5rem), (height < 30rem)` aplica la pantalla completa; en
    una ventana más grande es el básico. Son los cortes del NavigationSuite (ADR-0029, ADR-0016: menos de 600
    de ancho, la clase compacta de Material, o menos de 480 de alto, un teléfono acostado), así las dos
    coinciden: la ventana que muestra la barra de navegación muestra el diálogo a pantalla completa. Decidido
    con el autor el 2026-11-30 (la primera versión miraba solo el ancho; en un teléfono acostado el básico
    dejaba un formulario largo en una franja de 342 px). El HTML del servidor y el del cliente son
    iguales (sin desajuste al hidratar, probado con `renderToString` + `hydrate`), y cambiar el ancho de la
    ventana con el diálogo abierto cambia la presentación sin JavaScript. Search eligió su `auto` con
    JavaScript (ADR-0026) porque cambia la estructura (popover o diálogo); acá la estructura es la misma.
  - **Cabecera propia, no la `TopAppBar`:** `DialogHeader` (universal) con `DialogClose` (cliente: pide
    `onClose('close-button')` por contexto, como `SideSheetClose`; nombre por defecto "Close" en
    `src/organisms/Dialog/strings.ts`), el `DialogHeadline` de siempre (que sigue nombrando el diálogo por
    `aria-labelledby`) y la acción de confirmar como hijo cualquiera (un `Button` `text`). La TopAppBar no
    encaja: su título es otro encabezado (`TopAppBarTitle`, `<h1>` por defecto) que no nombra el diálogo, mide
    64 (el small de AppBarSmallTokens) y no 56, y se pega al contenedor que se desplaza, que en el diálogo es
    `DialogContent`, hermano de la barra.
  - **Medidas de la cabecera:** 56 de alto (token); cerrar con su área de 48 a 4 del borde (el icon button de
    40 queda a 8), el título a 56 (4 de separación tras el área, como el small de la TopAppBar del kit) y la
    acción con 12 de relleno al final (decisión propia: la guía no da el valor). Sin `DialogClose`, el título
    empieza a 24. El título ocupa las líneas que necesite (no se recorta: a 320 px o con letra grande se lee
    entero, WCAG 1.4.10), decisión propia frente al recorte del small de la TopAppBar. El contenido bajo la
    cabecera empieza 8 más abajo (decisión propia: la etiqueta de un campo outlined sobresale de su borde).
  - **Color al desplazar:** la cabecera pasa de `surface` a `surface-container` en los primeros 16 px de
    desplazamiento del contenido (`header.on-scroll.container.color`; la distancia es la del small de la
    TopAppBar), con una animación atada a una línea de tiempo con nombre (`scroll-timeline` en
    `DialogContent`, `timeline-scope` en el `<dialog>`), sin JavaScript, y los colores registrados con
    `@property` (el arreglo de la TopAppBar para el cambio de tema en Chrome). Sin sombra (el token dice Level2;
    Compose tampoco la pinta en la TopAppBar). Un motor sin animaciones por desplazamiento deja la cabecera
    plana (los tres de las pruebas las tienen).
  - **`auto` en una ventana grande:** el básico con la misma cabecera (sin el relleno superior de 24), de 560 de
    ancho por defecto (el máximo del básico, `DialogMaxWidth` de Compose) en vez de 312 (confirmado por el autor
    el 2026-11-30): lo que justifica la
    pantalla completa es un formulario o una tarea larga. `--mk-dialog-width` sigue mandando. La cabecera no
    cambia de color en el básico (el título fijo del básico tampoco lo hace). Decisión propia: no se pudo
    confirmar qué muestra la guía de M3 en ventanas anchas.
  - **Caja:** `width`/`height` 100 % del bloque que contiene al `<dialog>` modal (la ventana, `position:
    fixed`), así sigue al viewport de diseño también cuando el teclado lo achica con
    `interactive-widget=resizes-content`; no `100dvh`, que no cuenta el teclado. Sin teclado que achique,
    el navegador desplaza el viewport visual hasta el campo. Relleno `env(safe-area-inset-*)` (valen 0 sin
    `viewport-fit=cover`). Sin scrim (`::backdrop` transparente) y sin contorno visible.
  - **Movimiento:** entra desde abajo (`translate: 0 100%` con los resortes de siempre) y sale igual, más
    rápido; con movimiento reducido, solo el fundido. Decisión propia apoyada en la transición de abrir de
    Android para la pantalla completa (`TRANSIT_FRAGMENT_OPEN` en la guía de Android) y en la conducta de los
    diálogos a pantalla completa de Android; la guía de M3 no se pudo leer.
  - **Foco:** el orden del DOM: cerrar, la acción, el contenido. Al abrir, el navegador enfoca cerrar (el
    primer enfocable, la opción menos destructiva); `data-autofocus` en el primer campo empieza ahí.
  - **Alto contraste:** la cabecera queda en `Canvas` con un borde inferior `CanvasText` (el cambio de color
    desaparece), sin la animación.
  - Sin diagnóstico nuevo: un diálogo a pantalla completa sin `DialogClose` ni otra forma visible de cerrar
    deja sin salida a quien no tiene Escape (táctil en iOS), pero detectarlo bien (cualquier botón de la app
    puede cerrar) no es confiable.
- Tradeoff accepted:
  - Las reglas de pantalla completa están dos veces en `dialog.css` (siempre, y `auto` dentro de la media
    query): una media query no entra en un selector. Son variables y la caja, unas quince líneas.
  - `auto` mira la ventana, no el contenedor (ADR-0016 pide container queries para los componentes): un
    `<dialog>` modal está en la capa superior y su contenedor es la ventana, así que es lo mismo.
  - Varias medidas y el movimiento son decisiones propias (marcadas arriba) hasta poder leer la guía de M3.
- Revisit if: el kit o Compose dibujan o implementan el diálogo a pantalla completa (medidas, movimiento,
  presentación en ventanas anchas); la guía de M3 se puede leer y contradice algo de lo marcado como propio;
  hace falta la cabecera con la forma de la TopAppBar (medium o large al desplazar); o una app necesita
  saber en qué presentación está (`auto` no lo expone a JavaScript: se podría con `matchMedia` y el mismo
  corte).
- Actualización (2026-12-01, M34 del plan, decidido con el autor el 2026-11-30, para la 0.3.0): **diálogo a pantalla
  completa en una ventana muy baja.** El autor, en Chrome de Android con el teléfono acostado y el teclado abierto: de
  unos 1080 px físicos, la barra de Chrome tomaba ~160, la cabecera ~150 y el campo quedaba en ~25 (solo sus bordes).
  - **Por debajo de 15rem de alto (240 px), la cabecera se comporta como la TopAppBar `enter-always`** (ADR-0024; Compose
    `TopAppBarDefaults.enterAlwaysScrollBehavior`): queda encima del contenido (`position: absolute` dentro del
    `<dialog>`, debajo de la zona segura de arriba), el contenido empieza bajo ella (`padding-block-start` del alto real
    más 8) y se desplaza por debajo, y la cabecera se corre hacia arriba lo que se baja y vuelve lo que se sube; al
    soltar se acomoda (entera o escondida, la más cercana) con el resorte DefaultEffects, sin animación con movimiento
    reducido; con el foco adentro (Mayús+Tab desde el contenido) vuelve entera. Vale para `full-screen` y para `auto`
    (que con menos de 30rem de alto siempre es pantalla completa). Es decisión de matekit: ni el kit ni Compose tienen
    el diálogo a pantalla completa y los tokens `md.comp.full-screen-dialog` suponen una cabecera fija. El corte de
    15rem es el del autor ("~15rem"): deja afuera un teléfono acostado sin teclado (unos 360–412 de alto) y adentro la
    franja que queda con el teclado.
  - El corrimiento depende de la dirección del desplazamiento, que CSS no expone: lo lleva `Dialog` (cliente) en un
    efecto que corre solo mientras `matchMedia('(height < 15rem)')` coincide, escribe `--_header-offset` y
    `--_header-height` en el `<dialog>` y escucha el `scroll` y el `scrollend` de `DialogContent` (con una pausa de 150 ms
    donde no hay `scrollend`), como `TopAppBarScroll.tsx`. El HTML del servidor no cambia (las variables tienen respaldo
    en el CSS: sin JavaScript la cabecera queda entera encima). Con `interactive-widget=resizes-content` la ventana se
    achica con el teclado y la media query lo ve; sin eso, el navegador desplaza el viewport visual y la ventana no
    cambia de alto (la cabecera queda fija, como antes).
  - **Lo que el navegador trae a la vista queda debajo:** `scroll-padding-block-start` del alto de la cabecera en
    `DialogContent` (solo con la cabecera encima). Y **la etiqueta de un campo delineado no se corta en ningún
    contenedor**: el control de un `TextField` (o `Select`) delineado con etiqueta lleva `scroll-margin-block-start: 8px`
    (la etiqueta flotante sobresale 8 del borde, la mitad de su línea de 16). Va en el campo y no en cada contenedor
    porque es lo que el navegador alinea, y así sirve en `DialogContent` con la cabecera fija, en `BottomSheetContent`,
    `SideSheetContent`, un panel y la página (revisados: ninguno lo tenía). Reproducido a 844 × 170 con el campo
    enfocado llevado contra el borde (`scrollIntoView({ block: 'start' })`, lo que hace el navegador al achicarse la
    ventana): la etiqueta quedaba en y=48 con el contenido empezando en 56; ahora en 56. Chrome de escritorio, con el
    foco solo, centra el campo y no lo corta: el caso de Android no se puede emular.
  - Pruebas en `Dialog.test.tsx` (a 844 × 200 con `full-screen` y `auto`: se esconde al bajar 120 y vuelve al subir
    40; vuelve con el foco; a 844 × 400 queda fija; y la etiqueta a 844 × 170 y 844 × 400). En mk-mail (no es de
    matekit): el campo del mensaje con `maxRows` en lugar de `rows={8}`.
  - Revisit if: Material publica el diálogo a pantalla completa o una cabecera que se esconde; los navegadores dan la
    dirección del desplazamiento a CSS (`scroll-state(scrolled: …)` en los tres motores: la cabecera podría esconderse
    sin JavaScript); o un uso necesita el corte configurable.
