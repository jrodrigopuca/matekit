# ADR-0033: FAB menu sobre el `Menu` de matekit, FAB que se transforma en el botón de cerrar y escalonado de Compose

- Status: accepted (2026-11-28)
- Drivers:
  - Ítem 27 del plan (Tanda D): FAB menu de Material 3 Expressive, "que reutiliza el Menu", con la forma y el
    foco como riesgo.
  - Fuentes: kit (`docs/research/05-medidas.md` § FAB menu) y Compose (`FloatingActionButtonMenu.kt`,
    `FabMenu*Tokens.kt`, la muestra); `@material/web` no tiene FAB menu. Detalle en
    `docs/research/07-jetpack-compose.md` § FAB menu.
  - Reutilizar `Menu` (ADR-0007: popover, anchor positioning, teclado APG, foco devuelto, clic afuera,
    `settleAnimations`) y `Fab` (tamaños, colores, elevación, átomos), sin duplicar lógica de popover ni de
    foco, como hizo el SplitButton (ADR-0032).
  - API por composición con nombres planos (ADR-0002).
- Decision:
  - **Patrón "menu button" de WAI-ARIA APG sobre el `Menu`, no un disclosure.** Un FAB menu es un botón que
    muestra una lista de acciones: es lo que APG llama menu button (`aria-haspopup="menu"`, `aria-expanded`,
    `role="menu"` con `menuitem`). Del `Menu` se aprovecha todo: Enter, Espacio y flecha abajo abren en el
    primero (el de arriba); flecha arriba, en el último, que es el más cercano al FAB (útil porque la lista
    está encima); flechas con vuelta, Inicio, Fin y letra; Escape y elegir devuelven el foco al FAB; Tab
    cierra y sigue; clic afuera o en el FAB abierto cierra. El disclosure (botón con `aria-expanded` y una
    lista de botones en el orden de Tab) es lo más parecido a Compose, cuya muestra deja los elementos como
    botones en el recorrido y agrega a mano "flecha abajo/Tab desde el FAB al primero" y "flecha arriba desde
    el primero al FAB": en web habría que reescribir eso, el cierre con Escape, el clic afuera y el foco
    devuelto, que el Menu ya tiene probados en los tres motores. La diferencia se anota en
    07-jetpack-compose.md.
  - **Cuatro partes**: `FabMenu` (un `Menu` con `open`/`defaultOpen`/`onOpenChange`, más `variant` primary,
    secondary o tertiary repartido por contexto; no dibuja elementos), `FabMenuTrigger` (un `MenuTrigger` con
    un `Fab` `<button>`; `size` sm/md/lg y `lowered` como el Fab), `FabMenuContent` (un `MenuContent` sin
    superficie) y `FabMenuItem` (un `MenuItem` de acción; icono y etiqueta como hijos). Cliente: el contexto del
    color y el `Menu` lo exigen (como ADR-0032); la transformación y la aparición son CSS.

    ```tsx
    <FabMenu color="tertiary-container">
      <FabMenuTrigger label="Crear"><AddIcon /></FabMenuTrigger>
      <FabMenuContent>
        <FabMenuItem onSelect={newNote}><EditIcon />Nota</FabMenuItem>
        <FabMenuItem onSelect={newList}><CheckIcon />Lista</FabMenuItem>
      </FabMenuContent>
    </FabMenu>
    ```

  - **Nombre del FAB: uno solo, que no cambia al abrir.** `label`, por defecto `"More actions"` (`strings.ts`,
    ADR-0028), también nombra al menú (`aria-labelledby`). Se descartó un par "abrir"/"cerrar": APG pide no
    cambiar el nombre de un botón cuyo estado anuncia `aria-expanded` (el lector diría "Cerrar, expandido"), y
    Compose deja un `contentDescription` fijo con el estado aparte. El JSDoc pide uno que nombre las acciones.
  - **La columna en la capa superior, anclada al FAB**: el popover del Menu, sin fondo, sombra ni relleno,
    encima del FAB y alineado a su borde final con `anchor()` físicos (`right: anchor(right)`, o `left:
    anchor(left)` con `:dir(rtl)`) y `bottom: anchor(top)` más 8 de margen; si no entra, los
    `position-try-fallbacks` del Menu lo dan vuelta. `position-area: top span-left/right` quedaba corrido
    unos 106 px en Firefox con el FAB en RTL, y sus palabras lógicas se resuelven con la dirección de la ventana
    en la capa superior. Elementos alineados al final con flex (`align-items: flex-end`), 4 entre ellos. La
    app ubica el FAB (como el `Fab`); la columna escapa de cualquier `overflow: hidden`.
  - **FAB que se transforma** (`aria-expanded` que pone MenuTrigger): de FAB común en `X-container` al botón de
    cerrar del kit (56 × 56, radio 28, `X` con `on-X`, icono de 20, elevación 3). Tamaño, márgenes, radio y
    tamaño del icono con FastSpatial, como el progreso de `ToggleFloatingActionButton`; el color con
    FastEffects (el FastSpatial de Expressive pasa de 1 y extrapolaría colores). En md y lg, el lugar del FAB no
    cambia: el botón de cerrar queda arriba y al final y los márgenes `block-end` e `inline-start` completan los
    80 o 96 (el `contentAlignment = TopEnd` de Compose), así que nada se mueve alrededor y la columna sigue al
    botón. Los dos iconos (el del uso y `CloseIcon`) se cruzan con opacidad; Compose cambia el icono a la
    mitad del progreso.
  - **Escalonado de Compose calculado en el render**: Compose anima un entero 0 → N con SlowEffects y muestra
    los elementos desde el FAB hacia arriba (al cerrar, desde arriba). `fabMenuStagger(N)` resuelve el mismo
    resorte crítico (rigidez 800) con el truncado del entero y el fin por `visibilityThreshold = 1`, y da las
    demoras de entrada y salida de cada elemento (3 elementos: 81/81/42 ms al abrir, 0/42/81 al cerrar).
    `FabMenuContent` cuenta sus hijos y pasa la demora por contexto; cada `FabMenuItem` la escribe en
    `--_enter-delay`/`--_exit-delay`. Cada elemento crece desde el borde final con `clip-path: inset(… round)`
    (el ancho recortado de Compose, FastSpatial) y aparece con opacidad (FastEffects); la entrada con
    `@starting-style` y la salida con el `data-closing` del Menu.
  - **La salida espera a los elementos**: `settleAnimations` acepta `{ subtree: true }` y el Menu lo usa
    cuando el contenido tiene `data-settle-subtree` (lo pone `FabMenuContent`), porque el contenedor no anima
    nada. El Menu común sigue esperando solo las suyas.
  - **Movimiento reducido**: los resortes espaciales valen 0 (tokens); además el elemento no se recorta, así
    que queda el fundido escalonado (effects) sin crecimiento.
  - **Deshabilitado** (`disabled` del MenuItem: anunciado, enfocable, no se activa): ni el kit ni Compose lo
    tienen; como un Button deshabilitado (on-surface al 10 % el contenedor y al 38 % el contenido), con el
    contenedor mezclado con `surface` y no con transparente porque flota sobre la página.
  - **Alto contraste**: elementos con contorno ButtonText interior que sigue la píldora (la columna sin el
    contorno del Menu), FAB abierto en Highlight como el disparador abierto del SplitButton, deshabilitado en
    GrayText. Sin diagnósticos nuevos (las partes fuera de un `FabMenu` lanzan `MK_PART_OUTSIDE_PARENT`).
- Tradeoff accepted:
  - Semántica distinta de Compose (menú y no botones en el recorrido): un usuario de lector de pantalla oye
    "menú" y navega con flechas, no con Tab. Es lo que APG espera de una lista de acciones detrás de un botón.
  - Los elementos tienen que ser hijos directos de `FabMenuContent` (el escalonado cuenta hijos).
  - Sin desplazamiento si las acciones no entran (Compose desplaza): se recomienda hasta seis.
  - Sin anchor positioning (respaldo de ADR-0007), la columna se ubica con la regla del Menu: arriba si abajo
    no entra y al borde derecho si a la izquierda no entra, que para un FAB en la esquina da el mismo lugar,
    pero sin los 8 px de separación.
  - El icono abierto es siempre `CloseIcon` (la muestra de Compose); sin parte para cambiarlo.
  - Los márgenes del FAB abierto en md y lg pisan los que ponga la app.
  - Sombra de los elementos (decidido con el autor el 2026-11-28): la de los tokens de Compose, nivel 4 con
    hover y 3 con foco y presionado, aunque el kit y el código de Compose no la dibujan. Las sombras son las
    mismas en tema claro y oscuro (`elevation.css`, igual que el kit); en oscuro se notan menos.
- Revisit if: en uso real la sombra de los elementos estorba o se pierde en tema oscuro (quitarla son tres
  reglas en `fab-menu.css`); m3.material.io (si se vuelve legible) o un `@material/web`
  con FAB menu muestran otra semántica; una app necesita más acciones de las que entran o cambiar el icono de
  cerrar; o Firefox corrige `position-area` en RTL, que permitiría volver a `position-area` lógico.
- Evidencia (2026-11-28):
  - `FabMenu.test.tsx` (27 pruebas) en Chrome, Firefox y WebKit: estructura y ARIA del menu button, nombre por
    defecto y propio que no cambia al abrir, props nativas y `ref` en las tres piezas, errores fuera del
    `FabMenu`; abrir con clic, elegir y foco devuelto, cerrar con el FAB y con clic afuera, controlado; Tab,
    Enter, flechas, Escape, flecha arriba al más cercano, letra y Tab que cierra; medidas del kit (56, radio 28,
    24, 24, 8; 4 entre elementos y 8 hasta el FAB), alineación al borde final en LTR y RTL; FAB cerrado y abierto
    en los tres tamaños (en la esquina superior final, también en el flujo); transiciones y movimiento reducido;
    colores de las tres variantes; demoras del escalonado, la salida que espera a los elementos y el recorte
    quitado con movimiento reducido; elemento deshabilitado. En WebKit de macOS fallan las dos que llegan con
    Tab a un `<button>` (ver CLAUDE.md).
  - Galerías de `a11y.test.tsx`, `contrast.test.tsx` (4 paletas × 3 niveles × 2 temas) y
    `forced-colors.test.tsx` en los tres motores; `settle-animations.test.tsx` con `subtree`.
  - Prueba de falsación: con 8 entre elementos falla la medida de la columna; sin el margen `inline-start` del
    FAB abierto falla la del FAB en el flujo.
- Actualización (2026-11-28, ítem 30 del plan, [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)): `FabMenu` pasa de `variant` (`primary`, `secondary`, `tertiary`) a `color` con los valores del `Fab` (`FabMenuColor`: `primary-container`, `secondary-container`, `tertiary-container`), el color del FAB cerrado: `<FabMenu variant="primary">` dibujaba `primary-container` y el mismo valor en un `Fab` dibujaba `primary`. `data-color` en el FAB y los elementos. `onOpenChange` recibe el `MenuOpenChangeReason`. El JSDoc de `FabMenuTrigger` repite que sus tamaños son los del FAB, no los del Button.
- Actualización (2026-12-01, M40 del plan, hallado por mk-mail, para la 0.3.0): **en el encabezado de un rail la
  columna se abre debajo del FAB, alineada a su borde inicial.** Con el FAB arriba de todo (`NavigationRailHeader`, o
  `NavigationSuiteHeader` con la suite como rail) no hay lugar encima: el `position-try-fallbacks` del Menu la daba
  vuelta hacia abajo, pero con el borde final alineado y el escalonado desde abajo, sobresaliendo hacia el inicio por
  encima del rail y del contenido (captura de mk-mail a 1440).
  - Fuentes: Compose `FloatingActionButtonMenu.kt` (commit `76990c62ac`, 2026-11-20): `horizontalAlignment`
    (`Alignment.End` por defecto) alinea los elementos y el botón dentro de la disposición; la columna siempre va
    encima del botón (el botón se ubica abajo). La demo `FloatingActionButtonMenuDemos.kt` prueba End, Center y Start
    (FAB en `BottomStart` y abierto en `TopStart`). Ninguna fuente pone el menú en un encabezado arriba de la
    pantalla, y el `NavigationSuiteScaffold` de Compose usa el mismo `primaryActionContent` en el encabezado del rail y
    sobre la barra (ADR-0045), así que un FAB menu en el rail es un uso posible que Compose no resuelve aparte. Reply
    usa un `Fab` simple en el rail.
  - Decisión de matekit: el lado de la columna es el del contenido (abajo) y la alineación, la del FAB (`Start`): con
    CSS sobre el contexto (`:is(.mk-navigation-rail-header, .mk-navigation-suite-header)`), `top: anchor(bottom)` y
    `left: anchor(left)` (en RTL `right: anchor(right)`), 8 de separación, elementos alineados al inicio y recortados
    desde el borde inicial, y el escalonado desde el FAB hacia abajo con las mismas demoras contadas desde arriba
    (`FabMenuItem` escribe también `--_enter-delay-below` y `--_exit-delay-below`). El orden del DOM sigue siendo el de
    arriba hacia abajo (las flechas no se invierten: el primero es el más cercano al FAB). Abierto en md o lg, el botón
    de cerrar queda arriba al inicio (el `TopStart` de la demo), con el margen `inline-end` en lugar del `inline-start`.
    Con la barra de la suite, el menú va en `NavigationSuiteBarFab` y se abre hacia arriba, como siempre.
  - Descartado: documentar que el rail solo lleva un `Fab` (mk-mail necesitaba tres acciones en Groups y la suite
    comparte el contenido del FAB entre rail y barra); invertir el orden visual con `column-reverse` (las flechas
    irían al revés de lo que se ve, WCAG 2.4.3); detectar el vuelco del `position-try` (las consultas de anclado no
    están en los tres motores).
  - Pruebas en `FabMenu.test.tsx` ("en el encabezado de un rail"): debajo y alineada al inicio en los dos encabezados,
    RTL, escalonado y recorte, y el botón de cerrar md arriba al inicio. Falsada quitando la regla de la columna
    (fallan 3). Rodeo de mk-mail que se puede quitar: ninguno (no tenía; el `GroupsFabMenu` del rail se ve bien sin
    cambios).
  - Revisit if: Material publica cómo se abre un FAB menu desde un rail; o las consultas de anclado
    (`@container anchored(fallback: …)`) llegan a los tres motores y la columna puede seguir al lado al que se dio
    vuelta en cualquier lugar.
