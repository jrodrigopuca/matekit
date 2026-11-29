# ADR-0039: Grupos del Menu como superficies propias, etiqueta de sección, texto de apoyo como descripción y formas por posición de los elementos

- Status: accepted (2026-11-29)
- Complementa: [ADR-0007](0007-menu-popover-y-anchor-positioning.md) (el popover y su posición, sin cambios),
  [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres planos),
  [ADR-0036](0036-select-combobox-apg-de-solo-lectura-con-la-caja-del-textfield-la-lista-del-menu-y-select-nativo-oculto.md)
  (el `SelectGroup` pasa a usar la etiqueta de este ADR) y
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
    On Tertiary Container en Vibrant), en `menu.css` como `.mk-menu-group-label`; la etiqueta del
    `SelectGroup` pasa a usar esa clase (antes la copiaba en `select.css`).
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
    grupos" y no hay aviso (contar los hijos pediría recorrerlos en el render o medir el DOM).
  - El borde de 16 px que deja ver la sombra no toma el puntero: con barras de desplazamiento clásicas
    (Windows), la barra de un menú con grupos que se desplaza no se puede arrastrar con el mouse (la rueda,
    el teclado y el toque sí desplazan), y queda 16 px afuera de los grupos.
  - Las opciones del `Select` toman la forma por posición también dentro de sus grupos, aunque ahí los
    grupos no son superficies separadas.
  - El color del texto de apoyo sigue al token y no al componente de Compose, que hoy le pasa el color de la
    etiqueta (`LocalContentColor`, con un `TODO replace with token` para la tipografía): con el token hay
    jerarquía, como en la List; los dos colores pasan `contrast.test.tsx`.
- Revisit if: el kit o Compose cambian la forma por posición o el color del apoyo; un proyecto necesita el
  cambio de forma del grupo con el puntero, submenús dentro de un grupo (ítem 36) o un aviso por elementos
  sueltos; o la barra de desplazamiento de un menú con grupos resulta un problema real (entonces, un
  contenedor interno que se desplace sin recortar la sombra).
