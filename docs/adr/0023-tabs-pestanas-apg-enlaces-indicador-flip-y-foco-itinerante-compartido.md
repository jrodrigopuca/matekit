# ADR-0023: Tabs con pestañas APG por contexto, una barra de enlaces aparte, paneles ocultos y montados, indicador por pestaña animado con FLIP y foco itinerante compartido en `src/internal/`

- Status: accepted (2026-11-26)
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres
  planos), [ADR-0003](0003-componentes-universales-e-interactivos.md) (qué es cliente),
  [ADR-0010](0010-enlaces-y-enrutadores-con-render.md) y [ADR-0020](0020-interactive-primitiva-publica.md)
  (enlaces y `render`), [ADR-0012](0012-radiogroup-con-estado-por-contexto.md) (estado por contexto),
  [ADR-0019](0019-chips-grupo-con-foco-itinerante-seleccion-y-quitado.md) (foco itinerante: la
  decisión sigue igual, solo cambia dónde vive el código).
- Drivers:
  - Ítem 18 del plan: primary y secondary, fixed y scrollable, patrón APG "Tabs" con activación
    automática o manual, indicador animado, y una variante de enlaces para navegar entre páginas.
    El autor decidió el 2026-11-26 sacar el foco itinerante del `ChipGroup` a `src/internal/` y
    compartirlo, pensando también en las Toolbars (ítem 22).
  - Las pestañas de contenido y la navegación entre páginas tienen la misma apariencia y semántica
    distinta: una pestaña APG controla un panel de la misma página (`tablist`/`tab`/`tabpanel`,
    una parada de Tab y flechas); un enlace lleva a otra URL (`<nav>`, `aria-current="page"`, Tab
    por enlace). Mezclarlas confunde a los lectores de pantalla (anuncian "pestaña 2 de 4" y al
    activarla cambia la página).
  - Sonda en los tres motores (2026-11-26) para el indicador: CSS anchor positioning existe en
    Chrome, Firefox y WebKit, pero al cambiar `anchor-name` de un elemento a otro con `transition`
    en `left`/`right`, Chrome y WebKit animan (dos transiciones en curso) y **Firefox salta** (cero
    animaciones). La Web Animations API con `translate` y `width`, un keyframe implícito al final y
    el `linear()` de los resortes como `easing` dio los mismos valores en los tres (a 0 ms el lugar
    de partida, a 500 ms el mismo punto intermedio). `scrollTo` en la barra no movió la página en
    ninguno. `hidden="until-found"` (`onbeforematch`) también existe en los tres.
  - Un formulario repartido en pestañas no puede perder lo escrito al cambiar de pestaña; un panel
    pesado (un mapa, una tabla grande) puede querer no estar montado.
  - Compose (`TabRow.kt`, commit `c61c795a52`): indicador con `DefaultSpatial`, la elegida centrada en
    la scrollable, ancho mínimo 90 y 52 a los lados; `@material/web` (`tabs/internal/tab.ts`, commit
    `dba9f5fe40`): un indicador por pestaña animado con FLIP, fundido con movimiento reducido.
- Decision:
  - **Pestañas de contenido: `Tabs`, `TabList`, `Tab`, `TabPanel` y `TabLabel`** (nombres planos,
    los de Radix, React Aria y Base UI: quien viene de ahí los reconoce). `Tabs` es un `<div>` que
    reparte por contexto `value` (controlado) o `defaultValue` (no controlado), **uno de los dos
    obligatorio en los tipos** (APG pide una elegida y sin JavaScript no hay de dónde sacarla), y
    `onValueChange(value, event)` (evento de clic o de tecla), como el RadioGroup. `TabList` es el
    `role="tablist"` y lleva el aspecto (`variant` primary o secondary, `layout` fixed o scrollable);
    `Tab` es un `<button role="tab">` con `aria-selected` y `aria-controls`; `TabPanel`, un
    `role="tabpanel"` con `aria-labelledby` y `tabIndex={0}`. Los `id` salen de `useId` y del valor
    (con `encodeURIComponent`, sin espacios); `id`, `aria-controls` y `aria-labelledby` no se aceptan
    como props (romperían la relación).
    - **Activación automática por defecto** (`activation="automatic"`: la flecha mueve el foco y
      elige, lo que APG recomienda si mostrar el panel es inmediato, como con paneles montados) y
      `activation="manual"` (las flechas solo mueven el foco; Enter o Espacio, los del botón,
      eligen). `@material/web` usa la manual por defecto; se prefirió APG.
    - **Contenido como el Button y los chips:** `<Tab value="a"><FlightIcon />Vuelos</Tab>`. El texto
      suelto va a la etiqueta (`.mk-tab-label`), `TabLabel` envuelve una etiqueta que no es texto,
      una `Badge` va sobre la esquina del icono (su texto para lectores después de la etiqueta, para
      que el nombre sea "Favoritos 3 nuevos") o después de la etiqueta si no hay icono, y cualquier
      otro elemento es el icono. Los fragmentos se aplanan. Sin etiqueta visible y sin `aria-label`
      ni `aria-labelledby`, `console.error` (no se puede exigir en los tipos).
  - **Paneles ocultos con `hidden` y montados por defecto** (conservan lo escrito, el estado de sus
    componentes y el desplazamiento; están en el HTML del servidor). `unmount` en un `TabPanel`
    desmonta su contenido mientras no está elegido, pero deja el elemento del panel, así
    `aria-controls` nunca apunta a un `id` que no existe. Se elige por panel.
  - **Navegación entre páginas: `TabNav` y `TabLink`, componentes propios** (no una prop de
    `TabList`). `TabNav` es un `<nav>` con el mismo aspecto (`variant`, `layout`) y `TabLink` un
    `<a>` con `href` o el `Link` del enrutador con `render` (átomo `Interactive`), activo con
    `active` → `aria-current="page"` (o el que ponga un `NavLink`), como los destinos de
    NavigationBar. Sin `tablist`, sin paneles, sin foco itinerante: Tab recorre los enlaces, como
    en cualquier lista de enlaces. `TabLink` es universal; `TabNav` es cliente solo para el
    deslizamiento del indicador y el desplazamiento (un `MutationObserver` sobre `aria-current`),
    sin JavaScript se ve igual.
    - Descartada una prop (`<TabList as="nav">` o `<Tabs links>`): un mismo componente cambiaría de
      roles, de teclado y del tipo de sus hijos (botones con `value` o enlaces con `href`) según una
      prop, y los tipos no podrían impedir un `Tab` con `href` dentro de un `tablist`. Con
      componentes propios, cada uno tiene los tipos y la semántica que le corresponden.
  - **Indicador: uno por pestaña, visible en la elegida, animado con FLIP** (`tab-motion.ts`): al
    cambiar la elegida, el indicador nuevo se anima con la Web Animations API desde el rect del
    anterior (`translate` y `width` en un keyframe con `offset: 0`, el final es su lugar), con la
    duración y el `linear()` de `--md-sys-motion-spring-default-spatial-*`. Con movimiento reducido
    esa duración es 0 y el nuevo aparece con un fundido (`fast-effects`), sin desplazarse. En la
    primary el indicador está dentro del contenido (`position: relative`) y mide su ancho menos 2 por
    lado; en la secondary, el contenido no está posicionado y mide la pestaña. Ancho y posición
    físicos (`left`, `width`), iguales en RTL.
    - Descartado **un indicador único medido con JavaScript**: sin JavaScript (Server Components,
      antes de hidratar) no estaría en su lugar, y necesita `ResizeObserver` para seguir cambios de
      ancho, de fuente o de contenido.
    - Descartado **CSS anchor positioning con transición**: Firefox no anima el cambio de ancla
      (sonda), habría que mantener un respaldo igual, y comparte el problema de antes de hidratar.
    - `scaleX` (como `@material/web`) se descartó porque deforma las esquinas redondeadas del primary.
  - **Scrollable:** `overflow-x: auto` sin barra (`scrollbar-width: none`; la barra taparía el
    indicador y el divisor), 52 a los lados, pestañas de 90 como mínimo; la elegida se centra con
    `scrollTo` en la barra (no `scrollIntoView`, que movería la página en vertical), suave salvo con
    movimiento reducido; el anillo de foco va por dentro para verse en los extremos.
  - **Fixed en un ancho chico:** la etiqueta va en una línea y se recorta con puntos suspensivos (el
    nombre accesible queda completo); para más de cuatro pestañas o etiquetas largas se recomienda
    `scrollable`. Descartadas las dos líneas de Compose: a 320 px con seis pestañas quedan 21 px de
    texto y parten las palabras ("Ini/cio").
  - **Foco itinerante compartido: `src/internal/roving-focus.ts`** (`useRovingFocus`,
    `updateRovingStops`, `rovingStops`), no exportado. Opciones: `stop` y `scope` (selectores),
    `orientation` (`horizontal`, `vertical`, `both`), `loop` (vuelta, por defecto sí), `preferred`
    (la parada cuando el foco está fuera: la pestaña elegida, como pide APG al volver con Mayús+Tab)
    y `activate` (si se pasa, mover el foco con teclado activa: Tabs automática; sin ella, manual,
    ChipGroup y la futura Toolbar). Mismo funcionamiento que el del ChipGroup (tabIndex sobre el
    DOM con `MutationObserver`, RTL, Inicio y Fin, sin deshabilitadas, sin modificadores,
    `focus({ focusVisible: true })`). El ChipGroup lo usa sin cambiar su conducta: sus 39 pruebas
    pasan sin tocarlas.
  - **Excepción al ADR-0003**, como ADR-0012 y ADR-0019: `Tabs`, `TabList`, `Tab`, `TabPanel` (en
    `Tabs.tsx`) y `TabNav` son cliente; `TabLink` y `TabLabel` son universales.
- Tradeoff accepted:
  - Un grupo de pestañas escrito en un Server Component hidrata `Tabs.tsx` entero; el contenido de
    los paneles puede seguir siendo de servidor (llega como hijos).
  - Paneles montados: todo el contenido se renderiza aunque no se vea. Un campo `required` dentro de
    un panel oculto bloquea el envío del formulario sin poder mostrarse ("invalid form control is not
    focusable"); se documenta validar por pestaña o usar `unmount` si el dato no es del formulario.
  - Sin barra de desplazamiento, quien usa un mouse sin rueda horizontal desplaza la scrollable con
    Mayús+rueda, el teclado o tocando una pestaña a medio ver (como Compose y `@material/web`).
  - `TabList` en un contenedor de grilla o flex sin `minmax(0, …)`/`min-width: 0` toma el ancho de
    todas las etiquetas enteras (su mínimo por contenido) y se sale; pasa lo mismo con la
    NavigationBar. Se dejó así: contenerlo (`contain: inline-size`) lo haría medir 0 en una fila flex.
  - `useRovingFocus` toca `tabIndex` de elementos que dibuja React (ya aceptado en ADR-0019).
  - El indicador de cada pestaña es un elemento más por pestaña.
- Revisit if: Firefox anima el cambio de ancla en anchor positioning y conviene un solo indicador sin
  JavaScript; React ofrece una forma universal de repartir estado a descendientes; hace falta buscar
  con Ctrl+F dentro de paneles ocultos (`hidden="until-found"` con `beforematch` existe en los tres
  motores: sería una opción más de `TabPanel`); los lectores de pantalla anuncian mal la barra de
  enlaces o la activación automática (VoiceOver y NVDA, pendiente); o las Toolbars necesitan algo que
  `roving-focus.ts` no cubre (paradas deshabilitadas enfocables con `aria-disabled`, como admite APG).
- Evidencia (2026-11-26):
  - `Tabs.test.tsx` (40 pruebas) en Chrome, Firefox y WebKit: roles y relaciones APG, ids, nombre de
    solo icono, teclado (una parada, flechas con vuelta, Inicio, Fin, RTL, deshabilitadas,
    modificadores, automática y manual con Enter y Espacio, la parada vuelve a la elegida),
    controlado y no controlado, paneles (`hidden` conserva lo escrito, `unmount`), medidas y colores
    por estilo y estado contra el kit, indicador animado congelado a 0 ms (también en RTL y con
    movimiento reducido), scrollable con la elegida visible sin mover la página y el anillo entero en
    los extremos, fixed a 320 px, insignias, `TabNav` con `aria-current`, `render`, Tab por enlace y
    deslizamiento. En el WebKit de macOS falla solo "Tab recorre cada enlace" (el Tab del sistema no
    llega a los enlaces); lo mismo sin Tab pasa. Más `forced-colors.test.tsx`, `a11y.test.tsx` y
    `contrast.test.tsx`.
  - `Chip.test.tsx`: 39 pruebas antes y 39 después, sin cambios, en los tres motores (en el WebKit
    local falla la de Tab, igual que antes del cambio: comprobado con el `ChipGroup.tsx` original).
  - Revisión visual en el playground (`#tabs`) a 320 y 1200 px, claro y oscuro, también en RTL.
- Actualización (2026-11-28, ítem 30 del plan, [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)): `TabLink` pasa de `active` a `current`, como los destinos de navegación y `ListItemAction`. `TabList`/`TabNav` conservan `variant` (`primary`/`secondary` son tipos de pestañas de Material, no roles de color).
- Actualización (2026-11-28, ítem 31 del plan, [ADR-0035](0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md); revisión de UX/UI § U2): `TabList` y `TabNav` con `layout="fixed"` avisan en desarrollo cuando una etiqueta queda recortada (`MK_TAB_LABEL_TRUNCATED`, con el `Fix:` de pasar a `layout="scrollable"`), una vez por barra. `fixed` sigue recortando con puntos suspensivos: que pase a desplazarse sola si no entra (la alternativa sin JavaScript de la revisión) cambiaría el comportamiento y no se pidió. Se mide en el cliente (`src/organisms/Tabs/tab-fit.ts`): una etiqueta está recortada si `scrollWidth - clientWidth > 1` (los dos son enteros y cada motor redondea distinto; con 1 px de tolerancia una etiqueta que entra justa no avisa), un cuadro después de cada cambio de tamaño de la barra (`ResizeObserver`, que también avisa al empezar) y después de `document.fonts.ready` (una fuente web cambia el ancho del texto sin cambiar el de la barra); una barra de 0 de ancho (oculta) no se mide, y una etiqueta de 0 en una barra visible sí cuenta (el recorte total). Después de avisar deja de observar. Las pruebas usan anchos con margen grande (seis etiquetas largas en 320 o 240 px; tres cortas en 400) para no depender de la fuente ni del motor. Un cambio de hijos sin cambio de tamaño no se vuelve a medir.
- Actualización (2026-11-29, decidido con el autor; se cumple el "Revisit if" de buscar con Ctrl+F dentro de paneles ocultos): **`findable` en `TabPanel`**, opcional y por panel, como `unmount`. Un panel `findable` oculto usa `hidden="until-found"` en lugar de `hidden`: la búsqueda en la página (Ctrl+F) y los enlaces a fragmentos de texto (`#:~:text=`) encuentran su contenido, y cuando el navegador lo revela (`beforematch`) las Tabs eligen la pestaña por el camino de siempre: `onValueChange(value, event)` con el evento nativo. `TabsChangeEvent` suma `Event` (`event.type === 'beforematch'`, `event.target` el panel), como pide el ADR-0034 (el evento, no un motivo aparte). Controladas, si la app no cambia `value` (veto), el panel vuelve a ocultarse al terminar la tarea: React no lo haría, su prop `hidden` no cambió.
  - **API:** una prop del panel y no de `Tabs`, porque se elige por contenido (una tabla de referencia sí, un formulario no hace falta) y convive con `unmount` en el mismo grupo. Nombre `findable` (dice para qué sirve; el JSDoc nombra `hidden="until-found"`), descartado `hiddenUntilFound` (describe el mecanismo y se lee como "oculto" en el JSX). **Con `unmount`, error de tipos**: `TabPanelProps` es una unión (`unmount?: false` con `findable`, o `unmount: true` con `findable?: false`); un panel desmontado no tiene nada que encontrar. Desde JavaScript gana `unmount` (`hidden` común), sin aviso.
  - **React 19.3 escribe `hidden` como booleano**: `hidden="until-found"` llega al DOM y al HTML del servidor como `hidden=""` (leído en `react-dom`: `hidden` está en la lista de atributos booleanos de `setProp` y del servidor). Por eso el valor se pone en un efecto de layout después de cada commit en que el panel queda oculto (antes de pintar, sin parpadeo), y la prop `hidden={!selected}` se mantiene: el HTML del servidor, antes de hidratar, y un navegador sin `beforematch` (se detecta `'onbeforematch' in HTMLElement.prototype`) quedan con `hidden` común. React no pelea con el navegador: compara props, no el DOM, así que cuando el navegador saca el atributo y la pestaña se elige, React pasa la prop de `true` a `false` y `removeAttribute` no encuentra nada; la limpieza del efecto vuelve a `hidden=""` solo si el atributo sigue en `until-found` (quitar `findable` con el panel oculto).
  - **La caja queda**: `until-found` oculta con `content-visibility: hidden`, no con `display: none`. El panel oculto pasa a `tabIndex={-1}` y `aria-hidden` (si no, quedaba en el orden de Tab y en el árbol de accesibilidad, vacío; `inert` no sirve, porque lo inerte no se busca), y `tabs.css` le quita relleno, margen, borde y alto con `!important` (en la capa gana a una clase de la app sin capa, como el `display: none` de `hidden`). Un `gap` del contenedor sigue contando cada panel oculto: separar con margen en la barra (la guía Tokens).
  - El oyente de `beforematch` ignora el de un panel anidado (el evento burbujea).
  - **Sonda en los tres motores (2026-11-29, Playwright 1.65: Chrome 158, Firefox 159, WebKit 27.2):** `onbeforematch` existe; `hidden="until-found"` da `content-visibility: hidden` y alto 0, y `el.hidden = 'until-found'` lo conserva como texto. Un fragmento de texto real (`#:~:text=…` al cargar) revela el elemento en los tres: `beforematch` burbujea, llega con el atributo todavía puesto, y después el navegador lo saca. `window.find()` encuentra el texto pero no lo revela en ninguno. No hizo falta respaldo por motor. En el sitio (una SPA que dibuja después de cargar), el fragmento de texto eligió la pestaña de punta a punta en Firefox; en Chrome y WebKit la búsqueda del fragmento corrió antes de que React dibujara (tiempo de la carga, no del componente). La barra de Ctrl+F no se puede manejar desde Playwright: probarla a mano.
  - Evidencia: `Tabs.test.tsx` suma 7 pruebas (51) en Chrome, Firefox y WebKit: atributo, `tabIndex`, `aria-hidden` y alto 0 con relleno propio; la revelación simulada (`beforematch` y después sacar el atributo, el orden del navegador) elige la pestaña con el evento y React no la vuelve a ocultar; clic entre paneles; controladas con veto; panel anidado; `unmount` gana (y `@ts-expect-error` en los tipos); HTML del servidor con `hidden=""` que pasa a `until-found` al hidratar sin errores. En el WebKit de macOS falla solo "Tab recorre cada enlace", como antes. Falsación: sin la llamada a `select` en el oyente fallan las dos pruebas de revelación. `scripts/build-api.ts` junta `boolean` con `false` de otra rama como `boolean`. Ejemplo "Findable panels" en `#tabs`, y la guía Tokens (`#tokens`) pasa a pestañas con paneles `findable`.
