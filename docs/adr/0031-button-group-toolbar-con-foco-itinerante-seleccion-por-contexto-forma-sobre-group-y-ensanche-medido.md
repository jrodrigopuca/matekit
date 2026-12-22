# ADR-0031: `ButtonGroup` como `role="toolbar"` con foco itinerante, selección por contexto con toggles, forma del connected sobre `Group` y ensanche al presionar medido en JavaScript y animado en CSS

- Status: accepted (2026-11-28)
- Drivers:
  - Ítem 25 del plan: grupos de botones standard y connected de Material 3 Expressive, sobre `Group`
    (ADR-0017); el connected reemplaza a los segmented buttons.
  - Fuentes: kit (`docs/research/05-medidas.md` § Button groups), Compose (`ButtonGroup.kt`,
    `ToggleButton.kt`, tokens Small) y, como tercera fuente, `@material/web` (tokens de los cinco tamaños
    y `labs/gb/components/buttongroup`); detalle y conflicto en `docs/research/07-jetpack-compose.md`
    § Button groups.
  - Coherencia con lo que ya existe: `ChipGroup` (ADR-0019) y `Toolbar` (ADR-0027) son `role="toolbar"`
    con `useRovingFocus` (ADR-0023), y el `ChipGroup` reparte la selección por contexto.
  - Button e IconButton son universales (ADR-0003) y tienen que seguir siéndolo.
- Decision:
  - **Un organismo cliente**, `ButtonGroup` (`src/organisms/ButtonGroup/`), con `variant` `standard`
    (por defecto) o `connected`, `orientation`, nombre obligatorio (`AccessibleNameProps`: `label`,
    `aria-label` o `aria-labelledby`) y selección opcional. Cliente (excepción al ADR-0003, como el
    `ChipGroup` y la `Toolbar`) por el foco itinerante, la selección y el ensanche. Los hijos son
    `Button`, `IconButton` (también dentro de un `Tooltip`) o las partes cliente `ButtonGroupItem` y
    `ButtonGroupIconItem`.
  - **Teclado: una sola parada de Tab y flechas** (`role="toolbar"`, `aria-orientation`,
    `useRovingFocus` sin cambios: vuelta, Inicio y Fin, RTL, saltea `disabled`), en los dos tipos. Es lo
    que hacen el `ChipGroup`, la `Toolbar` y labs de `@material/web` (`role="toolbar"` y
    `focusgroup="toolbar wrap inline"`); con Tab por botón, una página con varios grupos sería una fila de
    paradas. Se descartó Tab por botón para el standard: un grupo es una unidad (kit y Compose) y dos
    modelos de teclado para el mismo componente confunden.
  - **Selección por contexto con toggles (`aria-pressed`) en los dos modos**: `selectionMode` `single` o
    `multiple`, `value`/`defaultValue`/`onValueChange(value, event)` y, en `single`, `required` (volver a
    tocar el elegido no lo desmarca). Los ítems leen el valor del grupo y lo cambian con su clic (el
    `onClick` propio corre antes y `preventDefault` lo evita); `useButtonGroup()` expone el estado para
    componer segmentos propios o el icono relleno en un grupo no controlado. Se eligieron toggles y no
    `radiogroup` porque: el `ChipGroup` ya lo decidió así (ADR-0019) y labs de `@material/web` también;
    con radios, APG espera que el foco elija (las flechas cambiarían el valor al recorrer, distinto del
    resto del grupo y del multiple); y "botón conmutable, presionado" se entiende en un lector. Compose
    marca la selección simple con `Role.RadioButton` en su muestra: queda anotado como alternativa. Para
    una elección de formulario con envío nativo, `RadioGroup`.
  - **Partes en vez de clonar hijos**: `ButtonGroupItem` (Button) y `ButtonGroupIconItem` (IconButton)
    con `value`; en el connected son `tonal` por defecto (colores del kit), en el standard el estilo por
    defecto del botón. Se descartó que el grupo clone a los hijos con `value` (un `Tooltip` alrededor lo
    rompe) y que ponga `aria-pressed` sobre el DOM como el foco itinerante (el HTML del servidor saldría
    sin el elegido). Button e IconButton siguen universales. Fuera de un grupo, las partes lanzan
    `MK_PART_OUTSIDE_PARENT`.
  - **Forma del connected sobre Group**: el connected dibuja un `Group` (gap 2, sin envoltura) y define
    en cada botón (no en el grupo: `--_height` y `--_radius-round` son del botón) las entradas
    `--mk-group-outer-radius` (la mitad del alto, o el interior con `shape="square"`) y
    `--mk-group-inner-radius` por tamaño (4 / 8 / 8 / 16 / 20), con el elegido redondo entero y el
    presionado con las interiores más chicas (4 / 4 / 4 / 12 / 16; gana sobre el elegido, como
    Compose). **Button e IconButton leen las salidas de Group** (`border-*-radius:
    var(--mk-group-corner-*, var(--_radius))`, la propuesta de ADR-0017), así que cualquier `Group`
    con botones toma las esquinas por posición. A diferencia de la List, no hay un radio de estado que
    pise las cuatro esquinas: en los botones los estados cambian las entradas del grupo, porque el
    presionado de Compose deja las exteriores redondas. Card no se tocó: combina radios por esquina en la
    imagen y en tres disposiciones; queda para cuando se agrupen tarjetas.
  - **Conflicto con el kit en las esquinas interiores** (el kit las agranda con hover, foco y presionado;
    Compose, los tokens y labs de `@material/web` las achican al presionar y no cambian con hover ni
    foco): se siguen las otras tres fuentes (`07-jetpack-compose.md` § Button groups). Es la única
    decisión de este ADR contra el kit, confirmada con el autor el 2026-11-28; revertirla son dos
    variables por tamaño en `button-group.css`.
  - **Separación del standard por el tamaño de los hijos** (`:has(> [data-size=…])`, 18 / 12 / 8 / 8 /
    8, como labs de `@material/web`): el grupo no repite `size`, y cada botón lo lleva, como en Compose.
    El standard envuelve a anchos chicos; el connected no (rompería las esquinas).
  - **Ensanche al presionar del standard, hecho**: al apretar (puntero principal, o Espacio y Enter), el
    grupo mide el presionado y sus vecinos, calcula con la regla de Compose cuánto crece cada lado (15 %
    del ancho, cada vecino cede hasta su relleno lateral o su espacio de icono) y lo deja en
    `--_bg-grow-start` y `--_bg-grow-end` del estilo de cada botón (propiedades registradas, longitud sin
    herencia). El CSS suma el corrimiento al relleno (Button) o al ancho (IconButton) y resta lo mismo en
    el margen, así nada más se corre, y lo anima con FastSpatial (0 ms con movimiento reducido, por los
    tokens). Se suelta con `pointerup`/`pointercancel` en el documento, al soltar la tecla o al salir el
    foco. Se descartó el CSS puro de labs (`calc-size()`, solo Chrome, y aun así mide en JavaScript). Solo
    el standard en fila; el connected no se ensancha (Compose tampoco).
  - **Diagnóstico** `MK_BUTTON_GROUP_FOREIGN_CHILD` (aviso, desarrollo, una vez por grupo): un hijo
    directo del connected que no es un botón de matekit (un envoltorio) recibe la forma en lugar del
    botón. Se revisa sobre el DOM después de dibujar.
  - **Sin desborde a un menú** (el `overflowIndicator` de Compose): a anchos chicos el standard envuelve
    y el connected se pasa a `orientation="vertical"` o se desplaza en su contenedor. Sin textos propios
    (no hay `strings.ts`).
- Tradeoff accepted:
  - Los hijos tienen que ser los botones (posición por `:first-child`/`:last-child` de Group); el aviso
    cubre el error común.
  - El ensanche depende de JavaScript: antes de hidratar, el grupo funciona sin ensanche. No espera al
    75 % antes de volver como Compose (soltar rápido revierte a la mitad del resorte).
  - Un `Button` dentro de cualquier `Group` cambia de forma (antes conservaba la suya): es lo que
    ADR-0017 pedía, pero cambia lo que se veía.
  - Tamaños mezclados en un grupo: la separación sale del más grande; no se avisa.
- Revisit if: m3.material.io se puede leer y dice que las esquinas crecen (volver al kit); `calc-size()`
  o `interpolate-size` llegan a Firefox y WebKit (el ensanche podría ser CSS); el `focusgroup` nativo
  llega a los tres motores (reemplaza `useRovingFocus`); o hace falta el desborde a un menú en una app real.
- Evidencia (2026-11-28):
  - `ButtonGroup.test.tsx` (49 pruebas) en Chrome, Firefox y WebKit: estructura y nombre, toggles,
    selección simple, con `required`, múltiple y controlada, teclado (en WebKit de macOS falla la que sale
    del grupo con Tab a un botón común, ver CLAUDE.md), radios por tamaño y posición, square, RTL,
    vertical, elegido, presionado y presionado del elegido, hover y foco sin cambio, IconButton angosto,
    Tooltip entre hijos, colores tonal y deshabilitado, separación del standard por tamaño, ensanche del
    medio, del primero, con un IconButton vecino, con Espacio, sin ensanche en deshabilitados y en el
    connected, transición y movimiento reducido, Button dentro de un `Group`.
  - Galerías de `a11y.test.tsx`, `contrast.test.tsx` (4 paletas × 3 niveles × 2 temas) y
    `forced-colors.test.tsx` en los tres motores.
  - Prueba de falsación: con el presionado del connected leyendo el radio en reposo, fallan 3 pruebas.
- Actualización (2026-11-30, M21 del plan, hallado por mk-mail, para la 0.2.0): **el toggle Tonal sin elegir cambia de
  rol en contraste medio y alto.** Con los roles del kit y de Compose (`FilledTonalButtonTokens`, commit `76990c62ac`:
  sin elegir Secondary Container / On Secondary Container, elegido Secondary / On Secondary; Compose no tiene colores
  por nivel de contraste, solo el esquema), el ButtonGroup connected en contraste alto dejaba el elegido y el resto a
  1,4–1,6:1 entre sí (medio: 1,4–2,5:1), con el mismo texto blanco: en el modo pensado para ver mejor no se sabía cuál
  estaba elegido. El estándar da 5:1. El cambio de forma del elegido (redondo entero) no alcanza solo: en los extremos
  del grupo la diferencia es chica.
  - Decisión: en medio y alto, el toggle Tonal sin elegir (`aria-pressed="false"`, Button e IconButton, dentro o
    fuera de un grupo) usa Surface Container Highest con On Surface Variant, el par del toggle Filled sin elegir
    (contenido sobre superficie, contraste garantizado por ADR-0008). Las superficies no cambian con el nivel, así que
    se ve como el estándar (claro el resto, oscuro el elegido) y deja el elegido a 7,2–10,8:1 del resto. El elegido y
    el botón Tonal que no es toggle no cambian.
  - Criterio de la prueba (`contrast.test.tsx`, las 24 combinaciones): 3:1 como mínimo entre el contenedor del elegido
    y el del resto (WCAG 1.4.11 pide 3:1 a la información visual necesaria para identificar un estado), además del
    texto a 4,5:1 e iconos a 3:1 en los dos. Fallaban las 16 de contraste medio y alto antes del cambio.
  - Cómo sabe el CSS el nivel: cada esquema publica `--mk-contrast-level` (actualización del ADR-0008) y `button.css`
    la lee con `@container style(--mk-contrast-level: …)` (style queries sobre variables heredadas, comprobadas en los
    tres motores con el ADR-0045). Descartado repetir los selectores de `data-contrast` y `prefers-contrast` en el
    componente (dos `data-contrast` anidados se resolverían por orden y no por cercanía) y cambiar los roles en todo
    nivel (el estándar dejaría de ser el del kit).
  - Fuera de esto (anotado, sin cambiar): el IconButton Standard toggle (On Surface Variant contra Primary, el icono)
    da 1,0–1,6:1 en todo nivel; ahí el elegido se distingue por el icono relleno (`filled`).
  - Revisit if: el kit o Compose definen colores de toggle por nivel de contraste; o `if()` llega a Firefox (la
    elección podría ir en la declaración, sin style query).
- Actualización (2026-12-21, hallazgo 50 de mk-mail, para la 0.8.0): **el connected en fila envuelve**. Reemplaza el "el
  connected no (rompería las esquinas)" y el "se pasa a `orientation="vertical"` o se desplaza en su contenedor" de arriba.
  - Medido en los tres motores, con 288 px (una ventana de 320): "System, Standard, Medium, High" mide 322; con una
    etiqueta larga en alemán, 381; cinco opciones, 357; tres con icono y texto, 294. Con el texto al 200 %, entre 393 y
    604. No es un caso raro: se pasaban los cinco grupos probados.
  - Fuente: las muestras connected de Compose (`SingleSelectConnectedButtonGroupSample` y la múltiple,
    `ButtonGroupSamples.kt`) usan `FlowRow` con 2 dp en los dos ejes y dan las esquinas exteriores solo al primero y al
    último de la lista, no de cada fila. El menú de desborde de `ButtonGroup.kt` es del standard. Decidido con el autor.
  - Descartados: achicar el relleno a 8 (el rodeo de mk-mail: con el texto al 200 % las etiquetas se pisan); varias
    líneas por segmento (corta palabras); desplazar (esconde opciones); vertical automático (el CSS no sabe si entra, y
    cuatro opciones miden 166 de alto); envolver llenando la fila (estira un botón solo, y también los grupos que entran).
  - Dentro de una `Toolbar` horizontal sigue en una fila: la barra tiene alto fijo y ya se desplaza (ADR-0027).
  - El área táctil de 48 de `xs` y `sm` deja de subir en el connected: tapaba 2 px (`sm`) o 6 (`xs`) del botón de arriba,
    y un toque ahí activaba el de abajo. Ya pasaba en `vertical`. Contra: en una sola fila, el área pasa de 48 a 44 (`sm`)
    o 40 (`xs`) de alto; WCAG 2.5.8 pide 24.
  - Tradeoff: el borde derecho queda desparejo y el grupo cambia de alto según el ancho.
