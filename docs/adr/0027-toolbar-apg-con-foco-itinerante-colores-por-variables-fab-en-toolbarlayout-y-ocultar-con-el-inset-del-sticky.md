# ADR-0027: Toolbar como `role="toolbar"` con el foco itinerante compartido, colores de los botones por variables públicas, FAB acompañante en `ToolbarLayout` y ocultar al desplazar con el inset del `position: sticky`

- Status: accepted (2026-11-26)
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres
  planos), [ADR-0003](0003-componentes-universales-e-interactivos.md) (qué es cliente),
  [ADR-0019](0019-chips-grupo-con-foco-itinerante-seleccion-y-quitado.md) y
  [ADR-0023](0023-tabs-pestanas-apg-enlaces-indicador-flip-y-foco-itinerante-compartido.md) (foco
  itinerante), [ADR-0024](0024-top-app-bar-sticky-en-su-contenedor-animaciones-por-desplazamiento-y-parte-cliente-aislada.md)
  (sticky en su contenedor y parte cliente aislada).
- Drivers:
  - Ítem 22 del plan: docked y floating de Expressive (horizontal y vertical en la floating),
    Standard y Vibrant, con el patrón APG "Toolbar". La docked reemplaza al Bottom app bar del kit.
  - Kit (`docs/research/05-medidas.md` § Toolbars): floating 64 de grosor, redonda, elevación 3;
    docked 64 a todo el ancho; colores de la barra y de sus icon buttons, icon buttons
    seleccionables y botones seleccionables, por estado.
  - Compose (commit `76990c62ac`): `HorizontalFloatingToolbar`/`VerticalFloatingToolbar` (con y sin
    `floatingActionButton`), `FlexibleBottomAppBar` (la docked), `FloatingToolbarDefaults`
    (`ScreenOffset` 16, `exitAlwaysScrollBehavior(exitDirection)`) y los tokens
    `FloatingToolbarTokens`, `DockedToolbarTokens`, `StandardToolbarTokens`, `VibrantToolbarTokens`
    y `FloatingToolbarFabTokens`.
  - Sonda del 2026-11-26 (Chrome, Firefox y WebKit de Playwright) sobre un contenedor que se
    desplaza: un elemento corrido hacia abajo o hacia el final de la línea con `translate` (o con
    márgenes negativos) agranda lo que se puede desplazar en Chrome y Firefox (WebKit no); cambiar el
    `bottom` de un `position: sticky` a un valor negativo lo saca por el borde sin agrandar nada en
    los tres. Un `float` con `position: sticky; top: 50%` y un margen inferior negativo mayor que su
    alto queda centrado en lo visible, se queda ahí al desplazar y el texto no lo rodea.
- Decision:
  - **API**: `Toolbar` con `variant` (`floating` por defecto, la que Expressive recomienda; `docked`),
    `color` (`standard` o `vibrant`), `orientation` (la vertical solo existe en la floating: el tipo
    la rechaza con `docked`) y `scrollBehavior` (`none` por defecto o `exit-always`, el nombre de
    Compose). Nombre accesible obligatorio con `AccessibleNameProps` (`label`, `aria-label` o
    `aria-labelledby`). Los hijos son los componentes que ya existen (IconButton, Button, Menu,
    Tooltip): no hay botones propios de la barra. `ToolbarLayout` ubica una floating con su FAB.
  - **Semántica y teclado**: `<div role="toolbar" aria-orientation>`, patrón APG "Toolbar" con
    `useRovingFocus` sin cambios en `src/internal/roving-focus.ts` (las paradas son `button` y
    `a[href]` de la barra; el `scope` deja afuera los de un menú, un popover o un diálogo que vivan en
    su árbol): una parada de Tab, flechas en el eje (invertidas en RTL), vuelta, Inicio y Fin.
    - Deshabilitados: `disabled` los saltea (no se pueden enfocar, como Compose); `aria-disabled` los
      deja como parada, que APG admite y recomienda en una toolbar para que se descubran. El módulo ya
      lo hacía (filtra `:disabled`, y `aria-disabled` no lo es), así que no hizo falta una opción. El
      uso ignora el clic de un botón con `aria-disabled` (los estilos ya lo atenúan).
    - Un campo de texto u otro control que usa las flechas no es parada: conserva su propio Tab y sus
      flechas (APG lo trata aparte). Tampoco hizo falta una opción: lo decide el selector de paradas.
    - En la vertical, arriba y abajo sobre un disparador de menú (`aria-haspopup`) mueven el foco en
      lugar de abrir el menú (en APG "Menu Button" abrir con las flechas es opcional; Enter y Espacio
      lo abren). Se resuelve en la captura del teclado de la barra, antes del `MenuTrigger`.
  - **Colores de los botones**: la barra define variables públicas que los botones leen, sin
    componentes nuevos: `--mk-icon-button-color` (ya existía), `--mk-icon-button-selected-container`
    y `--mk-icon-button-selected-color` (IconButton `standard`, toggle seleccionado) y
    `--mk-button-unselected-container`, `--mk-button-unselected-color`,
    `--mk-button-selected-container` y `--mk-button-selected-color` (Button `filled` toggle). Sin las
    variables, los botones conservan sus colores (los respaldos son los anteriores). Deshabilitado
    gana por orden, como antes.
  - **Forma de los seleccionados**: redonda, como el kit (radio completo en el icon button y el
    button seleccionables de la barra). La barra define `--mk-icon-button-selected-round: 1` y
    `--mk-button-selected-round: 1`, que el IconButton y el Button leen para su radio seleccionado
    (un `calc` entre el cuadrado y el redondo, así el cambio de forma sigue animando); sin ellas, el
    toggle pasa a cuadrado como siempre. Al presionar, el seleccionado pasa a la forma presionada y
    vuelve a redondo. Compose coincide en el icon button (`IconToggleButton` es redondo) y choca en el
    Button (`ToggleButton` pasa a cuadrado): gana el kit (`07-jetpack-compose.md`).
  - **FAB acompañante**: `ToolbarLayout` contiene la barra y un `Fab` como hermanos, a 8,
    centrados en el otro eje; el FAB va donde se lo escriba (al final, lo que Compose hace por
    defecto, o al principio). El FAB queda fuera del `role="toolbar"`: es su propia parada de Tab,
    como en Compose, que lo deja fuera de la fila. La posición, el margen, las zonas seguras y el
    ocultar al desplazar pasan al conjunto. El color del FAB lo elige el uso (los tokens dicen
    Secondary Container con la Standard y Tertiary Container con la Vibrant; ver
    `07-jetpack-compose.md`).
  - **Contraer hacia el FAB**: `ToolbarLayout` lleva `expanded`/`defaultExpanded` (por defecto
    `true`) y `onExpandedChange(expanded, reason)`, como el resto de la librería, y por eso es
    cliente. Contraída, la barra se cierra hacia el FAB con un `clip-path: inset()` que pasa de
    abarcar la barra y su sombra (24 más afuera, con el radio concéntrico) a cerrarse del lado
    opuesto al FAB, y el FAB crece de 56 a 80 de verdad (ver la actualización); las dos
    cosas con FastSpatial (sin transición con movimiento reducido). El conjunto conserva su tamaño,
    así el FAB no se mueve (como Compose). Se eligió el recorte y no animar el ancho porque el ancho
    `fit-content` no se puede animar sin medir, y con el ancho cambiaría el centrado. La caja del
    conjunto no recibe el puntero (sí sus hijos), así el lugar vacío no tapa el contenido.
    - Accesibilidad: contraída, la Toolbar (que lee el estado por contexto) queda `inert`: sin paradas
      de Tab ni lectura; el FAB sigue accesible. El foco de teclado que llega al FAB pide expandir
      (`'focus'`), así los botones quedan a un Mayús+Tab (Compose ofrece acciones de accesibilidad para
      expandir y contraer, que la web no tiene).
    - Qué dispara el cambio: por defecto, nada (queda expandida y la app decide, como Compose sin
      modificador). `scrollBehavior="collapse"` en la Toolbar lo ata al desplazamiento: contrae al bajar
      40 px y expande al subir 40 px desde el último cambio (`floatingToolbarVerticalNestedScroll`,
      `ScrollDistanceThreshold`); no contrae con el foco adentro de la barra. Es lo que Compose
      recomienda para la barra a un costado; para la centrada, `exit-always`.
  - **Docked con FAB**: no se hace. Ni el kit ni `FlexibleBottomAppBar` lo definen (el `BottomAppBar`
    de Compose con `floatingActionButton` es el que la docked reemplaza). Para una barra con FAB, la
    floating dentro de `ToolbarLayout`; si hace falta la docked, el FAB suelto encima, como sobre una
    NavigationBar. Documentado en el JSDoc de Toolbar y ToolbarLayout.
  - **Posición**: como el TopAppBar, `position: sticky` en el contenedor que se desplaza más cercano
    (la ventana o un panel), sin `ref` que conectar. La docked y la floating horizontal van como
    último hijo (abajo, `bottom` 0 o 16 más la zona segura); la floating horizontal centrada con
    `margin-inline: auto` y como mucho el ancho del contenedor menos 16 a cada lado. La vertical va
    como primer hijo: un `float` al final de la línea (o al principio, con `side="start"`; en RTL se
    invierten), sticky al 50 % del alto visible y con un margen inferior negativo que anula su alto
    (el texto no la rodea), a 24 del costado. Su alto máximo es lo visible del contenedor menos 24
    arriba y abajo: la parte cliente lo mide (`clientHeight` del contenedor, o de la ventana) y lo
    escribe en `--_scrollport`; antes de hidratar vale `100dvh`. No se usan unidades de contenedor
    porque exigirían `container-type` en el contenedor que se desplaza, que es de la app. Zonas seguras con
    `env(safe-area-inset-*)`: abajo y a los costados en la docked, abajo en la horizontal, el costado
    en la vertical.
  - **Ventanas chicas**: la docked reparte los botones (`space-between`, como `FlexibleBottomAppBar`)
    y la floating mide lo que sus botones; si no entran, la barra se desplaza a lo ancho dentro de sí
    (como la fila de Compose, `horizontalScroll`) sin desbordar la página, y el botón enfocado se trae
    a la vista. Lo recomendado (documentado y en el playground) es hasta cinco acciones y el resto en un
    `Menu` de más acciones; moverlas solas al menú necesitaría medir y duplicar elementos (el mismo
    motivo del TopAppBar).
  - **Ocultar al desplazar**: parte cliente aislada `ToolbarScroll` (un `<span hidden>`, como
    `TopAppBarScroll`), con el algoritmo de `enter-always` del TopAppBar y de
    `ExitAlwaysFloatingToolbarScrollBehavior`: el corrimiento sigue lo desplazado, se acomoda al
    estado más cercano al terminar (`scrollend`, o 150 ms sin desplazar) con FastSpatial y vuelve
    cuando el foco entra. Diferencias con el TopAppBar y con Compose:
    - Se corre el `bottom` del sticky (`--_offset`), no `translate`: con `translate` la página se
      agrandaría al esconderla (la sonda). Por eso, al final del contenido la barra queda en su lugar
      del flujo, a la vista (Compose la deja escondida).
    - La vertical no puede salir por el costado sin agrandar el ancho desplazable con ninguna de las
      técnicas probadas: se corre hasta el borde (sus 24) y se desvanece; escondida no recibe el
      puntero.
    - Con el foco adentro no se esconde (un control enfocado no puede quedar tapado, WCAG 2.4.11).
      Firefox desplaza el contenedor para mostrar el botón enfocado de una barra escondida antes del
      `focusin`; la parte cliente deshace ese salto.
    - Con movimiento reducido, el acomodo salta; el corrimiento que sigue al dedo queda (lo mueve el
      usuario), como en el TopAppBar.
  - **Qué es cliente**: `Toolbar` lleva `'use client'` (excepción al ADR-0003, como el ChipGroup): el
    foco itinerante necesita un efecto y manejadores de teclado en la raíz. Aislarlo en una hija con
    `addEventListener` haría que el teclado de la barra corra antes que los manejadores de React de los
    hijos (el `MenuTrigger` cancela las flechas para abrir) y el orden quedaría al revés.
    `ToolbarLayout` también, por `expanded`; `ToolbarScroll` es la única parte con desplazamiento y
    medida (`exit-always`, `collapse` y el alto de la vertical).
  - **Medidas**: el IconButton de matekit mide 40 (el área de 48 es un `::before`); dentro de la barra
    lleva 4 de margen en el eje de la barra, así rellenos y separaciones son los de Compose medidos
    hasta el área de 48 (12 del borde a cada icono visible, 12 entre iconos). El Button mide su ancho.
  - **Alto contraste**: contorno `CanvasText` en las dos (el navegador quita fondo y sombra); los
    seleccionados en `Highlight` y los deshabilitados en `GrayText` vienen de `button.css`.
- Tradeoff accepted:
  - Las variables de color se heredan: un IconButton `standard` o un Button `filled` toggle dentro de
    algo que viva en el árbol de la barra (por ejemplo el contenido de un menú) también las toma.
  - La barra tiene que ser hija (último o primer hijo) del contenedor que se desplaza, o de un
    elemento que llegue hasta su final, en flujo de bloque; la vertical como `float` no sirve dentro de
    un contenedor flex o grid (ahí ocupa lugar). Para otra disposición, el uso pisa `position`.
  - La vertical no sale del todo por el costado: se desvanece en su lugar, corrida 24.
  - La docked con `exit-always` aparece al final del contenido aunque se siga bajando.
  - `ToolbarLayout` es para la floating; la docked no tiene FAB acompañante.
  - Antes de hidratar, la vertical se limita con `100dvh`: dentro de un panel más bajo que la ventana
    puede quedar más alta que lo visible hasta que la parte cliente mide.
  - Contraída, la caja de la barra sigue ocupando su lugar (transparente y sin puntero). El conjunto
    reserva 80 de alto (o de ancho en la vertical) para el FAB contraído, así que la barra expandida
    queda centrada en esos 80, 8 más lejos del borde que sola (como Compose). El crecimiento exacto
    supone el FAB `sm` al lado de la barra.
  - El foco de teclado que llega al FAB expande la barra: si la app la quería contraída (controlada),
    recibe el pedido y decide.
- Actualización (2026-11-27): el FAB contraído crece con su tamaño real y no con `scale`: el
  selector del conjunto contraído se suma a la regla `data-size='md'` de `fab.css` (80, radio
  large-increased, icono de 28; las medidas viven solo ahí), con ancho, alto, radio, icono y margen
  animados con FastSpatial (sin transición con movimiento reducido). Un margen negativo del lado de la
  barra le descuenta lo que crece (ocupa siempre 56 en la fila): el borde exterior queda quieto, el
  conjunto no cambia de tamaño y el FAB no se sale de su caja, que reserva 80 como el
  `defaultMinSize(minHeight = FabSizeRange.endInclusive)` de Compose. Y `ToolbarLayout` controlado
  avisa en desarrollo (`console.warn`, una vez por instancia) si el foco de teclado pidió expandir y la
  app no actualizó `expanded`; desarrollo se detecta con la expresión `process.env.NODE_ENV` que
  reemplazan los bundlers, como React (`src/internal/dev.ts`; sin bundler cuenta como desarrollo).
- Revisit if: `interpolate-size` llega a los tres motores (el ancho de la barra se podría animar en
  lugar de recortar); aparece la consulta de dirección (`scroll-state(scrolled)`) en los tres motores (el
  ocultar podría ser CSS); el scaffold de paneles (ítem 24) necesita la barra fuera del contenedor que se
  desplaza o una docked con FAB; o un lector de pantalla anuncia mal los toggles o las paradas
  `aria-disabled` de la barra (VoiceOver y NVDA, pendiente).
- Actualización (2026-11-28, ítem 30 del plan, [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)): `ToolbarLayoutExpandReason` pasa a `ToolbarLayoutExpandedChangeReason` (el nombre del callback, como `BottomSheetStateChangeReason`); los valores no cambian. La `Toolbar` es el ejemplo de la regla `variant` (ubicación) y `color` (esquema), que ahora siguen el `Fab` (`color`) y el `Menu`.
- Actualización (2026-11-30, M15 del plan, hallado por mk-mail, para la 0.2.0): **un campo de texto corta la
  barra en tramos, cada uno con su parada de Tab.** Con [Adjuntar, campo, Enviar, Más opciones] (el composer de un
  chat), la barra dejaba una sola parada (Adjuntar) y el campo la suya: desde el campo, Tab salía de la barra y
  Enviar y "Más opciones" (`tabindex=-1`) solo se alcanzaban con Mayús+Tab hasta Adjuntar y flechas. Ahora los
  botones antes y después de cada campo tienen una parada cada tramo (Tab: Adjuntar → campo → Enviar → fuera;
  vuelve a la última enfocada de cada tramo) y las flechas siguen recorriendo todos los botones salteando el campo,
  que conserva las suyas para el cursor.
  - Fuentes: APG "Toolbar" pide una parada para la barra y "evitar controles que usen el par de flechas de la
    navegación; si no se puede, uno solo y último" (el ejemplo: un cuadro de texto al final de una toolbar
    horizontal). Un composer tiene botones a los dos lados, así que la regla de APG no alcanza. React Aria
    (`useToolbar`, `packages/react-aria/src/toolbar/useToolbar.ts`, leído el 2026-11-30) captura las flechas en la
    raíz y mueve el foco aunque esté en un campo (le roba el cursor) y Tab sale de toda la barra; Radix Toolbar
    usa su `RovingFocusGroup` sin un ítem de campo (lo de afuera del grupo queda en el orden de Tab natural, como
    hacía matekit); MUI `Toolbar` es solo disposición, sin teclado. Ninguna resuelve el caso: se eligió que el
    campo sea límite, la sugerencia de mk-mail.
  - Descartados: que Tab dentro de la barra pase de tramo en tramo con un manejador propio (pisa el Tab nativo y
    el orden de un `render` arbitrario); sacar los botones de la barra (`documentar que un Toolbar no lleva
    campos`): el composer de un chat como toolbar es el caso real de mk-mail (hallazgo 14) y la barra no tendría
    cómo avisarlo; todas las paradas en el Tab (pierde el patrón para las barras sin campos).
  - Cómo: `useRovingFocus` suma la opción `boundary` (selector). Los límites habilitados del grupo cortan las
    paradas habilitadas en tramos por orden del documento y cada tramo elige su parada como antes (la enfocada, la
    última que tuvo el foco en ese tramo, la primera). Sin límites, un tramo: ChipGroup, Tabs y ButtonGroup no
    cambian. La `Toolbar` pasa como límites `input` (salvo los de tipo botón y oculto), `textarea`, `select`,
    `contenteditable` y los roles `textbox`, `combobox`, `spinbutton` y `slider`, sin `tabindex="-1"` ni
    `aria-hidden` (el `<input>` oculto de un TimeInput no corta). Un campo deshabilitado no corta.
  - Los botones que son parte de un campo (`.mk-text-field`, `.mk-search-bar`: el de borrar de un
    `TextFieldTrailing`, el combobox del `Select`) dejan de ser paradas de la barra y conservan su Tab, como
    parte del campo.
  - Consecuencias: una barra con campo tiene más de una parada de Tab (se aparta de APG a propósito, y el JSDoc y
    la página lo dicen). Un lector de pantalla que entra en modo formulario en el campo sigue con Tab; los botones
    de los dos lados están en el orden de Tab. Pruebas: 4 nuevas en `Toolbar.test.tsx` ("con un campo de
    texto"); las 3 primeras fallaban antes del cambio, la del campo deshabilitado es la guarda.
  - Revisit if: APG cambia el patrón para campos en el medio; un lector de pantalla anuncia mal las varias
    paradas; o hace falta lo mismo en el `ButtonGroup` toolbar.
- Actualización (2026-11-30, M17 del plan, hallado por mk-mail, para la 0.2.0): **lo que va encima de la docked y la
  zona segura con la `NavigationSuite`.**
  - Problema: la docked es el último hijo del contenedor que se desplaza y se pega sola con `position: sticky`; no
    había lugar para lo que va justo encima (respuestas sugeridas, "New messages"): dos elementos sticky abajo del
    mismo contenedor se pegan cada uno al borde y se pisan (mk-mail envolvía todo en un `div` sticky propio y el sticky
    de la barra quedaba sin efecto). Y la docked sumaba `env(safe-area-inset-bottom)` aunque abajo estuviera la barra
    de la suite, que ya la toma: en un iPhone, 34 px de más.
  - Decisión: parte universal **`ToolbarDock`** (un `<div>` sin rol, `mk-toolbar-dock`): el contenedor sticky de la
    docked y de lo de encima, último hijo del contenedor que se desplaza, con lo de encima primero y la barra al
    final; la barra adentro pierde el sticky propio (`position: relative`). Con `scrollBehavior="exit-always"` en la
    barra, `ToolbarScroll` mueve el conjunto (como el `ToolbarLayout` con el FAB) y `data-hidden`/`data-settling` van
    en el contenedor. Sin fondo: lo de encima pone el suyo si debe tapar lo que pasa por debajo.
  - Fuentes: ni el kit ni Compose tienen una parte así; el `bottomBar` del `Scaffold` de Compose es un slot que acepta
    cualquier composable (una `Column` con las sugerencias y la `BottomAppBar`), y `ToolbarDock` es ese slot.
    Descartados: una parte de "accesorio" dentro del `role="toolbar"` (un `ChipGroup` o un botón ahí serían paradas
    del foco itinerante de la barra); reusar `ToolbarLayout` (es cliente, del FAB y de la floating, con `expanded`);
    un segundo sticky con `inset-block-end` igual al alto de la barra (el alto cambia con la zona segura y con
    `exit-always` se separarían); solo una receta con clases propias (las clases no son API pública).
  - Zona segura: la barra lee `--_safe-bottom`, `--_safe-left` y `--_safe-right` (de `env()`), y con una style query
    sobre la forma que publica la suite en `:root` (ADR-0045) la de abajo pasa a `0px` con
    `--mk-navigation-suite-layout: bar` y la del inicio (izquierda en LTR, derecha en RTL) con `rail`. Fuente:
    `NavigationSuiteScaffold.kt` de Compose (`navigationSuiteScaffoldConsumeWindowInsets`, commit `85f242ae80`,
    2026-11-05) consume para el contenido el inset de abajo de la barra y el del inicio del rail. Vale para la docked
    (alto y relleno) y para la floating (su distancia al borde y los márgenes de la vertical), también dentro de un
    `ToolbarLayout`. No dentro de un `<dialog>` ni de un popover: en la capa superior la barra vuelve a tocar el borde.
  - Pruebas: `ToolbarDock.test.tsx` (9). Las zonas seguras se emulan con el protocolo de DevTools
    (`Emulation.setSafeAreaInsetsOverride`, comando `safeArea` nuevo en `vitest.config.ts`, solo Chromium: Firefox y
    WebKit no pueden emularlas desde Playwright); sin suite la docked mide 98 con 34 abajo, sobre la barra 64, con el
    rail o la suite oculta 98, junto al rail sin los 47 del inicio (LTR y RTL), dentro de un `<dialog>` modal 98. 4
    fallaban antes del cambio (la del contenedor, `exit-always` del conjunto, la barra y el rail); la de sin suite es
    la guarda que prueba la emulación.
  - Consecuencias: una parte pública más (universal). Sin un iPhone real no se verificó en un dispositivo: la
    emulación de Chrome es la evidencia.
  - Revisit if: Material publica un accesorio para la docked; Firefox o WebKit dejan emular las zonas seguras (sumar
    los motores a la prueba); o una app pone la docked dentro de algo que no sea el contenido de la suite (un sheet,
    un panel aparte) y la regla de `:root` le quita una zona segura que sí necesita.
- Actualización (2026-12-01, M33 del plan, hallado en mk-mail, para la 0.3.0): **un `TextField` en una barra horizontal
  toma el espacio libre de la fila** (`flex: 1 1 auto; min-inline-size: 0` en `.mk-toolbar[aria-orientation='horizontal']
  > .mk-text-field`): crece desde su ancho propio (280) y se achica antes que desbordar. Sin eso, en la docked
  (`justify-content: space-between`) un campo de 280 dejaba el sobrante como huecos alrededor (a 640: 108 px entre
  Adjuntar y el campo); el ejemplo "With a text field" y las pantallas del sitio lo arreglaban con `style={{ flex: 1,
  minWidth: 0 }}`, que ya no hace falta. La floating mide lo que su contenido (no hay sobrante): el campo queda en 280.
  En la vertical no cambia (no se estira a lo alto). `min-inline-size: 0` y no un mínimo: la barra sigue sin desbordar
  la página (ADR-0027) y, si no entra, el campo se achica antes que esconder acciones detrás del desplazamiento.
  Pruebas en `Toolbar.test.tsx` (docked de 390 y 640, y la vertical); falsada sin la regla (falla la de 640).
  Rodeo de mk-mail que se puede quitar: `.composer-field { flex: 1; min-inline-size: 0 }` en `app/app.css`. A 390 en
  Chrome el campo ya llenaba la fila con esa regla (72–255 de 390, con Adjuntar y el `SplitButton` de 110 a los
  lados): el hueco que vio el autor no se reprodujo y puede venir de una ventana más ancha o de una regla que faltaba.
- Actualización (2026-12-21, revisión externa, para la 0.7.2): **solo es parada lo que se puede enfocar**. Antes se
  descartaba nada más que `:disabled`: con la primera acción `inert`, `hidden` u oculta por CSS, Tab salteaba la barra
  entera y las flechas se trababan (reproducido en los tres motores, también en ChipGroup y ButtonGroup). La regla está
  en `src/internal/roving-focus.ts` y vale para todos los que lo usan; también para los límites (un campo oculto no
  corta la barra). `aria-disabled` sigue siendo parada. Un `inert` de la raíz o de más afuera no cuenta (la barra
  contraída del `ToolbarLayout`), para que la parada ya sea la correcta al volver. Se vuelve a elegir cuando cambia un
  atributo, cuando cambia el tamaño del grupo y al presionar Tab, que cubre cualquier cambio por CSS. Descartado:
  observar `class` y `style` de todo el árbol (no ve las media queries ni un cambio de más afuera, y corre con cada
  animación). Pruebas en `src/internal/roving-focus.test.tsx`.
