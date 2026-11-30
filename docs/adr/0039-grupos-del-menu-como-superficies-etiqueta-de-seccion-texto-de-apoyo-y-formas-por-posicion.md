# ADR-0039: Grupos del Menu como superficies propias, etiqueta de sección, texto de apoyo como descripción y formas por posición de los elementos

- Status: accepted (2026-11-29)
- Actualización (2026-11-29, revisión del autor de tres puntos abiertos; detalle en § Revisión del
  2026-11-29 al final): aviso `MK_MENU_ITEM_OUTSIDE_GROUP` por un hijo fuera de los grupos; la etiqueta
  pasa a una base interna común con un `SelectGroupLabel` propio (el `SelectGroup` pierde la prop
  `label`); y la barra de desplazamiento clásica de un menú con grupos se puede arrastrar.
- Complementa: [ADR-0007](0007-menu-popover-y-anchor-positioning.md) (el popover y su posición, sin cambios),
  [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres planos),
  [ADR-0036](0036-select-combobox-apg-de-solo-lectura-con-la-caja-del-textfield-la-lista-del-menu-y-select-nativo-oculto.md)
  (el `SelectGroup` pasa a tener su `SelectGroupLabel`, sobre la base común de la etiqueta de este ADR) y
  [ADR-0017](0017-stack-y-group.md) (la misma idea de esquinas por posición, resuelta acá sin `Group`).
- Por qué un ADR nuevo y no una actualización del ADR-0007: suma tres partes públicas, cambia quién dibuja la
  superficie del menú cuando hay grupos y reabre una decisión anotada en `07-jetpack-compose.md` § Menu (el
  radio del último elemento). El ADR-0007 decide la capa y la posición, que no cambian.
- Drivers:
  - Ítem 34 del plan (decidido con el autor el 2026-11-29), de `docs/research/15-novedades-expressive-compose.md`:
    grupos, etiqueta de sección y texto de apoyo como los de Compose, y evaluar si se reabre "no redondear el
    último elemento" ("evaluar la complejidad y si vale la pena").
  - Compose, `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`: `Menu.kt` (commit
    `23acf55b06`, 2026-10-19: `DropdownMenuPopup` es la capa, sin fondo; `DropdownMenuGroup` es un `Surface` con
    la forma, el color y la sombra del menú y 2 de relleno vertical; el `DropdownMenuItem` Expressive pide
    `shape` y trae `supportingText`, en Body Medium debajo de la etiqueta, con 2 más arriba y abajo y el relleno
    vertical de 12 de los seleccionables), `MenuDefaults.kt` (commit `63794cfe9e`, 2026-08-31: `groupShape`,
    `itemShape`, `GroupSpacing`, `DropdownMenuGroupLabel` de 32 en Label Large, `HorizontalDividerPadding`) y
    `tokens/SegmentedMenuTokens.kt`, `StandardMenuTokens.kt` y `VibrantMenuTokens.kt` (commit `160825094a`,
    2026-08-05: `SegmentedGap` 2, `GroupShape` Small, `ContainerShape` Large, `ItemShape` Extra Small,
    `ItemFirstChildShape`/`ItemLastChildShape` Medium, `ItemSupportingTextFont` Body Medium,
    `ItemSupportingTextColor` On Surface Variant / On Tertiary Container y sus variantes de seleccionado y
    deshabilitado).
  - Kit (`docs/research/05-medidas.md` § Menu): "Etiqueta de sección" de 32, relleno exterior 0, 4 e interior
    6, 12, 0, 12, Label Large, On Surface Variant (Vibrant: On Tertiary Container); "el último elemento lleva
    radio 16 abajo".
  - WAI-ARIA APG, "Menu and Menubar": `group` dentro de `menu`, con nombre; las flechas recorren todos los
    elementos.
- Decision:
  - **Partes** (ADR-0002), cliente en `Menu.tsx` (comparten un id por contexto, como `DialogHeadline`, con
    `useRegisteredId` de `src/internal/modal-dialog.ts`):
    - `MenuGroup`: `<div role="group">` con `aria-labelledby` a su etiqueta si la tiene (un
      `aria-labelledby` propio gana). Fuera de un `Menu`, `MK_PART_OUTSIDE_PARENT`.
    - `MenuGroupLabel`: el título del grupo, que lo nombra; no se enfoca y las flechas y la búsqueda por letra
      no lo ven (no es un elemento). Fuera de un `MenuGroup`, `MK_PART_OUTSIDE_PARENT`. Es una parte y no una
      prop `label` como en el `SelectGroup` porque el menú se arma por partes (el `DropdownMenuGroupLabel` de
      Compose también es una pieza aparte) y así puede ir sin etiqueta.
    - `MenuItemSupporting`: el texto de apoyo, con el nombre de `ListItemSupporting` y `SelectSupporting`. Es la
      **descripción** del elemento (`aria-describedby`, con un `aria-describedby` propio que gana) y queda fuera
      del nombre con `aria-hidden` (la descripción sigue la referencia aunque esté oculto). La búsqueda por
      letra no lo lee. Fuera de un `MenuItem`, `MK_PART_OUTSIDE_PARENT`.
  - **Superficies:** con algún `MenuGroup` hijo (`:has(> .mk-menu-group)`), `MenuContent` deja de pintar
    fondo, sombra y radio y cada grupo es la superficie (fondo del tema, elevación 3 del kit, 2 arriba y
    abajo), separados 2. Sin grupos, el menú es el de siempre. El contenedor sigue siendo el que se desplaza;
    para que su recorte no corte la sombra de los grupos de los bordes, se agranda 16 px de cada lado con un
    relleno y lo compensa con un margen negativo (los grupos quedan donde quedaría el menú, también en la
    posición de respaldo del ADR-0007), y no toma el puntero (`pointer-events: none`; los grupos sí): un clic
    en ese borde o entre dos grupos es "afuera", como en Compose, donde la capa mide lo que miden los grupos.
  - **Forma de los grupos por posición**, con CSS y sin índices (`:nth-child(1 of .mk-menu-group)` y
    `:nth-last-child(…)`): el primero Large arriba y Small abajo, los del medio Small, el último al revés, uno
    solo Large en las cuatro (`MenuDefaults.groupShape`).
  - **Forma de los elementos por posición (se reabre la decisión de `07-jetpack-compose.md` § Menu):** el
    primer elemento de su grupo, o del menú sin grupos, Medium (12) arriba; el último, Medium abajo; los
    demás y uno solo, Extra Small (4); seleccionado, Medium en las cuatro (`MenuDefaults.itemShape`). Con
    `:nth-child(1 of .mk-menu-item)`: los divisores y las etiquetas no cuentan. Se aplica también a las
    opciones del `Select`, que usan el elemento del menú. El `FabMenu` no cambia (sus elementos fijan su
    radio).
  - **Etiqueta de sección:** la del kit (32, 0 4 afuera, 6 12 0 12 adentro, Label Large, On Surface Variant u
    On Tertiary Container en Vibrant). Primera versión: en `menu.css` como `.mk-menu-group-label`, que la
    etiqueta del `SelectGroup` reutilizaba; desde la revisión del 2026-11-29, en la base interna común
    (`.mk-group-label`, ver al final).
  - **Texto de apoyo:** Body Medium en el color del token (`ItemSupportingTextColor`: On Surface Variant,
    Vibrant On Tertiary Container, seleccionado On Tertiary Container u On Tertiary, deshabilitado al 38 %),
    que es el mismo del contenido final del elemento; el elemento crece de 44 a 64 (12 arriba y abajo) y la
    fila a 68. Como la etiqueta es un nodo de texto sin caja, el elemento con apoyo pasa a grilla (icono y
    final en las dos filas, apoyo debajo del texto, un `::before` reserva la columna del icono); sin apoyo
    sigue siendo flex.
  - **Teclado y búsqueda por letra sin cambios:** `menuItems()` ya buscaba en todo el menú, así que las
    flechas, Inicio y Fin cruzan los grupos como una sola lista.
  - Alto contraste: el contorno CanvasText pasa a cada grupo, la etiqueta en CanvasText y el apoyo con el
    color del sistema del elemento (HighlightText, GrayText).
- Evaluación del radio del último elemento (pedida por el autor el 2026-11-29):
  - Antes (2026-11-24): "sin aplicar; el dato del kit parece describir el marco del elemento, que en matekit
    no se dibuja". Compose tenía los tokens (`ItemFirstChildShape`, `ItemLastChildShape`) pero no una API.
  - Ahora: la forma por posición es la API pública del menú Expressive (`shape` obligatorio en el
    `DropdownMenuItem` Expressive, con `leadingItemShape`/`middleItemShape`/`trailingItemShape` e
    `itemShape(index, count)`), y el kit también redondea el último. Las dos fuentes dicen que la forma
    depende de la posición; difieren en el valor (kit 16 en el marco de 48, Compose 12 en el elemento de
    44). Se toma el de Compose: es el elemento que se ve (capa de estado, onda, anillo, seleccionado), y 12 es
    concéntrico con el radio 16 del contenedor a 4 de distancia.
  - Costo: unas 12 líneas de CSS con variables (`--_item-radius-top`/`-bottom`) y dos pruebas existentes
    ajustadas; sin JavaScript ni API. Por eso se aplica.
  - Lo que no se hace: el cambio de forma del grupo al dejar el puntero (`MenuGroupShapes.inactiveShape`,
    Small con FastSpatial): es un detalle de movimiento que pide recordar si el grupo tuvo el puntero; queda
    para cuando un proyecto lo pida.
- Tradeoff accepted:
  - Un elemento suelto en un menú con grupos queda sin superficie (transparente): se documenta "todos en
    grupos". Primera versión sin aviso; desde la revisión del 2026-11-29, `MK_MENU_ITEM_OUTSIDE_GROUP` en
    desarrollo (ver al final).
  - El borde de 16 px que deja ver la sombra no toma el puntero: con barras de desplazamiento clásicas
    (Windows), la barra de un menú con grupos que se desplaza queda 16 px afuera de los grupos.
    Primera versión: no se podía usar con el mouse (en Chrome el arrastre llegaba a la barra pero el
    toque contaba como afuera y cerraba el menú); resuelto en la revisión del 2026-11-29 (ver al final).
  - Las opciones del `Select` toman la forma por posición también dentro de sus grupos, aunque ahí los
    grupos no son superficies separadas.
  - El color del texto de apoyo sigue al token y no al componente de Compose, que hoy le pasa el color de la
    etiqueta (`LocalContentColor`, con un `TODO replace with token` para la tipografía): con el token hay
    jerarquía, como en la List; los dos colores pasan `contrast.test.tsx`.
- Revisit if: el kit o Compose cambian la forma por posición o el color del apoyo; un proyecto necesita el
  cambio de forma del grupo con el puntero, submenús dentro de un grupo (ítem 36) o un aviso por elementos
  sueltos; o la barra de desplazamiento de un menú con grupos resulta un problema real (ver § Revisión,
  punto 3, para lo que se evaluó).

## Revisión del 2026-11-29 (tres puntos abiertos, decididos con el autor)

1. **Aviso por un hijo fuera de los grupos (`MK_MENU_ITEM_OUTSIDE_GROUP`).** Con algún `MenuGroup` hijo
   directo de `MenuContent`, cualquier otro hijo directo (un `MenuItem`, un `MenuDivider`, un elemento
   propio) queda sin superficie. `MenuContent` lo revisa en el DOM después de cada render, como el
   `ButtonGroup` (`MK_BUTTON_GROUP_FOREIGN_CHILD`): ve también lo que dibuja un componente propio, mira
   los mismos hijos directos que deciden el aspecto agrupado (`:has(> .mk-menu-group)`) y funciona con el
   menú cerrado (el contenido está montado). Solo en desarrollo (`isDevelopment()` antes de tocar el DOM
   y `mkWarn`), una vez por menú; `details.elements` lleva el rol o la etiqueta de cada hijo suelto.
   Aviso y no error: el menú funciona, se ve mal.
2. **Base común de la etiqueta de grupo.** Al autor le resultaba confuso que un Menu usara algo llamado
   "Select…" (la clase) y al revés, y quiere que cada uno pueda crecer por su lado. Queda una base
   **interna** (`src/internal/group-label.tsx`, no exportada: no hay un tercer nombre público) que es
   dueña del marcado (`<div>` sin rol ni `tabindex`; `<li>` con `as="li"`, ver la extensión de abajo), de la clase común `mk-group-label` (su CSS en
   `src/internal/group-label.css`, importado antes de `menu.css` y `select.css`, con el bloque de alto
   contraste), del registro del id que nombra el grupo (`useGroupLabel` en el grupo, `GroupLabel` en la
   etiqueta, con `useRegisteredId`) y de no ser un elemento de la lista (sin rol `menuitem*` u `option`,
   así que flechas y búsqueda por letra la saltean). Cada parte pública la envuelve con su propia
   comprobación de contexto y su clase: `MenuGroupLabel` (`mk-group-label mk-menu-group-label`, fuera de
   un `MenuGroup` lanza `MK_PART_OUTSIDE_PARENT`) y la nueva `SelectGroupLabel`
   (`mk-group-label mk-select-group-label`, fuera de un `SelectGroup`, igual). El `SelectGroup` pierde la
   prop `label` sin transición (paquete sin publicar), por la decisión de "partes, como el TextField" del
   ADR-0036; ahora también puede ir sin etiqueta, y un `aria-labelledby` propio gana, como en el menú. El
   color sigue saliendo de `--_group-label` de la lista (`.mk-menu`):
   el resultado visual es el mismo (las pruebas de medidas y colores de los dos no cambiaron). La
   etiqueta del Select tenía `role="presentation"`; la base no lo pone (un `<div>` ya no tiene rol) y axe
   pasa en las galerías de los dos.
   - Extensión (2026-11-29, aprobada por el autor): `SearchSuggestionGroup` también pierde su prop `label`
     y gana `SearchSuggestionGroupLabel` sobre la misma base (ADR-0026). Su etiqueta tenía otro aspecto
     (subtítulo de lista, Title Small, en `search.css`) y otro marcado (un `<li role="presentation">`
     dentro del `<ul role="group">`), que se conservan: la base acepta `as="li"`, y el CSS se partió en
     `.mk-group-label`, solo lo que no es aspecto (`box-sizing`, `user-select: none`, CanvasText en alto
     contraste), y `.mk-menu .mk-group-label`, la etiqueta de sección del kit dentro de una lista de menú
     (el `MenuContent` y la lista del `Select`, que reutiliza `.mk-menu`). Así la base no le impone el
     aspecto del menú a las sugerencias, y Menu y Select siguen viéndose igual (sus pruebas de medidas,
     colores, contraste y alto contraste no cambiaron).
   - Extensión (2026-11-29, pedido del autor, con el ítem 24d): `.mk-group-label` suma `cursor: default`
     junto a `user-select: none`: al pasar el puntero por un título de grupo se veía la barra de texto,
     aunque no se puede seleccionar. Vale para las cuatro partes sobre la base (`MenuGroupLabel`,
     `SelectGroupLabel`, `SearchSuggestionGroupLabel` y la nueva `NavigationRailSectionLabel` del rail,
     actualización del ADR-0029, que usa la base sin `as`: un `<div>`, porque el rail no tiene semántica
     de lista). Las pruebas de Menu, Search y NavigationRailSection comprueban el `cursor` calculado.
3. **Barra de desplazamiento de un menú con grupos.** Investigado antes de decidir (fuentes leídas con
   `gh api` en cada repositorio):
   - Material Web (`menu/internal/_menu.scss`, `menu.ts`): la superficie con la elevación no se desplaza
     (`overflow: visible`) y un `.items` interno se desplaza con la barra nativa.
   - React Spectrum 2 (`s2/src/Popover.tsx`, `Menu.tsx`): sombra en el elemento exterior del popover,
     desplazamiento con barra nativa en un div interno (o el propio Menu).
   - Radix Themes (`dropdown-menu.tsx`, `_internal/base-menu.css`): sombra en el contenido exterior con
     `overflow: hidden` y un `ScrollArea` adentro (barra propia dibujada con divs); Radix primitives y
     Base UI no ponen `overflow` en el menú (lo decide la app); su `Select` oculta la barra nativa y usa
     flechas de desplazamiento, y su `ScrollArea` oculta la nativa y dibuja la suya.
   - MUI (`Popover.js`, `Menu.js`) y Fluent UI v9 (`useMenuPopoverStyles.styles.ts`): la misma superficie
     tiene la sombra y se desplaza con la barra nativa; aceptan que se recorte la sombra de los hijos.
   - Zag/Ark: sin estilos. Compose (`Menu.kt`, `MenuSamples.kt`): el `DropdownMenu` clásico desplaza
     dentro de la superficie; el popup con grupos, donde cada `DropdownMenuGroup` tiene su sombra, **no se
     desplaza**: nadie resuelve una columna de superficies con sombra propia que se desplace.
   - CSS: `overflow-clip-margin` solo vale con `overflow: clip` (no en un contenedor que se desplaza) y
     `scrollbar-gutter` reserva lugar pero no mueve la barra.
   - Y todas deciden "afuera" por contención en el DOM: el relleno del popup cuenta como adentro. El
     "afuera" del borde transparente es propio de matekit (por Compose, donde la capa mide los grupos).
   Opciones evaluadas: (a) un viewport interno que se desplace, como Material Web y Spectrum, sirve
   cuando una sola superficie tiene la sombra; acá el viewport recortaría igual las sombras de los grupos
   (habría que repetir el relleno adentro), así que no cambia nada; (b) ocultar la barra nativa y dibujar
   una propia alineada a los grupos (ScrollArea de Radix y Base UI): resuelve también la posición, pero es
   un componente de desplazamiento propio (pulgar, arrastre, teclado, RTL, alto contraste), no es barato;
   (c) aceptar el recorte de la sombra en los bordes (MUI, Fluent): pierde el aspecto de Compose;
   (d) devolverle el puntero al contenedor solo cuando la barra es clásica y tratar como afuera un toque
   en su caja de relleno (el borde y el hueco entre grupos) que cae sobre el propio contenedor.
   **Elegida (d)**, barata y reversible: `MenuContent` mide la barra al abrir y en cada cambio de tamaño
   (`ResizeObserver`; clásica si `offsetWidth - clientWidth > 0`) y pone `data-classic-scrollbar`, que en
   `menu.css` devuelve `pointer-events: auto` al contenedor con grupos; el `pointerdown` de afuera trata un
   toque cuyo destino es el propio contenedor como afuera salvo que caiga fuera de su caja de relleno
   (`offsetX`/`offsetY` contra `clientWidth`/`clientHeight`: la barra; en RTL queda a la izquierda y
   `offsetX` da negativo). Con barras superpuestas (macOS por defecto, móviles) no cambia nada: el borde
   sigue sin tomar el puntero y el toque pasa a lo que haya debajo. Lo que no cambia: el relleno y el
   margen negativo de 16 (la sombra no se recorta), la posición de respaldo y el hueco de 2 entre grupos,
   que sigue siendo afuera.
   - Comprobado: con Chrome 158 lanzado por Playwright sin `--hide-scrollbars` y con
     `--disable-features=OverlayScrollbar` (barra clásica de 15 px) sobre el playground, un menú de 36
     elementos en tres grupos: arrastrar el pulgar lo desplaza (470 px) y no lo cierra, y un clic en el
     borde transparente lo cierra con `outside`; con el comportamiento anterior (sin el atributo) el mismo
     arrastre lo cerraba con `outside`. Las pruebas de Vitest no pueden mostrar barras (Playwright lanza
     Chromium con `--hide-scrollbars` y Firefox y WebKit de macOS las superponen): simulan el ancho con
     `clientWidth` y prueban los toques reales en la barra, el borde y el hueco.
   - Costo aceptado: con barra clásica, el borde de 16 alrededor de los grupos toma el puntero; un clic
     ahí cierra el menú pero ya no llega al elemento de la página que está debajo (con barras
     superpuestas, sí). La barra sigue 16 px afuera de los grupos.
   - Revisit if: hace falta la barra alineada con los grupos o con estilo propio (entonces, la opción (b));
     o Compose publica un menú con grupos que se desplaza.
