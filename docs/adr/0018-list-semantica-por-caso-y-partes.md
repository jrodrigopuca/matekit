# ADR-0018: List con semántica por caso (contenido, enlaces o botones, selección y acordeón), partes de frase y estados derivados de los controles

- Status: accepted (2026-11-25)
- Drivers:
  - Ítem 14 del plan: una lista que sirva para contenido, para elementos que son enlaces (filas de
    ajustes, resultados, lista y detalle), para acciones y para selección con casilla, radio o
    switch, sin interactivos anidados y con el texto del elemento como nombre accesible. No es
    navegación principal (eso son NavigationBar y NavigationRail; aclaración del autor).
  - Universal (ADR-0003): estados con CSS, sin contexto ni ids generados.
  - El kit de Expressive suma la segmentada (sobre Group, ADR-0017), el acordeón, el seleccionado
    en `Secondary Container` y una forma por estado.
  - Requisito del autor: fluida, adaptada a su propio ancho, para vivir en un panel de 360.
- Decision:
  - **`List` es un `<ul role="list">`.** El rol explícito porque, con `list-style: none`, Safari deja
    de anunciar la lista con VoiceOver. La segmentada se dibuja con `Group` (`render={<ul />}`). Los
    divisores (`dividers`, solo en la estándar) son un borde superior de cada elemento salvo el
    primero, no un `<hr>`: un `<hr>` no puede ser hijo de `<ul>`, y dentro del `<li>` el lector
    anunciaría un separador por elemento.
  - **`ListItem` es un `<li>`**; las partes son hijos con nombres planos (ADR-0002):
    `ListItemLeading` (con `variant`: icono, avatar, imagen o video), `ListItemOverline`,
    `ListItemHeadline`, `ListItemSupporting` y `ListItemTrailing`. **Todas son `<span>`**
    (contenido de frase), para valer dentro de un `<label>` y de un `<summary>`. No hay prop de
    "líneas": el alto sale del contenido (mínimos del kit por `:has()`), y `align` elige middle o
    top.
  - **Semántica por caso:**
    - (a) Contenido: el `<li>` con texto; nada enfocable.
    - (b) Elementos que son enlaces y (c) acciones: `ListItemAction`, un `<a>`, un `<button>` o el
      elemento de `render` (ADR-0010, con `interactiveElement`), **dentro de `ListItemHeadline`**: el
      nombre accesible es el texto principal. Su `::after`, su capa, su onda y su anillo se ubican
      contra el `<li>` (patrón de CardPrimaryAction, ADR-0015), así que todo el elemento es el
      enlace o el botón, y otro control del elemento (un IconButton al final) queda encima
      (`z-index: 2`) y se enfoca aparte. El deshabilitado solo existe como botón (los tipos lo
      rechazan con `href` y `render`).
    - (d) Selección: **el control envuelve el texto del elemento**:
      `<ListItem><Checkbox><ListItemHeadline>Leche</ListItemHeadline></Checkbox></ListItem>`. La
      etiqueta propia del control (`<label>`) es la del input, así que el nombre es el texto sin ids
      ni `aria-labelledby`, y el HTML es válido (una sola etiqueta, sin otro control adentro). La
      lista le da a esa etiqueta las columnas de texto, final y control con `subgrid` (el control
      queda al final, se mete en el relleno como en Compose y la fila de una línea sigue en 52) y un
      `::after` que cubre el `<li>`: toda la fila activa el input nativo (clic, Espacio; los radios
      con flechas, del navegador). Los átomos del control se ocultan y la fila usa los del `<li>`
      (ListItem siempre dibuja capa, onda y anillo; fuera de una fila de selección, ocultos).
      Checkbox, RadioButton y Switch no cambiaron.
    - (e) Seleccionado del kit: **sale de la semántica, sin prop**. `aria-current` en la acción (el
      elemento abierto en el panel de detalle; `current` pone `"page"`, y un `NavLink` lo pone solo)
      o una casilla o un radio marcados (Compose: `selected = checked`). Un switch encendido no
      selecciona (es un ajuste). No se usa `aria-selected`: solo vale en `listbox`, `grid` o
      `tablist`, y una lista de enlaces o de controles nativos no es eso. Un elemento de contenido no
      se selecciona ni se deshabilita: no hay estado sin semántica que lo respalde.
    - Acordeón: **`<details>`/`<summary>` nativos** (`ListItemDetails`, `ListItemSummary`), elegidos
      con una sonda en los tres motores (2026-11-25): el `<summary>` acepta `display: grid` con las
      columnas de la fila, el marcador se quita con `list-style: none` y
      `::-webkit-details-marker`, Tab lo alcanza (también en el WebKit de macOS), Enter y Espacio lo
      abren y cierran, y `name` deja uno abierto a la vez. Chrome lo expone como disclosure con
      `expanded` (árbol de accesibilidad leído por CDP). Así queda universal: un botón con
      `aria-expanded` necesitaría estado y `'use client'`. El botón de 32 × 40 del kit es un
      indicador (`aria-hidden`) dentro del `<summary>`, porque la fila entera es el botón; un
      segundo botón sería un interactivo anidado.
  - **Teclado: Tab por elemento**, como cualquier lista de enlaces o botones del navegador. Se
    descarta la parada única con flechas de `@material/web` (tabindex itinerante): es el patrón de
    `listbox`/`grid` y necesitaría estado y JavaScript. Los radios ya se mueven con flechas
    (nativo).
  - **Forma por estado** (Compose `shapeForInteraction`): reposo 4 (o las esquinas de Group en la
    segmentada), hover 12, foco, presionado y seleccionado 16, en las cuatro esquinas también en la
    segmentada. Las condiciones van en `:where()` para que el orden de las reglas sea la prioridad.
  - **Anillo de foco por dentro** (como `@material/web`): los elementos están pegados o a 2 px; en el
    seleccionado, `On Secondary Container` (Secondary sobre Secondary Container no llega a 3:1).
    Por lo mismo (ADR-0008), la casilla y el radio marcados dentro de un elemento seleccionado se
    pintan en `On Secondary Container`, como el resto del contenido final del kit.
  - **Responsive con container queries sobre la lista** (`container: mk-list / inline-size`): el
    texto principal corta línea y no se recorta (es el nombre); el apoyo se recorta a 2 líneas
    (`--mk-list-item-supporting-lines`, `none` lo desactiva); bajo 20rem el texto final que no
    acompaña a un control o un icono pasa debajo del texto; bajo 15rem la imagen o el video de
    inicio pasa arriba; el video mide `min(114px, 32cqi)`.
  - **Draggable y Swipe no se implementan** (gestos y reordenamiento con teclado son un ítem
    propio). La API los deja abiertos: el átomo StateLayer ya reacciona a `[data-dragged]`, los
    colores son variables (`--_container`, `--_headline`…) a las que un estado arrastrado sumaría
    `Tertiary Container` y la forma de 16, y las acciones de deslizar serían otra parte del
    elemento.
- Opciones descartadas:
  - **Toda la fila como `<a>`/`<button>`**: imposible con un IconButton al final y nombre accesible
    con todo el texto.
  - **Fila `<label>` con el control adentro**: el Checkbox, el RadioButton y el Switch ya dibujan su
    `<label>`; una dentro de otra es HTML inválido. Habría exigido cambiar los tres controles.
  - **`aria-labelledby` con ids**: sin contexto (universal) el uso tendría que escribir los ids.
  - **`display: contents` en la etiqueta del control**: funcionaba, pero `subgrid` da lo mismo sin
    sacar un elemento de la caja (riesgos conocidos de `display: contents` en accesibilidad).
  - **`listbox` con `aria-selected`**: necesita estado, flechas y `'use client'`; la selección con
    controles nativos ya funciona en formularios. Queda para una variante futura si aparece un caso
    de selección con flechas.
- Tradeoff accepted:
  - En los elementos interactivos el texto no se selecciona con el puntero (el área lo cubre).
  - La lista conoce las clases internas de Checkbox, RadioButton y Switch (`.mk-*-control`,
    `.mk-*-label`) para ubicarlos; un cambio en esos controles puede romperla (lo cubren las pruebas).
  - En una fila de selección con un control secundario (un IconButton), presionar ese control
    también dispara la onda de la fila (la onda del `<li>` escucha al `<li>`).
  - El control de selección va siempre al final (el kit lo pone al final; Compose permite inicio).
  - Como la lista mide su propio ancho, en una fila flex necesita `flex: 1` o un ancho; se estira
    sola en una columna flex que alinea al inicio (RadioGroup).
  - Piso de navegadores: `:has()`, `subgrid`, container queries, `<details name>`; presentes en los
    tres motores del CI.
- Revisit if: hace falta selección con flechas (listbox), reordenar o deslizar; HTML gana un
  elemento de lista interactiva; o los controles cambian su estructura.
- Evidencia (2026-11-25):
  - Sonda en Chrome, Firefox y WebKit (archivo temporal, borrado): `<summary>` en grilla, Tab, Enter,
    Espacio y `name`; etiqueta con `subgrid` y `::after`, clic en el inicio y en el relleno.
  - Árbol de accesibilidad de Chrome (CDP, sonda borrada): `list` "Prueba" con `list-style: none` y
    `role="list"`; `link` "Enlace actual"; `checkbox` "Leche 1 unidad"; `switch` "Wi-Fi";
    `DisclosureTriangle` "Pregunta" con `expanded=false`.
  - VoiceOver en Safari no se pudo automatizar: el rol explícito está probado como atributo; falta la
    comprobación manual (ver el plan).
  - `List.test.tsx` en los tres motores; `forced-colors.test.tsx`, `a11y.test.tsx` y
    `contrast.test.tsx`.
- Actualización (2026-11-29, ítem 35 del plan, decidido con el autor): el estado arrastrado tiene estilo.
  `[data-dragged]` en el `ListItem`, que pone la app (matekit sigue sin arrastrar ni reordenar con teclado),
  dibuja el de Compose (`ListItemDefaults.colors()` con `tokens/ReorderListTokens.kt`, commit `76990c62ac` del
  2026-11-24): Tertiary Container con el contenido en On Tertiary Container, Corner Large y elevación Level 4
  (`ListTokens.ItemDraggedContainerElevation`), por encima del seleccionado; la capa del 16 % ya la ponía el
  StateLayer. La casilla y el radio pasan a On Tertiary Container (contraste, ADR-0008). Alto contraste: un
  contorno de 2 en Highlight. Medido en `contrast.test.tsx` y `forced-colors.test.tsx`; el arrastre, el
  reordenamiento con teclado y el anuncio de cada movimiento son de la app (página `#list`, Accessibility).
- Actualización (2026-11-30, M4 de mk-mail, `0.2.0`): **selección múltiple de filas que son enlaces** (el
  Reply de Compose: tocar el avatar marca el correo, la fila sigue llevando al detalle). Fuentes: kit, página Lists
  (`docs/research/05-medidas.md` § List: seleccionado = `Secondary Container` con contenido y capas en
  `On Secondary Container` y radio 16; la imagen de inicio seleccionada "lleva un check de 20 en Primary"); Compose
  `ListItem.kt` (commit `a4587705ec`, 2026-11-20): los `ListItem`/`SegmentedListItem` de selección múltiple son toda
  la fila como casilla (`toggleableState` y `Role.Checkbox`), y los de selección única, `selected` con
  `Role.RadioButton`; nunca una fila que es enlace *y* selección, porque en Compose la fila tiene un solo clic.
  Decisión:
  - **Parte nueva `ListItemCheckbox`** (universal), dentro de `ListItemLeading`: un `<input type="checkbox">` nativo
    transparente sobre el contenido de inicio (40 × 40 como mínimo, WCAG 2.5.8; alrededor del icono de 20 en la
    variante `icon`), con nombre obligatorio (`AccessibleNameProps`: `label`, `aria-label` o `aria-labelledby`) y el
    contenido (iniciales, foto, icono) `aria-hidden`. Sin marcar muestra sus hijos; marcada, un círculo `primary`
    con el check de 20 en `on-primary` (el avatar de Reply; el check del kit va sobre `primary` y no en `primary`
    sobre la fila, porque `primary` sobre `secondary-container` no es un par garantizado, ADR-0008). Queda encima del
    área del `ListItemAction` (z-index 2 en el contenedor, que aísla su apilado por la capa de estado).
  - **La fila se ve seleccionada con la casilla del inicio marcada**: `:has(> .mk-list-item-leading
    input[type='checkbox']:checked)` se suma a las condiciones del seleccionado y de su versión de alto contraste. Vale
    también un `Checkbox` común en el inicio (el patrón de casilla al inicio de las listas de correo web).
  - **Sin `selected` en `ListItem` ni `aria-selected`**: `aria-selected` no existe en `listitem` (ARIA 1.2 lo admite
    en `gridcell`, `option`, `row` y `tab`); convertir la lista en `listbox` o `grid` cambiaría el teclado y haría
    presentacional el enlace de cada opción. Una prop solo visual dejaría el estado sin anunciar. El lector sabe que la
    fila está seleccionada porque su casilla está marcada (se anuncia "casilla, marcada" con su nombre, por ejemplo
    "Select "Meeting""); la cuenta la muestra la app como texto (`role="status"`). Se mantiene la regla: el estado
    sale de los controles.
  - Anillo de foco de la casilla hacia afuera (el inicio deja de recortar; recorta el contenido), en el color del
    anillo de la fila (`On Secondary Container` en la seleccionada: Secondary no llega a 3:1, medido).
  Rodeo de mk-mail que se puede quitar: `.email-item[data-selected]` (variables privadas, `app/app.css`) y el botón
  `SelectAvatar` con `aria-pressed` (`components/inbox/SelectAvatar.tsx`), que pasa a ser un `ListItemCheckbox`.
  Evidencia: `ListItemCheckbox.test.tsx` (15 pruebas, tres motores), contraste en las 4 paletas, 3 niveles y 2 temas,
  alto contraste y galería de axe; falsificado quitando la condición nueva del seleccionado (fallan 3) y el color del
  anillo (fallan 16 de contraste).
- Actualización (2026-11-30, M11 del plan, hallado por mk-mail): **variable pública `--mk-list-item-avatar-size`**
  (40 px por defecto, el del kit y `ListTokens.ItemLeadingAvatarSize` de Compose) para el inicio `avatar`. El kit no
  trae otro tamaño de avatar en la lista; el Reply de Compose pone avatares de 32 en las sugerencias de búsqueda
  (`ReplyAppBars.kt`, `ReplyProfileImage` con `Modifier.size(32.dp)` en el `leadingContent` de `ListItem`,
  android/compose-samples@080e78c5), que el `ListItem` de Compose permite porque no fija el tamaño de su inicio. En
  matekit el contenedor del avatar es fijo (círculo, fondo e iniciales), así que una imagen de 32 adentro dejaba un
  anillo de `primary-container`: por eso una variable y no una prop (es un valor fuera del kit, como
  `--mk-card-media-size`; se pone en la lista, en un ítem o en el `SearchView` y se hereda: las sugerencias usan el mismo inicio, comprobado con una prueba descartable). `ListItemCheckbox` adentro la sigue: su área
  es `min(40px, 100%)` de la caja del inicio (32 en un avatar de 32, por encima de los 24 de WCAG 2.5.8; igual que
  antes en avatares, imágenes e iconos). 2 pruebas nuevas (`List.test.tsx` "avatar de otro tamaño" y
  `ListItemCheckbox.test.tsx` "en un avatar de 32"), las dos fallaban antes; ejemplo "Avatar size" en `#list`. Libera
  la decisión de mk-mail de usar 40 en las sugerencias (hallazgo 11; sin rodeo en el código).
- Actualización (2026-11-30, M27 de mk-mail, `mk-mail/docs/matekit-findings.md` § 26): **el puntero llega al
  `<input>` del control de selección**. En una fila de selección (`Switch`, `Checkbox` o `RadioButton` que envuelve las
  partes) el `::after` de la etiqueta cubre el `<li>` con `z-index: 1`, y el control, posicionado y aislado por el átomo
  `StateLayer`, quedaba debajo: el punto del centro del input daba la `<label>` y el `click()` de Playwright esperaba
  hasta el tiempo límite ("`<label class="mk-switch">` intercepts pointer events"; `elementFromPoint` daba
  `LABEL.mk-switch`, como vio mk-mail). El clic de un mouse real andaba porque la etiqueta activa su input. Ahora el
  control va con `z-index: 2` sobre ese `::after`: el input, que cubre el control, recibe el puntero; el resto de la
  fila sigue siendo la etiqueta, y el hover, el presionado y la onda de la fila no cambian (el input está dentro de la
  etiqueta y del `<li>`). No hace falta `force: true`. Fuera de una lista ya andaba: el input está encima de la pista y
  el handle (lo prueban `Switch.test.tsx`, `Checkbox.test.tsx` y `RadioButton.test.tsx` con `userEvent.click` sin
  `force`); `ListItemCheckbox` tampoco cambia (su input transparente ya está sobre el inicio). 1 prueba nueva en
  `List.test.tsx` ("el puntero sobre el control llega a su `<input>`": `elementFromPoint` en los tres controles y
  `click()` sin `force`), que fallaba antes con el aviso de Playwright. Rodeo de mk-mail: ninguno en la app (lo anotó
  para quien pruebe con Playwright); el `click({ force: true })` deja de hacer falta.
- Actualización (2026-12-01, M30 y M31 del plan, hallados por mk-mail, para la 0.3.0):
  - **M30, apilado de `ListItemCheckbox`:** el contenido y el check comparten la celda; un hijo posicionado del
    contenido (el avatar de mk-mail apilaba iniciales y foto con `position`) se pintaba encima del check, que no tenía
    posición. Ahora el contenido y el check son contextos de apilado en el nivel 0 (`position: relative; z-index: 0`),
    el check después en el DOM: lo posicionado del contenido queda adentro, aun con `z-index`, y el check queda debajo
    de la capa y la onda (1), el `<input>` (2) y el anillo (3). Prueba con `elementsFromPoint` y un hijo con
    `z-index: 5` (fallaba: la foto quedaba arriba de todo, también del `<input>`).
  - **M31, elegido y actual:** con dos paneles, el correo abierto (`ListItemAction current`) y los elegidos con la
    casilla del inicio tenían el mismo Secondary Container. Fuentes: el kit tiene un solo "Selected" (Secondary
    Container); Compose `ListItemDefaults` (commit `d70f2bdb44`) también (`ItemSelectedContainerColor`), sin el caso de
    una fila actual y elegida a la vez; el Reply de Compose (`ReplyEmailListItem.kt` de `android/compose-samples`,
    commit `080e78c54d`, 2025-07-03) pinta el elegido en `primaryContainer`, el abierto en `secondaryContainer` y el
    resto en `surfaceVariant`, con el elegido ganando si es las dos cosas (`if (isSelected) … else if (isOpened)`).
  - Decisión: **la fila elegida con la casilla del inicio (`ListItemCheckbox` o un `Checkbox` en `ListItemLeading`)
    pasa a Primary Container con el contenido, las capas y el anillo en On Primary Container; la actual sigue en el
    Secondary Container del kit; una fila que es las dos cosas se ve elegida (Reply).** El `Checkbox` común del inicio
    marcado pasa a caja On Primary Container con la marca en Primary Container (su Primary sobre Primary Container no
    llega a 3:1 en medio y alto). Las filas de selección con el control envolviendo el texto (casilla o radio al final)
    siguen en Secondary Container: no pueden ser actuales (no llevan `ListItemAction`), y son el "Selected" del kit.
  - Criterio, como el de M21 (ADR-0031): WCAG 1.4.11 pide 3:1 a la información visual necesaria para identificar un
    estado. Medido en las 24 combinaciones: los roles X-container comparten tono y dan 1,00–1,01:1 entre sí (en la
    paleta naranja clara estándar Primary Container y Secondary Container son el mismo color, `#ffdbc8`), y Secondary
    Container contra la superficie da 1,2–2,0:1 en el estándar. Ningún par de contenedores garantizados llega a 3:1 en
    todas, así que lo que identifica al elegido es el check (On Primary sobre Primary, 3:1 o más), que solo tienen las
    filas elegidas; el color del contenedor es una pista más. `contrast.test.tsx` (prueba "M31") mide en las 24: el
    check visible y a 3:1 en la elegida y en la que es las dos cosas, ausente en el resto y la actual, el rol de cada
    contenedor, texto a 4,5:1 y los dos anillos a 3:1 en las cuatro filas, y la casilla común marcada a 3:1.
  - Descartado: cambiar el actual en lugar del elegido (el actual es el "Selected" del kit y el indicador de los
    destinos de navegación en Secondary Container); un rol con 3:1 contra Secondary Container en todo nivel (Secondary
    da 5:1 en el estándar y 1,4–2,5:1 en medio y alto, como el toggle Tonal de M21; Surface Container Highest, al
    revés); una forma propia para el actual (no hay fuente).
  - Rodeo de mk-mail que se puede quitar: ninguno (M31 no tenía rodeo; con M30, el avatar con grid en `app/app.css`,
    `.avatar`, puede volver a posicionar si quiere).
  - Revisit if: el kit o Compose definen colores para una fila actual y elegida; o el autor prefiere una pista no
    cromática en la fila actual (pregunta abierta de la 0.3.0).
- Actualización (2026-12-22, pedido del autor para la 0.9.0): **flechas optativas, `List arrowKeys`**.
  - Contexto: M47 las pidió. En la bandeja de mk-mail (12 correos con casilla, enlace y estrella) son 36 Tab para cruzar
    la lista.
  - Fuentes: Compose no trae nada propio en `ListItem.kt`, pero su sistema de foco convierte las cuatro flechas en mover
    el foco en esa dirección, en toda la pantalla y junto con Tab (`KeyEvent.toFocusDirection`,
    `FocusInteropUtils.android.kt`; leído, no probado en un equipo). El Reply de Compose no agrega código de foco. La
    lista Expressive de `@material/web` (`labs/gb/components/list`) no maneja flechas; APG no tiene patrón para `list`.
  - Decisión: con la prop, ↑ y ↓ van a la fila vecina, al control de borde de inicio más cercano; ← y → recorren la fila
    (invertidas en RTL). Sin vuelta: en el extremo la tecla queda para el navegador. Tab, los roles y las paradas no
    cambian. El contenido abierto de un `ListItemDetails` se recorre en renglones debajo de su fila; una lista anidada es
    aparte. Un control con flechas propias las conserva (radio, campo, `MenuTrigger`, que con ↑ y ↓ abre su menú).
  - La lista sigue universal: las flechas van en una parte cliente aislada (`ListArrowKeys`), que dibuja el `<ul>` solo
    con la prop. No usa `useRovingFocus`, que deja una sola parada de Tab.
  - La fila enfocada se trae entera a la vista (el navegador solo trae el texto del enlace, y el anillo va en la fila).
    Una barra fija la tapa al subir, igual que con Mayús+Tab: lo resuelve la app con `scroll-padding-block-start`
    (comprobado en mk-mail con el paquete local, en Chrome y WebKit).
  - Diferencias con Compose a propósito: es optativa, porque en la web las flechas desplazan la página, y no salen de la
    lista.
  - Descartado: una sola parada de Tab con `role="grid"` (cambia cómo se anuncia la lista y se aleja de Compose);
    Inicio y Fin (Compose no los usa para el foco y en la web llevan a las puntas de la página).
  - Revisit if: una app pide cruzar la lista con un solo Tab, o la búsqueda del vecino se nota en listas muy largas.
