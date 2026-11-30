# ADR-0040: Submenús del Menu como partes planas con estado propio, popover manual anidado al costado del elemento y gracia del puntero

- Status: accepted (2026-11-29)
- Complementa: [ADR-0007](0007-menu-popover-y-anchor-positioning.md) (la capa y la posición del menú; acá se
  cierra su nota "Si se agregan submenús, evaluar `popover="auto"` anidado"),
  [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres planos),
  [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (`open`/`defaultOpen`/`onOpenChange(open, reason)`), [ADR-0039](0039-grupos-del-menu-como-superficies-etiqueta-de-seccion-texto-de-apoyo-y-formas-por-posicion.md)
  (grupos: el submenú va dentro de un grupo y puede tener los suyos), [ADR-0021](0021-tooltip-nombre-descripcion-y-rich-con-acciones.md)
  (la corrección de una posición mal resuelta por un motor) y [ADR-0006](0006-iconos-atomo-y-set-acotado.md)
  (el set de iconos suma `arrow_right`, que ese ADR ya anticipaba como "flecha de submenú").
- Drivers:
  - Ítem 36 del plan, de `docs/research/15-novedades-expressive-compose.md` § Menus: popup anidado al
    costado final del elemento, abierto con clic o con el puntero, teclado APG con las flechas laterales.
  - Kit de Figma (`docs/research/05-medidas.md` § Menu, "Elemento (Standard)", leído por el autor el
    2026-11-29): el único dibujo de submenú es el estado "Active (submenú abierto)" del elemento: el mismo de
    48, capa `On Surface` al 8 % y el icono `arrow_right` de Material Symbols como elemento final (caja de 20,
    triángulo de 4,17 × 8,33); igual en Vibrant. No dibuja el submenú abierto.
  - Compose, `compose/material3/material3/`: `samples/.../MenuSamples.kt` (`MenuWithCascadingMenusSample`:
    dentro de un `Box` con el `DropdownMenuItem`, otro `DropdownMenuPopup` con
    `rememberDropdownMenuPopupPositionProvider(MenuAnchorPosition.End)`, abierto si el elemento está marcado o
    con el puntero encima, flecha `Icons.AutoMirrored.Filled.ArrowRight`), `Menu.kt` e
    `internal/MenuPosition.kt` (commit `23acf55b06`, 2026-10-19: `MenuAnchorPosition.End` prueba en x
    `startToAnchorEnd`, `endToAnchorStart` y el borde de la ventana, y en y `topToAnchorTop`,
    `bottomToAnchorBottom` y el borde de la ventana; `offset` 0; el ancla del ejemplo es el `Box`, que incluye
    el relleno de 4 de los costados del elemento) y `MenuDefaults.kt` (`rememberDropdownMenuPopupPositionProvider`
    sin separación por defecto).
  - Tercera fuente para teclado, puntero y forma de la API: WAI-ARIA APG "Menu and Menubar" (flecha derecha
    abre el submenú y enfoca su primer elemento; flecha izquierda y Escape lo cierran y vuelven al elemento
    padre; Tab cierra todo; `aria-haspopup` y `aria-expanded` en el elemento); el `md-sub-menu` de Material Web
    (`menu/internal/submenu/sub-menu.ts`, commit `58ce7b620c`, 2026-05-21: `hoverOpenDelay` y
    `hoverCloseDelay` de 400 ms, solo con el mouse y no con el dedo, el clic solo abre, Enter, Espacio y la
    flecha según la dirección abren y enfocan el primero, Escape cierra solo un nivel y la elección cierra
    todos); Radix y React Aria (partes `Sub`/`SubTrigger`/`SubContent`, estado abierto propio del submenú y
    un triángulo de gracia para el puntero). El APG, Radix y React Aria se tomaron de lo conocido y no se
    releyeron para este ADR; el código de Compose y de Material Web sí (commits citados).
  - Sonda en los tres motores (Playwright, 2026-11-29) con un `popover="manual"` (el menú) que contiene un
    `popover="auto"` (el submenú): abrir el submenú **cierra cualquier otro `auto` de la página** (el manual
    no está en la pila de los `auto`); un clic en otro elemento del menú lo cierra (cierre ligero); un clic en
    su disparador con el submenú abierto lo cierra en el `pointerdown` y no lo vuelve a abrir; Escape lo
    cierra; **ocultar el menú no cierra el submenú** (queda `:popover-open`, sin dibujarse): la cascada del
    navegador solo existe entre `auto`. Un `manual` dentro de un `manual` oculto también queda abierto y sin
    dibujarse. Igual en Chrome, Firefox y WebKit.
- Decision:
  - **Partes planas (ADR-0002):** `MenuSub` (no dibuja nada; agrupa), `MenuSubTrigger` (el elemento que lo
    abre) y `MenuSubContent` (la capa). Van donde va un elemento: en `MenuContent`, en un `MenuGroup` o en
    otro `MenuSubContent`.

    ```tsx
    <MenuContent>
      <MenuItem>Rename</MenuItem>
      <MenuSub onOpenChange={(open, reason) => …}>
        <MenuSubTrigger><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuSubTrigger>
        <MenuSubContent>
          <MenuItem onSelect={copyLink}>Copy link</MenuItem>
          <MenuItem onSelect={email}>Email</MenuItem>
        </MenuSubContent>
      </MenuSub>
    </MenuContent>
    ```
  - **Estado (ADR-0034):** `MenuSub` tiene una parte disparadora, así que lleva `open`/`defaultOpen`/
    `onOpenChange(open, reason)` con `useOpenState`, y el motivo es `MenuSubOpenChangeReason`: `trigger`
    (clic, Enter, Espacio, flecha hacia el submenú), `hover` (el puntero descansó, o pasó a otro elemento, o
    salió y no llegó), `escape`, `arrow` (la flecha de vuelta), `replaced` (se abrió otro submenú del mismo
    menú), `select`, `tab`, `outside` (cierran todo el árbol; el `Menu` recibe el mismo motivo, sin motivos
    nuevos en `MenuOpenChangeReason`) y `parent` (el menú de arriba se cerró por otra cosa, por ejemplo la
    app). Controlado, el submenú se ve solo mientras el menú que lo contiene está abierto.
  - **Contexto por nivel:** `MenuSub` da a sus hijos el mismo contexto que el `Menu` (abrir, cerrar, foco,
    ids, ancla), así `MenuItem`, `MenuGroup` y el resto funcionan adentro sin cambios. Elegir, Tab y el clic
    afuera suben hasta el `Menu`; la cascada cierra cada submenú abierto con ese motivo. `MenuContent` y
    `MenuSubContent` dibujan la misma superficie interna (`MenuSurface`), que también lleva el registro del
    submenú abierto de su nivel (uno a la vez).
  - **Capa: `popover="manual"` anidado en el DOM, no `auto`.** Por la sonda: `auto` cerraría popovers ajenos
    de la app al abrirse, no respeta el estado controlado, choca con la gracia del puntero (el cierre ligero
    llega con cualquier clic en el menú) y no cierra en cascada con el menú, que es `manual` (ADR-0007). El
    submenú vive dentro del menú en el DOM (hermano de su disparador): hereda la dirección (`:dir()`), el tema
    y las variables, y el clic afuera de la raíz lo cuenta como adentro. Los efectos que cruzan niveles
    filtran por el `role="menu"` más cercano (los elementos que recorren las flechas, las teclas que maneja
    cada nivel). axe acepta un `menu` como hijo de un `menu` o de un `group` (`aria-required-children`).
    Un submenú que se abre junto con su menú (por ejemplo `defaultOpen` en los dos) espera a que el menú se
    muestre: si se mostrara antes, quedaría debajo de él en la capa superior.
  - **Posición, con JavaScript y no con anchor positioning:** el inicio del submenú contra el final del
    elemento, con los bordes de arriba alineados; si no entra, del otro lado; si no entra abajo, alineado
    abajo; si no entra de ningún lado, dentro de la ventana (los tres candidatos de Compose). Un margen de
    inicio de 4 (el relleno de los costados del elemento, que el ancla de Compose incluye) lo deja contra el
    borde del menú o del grupo; con grupos, sumado al margen negativo de la sombra (ADR-0039). Lo calcula
    `fallbackBesidePosition` y lo escribe `placeBeside` (`src/internal/anchor-position.ts`), con los márgenes
    del CSS, al abrir, al terminar la entrada del menú (si se abrieron juntos) y con cada desplazamiento o
    cambio de tamaño (repetido en los dos cuadros siguientes, porque el navegador corre el menú recién en
    el cuadro que sigue al evento). Se probó primero con anchor positioning y se descartó, porque una capa
    anclada a un elemento de **otra capa anclada** falló distinto en cada motor (2026-11-29): `position-area`
    con valores lógicos (`inline-end`) sigue la escritura de la ventana en la capa superior (en RTL quedaba
    del lado LTR, Chrome); con `left span-bottom` Firefox la corría 92 px en RTL; con `top: anchor(top)` y
    `left: anchor(right)` WebKit la dejaba 26 a 48 px más abajo cuando el menú se había dado vuelta con
    `position-try` (reproducido con una sonda sin matekit); y en Chrome, en el sitio de documentación, el
    corrimiento por desplazamiento del navegador la dejaba 2300 px arriba de su elemento. Por eso el submenú
    lleva `position-anchor: auto` (no hereda el ancla del menú) y `inset: auto`, y el menú sigue con anchor
    positioning (ADR-0007).
  - **Teclado (APG):** en el disparador, clic, Enter, Espacio y flecha derecha (izquierda en RTL) abren y
    enfocan el primer elemento; en el submenú, flecha izquierda (derecha en RTL) y Escape cierran solo ese
    nivel y devuelven el foco a su disparador; flechas, Inicio, Fin y la búsqueda por letra quedan dentro del
    nivel; Tab cierra todo y sigue desde el disparador del `Menu`.
  - **Puntero:** el puntero (no el dedo) que descansa 400 ms en el disparador abre el submenú sin mover el
    foco (`hoverOpenDelay` de `md-sub-menu`); una pasada rápida no. Al salir del disparador con el submenú
    abierto, el triángulo entre el punto de salida y el borde cercano del submenú lo mantiene (ir en diagonal
    cruza otros elementos) y fuera de él, sobre otro elemento del menú, se cierra enseguida; si el puntero no
    llega al submenú ni vuelve, se cierra a los 400 ms (`hoverCloseDelay`). Salir del submenú hacia la página
    no lo cierra (como Radix): lo cierra pasar a otro elemento del menú. El clic solo abre (no alterna).
  - **Aspecto:** el disparador es un elemento del menú con la flecha `arrow_right` de 20 al final, en el color
    de los iconos (`on-surface-variant`, `on-tertiary-container` en Vibrant), dada vuelta en RTL; abierto,
    `aria-expanded="true"` pone la capa al 8 % (el "Active" del kit; foco y presionado siguen ganando). El
    submenú toma el `color` del menú del que sale salvo que se pase otro. En alto contraste el disparador
    abierto va en `Highlight`/`HighlightText`, como el seleccionado, y el submenú tiene el contorno del menú.
  - **Niveles:** sin límite en el código (un submenú puede tener otros); probado con dos. No hay aviso por
    profundidad: no hay una regla del kit ni de Compose que poner.
  - **Errores (ADR-0028):** `MenuSubTrigger` o `MenuSubContent` fuera de un `MenuSub`, y `MenuSub` fuera de un
    menú, lanzan `MK_PART_OUTSIDE_PARENT` (`MenuSubContent` vacía el contexto para sus hijos: un
    `MenuSubTrigger` dentro de un submenú necesita su propio `MenuSub`).
- Tradeoff accepted:
  - `popover="manual"` obliga a cerrar cada nivel a mano (la cascada es estado de React), como ya pasaba con
    el menú.
  - La posición del submenú es JavaScript en todos los navegadores: escucha `scroll` y `resize` mientras está
    abierto (como el respaldo del menú) y puede ir un cuadro atrás del menú al desplazar la página.
  - Las demoras no se configuran (400 ms fijos, los de Material Web); el triángulo es una aproximación (las
    esquinas del borde cercano del submenú), no la de ninguna librería en particular.
  - Con el puntero, abrir un submenú no mueve el foco: el teclado sigue donde estaba. Un submenú abierto con
    el teclado se cierra si el puntero pasa a otro elemento del menú, como en Radix.
  - Un `MenuItemTrailing` propio en un `MenuSubTrigger` queda junto a la flecha, sin regla para eso.
- Revisit if: el kit dibuja el submenú abierto (separación, posición o forma); Compose cambia
  `MenuAnchorPosition.End` o agrega una demora; un proyecto pide configurar las demoras o un límite de
  niveles; o los tres motores ubican bien una capa anclada a un elemento de otra capa anclada (RTL, menú
  dado vuelta y desplazamiento): entonces se puede pasar el submenú a anchor positioning, como el menú.
