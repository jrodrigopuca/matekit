# Jetpack Compose como segunda fuente

Revisión del 2026-11-24. Fuente: archivos de tokens de Jetpack Compose Material 3 en
`androidx/androidx`, carpeta
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/`
(commit `160825094a`, del 2026-08-05). Son 120 archivos: tokens del sistema y de cada
componente. Se leyeron solo los que tocan el primer conjunto de componentes.

## Lo que confirma

| Tema | Resultado |
|---|---|
| Opacidades de estado | Idénticas: hover 0.08, foco 0.10, presionado 0.10, arrastre 0.16 (`StateTokens.kt`). Confirma que el 16 % es para arrastre. |
| Esquinas | Idénticas a la colección Shape del kit (`ShapeTokens.kt`). |
| Color oscuro | Los 47 roles de Compose coinciden con el kit. |
| Color claro | 43 de 47 coinciden (ver conflictos). |
| Tamaños del botón | Alto, icono y separación coinciden en Small, Medium, Large y XLarge. |

`surface-tint` y `shadow` están en el kit pero no en los tokens de color de Compose.

## Lo que resuelve

| Duda del kit | Compose |
|---|---|
| Indicador con foco del campo de texto: 3 en el kit | **2** en Filled (`FocusActiveIndicatorHeight`) y en Outlined (`FocusOutlineWidth`) |
| Icono del checkbox en error: `On Primary` en el kit | **`On Error`** (`SelectedErrorIconColor`): el kit tiene un error |
| Nivel de sombra del botón Elevated | **Nivel 1** en reposo y con foco, 0 deshabilitado |

## Datos nuevos

Botón, por tamaño (`Button{XSmall,Small,Medium,Large,XLarge}Tokens.kt`):

| Tamaño | Radio Square | Radio al presionar | Borde Outlined |
|---|---|---|---|
| XSmall | 12 (Medium) | 8 (Small) | 1 |
| Small | 12 (Medium) | 8 (Small) | 1 |
| Medium | 16 (Large) | 12 (Medium) | 1 |
| Large | 28 (Extra-large) | 16 (Large) | 2 |
| XLarge | 28 (Extra-large) | 16 (Large) | 3 |

Al presionar, el botón cambia de forma (redondo o cuadrado pasan al radio de la tabla).
Seleccionado (toggle) usa el radio Square. Coincide con lo que documenta `expressive-react`.

## Conflictos con el kit

| Tema | Kit | Compose | Comentario |
|---|---|---|---|
| Botón XSmall: espacio lateral y separación | 12 y 4 | 16 y 8 | `expressive-react` y `m3-expressive-react` usan 12 y 4, como el kit (`m3-expressive-react` declara priorizar m3.material.io sobre Compose). Tres fuentes contra una. **Decidido: 12 y 4** ([ADR-0004](../adr/0004-fuentes-de-verdad-y-especificacion-de-color.md)). |
| Color claro: `on-primary-container`, `on-secondary-container`, `on-tertiary-container`, `on-error-container` | Tono 30 (por ejemplo `#4f378a`) | Tono 10 (`#21005d`) | **Resuelto: vale el kit.** Ver la sección siguiente. |
| Menú | Radio 16, sombra 3, `Surface Container Low`, seleccionado `Tertiary Container` | Radio 4, sombra 2, `Surface Container`, seleccionado `Secondary Container` | `MenuTokens.kt` describe el menú anterior (baseline); no son la misma versión. |

## Colores "on container": verificado con material-color-utilities

Verificado el 2026-11-24 en `material-color-utilities` (la librería oficial de Google que
calcula los esquemas; repositorio `material-foundation/material-color-utilities`, commit
`0f07b68` del 2026-11-23):

- El commit `03336bf` del 2024-06-11 ("Update MCU to for expressive on-colors") cambió el
  tono de los cuatro roles `on-*-container` del tema claro de 10 a 30
  (`s.isDark ? 90 : 10` → `s.isDark ? 90 : 30`) en todas las versiones de la librería
  (TypeScript, Java, Dart, C++, Swift).
- La especificación 2021 vigente en esa librería devuelve tono 30 para
  `on-primary-container` en claro (comprobado ejecutando el paquete publicado 0.4.0).
- Los tokens estáticos de Compose (`ColorLightTokens.kt`) siguen en tono 10, es decir, son
  anteriores a ese cambio.

Conclusión: los valores del kit son los vigentes y `tokens/color.json` no cambia.

Otros hallazgos de la misma prueba:

- El esquema del kit no es el que genera la librería a partir de la semilla `#6750a4`
  (variante Tonal Spot): ahí `primary` sale `#65558f`, no `#6750a4`. El esquema base del kit
  usa paletas fijas elegidas a mano, como los tokens de Compose (`PaletteTokens.kt`). Al
  agregar color dinámico, un tema generado desde una semilla no va a reproducir el esquema
  base exacto; es esperable.
- La librería tiene especificaciones 2021, 2025 y 2026. El kit coincide con la 2021 en
  37 de 45 roles en claro (salvo primary, error y derivados, por lo de la paleta fija) y
  con la 2025 solo en 10 de 45. Pendiente decidir qué especificación usar para el color
  dinámico.
- El paquete publicado `@material/material-color-utilities@0.4.0` tiene imports internos
  sin extensión (`./dynamic_color` en vez de `./dynamic_color.js`) que Node no resuelve al
  ejecutarlo directamente. Los empaquetadores (Vite, el de Next.js) sí los resuelven.
  Tenerlo en cuenta si se usa en scripts de Node.

## Las tres especificaciones de color

Leído en el código de `material-color-utilities` el 2026-11-24
(`typescript/dynamiccolor/color_spec*.ts` y `dynamic_scheme.ts`).

| Versión | Agregada | Qué es | A qué variantes aplica |
|---|---|---|---|
| 2021 | Con la librería (2023 en TypeScript) | Material 3 original. Es la versión por defecto (`DEFAULT_SPEC_VERSION = '2021'`). | Todas |
| 2025 | 2025-04-07 | La generación de color de la época Expressive: redefine 51 roles (superficies, contornos, contenedores), agrega roles nuevos (`primaryDim`, `secondaryDim`, `tertiaryDim`, `errorDim`) y distingue plataforma (`phone` o `watch`). | Tonal Spot, Neutral, Vibrant y Expressive; el resto vuelve a 2021 |
| 2026 | 2026-02-17 | Agrega el esquema "CMF" y ajusta sus roles. Qué significa CMF no está documentado en el código. | Solo la variante CMF; las demás usan 2025 aunque se pida 2026 |

La librería conserva las versiones anteriores para que actualizarla no cambie los colores
de una aplicación existente: la versión nueva se elige de forma explícita.

El kit de Figma, aunque sus componentes son Expressive, usa colores de la especificación
2021 (con el cambio de tonos "on container" de 2024) sobre paletas fijas.

### Qué usa Jetpack Compose

Leído en `androidx/androidx` (commit `4d01fc9d`, 2026-11-24), carpeta
`compose/material3/material3/src`:

- **No usa las versiones de especificación de `material-color-utilities`.** No hay ninguna
  referencia a `SpecVersion` ni a las clases `ColorSpec*` en el código de Material 3.
- **Esquemas fijos:** `lightColorScheme()` es la línea base con "on container" en tono 10.
  `expressiveLightColorScheme()` (en `ColorScheme.kt`), documentado como el esquema por
  defecto de `MaterialExpressiveTheme`, es el mismo esquema con los cuatro "on container"
  en tono 30 (`PaletteTokens.Primary30`, `Secondary30`, `Tertiary30`, `Error30`). El oscuro
  es `darkColorScheme()` en ambos casos.
- **Color dinámico:** `dynamicLightColorScheme(context)` y `dynamicDarkColorScheme(context)`
  solo existen en Android 12 o superior y leen los colores que calcula el sistema operativo
  a partir del fondo de pantalla (`android.R.color.system_*`). Compose no los genera, así que
  la especificación depende de la versión de Android, no de Compose.

El kit coincide con `expressiveLightColorScheme()`. Comparando los cuatro roles con la
paleta de Compose: `on-primary-container` `#4f378a` frente a `#4f378b`,
`on-secondary-container` `#4a4459` frente a `#4a4458`, `on-tertiary-container` igual
(`#633b48`), y `on-error-container` `#852221` frente a `#8c1d18`, que es la única
diferencia visible.

## Switch

Leído el 2026-11-24: `SwitchTokens.kt` (versión de tokens `v0_210`, último cambio en el commit
`160825094a` del 2026-08-05).

### Lo que confirma

Pista 52 × 32 con radio completo y borde de 2; capa de estado de 40; handle de 16
desactivado, 24 activado o con icono y 28 al presionar; iconos de 16. Colores de los estados
que trae el kit: pista y handle activados, hover, foco y presionado activados
(`primary-container`), presionado desactivado (`on-surface-variant`) y handles deshabilitados
(`surface` activado; `on-surface` al 38 % desactivado).

### Datos nuevos (el kit no los trae)

| Dato | Compose |
|---|---|
| Handle desactivado con hover y con foco | `on-surface-variant` (`UnselectedHoverHandleColor`, `UnselectedFocusHandleColor`); pista y borde sin cambios |
| Icono activado (todos los estados) | `on-primary-container` (`Selected*IconColor`) |
| Icono desactivado (todos los estados) | `surface-container-highest` (`Unselected*IconColor`) |
| Icono deshabilitado | activado `on-surface` al 38 %; desactivado `surface-container-highest` al 38 % |
| Anillo de foco | `secondary` (`FocusIndicatorColor`), igual que el átomo `FocusRing` |

La capa de estado de los estados desactivados (hover y foco) usa `on-surface`, por analogía
con el presionado del kit; Compose no la define en `SwitchTokens.kt`.

### Conflictos con el kit

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Pista deshabilitada: opacidad | 10 % (activada y desactivada, y el borde) | 12 % (`DisabledTrackOpacity`) | **Kit** (ADR-0004): coincide con `--md-sys-state-disabled-container-opacity` (0.1), que ya usa el botón. |
| Pista deshabilitada desactivada: rol | `surface-variant` | `surface-container-highest` | **Kit**. En claro difieren en un punto (`#e7e0ec` y `#e6e0e9`) y al 10 % no se distinguen. |
| Colores deshabilitados semitransparentes | Opacidad sobre el fondo que haya | Compose los compone sobre `surface` (`compositeOver` en `Switch.kt`, según conocimiento previo; no verificado en el código) | **Kit**: semitransparentes. Sobre un fondo distinto de `surface` el aspecto cambia levemente. |

No se buscó una tercera fuente: las diferencias son de uno o dos puntos de opacidad o de tono
y no se ven a simple vista, así que no justifican apartarse del kit.

## RadioButton

Leído el 2026-11-25: `tokens/RadioButtonTokens.kt` (versión de tokens `41.1.19`, commit
`76990c62ac` del 2026-11-24) y `RadioButton.kt` (commit `de12189a63` del 2026-11-11), en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`.

### Lo que confirma

Capa de estado de 40 (`StateLayerSize`), dibujo de 20 (`IconSize`), icono `primary`
seleccionado en todos los estados, `on-surface-variant` sin seleccionar y `on-surface` sin
seleccionar con hover, foco y presionado; deshabilitado `on-surface` al 38 % (seleccionado y
sin seleccionar).

### Datos nuevos (el kit no los trae)

| Dato | Compose |
|---|---|
| Trazo del anillo | 2 (`RadioStrokeWidth`), dibujado en un círculo de radio 10 − 1: borde exterior en 20 |
| Punto | radio animado de 0 a 6 (`RadioButtonDotSize / 2`), dibujado con radio − 1: **10 de diámetro** |
| Animación del punto | `animateDpAsState` con el resorte **FastSpatial** (rebota) |
| Animación del color | `animateColorAsState` con **DefaultEffects**; deshabilitado, sin animación ("snap") |

matekit escala un punto de 10 (`scale` de 0 a 1 con el mismo resorte). Compose anima el radio
antes de restarle el medio trazo, así que su punto empieza a verse algo más tarde y su rebote
llega a 11,1 en vez de 10,9: menos de 0,2 px de diferencia, que no se distingue.

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Capa de estado al presionar | `On Surface` 10 % seleccionado, `Primary` 10 % sin seleccionar (al revés que hover y foco) | `RadioButtonTokens.kt` no tiene colores de capa (las versiones `v0_*` desde 2022 tampoco); el `ripple()` de `RadioButton.kt` no recibe color, así que usa el del contenido en todos los estados | **Kit**. Tercera fuente: los tokens de `@material/web` (`tokens/versions/latest/sass/_md-comp-radio-button.scss`, versión `34.0.21`, consultado el 2026-11-25) traen `selected.pressed.state-layer.color = on-surface` y `unselected.pressed.state-layer.color = primary`, iguales al kit. La onda usa el mismo color que la capa. |

`@material/web` (`docs/components/radio.md`, consultado el 2026-11-25), para comportamiento: los
radios forman grupo por `name`; el grupo va en `role="radiogroup"` con nombre visible
(`aria-label` o `aria-labelledby`). Su aviso de no envolver el radio en un `<label>` es propio
de su elemento personalizado (`md-radio`, con shadow DOM); con un `<input type="radio">` nativo
dentro del `<label>`, como hace matekit, el lector de pantalla cuenta la posición en el grupo.

## IconButton

Leído el 2026-11-24 (último cambio en la carpeta de tokens: commit `ac364f3c7f`, del
2026-11-18): `IconButtonTokens.kt` (el objeto se llama `StandardIconButtonTokens`),
`{XSmall,Small,Medium,Large,XLarge}IconButtonTokens.kt`, `FilledIconButtonTokens.kt`,
`FilledTonalIconButtonTokens.kt`, `OutlinedIconButtonTokens.kt` y, fuera de `tokens/`,
`IconButtonDefaults.kt` (cálculo del ancho y borde del toggle).

### Medidas por tamaño

Ancho = icono + espacio inicial + espacio final (`IconButtonDefaults.*ContainerSize`). En
Large, el espacio de Default se llama `UniformLeadingSpace`.

| Tamaño | Alto | Icono | Espacio Narrow / Default / Wide | Ancho Narrow / Default / Wide | Radio Square | Al presionar | Borde Outlined |
|---|---|---|---|---|---|---|---|
| XSmall | 32 | 20 | 4 / 6 / 10 | 28 / 32 / 40 | 12 (Medium) | 8 (Small) | 1 |
| Small | 40 | 24 | 4 / 8 / 14 | 32 / 40 / 52 | 12 (Medium) | 8 (Small) | 1 |
| Medium | 56 | 24 | 12 / 16 / 24 | 48 / 56 / 72 | 16 (Large) | 12 (Medium) | 1 |
| Large | 96 | 32 | 16 / 32 / 48 | 64 / 96 / 128 | 28 (Extra-large) | 16 (Large) | 2 |
| XLarge | 136 | 40 | 32 / 48 / 72 | 104 / 136 / 184 | 28 (Extra-large) | 16 (Large) | 3 |

**Lo que confirma del kit:** Medium 56 × 56 con icono 24; Small de 40 visible con icono 24; los
anchos de Medium, Large y XLarge de la tabla de variantes. En Small y XSmall el kit da 48 en
los tres anchos porque mide el área táctil: el tamaño visible sale de esta tabla.

Alto, radios y borde coinciden con los del botón (`Button*Tokens.kt`), así que el CSS los
comparte. El icono también coincide salvo en Small (24 en el icon button, 20 en el botón).

### Forma seleccionada (toggle)

`SelectedContainerShapeRound` es la forma cuadrada del tamaño y
`SelectedContainerShapeSquare` es `CornerFull`: al seleccionar, el redondo pasa a cuadrado y
el cuadrado pasa a redondo. En el botón no es así (ver más abajo).

### Colores

| Estilo | Común | Sin seleccionar | Seleccionado | Deshabilitado |
|---|---|---|---|---|
| Standard | sin fondo, `on-surface-variant` | igual | sin fondo, `primary` | `on-surface` 38 % |
| Filled | `primary` / `on-primary` | `surface-container` / `on-surface-variant` | `primary` / `on-primary` | fondo `on-surface` 10 %, contenido 38 % |
| Tonal | `secondary-container` / `on-secondary-container` | igual | `secondary` / `on-secondary` | fondo `on-surface` 10 %, contenido 38 % |
| Outlined | sin fondo, `on-surface-variant`, borde `outline-variant` | igual | `inverse-surface` / `inverse-on-surface`, sin borde | sin seleccionar: borde `outline-variant`; seleccionado: fondo `on-surface` 10 % sin borde |

Filled, Tonal y Outlined coinciden con los del botón. El borde del Outlined seleccionado no
existe: `outlinedIconToggleButtonBorder` devuelve `null` si está seleccionado. Los
deshabilitados usan los mismos valores en los estados seleccionado y sin seleccionar.

### Conflictos con el kit

Ninguno: el kit no trae lo que Compose define (colores de toggle, Narrow y Wide visibles en
Small y XSmall, radios) y lo que trae coincide.

### Observaciones sobre el Button (no aplicadas)

- En los cinco `Button*Tokens.kt`, `SelectedContainerShapeRound = CornerFull` y
  `SelectedContainerShapeSquare` es el radio Square del tamaño: el botón seleccionado
  **conserva** su forma. El Button de matekit pasa a cuadrado al seleccionar,
  como el kit (Toggle M seleccionado, radio 16). Vale el kit (ADR-0004); se anota por si se
  revisa.
- El Button de matekit no atenúa los toggles deshabilitados: tonal seleccionado, filled sin
  seleccionar y outlined seleccionado deshabilitados se ven con sus colores normales (las
  reglas `[data-variant][aria-pressed]` le ganan en especificidad a `:disabled`). Compose
  atenúa todos. El IconButton lo resuelve en su CSS; el Button queda igual a pedido.

## TextField

Leído el 2026-11-24 (último cambio de los tokens: commit `160825094a`, del 2026-08-05):
`tokens/FilledTextFieldTokens.kt`, `tokens/OutlinedTextFieldTokens.kt` y, fuera de `tokens/`,
`TextFieldDefaults.kt`, `TextField.kt`, `OutlinedTextField.kt` e `internal/TextFieldImpl.kt`.

### Lo que confirma

Alto 56; radio 4 (`CornerExtraSmallTop` en el filled, `CornerExtraSmall` en el outlined);
contenedor `surface-container-highest`; iconos de 24; etiqueta Body Large que pasa a Body Small;
texto Body Large; ayuda Body Small; cursor `primary`; colores de reposo, hover del filled
(indicador `on-surface`), foco (`primary`), error (`error` en indicador, etiqueta, ayuda e icono
final; el inicial sigue en `on-surface-variant`) y deshabilitado del filled (contenedor
`on-surface` 4 %, indicador y contenido al 38 %).

El kit escribe los rellenos como "vertical / horizontal" y "arriba, derecha, abajo, izquierda":
"capa de estado 4 / 0" y "bloque de texto 4 / 0" son 4 arriba y abajo. Así los 56 quedan en
4 + 4 + 16 (etiqueta flotante) + 24 (texto) + 4 + 4, lo mismo que Compose (8 arriba y abajo,
`TextFieldWithLabelVerticalPadding`).

### Lo que resuelve

| Duda | Compose |
|---|---|
| Indicador con foco: 3 en el kit | **2** (`FocusActiveIndicatorHeight`, `FocusOutlineWidth`; ya anotado arriba) |
| Relleno lateral sin icono (el kit no consultó esa variante) | **16** (`TextFieldPadding`) |
| Relleno entre icono y texto | **4**: `TextFieldPadding` menos `(48 − 24) / 2` (`textFieldHorizontalIconPadding`); el texto empieza en 52 con icono |

### Datos nuevos (el kit no los trae)

| Dato | Compose |
|---|---|
| Error con hover | indicador o borde, etiqueta e icono final en `on-error-container` (`ErrorHover*`) |
| Error con foco | indicador o borde de 2 en `error`; etiqueta `error`; cursor `error` (`ErrorFocusCaretColor`) |
| Outlined con hover | borde **y etiqueta** en `on-surface` (`HoverOutlineColor`, `HoverLabelColor`); en el filled la etiqueta no cambia con hover |
| Outlined deshabilitado | borde `on-surface` al **12 %** (`DisabledOutlineOpacity`), de 1; contenido al 38 % |
| Etiqueta flotante del outlined | centrada sobre el borde superior (y = −8) y en el relleno de 16 **aunque haya icono inicial** (`endX` en `TextFieldImpl.kt`); en el filled queda alineada con el texto (52 con icono) |
| Corte del borde | 4 a cada lado del texto de la etiqueta (`OutlinedTextFieldInnerPadding`), igual que el relleno 0, 4 del kit |
| Ancho | mínimo 280 (`TextFieldDefaults.MinWidth`); matekit lo usa como ancho por defecto |
| Multilínea | la etiqueta en reposo se alinea arriba con el relleno, no al centro |
| Movimiento | etiqueta con `FastSpatial`; colores con `FastEffects`; grosor del borde con `FastSpatial` |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Capa de estado con hover | Filled: `on-surface` 8 % | No hay capa en los tokens ni en `TextFieldImpl.kt` | **Kit** (ADR-0004): el kit es la primera fuente y trae el dato. |
| Capa de estado del outlined | No consultado | Sin capa | **Sin capa**: el hover cambia el borde. |
| Borde del outlined deshabilitado | No consultado | 12 % | **Compose** (es la única fuente). Es 2 puntos más que `--md-sys-state-disabled-container-opacity` (10 %), así que va escrito en el CSS con la cita. Revisar si se prefiere el token. |
| Corte del borde | Etiqueta con fondo `surface` | Recorte del borde (`clipRect` con `ClipOp.Difference`) | **Recorte** (con `<fieldset>`/`<legend>` en web): el fondo `surface` del kit se ve mal sobre cualquier otra superficie (tarjetas, diálogos, `surface-container-*`). Mismo resultado visual sobre `surface`. |

No se buscó una tercera fuente: no hay conflictos de valor, solo datos que el kit no trae y una
técnica de dibujo.

## Dialog

Leído el 2026-11-24: `tokens/DialogTokens.kt` y `tokens/ScrimTokens.kt` (commit `160825094a`, del
2026-08-05) y, fuera de `tokens/`, `AlertDialog.kt` (último cambio: commit `080d2b3e53`, del
2026-07-24). Tercera fuente para comportamiento y para el conflicto de alineación:
`@material/web` (`docs/components/dialog.md`, `dialog/internal/dialog.ts`, `_dialog.scss` y
`animations.ts`).

### Lo que confirma

Radio 28 (`CornerExtraLarge`), fondo `surface-container-high`, título Headline Small en
`on-surface`, texto Body Medium en `on-surface-variant`, icono de 24 en `secondary`, acciones en
`primary` (Label Large). Rellenos: Compose usa 24 en los cuatro lados (`dialogPadding`), 16 bajo
el icono y bajo el título (`IconPadding`, `TitlePadding`) y 24 bajo el texto (`textPadding`): lo
mismo que el kit una vez que se descuenta el área táctil de los botones (ver abajo). Acciones con
8 de separación (`ButtonsMainAxisSpacing`) y alineadas al final.

El kit mide las acciones con el botón de 48 (su área táctil): 88 = 20 + 48 + 20. El botón visible
mide 40, así que del texto al botón hay 20 + 4 = 24 y del botón al borde inferior otros 24, como
en Compose. En matekit el área táctil es un `::before` que no ocupa lugar: la fila lleva 24 de
relleno vertical y sigue midiendo 88.

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| Ancho mínimo **280** y máximo **560** | `AlertDialog.kt`: `DialogMinWidth = 280.dp`, `DialogMaxWidth = 560.dp` (usados en `sizeIn`). Confirma los valores que se recordaban. |
| Fondo (scrim) al **32 %** del rol `scrim` | `ScrimTokens.kt`: `ContainerOpacity = 0.32f`. `@material/web` anima el scrim a 0.32. |
| Sin sombra | `AlertDialogDefaults.TonalElevation = 0.dp` y `Surface` sin `shadowElevation`. `DialogTokens.ContainerElevation` (nivel 3) existe pero `AlertDialog` no lo usa. Coincide con el kit. |
| Acciones que no entran en una fila | Pasan a la siguiente (`FlowRow`, 8 entre filas). |
| Margen con la ventana y scroll | `@material/web`: máximo `min(560px, 100% - 48px)` de ancho y `100% - 48px` de alto; solo el contenido se desplaza, el título y las acciones quedan fijos. |
| Cierre con clic afuera | Compose: `DialogProperties.dismissOnClickOutside = true` por defecto; `@material/web`: el clic en el scrim cancela y cierra. Escape (atrás en Android) también. Ninguna de las dos fuentes cambia esto para las alertas. |
| Alerta | `@material/web`: `type="alert"` pone `role="alertdialog"`; nada más cambia. |
| Movimiento | Compose no anima `AlertDialog` (lo hace la ventana de la plataforma). `@material/web` desliza 50 px desde arriba con fundido. matekit usa 48 px con los resortes por defecto al entrar y los rápidos al salir. |

### Conflictos y decisiones

| Tema | Kit | Compose y `@material/web` | Decisión |
|---|---|---|---|
| Alineación con icono | "Con icono, todo el contenido se centra" | Se centran el icono y el título; el texto sigue al inicio (`Alignment.Start` en `AlertDialog.kt`; `@material/web` centra solo el título) | **Icono y título centrados, texto al inicio**: dos fuentes contra una, y un párrafo centrado se lee peor. El kit no distingue texto de una línea y de varias; puede que "todo" se refiera al bloque superior. |

## Dialog a pantalla completa

Buscado el 2026-11-30 (ítem 24b del plan, ADR-0041). **Compose no lo implementa:** en
`compose/material3/material3` no hay `FullScreenDialog` ni `FullScreenDialogTokens` (tampoco en el
historial de `tokens/`), los samples (`AlertDialogSamples.kt`) no tienen un diálogo a pantalla completa ni
usan `DialogProperties(usePlatformDefaultWidth = false)`, y `tokens/DialogTokens.kt` (commit `76990c62ac`,
2026-11-24) es solo el básico. El kit tampoco lo dibuja (`05-medidas.md` § Dialog). Por eso la fuente de
medidas son los tokens oficiales de Material que publica `@material/web`:
`tokens/versions/latest/sass/_md-comp-full-screen-dialog.scss` (commit `763a97326f`, 2026-04-06, "Google
Material 3 34.0.21", contexto web).

| Dato | Token (`md.comp.full-screen-dialog.*`) | Uso en matekit |
|---|---|---|
| Contenedor `surface`, elevación 0, forma `corner-none` | `container.color`, `container.elevation`, `container.shape` | igual |
| Cabecera de **56** en `surface` | `header.container.height`, `header.container.color` | igual |
| Cabecera al desplazar: `surface-container`, elevación Level2 | `header.on-scroll.container.color`, `header.on-scroll.container.elevation` | el color sí, en los primeros 16 px de desplazamiento; la sombra no (ver conflictos) |
| Icono de la cabecera de **24** en `on-surface` | `header.icon.size`, `header.icon.color` | `DialogClose` |
| Título Title Large en `on-surface` | `header.headline.*` | `DialogHeadline` dentro de `DialogHeader` |
| Acción Label Large en `primary` (estados en `primary`) | `header.action.*` | un `Button` `text` (mismos colores) |
| Divisor de 1 en `surface-variant` | `with-divider.divider.*` (obsoleto: "use the standalone divider") | no se dibuja; la app puede poner un `Divider` |
| Barra de acciones de 56 | `action-bar.*` (marcados "should not have been created") | no se usa |

Uso (tercera fuente): MDC-Android `docs/components/Dialog.md` (anatomía: contenedor, cabecera, icono de
cerrar, título, botón de texto, divisor opcional; "There is no specific Material implementation of a
full-screen dialog"; "the only dialogs over which other dialogs can appear") y la guía de Android "Show a
dialog fullscreen or as an embedded fragment" (pantalla completa en pantallas chicas y diálogo en las
grandes; transición `TRANSIT_FRAGMENT_OPEN`). La guía de m3.material.io no se pudo leer (sin JavaScript solo
entrega el título).

### Conflictos y decisiones

| Tema | Fuentes | Decisión |
|---|---|---|
| Alto de la barra | Token de la cabecera: 56. TopAppBar small (`AppBarSmallTokens.kt`, kit): 64 | 56: es otra barra (`DialogHeader`), no la TopAppBar (ADR-0041) |
| Sombra al desplazar | Token: Level2. Compose no pinta sombra en la TopAppBar al desplazar (solo el color) | sin sombra, como la TopAppBar de matekit |
| Rellenos de la cabecera y del contenido | No los da ninguna fuente leída | cerrar a 8 (área de 48 a 4, como el small del kit), título a 56, acción con 12 al final, contenido 8 más abajo de la barra y 24 a los lados como el básico: decisiones propias |
| Presentación en ventanas grandes (`view="auto"`) | Android: diálogo en pantallas grandes, sin decir cuál | básico con la misma cabecera, 560 de ancho por defecto (decisión propia, confirmada por el autor); compacta = menos de 600 de ancho o de 480 de alto, como el NavigationSuite |
| Movimiento | Sin dato de M3 leído; Android abre la pantalla completa con la transición de fragmento | entra desde abajo (`translate: 0 100%`), con fundido; reducido, solo fundido: decisión propia |

## Menu

Leído el 2026-11-24: `tokens/StandardMenuTokens.kt`, `tokens/VibrantMenuTokens.kt` y
`tokens/SegmentedMenuTokens.kt` (commit `160825094a`, del 2026-08-05), que describen el menú
Expressive, y `Menu.kt` (último cambio: commit `23acf55b06`, del 2026-10-19). `MenuTokens.kt`
es el menú anterior y no se usa (ver "Conflictos con el kit"). Comportamiento: `@material/web`
`docs/components/menu.md` y WAI-ARIA APG (patrones "Menu Button" y "Menu and Menubar",
`w3c/aria-practices`, commit `b20627c7b3`).

### Lo que confirma

Fondo `surface-container-low` (Standard) y `tertiary-container` (Vibrant); elemento de 44
(`SegmentedMenuTokens.Item`) con 4 a los costados (`DropdownMenuSelectableItemPadding`), radio
`CornerExtraSmall` y seleccionado `CornerMedium`; iconos de 20; seleccionado en
`tertiary-container` (Standard) y `tertiary` (Vibrant). Coincide con el kit.

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| Texto del elemento en **`on-surface`** e iconos en **`on-surface-variant`** (Standard) | `StandardMenuTokens.ItemLabelTextColor`, `ItemLeadingIconColor`, `ItemTrailingIconColor` |
| Seleccionado: texto e iconos en **`on-tertiary-container`** (Standard) y **`on-tertiary`** (Vibrant) | `ItemSelectedLabelTextColor`, `ItemSelectedLeadingIconColor` |
| Vibrant: texto e iconos en **`on-tertiary-container`**; iconos con hover, foco o presionado en **`tertiary`** | `VibrantMenuTokens.ItemLabelTextColor`, `ItemHoveredLeadingIconColor` y afines |
| Deshabilitado al **38 %** de `on-surface` (Standard) o `on-tertiary-container` (Vibrant); seleccionado y deshabilitado, también el fondo al 38 % | `ItemDisabledLabelTextOpacity`, `ItemSelectedDisabledContainerOpacity` |
| Ancho entre **112** y **280** | `Menu.kt`: `DropdownMenuItemDefaultMinWidth`, `DropdownMenuItemDefaultMaxWidth`. El kit muestra 208, que es un ejemplo. |
| Margen de **48** con los bordes superior e inferior de la ventana | `Menu.kt`: `MenuVerticalMargin`. matekit lo usa como alto máximo: `100dvh - 96px`. |
| Animación: escala **0,8 → 1** con `FastSpatial` y opacidad con `FastEffects`, desde el borde del disparador | `Menu.kt`: `ClosedScaleTarget`, `transformOrigin` |
| Semántica del seleccionado | `Menu.kt`: el elemento con `selected` tiene rol `RadioButton` y el de `checked`, `Checkbox`. En web: `menuitemradio` y `menuitemcheckbox` con `aria-checked`. |
| Divisor de 1 en `outline-variant` | `DividerTokens.kt`. El margen (8 a cada lado) no está en ninguna de las dos fuentes; es el del menú anterior. |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Tipografía del texto | Sin dato (la extracción no abrió la instancia del texto) | `Menu.kt` usa `typography.labelLarge` con un `// TODO replace with token`; `SegmentedMenuTokens.ItemLabelTextFont` dice `BodyLarge` | **Label Large**, que es lo que Compose dibuja hoy, lo que usaba el menú anterior y la misma familia que la etiqueta de sección del kit. **Confirmado en el kit el 2026-11-25:** el elemento Expressive (`Menu item/Standard`) usa el estilo `M3/label/large` (14/20, 500). `Body Large` es el del menú anterior (`Building Blocks/Menu list item`, con ayuda en `Body Medium`), que es a lo que corresponde el token de `SegmentedMenuTokens`. |
| Radio del último elemento | "El último elemento lleva radio 16 abajo" | `ItemLastChildShape = CornerMedium` (12), con esquinas interiores de 4, en el menú segmentado | ~~Sin aplicar~~ (2026-11-24). **Reabierto y aplicado el 2026-11-29** (ítem 34, ADR-0039; ver "Grupos, etiqueta y texto de apoyo" abajo). |

### Grupos, etiqueta y texto de apoyo (2026-11-29, ítem 34, ADR-0039)

Leído el 2026-11-29: `Menu.kt` (último cambio `23acf55b06`, 2026-10-19), `MenuDefaults.kt` (`63794cfe9e`,
2026-08-31), `tokens/SegmentedMenuTokens.kt`, `StandardMenuTokens.kt` y `VibrantMenuTokens.kt`
(`160825094a`, 2026-08-05) y `samples/…/MenuSamples.kt` (`GroupedMenuSample`).

| Dato | Fuente | matekit |
|---|---|---|
| La capa no tiene fondo; cada grupo es un `Surface` con el color, la sombra y la forma del menú y 2 de relleno vertical | `DropdownMenuPopup`, `DropdownMenuGroup`, `DropdownMenuGroupContentPadding` | `MenuGroup`; con grupos, `MenuContent` sin fondo, sombra ni radio. La sombra es la elevación 3 del kit (Compose: `MenuTokens.ContainerElevation`, Level 2, del menú anterior; ya se seguía el kit). |
| 2 entre grupos | `GroupSpacing` = `SegmentedGap` | `gap` de 2 |
| Forma del grupo: primero Large arriba y Small abajo, medio Small, último al revés, uno solo Large | `groupShape(index, count)`, `GroupShape`, `ContainerShape` | Por CSS (`:nth-child(1 of .mk-menu-group)`), sin índices |
| Forma del elemento: primero Medium arriba y Extra Small abajo, medio Extra Small, último al revés, uno solo Extra Small (`standaloneItemShape`); seleccionado Medium | `itemShape(index, count)`, `leadingItemShape`, `trailingItemShape`, `ItemSelectedShape` | Aplicado (ver abajo), por grupo o en todo el menú |
| Etiqueta: Label Large, 32 de alto mínimo, 12 al inicio y 4 al final, centrada | `DropdownMenuGroupLabel`, `DropdownMenuGroupDefaultMinHeight` | La del kit (6, 12, 0, 12 adentro y 0, 4 afuera: el texto queda a 16 del borde, Compose lo deja a 12), la misma del `SelectGroup` |
| Texto de apoyo: Body Medium debajo de la etiqueta; el elemento suma 2 arriba y abajo y su contenido tiene 12 arriba y abajo | `LabelWithSupportingText`, `DropdownMenuSelectableItemWithSupportTexPadding`, `DropdownMenuSelectableItemContentPadding` | `MenuItemSupporting`; elemento de 64 y fila de 68 (el 2 ya estaba en todos los elementos, por el kit) |
| Color del apoyo: On Surface Variant (Vibrant On Tertiary Container), seleccionado On Tertiary Container (Vibrant On Tertiary), deshabilitado al 38 % | `ItemSupportingTextColor` y variantes | Token. **Conflicto:** el componente no lo lee y le pasa al apoyo el color de la etiqueta (`LocalContentColor provides textColor`, con un `TODO replace with token` en la tipografía); se sigue el token (jerarquía como en la List; los dos pasan contraste) |
| Cambio de forma del grupo al dejar el puntero (`inactiveShape`, Small, FastSpatial) | `MenuGroupShapes`, `shapeByInteraction` | Sin aplicar (detalle de movimiento) |
| Divisor dentro del grupo con 12 a los lados y 2 arriba y abajo | `HorizontalDividerPadding` | Sin cambio: `MenuDivider` conserva su margen de 6 |

**Radio del último elemento, evaluación (pedida por el autor el 2026-11-29):** la forma por posición pasó a
ser la API pública del menú Expressive (`shape` es obligatorio en el `DropdownMenuItem` Expressive y el KDoc
pide `leadingItemShape`, `middleItemShape` y `trailingItemShape` según la posición, o `itemShape`), y el kit
redondea el último. Las dos fuentes coinciden en que la forma depende de la posición y difieren en el valor
(16 en el marco de 48 del kit, 12 en el elemento de 44 de Compose); se toma 12, que es el elemento que se ve
(capa, onda, anillo, seleccionado) y es concéntrico con el 16 del contenedor a 4. Cuesta unas 12 líneas de
CSS sin JavaScript ni API: se aplica a todos los menús (con o sin grupos) y a las opciones del `Select`.

## NavigationBar

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`):
`tokens/NavigationBarTokens.kt`, `tokens/NavigationBarVerticalItemTokens.kt`,
`tokens/NavigationBarHorizontalItemTokens.kt` y `tokens/BadgeTokens.kt` (commit `160825094a`,
2026-08-05); `ShortNavigationBar.kt` (`de12189a63`, 2026-11-11), `NavigationItem.kt`
(`5f1e5af7ea`, 2026-11-03) y `Badge.kt` (`bbc070798f`, 2026-11-09). La barra Expressive de 64
es `ShortNavigationBar`; la `NavigationBar` de Compose es la anterior, de 80
(`TallContainerHeight`).

### Lo que confirma

Alto 64, fondo `surface-container`, indicador 56 × 32 en `secondary-container`, icono 24,
relleno vertical 6 y separación 4 (`ContainerBetweenSpace`, `TopIconIndicatorToLabelPadding`),
etiqueta Label Medium, colores sin activar en `on-surface-variant` e icono activo en
`on-secondary-container`. Horizontal: indicador de 40 de alto con 16 a los lados
(`ActiveIndicatorLeadingSpace`/`TrailingSpace`) y 4 entre icono y etiqueta
(`ItemActiveIndicatorIconLabelSpace`). Insignia grande: 16, `error`, Label Small `on-error`.

### Lo que resuelve

| Duda del kit | Compose |
|---|---|
| Etiqueta activa: `Secondary` (variante sin insignia) u `On Secondary Container` (con insignia) | **`secondary`** en la vertical (`ItemActiveLabelTextColor`) y **`on-secondary-container`** en la horizontal, donde la etiqueta queda dentro del indicador (`ShortNavigationBar.kt`: `selectedTextColorStartIconPosition = ItemActiveIconColor`). Las dos variantes del kit son correctas, cada una en su disposición. |

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| Insignia pequeña: **6**, `error`, radio completo | `BadgeTokens.Size`, `Color`, `Shape` |
| Insignia grande: ancho mínimo 16 y **4** de relleno lateral | `Badge.kt`: `defaultMinSize`, `BadgeWithContentHorizontalPadding` |
| Posición: la pequeña a 6 del borde final del icono, sin sobresalir arriba; la grande desde 12 del borde final y 2 por encima (se superpone 14 con el icono) | `Badge.kt`: `BadgeOffset`, `BadgeWithContentHorizontalOffset`, `BadgeWithContentVerticalOffset` |
| **Sin elevación**: `ShortNavigationBar` usa `Surface` sin `tonalElevation` ni `shadowElevation`; el token `ContainerElevation` (Level2) existe pero no se usa | `ShortNavigationBar.kt` |
| Relleno para las barras del sistema **abajo y a los costados** | `ShortNavigationBarDefaults.windowInsets` (`systemBarsForVisualComponents`, Horizontal + Bottom). En web: `env(safe-area-inset-*)`. |
| Todo el elemento es el área táctil (mínimo 48), pero la onda y el anillo de foco van solo en el indicador | `NavigationItem.kt`: `selectable` en el elemento, `IndicatorRipple` con `focusRingShape = indicatorShape` |
| El indicador aparece creciendo a lo ancho desde el centro, con el resorte **DefaultSpatial** | `NavigationItem.kt`: `animateIndicatorProgressAsState`, `animatedIndicatorWidth` |
| Semántica: elemento `selectable` con rol `Tab` dentro de un `selectableGroup` | `NavigationItem.kt`. En web, matekit usa enlaces con `aria-current="page"` dentro de `<nav>` (patrón de navegación de APG): los destinos cambian de página, no muestran paneles. |
| Disposición `Centered` para pantallas medianas: elementos centrados ocupando del 60 al 90 % del ancho según la cantidad | `ShortNavigationBarArrangement.Centered`. **Sin aplicar**: matekit reparte siempre (`EqualWeight`). |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Radio del indicador | 16 (vertical) y 20 (horizontal) | `CornerFull` | Es lo mismo (la mitad del alto). matekit usa `corner-large` (16) y `corner-large-increased` (20), no `corner-full`, porque el ancho del indicador anima. |
| `secondary` sobre `surface-container` (etiqueta activa vertical) | — | — | No está en la lista de pares garantizados de CLAUDE.md (que nombra `primary`, no `secondary`). En `material-color-utilities` 0.4.0 (`dynamiccolor/color_spec_2021.js`), `secondary` tiene la misma curva que `primary` y `error` (`ContrastCurve(3, 4.5, 7, 7)`) contra `highestSurface`, no contra `surface-container`, y el esquema base no se genera (ADR-0008); así que la garantía no alcanza sola. Se sigue a Compose porque `src/test/contrast.test.tsx` lo mide: cumple 4,5:1 en las 24 combinaciones. Si una paleta nueva falla, la salida es `on-surface`. |

`@material/web` no tiene documentación de la barra de navegación
(`docs/components/navigation-bar.md` no existe; consultado el 2026-11-25). Su versión en
`labs/navigationbar` usa `role="tablist"` y `role="tab"` con flechas; matekit no la sigue
(ver la fila de semántica).

## FAB y FAB extendido

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`):
`tokens/FabBaselineTokens.kt`, `FabSmallTokens.kt`, `FabMediumTokens.kt`, `FabLargeTokens.kt`,
`FabPrimaryContainerTokens.kt`, `FabSecondaryContainerTokens.kt`, `ExtendedFabSmallTokens.kt`,
`ExtendedFabMediumTokens.kt`, `ExtendedFabLargeTokens.kt` y `ExtendedFabPrimaryTokens.kt` (commit
`160825094a`, 2026-08-05; tokens `v0_14_0`, salvo `ExtendedFabPrimaryTokens`, `v0_103`), y
`FloatingActionButton.kt` (`be3f6f8075`, 2026-09-14). No hay más archivos de color del FAB:
Compose no tiene tokens `FabTertiaryContainer` ni de los tonos `primary`/`secondary`/`tertiary`
(se arman pasando `containerColor`). Medidas y colores mandan los del kit
(`05-medidas.md` § FAB y FAB extendido, ADR-0004); Compose se usó para comparar y para lo que el
kit no trae.

### Lo que confirma

| Dato del kit | Compose |
|---|---|
| FAB 56 radio 16, icono 24 | `FabBaselineTokens`: 56, `CornerLarge`, 24 |
| FAB medium 80, radio 20, icono 28 | `FabMediumTokens`: 80, 28; radio `ShapeDefaults.LargeIncreased` (20) en `FloatingActionButtonDefaults.mediumShape` (el token de forma está comentado con un TODO) |
| FAB large 96, radio 28 | `FabLargeTokens`: 96, `CornerExtraLarge` |
| Extendido small: alto 56, radio 16, relleno 16, separación 8, icono 24, Title Medium | `ExtendedFabSmallTokens` y `SmallExtendedFabTextStyle` |
| Extendido medium: alto 80, radio 20, relleno 26, icono 28, Title Large | `ExtendedFabMediumTokens` y `MediumExtendedFabTextStyle` |
| Extendido large: alto 96, radio 28, relleno lateral 28, icono 36, Headline Small | `ExtendedFabLargeTokens` (28 y 28) y `LargeExtendedFabTextStyle` |
| Contenedor `primary-container` con contenido `on-primary-container` (y `secondary-container`) | `FabPrimaryContainerTokens`, `FabSecondaryContainerTokens`, `ExtendedFabPrimaryTokens` |
| Elevación 3 en reposo, 4 con el puntero, 3 con foco y presionado | `FabPrimaryContainerTokens` y `FloatingActionButtonDefaults.elevation()` |
| Contraído, el extendido mide lo mismo que el FAB de su alto | `ExtendedFloatingActionButton` (privado): ancho mínimo = `ContainerHeight` de su tamaño |

### Vigentes y obsoletos (tercera fuente: MDC-Android)

El código de Compose no marca nada como obsoleto (`SmallFloatingActionButton` no tiene
`@Deprecated`), pero solo las funciones nuevas de Expressive llevan la etiqueta
`@material3expressive` (commit del 2026-09-14). La guía de Google para Android,
`material-components-android/docs/components/FloatingActionButton.md` y
`ExtendedFloatingActionButton.md` (`fca1418bf4`, 2025-08-25), § "M3 Expressive update", dice:

- **Obsoletos:** el FAB pequeño de 40 (`FabSmallTokens`, radio 12), los FAB de color
  `surface` y el extendido original de 56 sin tamaño (`ExtendedFabPrimaryTokens`, con 16 y 20
  de relleno y Label Large), que se reemplaza por el extendido small.
- **Nuevos:** el FAB medium (80) y los extendidos small, medium y large; los colores de tono
  `primary`, `secondary` y `tertiary` (los que antes se llamaban así pasan a ser los
  `*-container`, con los mismos valores).
- El kit coincide: no trae el FAB de 40 ni colores `surface` (`05-medidas.md`).

matekit implementa solo los vigentes: FAB 56/80/96 y extendido 56/80/96, en los seis colores.

### Datos nuevos (el kit no los trae)

| Dato | Fuente | Uso en matekit |
|---|---|---|
| Elevación **lowered**: 1 en reposo, con foco y presionado; 2 con el puntero | `FloatingActionButtonDefaults.loweredElevation()` (también `ExtendedFabPrimaryTokens.Lowered*`) | prop `lowered` |
| Expandir: ancho con **FastSpatial** y aparición del texto con **DefaultEffects** | `extendedFabExpandAnimation()` (`expandHorizontally` + `fadeIn`) | `transition` del estado expandido |
| Contraer: ancho con **DefaultSpatial** y desaparición del texto con **FastEffects** | `extendedFabCollapseAnimation()` (`shrinkHorizontally` + `fadeOut`) | `transition` del estado contraído |
| Contraído, el texto se quita de la semántica (`clearAndSetSemantics`) y el nombre sale del `contentDescription` del icono | `ExtendedFloatingActionButton` | **Distinto en web:** el texto queda en el DOM (recortado y transparente) y sigue siendo el nombre accesible; el icono es decorativo. Así no hace falta repetir el nombre en el icono. |
| Sin estado deshabilitado: `FloatingActionButton` no tiene parámetro `enabled` | `FloatingActionButton.kt` | matekit no acepta `disabled` (la guía es ocultar el FAB, no atenuarlo) |
| El texto del extendido no usa los colores por estado: icono y texto son `on-X` en todos los estados | `ExtendedFabPrimaryTokens` (`Hover`/`Focus`/`Pressed*Color` = `OnPrimaryContainer`) | igual |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Icono del FAB large | 36 | `FabLargeTokens.IconSize` = 32, pero `FloatingActionButtonDefaults.LargeIconSize = 36.dp` con el comentario `// TODO: FabLargeTokens.IconSize is incorrect` | **36**, el kit; Compose reconoce el error de su token. |
| Icono del extendido large | 36 | `ExtendedFabLargeTokens.IconSize` = 32 | **36**, el kit (mismo error de token que el FAB large). |
| Separación icono–texto del extendido medium | 12 | `ExtendedFabMediumTokens.IconLabelSpace` = 16, pero `MediumExtendedFabIconPadding = 12.dp` con `// TODO: … IconLabelSpace is incorrect` | **12**, el kit; el código de Compose también usa 12. |
| Separación icono–texto del extendido large | 16 | `ExtendedFabLargeTokens.IconLabelSpace` = 20, pero `LargeExtendedFabIconPadding = 16.dp` con el mismo TODO | **16**, el kit y el código de Compose. |
| Colores de tono y `tertiary-container` | los seis | solo `primary-container` y `secondary-container` en tokens | Los seis del kit, siempre `on-X` sobre `X` (ADR-0008). MDC-Android los confirma. |

Ninguno es un conflicto real: en los cuatro casos el código de Compose (o su comentario) da la
razón al kit frente a su propio token.

### Pendiente de confirmar contra el kit

- Elevación **lowered** (1/2/1/1): el kit no tiene esa variante; viene solo de Compose.
- El **movimiento** de expandir y contraer (qué resorte para el ancho y cuál para el texto):
  el kit no tiene movimiento.
- Si en el kit el FAB y el extendido tienen variante **deshabilitada** en otra página (no está
  en los conjuntos `FAB` y `Extended FAB`).
- El relleno del FAB large que anota el kit (30) es `(96 − 36) / 2`: matekit centra el icono y
  no lo usa como dato aparte.

`@material/web` (`docs/components/fab.md`, consultado el 2026-11-25), para comportamiento:
el FAB con solo icono necesita `aria-label`; el extendido usa su texto como nombre; existe
`lowered`. Es anterior a Expressive (tamaños `small`/`medium`/`large` de 40/56/96): no se usó
para medidas.

## NavigationRail

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`):
`tokens/NavigationRailCollapsedTokens.kt`, `NavigationRailExpandedTokens.kt`,
`NavigationRailColorTokens.kt`, `NavigationRailVerticalItemTokens.kt`,
`NavigationRailHorizontalItemTokens.kt` y `NavigationRailBaselineItemTokens.kt` (commit
`160825094a`, 2026-08-05); `WideNavigationRail.kt` (`de12189a63`, 2026-11-11) y
`NavigationItem.kt` (`5f1e5af7ea`, 2026-11-03). El rail Expressive que se contrae y se expande es
`WideNavigationRail` (y `ModalWideNavigationRail`, que se superpone al contenido con un velo);
el `NavigationRail` de Compose es el anterior, de 80. Medidas y colores mandan los del kit
(`05-medidas.md` § Navigation rail, ADR-0004).

### Lo que confirma

Contraído de 96 (`ContainerWidth`), 44 arriba (`TopSpace`), 4 entre destinos
(`ItemVerticalSpace`), 40 entre el bloque superior y los destinos (`HeaderSpaceMinimum`), destino
vertical de 64 de alto con 6 de relleno (`ContainerHeight`, `ContainerVerticalSpace`), indicador
56 × 32, 4 entre indicador y etiqueta, Label Medium. Expandido de 220 como mínimo
(`ContainerWidthMinimum`), destino horizontal de 56 (`ActiveIndicatorHeight`), 16 a los lados y 8
entre icono y etiqueta, Label Large. Colores: indicador `secondary-container`, icono activo
`on-secondary-container`, etiqueta activa `secondary` (vertical) y `on-secondary-container`
(horizontal, `selectedTextColorStartIconPosition = ItemActiveIcon`), inactivos
`on-surface-variant`. Floating (en Compose, el modal expandido): `surface-container` con
`CornerLarge` (16). Sin etiqueta: indicador de 56 de alto con el icono centrado
(`WNRItemNoLabelIndicatorPadding = (56 − 24) / 2`).

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| Ancho expandido **mínimo 220 y máximo 360**; Compose lo ajusta al destino más ancho dentro de ese rango | `ContainerWidthMinimum`, `ContainerWidthMaximum`; `WideNavigationRailLayout` (`widestElementWidth`). matekit usa un ancho fijo (220) ajustable con `--mk-navigation-rail-expanded-width` entre 220 y 360: animar el ancho hasta el contenido (`auto`) no funciona igual en los tres navegadores. |
| El ancho anima con el resorte **DefaultSpatial** (FastSpatial en el modal) | `animateDpAsState(..., animationSpec = MotionSchemeKeyTokens.DefaultSpatial)`. matekit usa DefaultSpatial para docked y floating, porque su floating no se superpone. |
| La separación entre destinos pasa de **4 a 0** al expandir, animada | `itemVerticalSpacedBy`. El kit lo confirma: 224 de destinos expandidos son 4 × 56. |
| El destino expandido **abraza su contenido** (indicador = 16 + icono + 8 + etiqueta + 16) y empieza a 20 del borde; no ocupa todo el ancho | `placeAnimatedLabelAndIcon` (`widthStartIcon`), `WNRItemHorizontalPadding = 20`. |
| El paso de vertical a horizontal anima con **DefaultSpatial**: el tamaño del indicador y la posición del icono se interpolan; la etiqueta se desvanece hasta la mitad y reaparece en su lugar nuevo (alfa `4 (p − 0,5)²`), y la tipografía cambia de golpe a la mitad | `AnimatedNavigationItem`, `placeAnimatedLabelAndIcon`. matekit interpola también la posición y el tamaño de la etiqueta (sin desvanecerla): se resuelve con CSS sin JavaScript. |
| `Arrangement.Center` centra los destinos en el **alto total**, no en el lugar debajo del bloque superior | `WideNavigationRailLayout` (comentario "For centered arrangement the items will be centered in the container"). Coincide con el kit (288 en 800 de alto). Compose puede superponer destinos y bloque si no hay lugar; matekit los baja. |
| Capas de estado `on-secondary-container` (activo e inactivo) | `NavigationRailColorTokens.Item*StateLayer`. **Sin aplicar**: el kit dice que el destino contraído es "igual que el elemento vertical de la barra", cuya capa es `on-surface` 8 %; matekit comparte esa capa con la barra. |
| Ancho contraído angosto de 80 (`NarrowContainerWidth`) | Sin aplicar: el kit no lo tiene. |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Fondo del docked | Sin fondo | `ContainerColor = Surface` | Kit (ADR-0004: manda en lo visual). Sobre una página `surface` se ven igual; sin fondo, el rail toma el de su contenedor. No hay tercera fuente: `@material/web` no tiene rail (`docs/components/`, consultado el 2026-11-25). |
| Radio del indicador | 16 (vertical), 28 (sin etiqueta y horizontal, "radio completo") | `CornerFull` | Es lo mismo (la mitad del alto). matekit usa `corner-large` y `corner-extra-large`, no `corner-full`, porque el radio anima al expandir. |
| Rail contraído flotante | No existe (Floating solo en el expandido) | El modal contraído usa la forma del docked | matekit acepta `variant="floating"` contraído y lo dibuja como el docked; el fondo aparece al expandir. |
| Separación entre destinos expandidos | No la anota | 0 | Compose (el kit la confirma indirectamente con el alto de 224). |

### Rail modal y navegación adaptable (2026-11-27, ítem 23, ADR-0029)

Archivos: `WideNavigationRail.kt` (`de12189a63`, 2026-11-11), `tokens/NavigationRailExpandedTokens.kt`
y `NavigationRailCollapsedTokens.kt` (v41.1.19, `76990c62ac`),
`compose/material3/material3/samples/src/main/java/androidx/compose/material3/samples/NavigationRailSamples.kt`
(`a2bc0e4eae`, 2026-07-23), `material3/src/androidMain/res/values/strings.xml` y
`compose/material3/material3-adaptive-navigation-suite/src/commonMain/kotlin/androidx/compose/material3/adaptive/navigationsuite/NavigationSuiteScaffold.kt`
(`85f242ae80`, 2026-11-05). El kit no trae el rail modal.

| Dato | Fuente | matekit |
|---|---|---|
| `ModalWideNavigationRail(hideOnCollapse = true)`: diálogo de alto completo con el rail expandido contra el borde de inicio, que entra desde fuera de la pantalla (ancla en −ancho) | `ModalWideNavigationRailImpl`, `ModalWideNavigationRailContent` (`draggableAnchors`) | `ModalNavigationRail`, `<dialog>` con `translate` desde −100 % (100 % en RTL) |
| Deslizamiento con **DefaultSpatial** en los dos sentidos; scrim con **DefaultEffects** | `modalStateAnimationSpec`, `animateFloatAsState(alpha)` | Igual (el SideSheet usa FastEffects para salir: allí no hay fuente) |
| Contenedor `SurfaceContainer`, forma `CornerLarge` (16) **en las cuatro esquinas** | `ModalContainerColor`, `ModalContainerShape`; `Surface(shape = shape)` | Color igual. **Radio solo del lado del contenido** (0 contra el borde de inicio): apartamiento decidido con el autor el 2026-11-27, porque el rail toca el borde y en esas esquinas asomaba el scrim; igual que el SideSheet modal (actualización del ADR-0029) |
| `ModalContainerElevation = Level2` **no se usa**: el `Surface` del modal no recibe elevación | `ModalWideNavigationRailContent` | Sin sombra (como la barra, ver arriba) |
| Ancho: el del rail expandido, 220 a 360 | `openModalRailMaxWidth = ExpandedRailMaxWidth`, `WideNavigationRailLayout` | El ancho fijo del rail expandido (`--mk-navigation-rail-expanded-width`), sin pasar de la ventana menos 48 (decisión propia, como el SideSheet) |
| Zonas seguras: barras del sistema arriba, abajo y al inicio | `WideNavigationRailDefaults.windowInsets` (`Vertical + Start`) | `env(safe-area-inset-*)` en el diálogo y en el rail de `NavigationSuite` |
| Escape (al soltar) y el scrim cierran; `paneTitle` "Navigation rail", scrim "Close rail" | `onKeyEvent`, `Scrim(contentDescription)`, `m3c_wide_navigation_rail_pane_title`, `m3c_wide_navigation_rail_close_rail` | Escape y scrim por `useModalDialog`; textos por defecto del diálogo y del botón de cerrar |
| Elegir un destino **no cierra** solo: el ejemplo de `hideOnCollapse` llama a `state.collapse()` en el `onClick` | `DismissibleModalWideNavigationRailSample` | `closeOnSelect` (por defecto `true`); ver ADR-0029 |
| Arrastre hacia el borde para cerrar: umbral de la mitad del recorrido y 125 px/s (`AnchoredDraggableMinFlingVelocity`, `AnchoredDraggable.kt` commit `8f52852d7a`); atrás predictivo | `anchoredDraggable`, `positionalThreshold = { distance -> distance * 0.5f }`, `RailPredictiveBackState` | Arrastre con los mismos umbrales (`src/internal/anchored-drag.ts`, 2026-11-27); sin atrás predictivo (del enrutador) |
| Regla de `NavigationSuiteScaffoldDefaults.navigationSuiteType`: ancho compact → `ShortNavigationBarCompact`; si no, modo mesa o **alto compact con cualquier ancho** → `ShortNavigationBarMedium`; si no → `WideNavigationRailCollapsed`. Nunca `WideNavigationRailExpanded` | `navigationSuiteType` | `NavigationSuite layout="auto"` (sin modo mesa) |
| El default usa `currentWindowAdaptiveInfo()` (V1): large y extra-large no cambian nada | `WindowAdaptiveInfoDefault` ("Move to V2 when adaptive dependency is updated") | Desde 1200, rail contraído |
| `calculateFromAdaptiveInfo` (la vieja) solo elige `NavigationBar` o `NavigationRail` | `calculateFromAdaptiveInfo` (`@Suppress("DEPRECATION")`) | No se usa |

Sin conflictos con el kit: el kit no tiene la variante modal ni la regla.

### Secciones del rail (2026-11-29, ítem 24d, `NavigationRailSection`)

Leído con `gh api` el 2026-11-29: `WideNavigationRail.kt` (último commit `de12189a63`, 2026-11-11; el
anterior, `41783c1b1c` del 2026-10-21, "Implement adaptive spec of wide navigation rail"),
`samples/NavigationRailSamples.kt` (`a2bc0e4eae`, 2026-07-23; no hay un `WideNavigationRailSamples.kt`),
`samples/DrawerSamples.kt` y `tokens/NavigationDrawerTokens.kt` (`VERSION: v0_210`).

| Dato | Kit | Compose | matekit |
|---|---|---|---|
| Secciones en el rail expandido o modal | No existen (ni el rail ni su elemento) | Tampoco: `WideNavigationRail` y `ModalWideNavigationRail` solo tienen `header` (el bloque del menú y el FAB) y `content` con los destinos en un `selectableGroup()`; ningún ejemplo agrupa ni titula destinos | `NavigationRailSection` + `NavigationRailSectionLabel`, decisión propia sobre el drawer obsoleto del kit |
| Título de sección | Drawer obsoleto: 56 de alto, relleno 18 arriba y abajo y 16 a los lados (desde el borde del contenido), Title Small en On Surface Variant | `NavigationDrawerTokens.HeadlineFont = TitleSmall`, `HeadlineColor = OnSurfaceVariant` (confirma tipografía y color); sin alto ni relleno | Alto y posición del kit, pero Label Medium Emphasized (600) en Tertiary (decidido con el autor el 2026-11-29: con el tamaño y el color de los destinos se leía como uno más; Primer `NavList` y Fluent `NavSectionHeader` usan 12 px, MUI `ListSubheader` ofrece `color="primary"`). Conflicto aceptado con el kit y con Compose. Los 16 a los lados se cuentan desde donde empieza el contenido de los destinos del rail (20 + 16 = 36), como en el drawer (12 + 16) |
| Divisor entre secciones | 1 px, 16 a cada lado del contenido, sin separación arriba ni abajo | Los ejemplos del drawer no tienen secciones (`DrawerSamples.kt` solo lista destinos) | El del kit (36 de cada lado en el rail), dibujado por el CSS entre una sección y lo que tiene al lado |
| Rail contraído | — | — | Título oculto (sigue nombrando el grupo) y divisor del ancho de los indicadores con 4 arriba y abajo: decisión propia, sin fuente |

Sin conflicto entre kit y Compose: Compose no define secciones y sus tokens del drawer coinciden con el kit
en tipografía y color. La fuente de las medidas es un componente que el kit marca como obsoleto: se usa
porque es la única medida de Material para un título de sección de navegación, y se revisa si Material
publica secciones para el rail expandido. `NavigationSuite` no las usa (5 o 7 destinos, y en compacto es
una barra).

## Indicadores de progreso (lineal y circular)

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`):
`tokens/LinearProgressIndicatorTokens.kt`, `tokens/CircularProgressIndicatorTokens.kt`,
`tokens/ProgressIndicatorTokens.kt`, `tokens/MeasurementTokens.kt` y `WavyProgressIndicator.kt`
(commit `76990c62ac`, 2026-11-24); `ProgressIndicator.kt` (`080d2b3e53`, 2026-07-24);
`internal/LinearWavyProgressModifiers.kt` e `internal/CircularWavyProgressModifiers.kt`
(`acea2f5c1f`, 2026-11-04); `internal/ShapeUtil.kt` (`e6d33dd5d0`). Ejemplos de grosor 8:
`samples/.../ProgressIndicatorSamples.kt` (`acea2f5c1f`). El kit trae el circular como vectores
rellenos (`05-medidas.md` § Indicadores de progreso), así que grosor, separación, onda y todas
las animaciones salen de acá.

### Lo que confirma

Grosor 4 (`ActiveThickness`, `TrackThickness`), separación 4 (`TrackActiveSpace` = `Space50`),
punto final de 4 (`StopSize`) a `(grosor - 4) / 2` del final como máximo 6
(`StopIndicatorTrailingSpace`): 0 con grosor 4 y 2 con grosor 8, como el kit. Pista
`SecondaryContainer`, indicador y punto `Primary`, formas `CornerFull` (`ProgressIndicatorTokens`).
Longitud de onda del lineal 40 y 20 en el indeterminado; circular de 40 (plano) y 48 (con onda),
y 44 y 52 con grosor 8 en los ejemplos, igual que el kit.

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| Onda del lineal: cuadráticas alternadas con el control a `height - stroke` (6) del centro; la curva llega a 3 (`ActiveWaveAmplitude`). La primera baja | `LinearProgressDrawingCache.updateFullPaths` |
| La onda se desplaza **una longitud de onda por segundo**, hacia el inicio | `waveSpeed = wavelength`; `updateDrawPaths` (`getSegment` desde cola + desfase y traslado de vuelta) |
| Amplitud del determinado: **0 hasta el 10 % y desde el 95 %**, 1 en el medio; el cambio dura 500 ms (`DurationLong2`), con `EasingStandard` al crecer y `EasingEmphasizedAccelerate` al aplanarse | `indicatorAmplitude`, `IncreasingAmplitudeAnimationSpec`, `DecreasingAmplitudeAnimationSpec` |
| Cerca de 0, la separación se achica (`min(cabeza - extremo, 4)`) y no se cuentan los extremos redondos hasta que la cabeza pasa el primero | `updateDrawPaths` (`adjustedTrackGapSize`, `adaptiveTrackSpacing`) |
| El punto final se achica cuando la cabeza lo alcanza y desaparece al 100 % | `drawStopIndicator` (lineal ondulado) |
| Compose no anima los cambios de valor; recomienda `WavyProgressIndicatorDefaults.ProgressAnimationSpec` (500 ms, lineal) | KDoc de `LinearWavyProgressIndicator` |
| Lineal indeterminado: ciclo de 1750 ms con dos líneas; cabeza y cola con demoras 0/250 (primera, 1000 ms) y 650/900 (segunda, 850 ms), `EasingEmphasizedAccelerate` | `ProgressIndicator.kt` (constantes `LinearAnimationDuration`, `First/SecondLine*`) |
| Circular indeterminado: ciclo de 6000 ms; barrido de 0,1 a 0,87 y de vuelta; 1080° de giro lineal; cuatro giros de 90° de 300 ms cada 1500 ms; con onda, giro base de 90° (el arco empieza a las 3, como el plano) | `circularIndeterminate*AnimationSpec`, `CircularIndeterminateBaseRotation` |
| En los `keyframes` de Compose, `using` fija el easing del tramo que **empieza** en ese fotograma (por defecto, lineal). Por eso en el circular la subida del barrido y los giros de 90° son lineales y solo la bajada del barrido usa `EasingStandard` | `AnimationSpec.kt` (`KeyframeEntity`, easing por defecto `LinearEasing`; KDoc de `using`: "for the next interval") |
| Circular con onda: estrella de `round(2π · 22 / 15)` = **9 puntas** (`innerRadius` 0,75), escalada a `size - stroke` = 44 en los dos grosores; la pista es un círculo de 9 vértices de radio 21,45. La onda mide 1,58 de amplitud, el `ActiveWaveAmplitude` de 1,6 (el código no usa ese token: sale de la estrella) | `CircularShapes.update`; generado con `pnpm shapes` en `src/molecules/ProgressIndicator/circular-wavy-data.ts` |
| La onda del circular se desplaza girando el trazo hacia atrás mientras el tramo avanza lo mismo: 1 s por onda, 9 s por vuelta | `startOffsetAnimation`, `updateDrawPaths` |
| Con las animaciones del sistema apagadas, el indeterminado se detiene (no hay versión propia) | `animateIndeterminateCycle` (`MotionDurationScale`) |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Alto del lineal | Contenedor de 12 (14 con onda y grosor 8) | El grosor (4 u 8) plano; 10 (`LargeHeight`) y 14 con onda | Compose: el elemento mide lo que se dibuja (una barra plana de 4 no reserva 8 de aire). El 12 del kit parece un marco común a las variantes (14 coincide con Compose). |
| Alto de la onda del lineal | "Onda de 12 de alto, medida del trazado" | Curva de ±3 (6 de alto) con los controles de las cuadráticas a ±6 | Compose. Hipótesis, sin verificar: el 12 del kit es el alto de los puntos de control (±6), no de la curva; con 12 de curva no entraría en su propio contenedor de 14 con grosor 8. |
| Separación del circular plano | 4 (los dos grosores, `TrackActiveSpace`) | `CircularProgressIndicator` convierte la separación a ángulo con el **diámetro exterior**: se ven 3,2 (grosor 4) y 1,8 (grosor 8). El ondulado la mide sobre el trazo y da 4 exactos | 4 exactos en los dos, con el cálculo del ondulado. |
| Pista del circular indeterminado plano | El conjunto (pista e indicador) gira | `circularIndeterminateTrackColor = Transparent` (sin pista); el ondulado sí la tiene | Con pista, como el kit y el ondulado. |
| Paso de indeterminado a determinado | — | Las líneas terminan de salir y el valor crece desde 0 (lineal), o el arco gira hasta las 12 (circular) | Sin transición: necesitaría estado (cliente). Pendiente si hace falta. |

## Slider

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`):
`tokens/SliderTokens.kt` (commit `76990c62ac`, 2026-11-24) y `Slider.kt` (`1495ff32c4`,
2026-10-22; `SliderDefaults`, `ThumbContent`, `drawTrack`, `slideOnKeyEvents`). No hay tokens por
tamaño (`SliderXSmallTokens.kt` y similares no existen): los tokens describen el tamaño XSmall
(pista de 16, handle de 4 × 44), y los cinco tamaños salen del kit
(`05-medidas.md` § Slider). Comportamiento web: `@material/web` (`docs/components/slider.md`,
`slider/internal/slider.ts` y `_slider.scss`) y sus tokens (`tokens/versions/v0_192/_md-comp-slider.scss`).

### Lo que confirma

Pista activa `Primary`, inactiva `SecondaryContainer`, handle `Primary` de 4 × 44 que pasa a 2 al
presionar (`PressedHandleWidth`), separación de 6 (`ActiveHandleLeadingSpace` = `Space75`), radio
2 junto al handle (`TrackInsideCornerSize`), punto de parada de 4 `OnSecondaryContainer`
(`StopIndicatorSize`, `InactiveStopIndicatorContainerColor`), indicador `InverseSurface` con
Label Large `InverseOnSurface`, deshabilitado `OnSurface` al 38 %.

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| El foco angosta el handle a 2, como el presionado y el arrastre (`FocusHandleWidth`); el cambio es inmediato, sin animación | `SliderTokens.kt`; `ThumbContent` (cualquier interacción de foco, presión o arrastre) |
| Con el tema de foco `InsetRing`, anillo alrededor del handle y 4 más de separación con las pistas (`insetFocusRingPadding`); el tema por defecto solo usa opacidad | `Slider.kt` (`SliderImpl`, `TrackImpl`); `Ripple.kt` (`InsetFocusRingThemeConfiguration`) |
| Los pasos que caen en la separación del handle (o en el centro del centrado) no se dibujan | `drawTrack` (`tickStartGap`, `tickEndGap`, `tickCenterGap`) |
| Pasos sobre la pista activa en `OnPrimary`; deshabilitados, `InverseOnSurface` sobre la activa y `OnSurface` sobre la inactiva | `ActiveStopIndicatorContainerColor`, `DisabledActiveStopIndicatorContainerColor`, `DisabledInactiveStopIndicatorContainerColor` |
| Teclado: Re Pág y Av Pág de a 10 % (entre 1 y 10 pasos), Inicio y Fin a los extremos, flechas de a un paso (1 % sin pasos) | `slideOnKeyEvents` |
| Área táctil mínima de 48 (`minimumInteractiveComponentSize`) | `SliderImpl` |
| `@material/web` muestra el indicador de valor con el handle enfocado (también por teclado), con el puntero encima y presionado | `_slider.scss` (`:host(:focus-within) .label`, `.handleContainer.hover .label`, `input:active`) |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Handle en los extremos | A 4 del borde (centro a 6), alineado con los puntos de parada a 4 | La pista empieza a 2 (medio handle) y el handle llega al borde (centro a 2); los puntos, a medio alto de la pista del final | Kit: el centro del handle va de 6 a L − 6 y los pasos caen en los mismos puntos que el handle. Sin tercera fuente (`@material/web` es anterior a Expressive). |
| Separación al angostarse | Las pistas crecen 1 de cada lado (6 desde el borde del handle de 2) | La separación se mide desde la caja de 4: se ven 7 | Kit. |
| Pasos sobre la pista activa | `Secondary Container` | `OnPrimary` | Compose, confirmado por `@material/web` (`with-tick-marks-active-container-color: on-primary`) y por la regla de pares del ADR-0008 (`secondary-container` sobre `primary` no tiene contraste garantizado). Error probable del kit. |
| Separación en el centro del centrado | 4 entre la pista inactiva y la activa | 6 (la separación del handle, con ancho 0) | Kit. |
| Pista inactiva deshabilitada | `On Surface` al 10 % | 12 % (`DisabledInactiveTrackOpacity`) | Kit (token `disabled-container-opacity`), como en el Switch. |
| Indicador de valor | 4 sobre el handle | 12 (`ValueIndicatorActiveBottomSpace` = `Space150`) | Kit; con foco de teclado, 4 más para el anillo. |
| Alto total | 44 (XSmall y Small) | 48 (área táctil) | 48 con el handle de 44 centrado, como el área de 48 del Switch. |
| Animación del handle | Sin datos | Sin animación | Resorte rápido espacial (el plan la pide); sin duración con movimiento reducido. |
| Cuándo aparece el indicador | Presionado | No lo dibuja por defecto | Presionado, arrastrando y con foco de teclado (`@material/web`): con el teclado no hay otra forma de ver el número. No con hover. |
| Punto centrado del rango ("Track dot - centered") | Con los dos handles en el mismo valor | Sin equivalente | Sin implementar: no está claro dónde va con los handles superpuestos. Pendiente de mirar en el kit. |

## Card

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`,
commit `0594f962db80b7deafaaa83d08d4edbe55aa4ccd` de `androidx-main`): `tokens/ElevatedCardTokens.kt`,
`tokens/FilledCardTokens.kt`, `tokens/OutlinedCardTokens.kt` y `Card.kt` (`CardDefaults`,
`CardElevation.animateElevation`). `@material/web` no tiene card estable en `docs/components/`;
en `labs/card/` (commit `5c6c0471bb`) es solo una superficie sin interacción, con el contorno
encima del contenido y un borde transparente en los tres estilos "para el modo de alto contraste".

### Lo que confirma

Radio `CornerMedium` (12) en los tres; contenedores `SurfaceContainerLow` (elevated),
`SurfaceContainerHighest` (filled) y `Surface` con borde de 1 `OutlineVariant` (outlined);
elevated en nivel 1, hover 2, presionado 1, arrastrado 4; outlined arrastrado 3; hover del filled
en nivel 1.

### Datos nuevos (el kit no los trae)

| Dato | Fuente |
|---|---|
| Foco del filled: nivel 0 (como en reposo); del elevated: nivel 1; del outlined: nivel 0 | `*CardTokens.FocusContainerElevation` |
| Arrastrado del filled: nivel 3 | `FilledCardTokens.DraggedContainerElevation` |
| Deshabilitada: contenido `OnSurface` (el color de contenido del contenedor) al 38 % | `CardDefaults.*CardColors` (`DisabledAlpha`) |
| Deshabilitada, contenedor: elevated `Surface` al 38 % sobre `Surface` (o sea `Surface`) con nivel 1; filled `SurfaceVariant` al 38 % sobre `SurfaceContainerHighest`, nivel 0 (con un TODO: "valor desactualizado"); outlined `Surface` | `defaultElevatedCardColors`, `defaultCardColors`, `defaultOutlinedCardColors`, `DisabledContainerElevation` |
| Deshabilitada, borde del outlined: `Outline` al 12 % sobre `SurfaceContainerLow` | `outlinedCardBorder(enabled = false)` |
| Al pasar a deshabilitada, la elevación salta sin animación | `animateElevation` (`snapTo`) |

Los datos de deshabilitada no se usan (decisión del autor, 2026-11-25; ADR-0015, actualización):
el kit no tiene Card deshabilitada (Enabled, Hovered, Focused, Pressed, Dragged) y Compose la
tiene solo en la Card clicable, donde toda la tarjeta es el botón. En matekit, con controles
adentro que seguían activos, se veía deshabilitada sin estarlo. Si la acción principal es un
`<button disabled>`, la tarjeta solo deja de reaccionar, sin colores propios.
| Anillo de foco en `Secondary` | `*CardTokens.FocusIndicatorColor` |

### Conflictos y decisiones

| Tema | Kit | Compose | Decisión |
|---|---|---|---|
| Elevación del filled presionado | 1 | 0 (`PressedContainerElevation`) | Kit. |
| Elevación del outlined con el puntero | 1 | El token dice 1 (`HoverContainerElevation`), pero `outlinedCardElevation()` usa el reposo (0) para hover, foco y presionado | Kit, que coincide con el token. |
| Borde del outlined con foco | Sin dato | `FocusOutlineColor` = `OnSurface`, pero `outlinedCardBorder` no lo usa | Sin cambio de borde: Compose tampoco lo aplica; el foco lo marca el anillo. Pendiente de mirar en el kit (Focused del outlined). |
| Capa de presionado | 10 % | Onda (ripple) | 8 % más la onda, como Button y FAB (el kit suma la onda sobre la capa de hover). |

## List

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`
de `androidx-main`): `tokens/ListTokens.kt` y `tokens/ExpandedListTokens.kt` (commit `76990c62ac`
del 2026-11-24), `ListItem.kt` (`a4587705ec`, 2026-11-20) y `ListItemDefaults.kt` (`d70f2bdb44`,
2026-11-19). Uso y accesibilidad web: `@material/web` `docs/components/list.md` (commit
`12ec8884a6`): `md-list` con `role="list"`, elementos `type="text" | "link" | "button"` y flechas
con tabindex itinerante (matekit usa Tab por elemento, ADR-0018).

### Lo que confirma

Relleno 10 arriba y abajo (`ItemTopSpace`/`ItemBottomSpace` = Space125), 16 a los lados y 12 entre
partes (Space150); texto principal Body Large `OnSurface`, apoyo Body Medium `OnSurfaceVariant`,
iconos de 20 (`Item*IconExpressiveSize`) en `OnSurfaceVariant`, avatar de 40, imagen de 56, video
de 114 × 64; reposo `CornerExtraSmall`, hover `CornerMedium`, foco, presionado y seleccionado
`CornerLarge`; seleccionado `SecondaryContainer` con contenido `OnSecondaryContainer`; segmentada:
contenedor `CornerLarge`, separación Space25 (2) y elementos `Surface`; acordeón: indicador redondo
`Surface` cerrado y `SurfaceContainer` abierto.

### Conflictos (se sigue el kit salvo donde se indica)

| Dato | Kit | Compose | matekit |
|---|---|---|---|
| Alto mínimo con una, dos y tres líneas | 52, 64, 80 | 56, 72, 88 (`Item*LineContainerHeight`) | Kit. Con la misma tipografía y rellenos de 10, el contenido mide 44, 64 y 80: el kit coincide con el contenido; Compose redondea a los altos de Material 3 anterior. |
| Overline | Label Medium | Label Small (`ItemOverlineFont`) | Kit |
| Texto final | Label Large | Label Small (`ItemTrailingSupportingTextFont`) | Kit |
| Radio de la imagen y el video de inicio | 4 | `CornerSmall` (8) (`ItemLeadingImageExpressiveShape`, `ItemLeadingVideoShape`) | Kit |
| Caja del icono de inicio | 20 × 28 | 20 | Sin el alto de 28: en la grilla de la fila, un `min-block-size` en la parte de inicio hacía que Chrome agrandara las filas flexibles 2 px. Alineado arriba, el icono se centra en la primera línea (2 de margen). |
| Seleccionado y deshabilitado, fondo | `OnSurface` al 10 % | `OnSurface` al 38 % (`ItemSelectedDisabledContainerOpacity`) | Kit (y `--md-sys-state-disabled-container-opacity`, como Button) |

### Datos nuevos (el kit no los trae)

| Dato | Fuente | Uso |
|---|---|---|
| Prioridad de la forma: presionado > arrastrado > seleccionado > foco > hover > reposo | `shapeForInteraction` | Orden de las reglas de estado en `list.css` |
| Arrastrado: fondo Tertiary Container, contenido On Tertiary Container (texto, overline, apoyo, iconos), forma Corner Large; elevación Level 4; gana al seleccionado (`containerColor`: deshabilitado > arrastrado > seleccionado). **Conflicto:** `ListTokens.ItemDragged*Color` dice On Surface y On Surface Variant, pero `ListItemDefaults.colors()` lee `ReorderListTokens`: se sigue al componente | `tokens/ReorderListTokens.kt` (`76990c62ac`, 2026-11-24), `ListItemDefaults.kt` (`d70f2bdb44`), `ListTokens.ItemDraggedContainerElevation` | `.mk-list-item[data-dragged]` (2026-11-29, ítem 35): lo pone la app, matekit no arrastra. La casilla y el radio pasan a On Tertiary Container (sus colores sobre Tertiary Container no son pares garantizados); el switch no cambia. `z-index: 1` para que la sombra no quede bajo el vecino |
| Segmentada: solo la forma de reposo toma las esquinas exteriores; hover, foco, presionado y seleccionado usan su forma en las cuatro esquinas | `segmentedShapes` (cambia solo `shape`) | `--_state-radius` gana sobre las esquinas de Group |
| Divisores con 16 de sangría a cada lado | `DividerLeadingSpace`/`DividerTrailingSpace` (Space200) | Borde superior de cada elemento salvo el primero |
| Avatar con iniciales en `PrimaryContainer`/`OnPrimaryContainer`, Title Medium | `ItemLeadingAvatar*` | `ListItemLeading variant="avatar"` |
| Anillo de foco `Secondary` | `FocusIndicatorColor` | Por dentro; en el seleccionado, `OnSecondaryContainer` (Secondary sobre Secondary Container da 1,4:1) |
| Selección: en el elemento de selección simple el rol es radio y `selected = checked`; en el múltiple, casilla y `selected = checked` | `ListItem(selected, onClick)` y `ListItem(checked, onCheckedChange)` | Casilla o radio marcados = seleccionado. El switch no (decisión de matekit: es un ajuste) |
| El control final mide 20 dentro de la fila: el área táctil la da la fila | `TrailingDecorator` (`LocalMinimumInteractiveComponentSize` menos el relleno) | El control se mete en el relleno (casilla a 17 del borde) |
| Alineación por defecto: centrada en los cortos y arriba en los altos | `ListItemDefaults.verticalAlignment()` | No se copia (CSS no conoce el alto final): `align="top"` explícito |
| Elegido y abierto a la vez (dos paneles): elegido `primaryContainer`, abierto `secondaryContainer`, resto `surfaceVariant`; elegido gana | Reply de `android/compose-samples`, `ReplyEmailListItem.kt` (commit `080e78c54d`, 2025-07-03); `ListItemDefaults` tiene un solo seleccionado | M31 (2026-12-01): la casilla del inicio marcada en Primary Container, la actual en Secondary Container (ADR-0018) |

## Chips

Revisión del 2026-11-25. Archivos (en `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`
de `androidx-main`, commit `0d8bdbdb7f`): `tokens/AssistChipTokens.kt`, `tokens/FilterChipTokens.kt`
(último cambio `76990c62ac`, 2026-11-24), `tokens/InputChipTokens.kt`, `tokens/SuggestionChipTokens.kt`,
`tokens/ChipsTokens.kt` y `Chip.kt` (último cambio `12f682dfc6`, 2026-09-14). Uso y accesibilidad
web: `@material/web` `docs/components/chip.md` y `chips/internal/{chip-set,multi-action-chip,input-chip,filter-chip,trailing-icons}.ts`
(commit `875a8b6b88`). Teclado de quitar: React Aria `packages/react-aria/src/tag/useTag.ts` y
`useTagGroup.ts` (commit `aadf9e27c0`).

### Lo que confirma

Alto 32, `CornerSmall` (8), Label Large, iconos de 18 y avatar de 24, borde de 1 `OutlineVariant`,
elevated `SurfaceContainerLow` con nivel 1, seleccionado `SecondaryContainer` sin borde con texto y
marca `OnSecondaryContainer`, texto del assist `OnSurface` y de los otros `OnSurfaceVariant`, icono
final `OnSurfaceVariant`, filter outlined seleccionado con el puntero a nivel 1
(`FlatSelectedHoverContainerElevation`), arrastrado a nivel 4, contenido deshabilitado `OnSurface`
al 38 %, separación de 8 entre partes (`HorizontalElementsPadding`).

### Conflictos

| Dato | Kit | Compose | matekit |
|---|---|---|---|
| Forma del input chip con avatar | Redondo | `ContainerShape` `CornerSmall` (solo el avatar es `CornerFull`) | **Kit.** Tercera fuente: `@material/web` `chips/internal/_input-chip.scss` usa la mitad del alto del contenedor con `avatar`. |
| Icono de inicio del input sin seleccionar | `Primary` | `OnSurfaceVariant` (`UnselectedLeadingIconColor`; con hover, foco y presionado pasa a `Primary`) | Kit |
| Icono de inicio seleccionado del suggestion (kit) y del input (Compose) | `Primary` (suggestion) | `Primary` (input, `SelectedLeadingIconColor`) | **`OnSecondaryContainer`** en los dos: `Primary` sobre `SecondaryContainer` mide entre 1,4 y 2,5:1 en las 24 combinaciones de paleta, nivel y tema (`contrast.test.tsx`), y ADR-0008 solo garantiza on-X sobre X. |
| Deshabilitado: borde del outlined y fondo del elevated y del seleccionado | `OnSurface` al 10 % y `OnSurfaceVariant` al 10 % | `OnSurface` al 12 % los dos | Kit (con `--md-sys-state-disabled-container-opacity`, como Button y List) |
| Fondo del outlined con el puntero o el foco | `Surface` | Sin fondo (solo la capa) | Kit |
| Borde del outlined con foco | Sin cambio | `FlatFocusOutlineColor` (`OnSurface` en el assist, `OnSurfaceVariant` en los otros) | Kit (el foco lo marca el anillo) |
| Rellenos | 16/16 texto, 8/16 con icono, 16/8 con icono final; input 12, 8 o 4 al inicio y 8 al final | `ContentPadding` de 8 a cada lado más `HorizontalSpacing` 8 entre partes; input 4 u 8 al inicio (`contentPadding`) | Kit (los valores del kit son los resultantes; Compose los arma con relleno de etiqueta) |
| Suggestion seleccionado | Existe | No existe | Kit: `selected` en el `SuggestionChip` (toggle con `aria-pressed`) |

### Datos nuevos (el kit no los trae)

| Dato | Fuente | Uso |
|---|---|---|
| Elevated: nivel 2 con el puntero, 1 con foco y presionado, 0 deshabilitado | `Elevated*ContainerElevation` (assist, filter y suggestion) | `--_elevation-hover` |
| Área táctil de 48 | `Surface(onClick)` aplica `minimumInteractiveComponentSize` | `::before` de 48 de alto en el chip y en el botón de quitar |
| Avatar deshabilitado al 38 % | `DisabledAvatarOpacity` | Opacidad del `ChipAvatar` |
| Ancho máximo de 1000 dp para animar dentro de un desplazamiento | `maxChipWidth` | No se copia: en web, `max-inline-size: 100%` del contenedor y recorte de la etiqueta |

### No aplicado

- **`ChipsTokens.kt`** (Expressive, sobrecargas experimentales con `shapes: ChipShapes`): forma por
  estado (reposo `CornerMedium` 12, seleccionado `CornerFull`, presionado `CornerSmall`), separación
  de 4 (`GapHorizontal` = Space50), rellenos de 16 en el filter y 12 en el input, borde deshabilitado
  al 10 %. El kit de Expressive dibuja todos los chips con radio 8 fijo y rellenos distintos, así que
  se sigue el kit. Si el kit adopta esa forma, va como una variante nueva.
- **Arrastrado** (nivel 4, capa al 16 %): sin arrastre en esta entrega; las variables quedan (la capa
  ya responde a `[data-dragged]`).
- La animación de entrada de la marca del filter (`AnimatingChipContent`, expandir con FastSpatial):
  la marca aparece sin animar.

## Tooltip

Fuentes (2026-11-26): `tokens/PlainTooltipTokens.kt` y `tokens/RichTooltipTokens.kt` (versión
41.1.19), `Tooltip.kt` (los tres con último commit `76990c62ac`, 2026-11-24) e
`internal/BasicTooltip.kt` (commit `5a2d24b9bd`, 2026-11-13), en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`. Tercera fuente para
los conflictos y para el comportamiento con mouse en web: material-components-web,
`packages/mdc-tooltip/constants.ts` y `foundation.ts` (commit `817002c296`, 2022-12-13), la
implementación web de Google del tooltip de Material 2; `@material/web` no tiene componente de
tooltip (ni en `labs`), solo los tokens `_md-comp-plain-tooltip.scss` y `_md-comp-rich-tooltip.scss`.

### Lo que confirma

- Plain: `Inverse Surface`, `Inverse On Surface`, Body Small, radio `CornerExtraSmall` (4), relleno
  4/8 (`PaddingVertical` Space50, `PaddingHorizontal` Space100), alto mínimo 24.
- Rich: `Surface Container`, radio `CornerMedium` (12), elevación `Level2`, subtítulo Title Small y
  texto Body Medium en `On Surface Variant`, acciones Label Large en `Primary` (los botones de texto).

### Conflictos

| Dato | Kit | Compose | Decisión |
|---|---|---|---|
| Ancho máximo del plain | Multilínea de 200 | `PlainTooltipTokens.MaxWidth` 320, pero `TooltipDefaults.plainTooltipMaxWidth` 200 (el que usa `PlainTooltip`) | 200: kit, `TooltipDefaults` y MDC (`MAX_WIDTH: 200`) |
| Ancho del rich | 312 | `richTooltipMaxWidth` 320 (máximo; se achica con el contenido) | Hasta 312 (kit), achicándose con el contenido como Compose |
| Relleno del rich | 12 arriba, 4 abajo del contenido, separación 4; acciones a 8 del contenido y 8 abajo | Líneas de base: 28 al subtítulo, 24 al texto; 16 debajo del texto; acciones de 36 de alto mínimo con 8 abajo | Kit con acciones; sin acciones (el kit no lo dibuja), 16 debajo del texto como Compose |
| Alto máximo del plain | Sin dato | `MaxHeight` 56, que `PlainTooltip` no aplica | No se aplica: recortaría el único contenido |

### Comportamiento (Compose y web)

| Aspecto | Compose | matekit | Motivo |
|---|---|---|---|
| Mouse | Aparece al entrar y se va al salir, sin demora (`PointerEventType.Enter`/`Exit`) | 500 ms para aparecer y 600 ms para irse (MDC `SHOW_DELAY_MS`, `HIDE_DELAY_MS`); el siguiente aparece al instante si hay uno visible | Sin demora, cruzar una barra de iconos abre un tooltip por botón; la demora de salida deja pasar el puntero al tooltip (WCAG 1.4.13) |
| Foco de teclado | Aparece enseguida y se va a los 1500 ms (`TooltipDuration`, no persistente) | Aparece enseguida y queda mientras dure el foco | WCAG 1.4.13 (persistente); APG |
| Táctil | Pulsación larga (la del sistema), 1500 ms; consume el "up" | Pulsación larga de 500 ms (MDC), 1500 ms después de soltar, sin menú contextual ni clic | Igual que Compose; el umbral, de MDC |
| Escape | Cierra (`isEscape`) | Cierra sin mover el foco; no vuelve hasta salir y entrar o reenfocar | APG, WCAG 1.4.13 |
| Uno a la vez | `GlobalMutatorMutex` | Coordinador de módulo; un rich con acciones abierto no lo cierra un tooltip pasajero | Igual |
| Persistente con acción | `isPersistent`, `focusable` forzado con acción para accesibilidad; se abre también con el mouse | Diálogo no modal que se abre con un clic (ADR-0021) | APG: un tooltip no puede tener interactivos |
| Posición | `TooltipAnchorPosition.Above`: centrado arriba, abajo si no entra, dentro de la ventana; 4 de separación (`SpacingBetweenTooltipAndAnchor`, `GapTrigger`) | Igual, con CSS anchor positioning | — |
| Animación | Escala 0,8 → 1 (FastSpatial) y opacidad (FastEffects), desde el centro | Igual; con movimiento reducido, solo opacidad | — |
| Flecha | Opcional (`caretShape`) | Sin flecha | El kit no la trae |

## Snackbar

Fuentes (2026-11-26): `tokens/SnackbarTokens.kt` y `Snackbar.kt` (último commit `76990c62ac`,
2026-11-24) y `SnackbarHost.kt` (commit `7ac433e44e`, 2026-09-02), en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`. Tercera fuente:
material-components-web, `packages/mdc-snackbar/` (`constants.ts`, `_snackbar-theme.scss` y
`util.ts`, commit `a246a4439c`), la implementación web de Google del snackbar de Material 2.
`@material/web` no tiene snackbar (ni en `labs`, revisado el 2026-11-26: badge, card, item,
navigationbar, navigationdrawer, navigationtab, segmentedbutton).

### Lo que confirma

- `Inverse Surface`, texto Body Medium en `Inverse On Surface`, radio `CornerExtraSmall` (4),
  elevación `Level3`, alto 48 (`ContainerHeight`) y 68 con dos líneas (`LargeContainerHeight`).
- Acción Label Large en `Inverse Primary` (también en foco, hover y presionado); icono de cerrar de 24
  en `Inverse On Surface`.
- Texto con 14 arriba y abajo (`SnackbarVerticalPadding`) y 16 al inicio (`HorizontalSpacing`); la
  acción larga debajo del texto, alineada al final, con 4 abajo (`ActionButtonBottomPadding`) y 8 al
  final sin cerrar (`HorizontalSpacingButtonSide`), como el kit (112 con dos líneas).

### Conflictos y datos nuevos

| Dato | Kit | Compose | Decisión |
|---|---|---|---|
| Ancho | 344 (el del ejemplo) | Llena hasta `ContainerMaxWidth` 600, sin mínimo | Ancho del contenido entre 344 (kit y `min-width` de MDC) y 600 (Compose; MDC dice 672). En ventanas compact (< 600), todo el ancho menos los márgenes |
| Margen con la ventana | Sin dato | `padding(12.dp)` alrededor del snackbar del host | 12 a los lados y abajo (MDC usa 8 en angostas y 24 en anchas) |
| Separación texto–acción | 4 | Sin separación fija (el texto ocupa lo que sobra) | 4 (kit) |
| Acción larga | Debajo del texto | `actionOnNewLine`, una prop | Prop `actionOnNewLine` (no se decide por medida) |
| Tooltip en el cerrar | Sin dato | `TooltipBox` con "Dismiss" sobre el `IconButton` | Sin tooltip: el botón ya tiene nombre, y el Escape del tooltip se llevaría el primer Escape del snackbar (ADR-0022) |
| Duraciones | Sin dato | `Short` 4000, `Long` 10000, `Indefinite`; por defecto `Indefinite` con acción y `Short` sin ella; Android las alarga con `calculateRecommendedTimeoutMillis` (ajuste del sistema) | Iguales; en web no hay ajuste del sistema: el tiempo se detiene con el puntero, el foco y la pestaña oculta (WCAG 2.2.1). MDC: 5000 por defecto, entre 4000 y 10000 |
| Animación | Sin dato | Opacidad con FastEffects y escala 0,8 → 1 con FastSpatial (`FadeInFadeOutWithScale`); el siguiente entra mientras el anterior sale | Igual, pero el siguiente entra cuando el anterior terminó de salir (un solo popover); con movimiento reducido, solo opacidad |
| Accesibilidad | Sin dato | `liveRegion = Polite` en el visible, `paneTitle` y la acción `dismiss` de accesibilidad | Región viva `role="status"` que existe siempre en el host y recibe el texto un cuadro después (MDC hace algo parecido en `util.ts`: vacía y repone el texto para que se anuncie); F6 y Escape (ADR-0022) |
| Resultado | Sin dato | `ActionPerformed` o `Dismissed` (el tiempo cuenta como `Dismissed`) | `'action'`, `'dismiss'`, `'timeout'` o `'cancel'` |

## Tabs

Revisado el 2026-11-26 para el ítem 18 (ADR-0023). Archivos en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`:
`tokens/PrimaryNavigationTabTokens.kt` y `tokens/SecondaryNavigationTabTokens.kt` (commit
`76990c62ac`, 2026-11-24), `Tab.kt` y `TabRow.kt` (commit `c61c795a52`, 2026-11-09), `Badge.kt`
(commit `bbc070798f`). Uso web: `@material/web` `docs/components/tabs.md` (commit `12ec8884a6`),
`tabs/internal/tab.ts` (`dba9f5fe40`), `tabs.ts` (`9bbe75a492`), `_tab.scss` (`0a1f511ed8`),
`_tabs.scss` (`274ce3e4e0`) y `tokens/versions/v0_192/_md-comp-primary-navigation-tab.scss`.

### Lo que confirma

- Barra en `Surface`, sin elevación; etiqueta Title Small; alto 48 (`ContainerHeight`); icono de 24.
- Primary: indicador de 3 en `Primary`, etiqueta e indicador de la elegida en `Primary`, sin elegir
  `On Surface Variant`. Secondary: indicador de 2 en `Primary`, elegida `On Surface`.
- Relleno de 16 a los lados (`HorizontalTextPadding`); icono y etiqueta en línea con 8 de separación
  (`TextDistanceFromLeadingIcon`); 52 de margen en la scrollable (`ScrollableTabRowEdgeStartPadding`).

### Conflictos

| Dato | Kit | Compose | Decisión |
|---|---|---|---|
| Alto con icono y etiqueta (primary) | 64 | `LargeContainerHeight` 64 en los tokens, pero `Tab.kt` usa `LargeTabHeight = 72.dp` | 64 (kit y tokens; el 72 es de la versión anterior del layout de dos líneas) |
| Forma del indicador primary | Radio completo arriba, 0 abajo | `ActiveIndicatorShape = RoundedCornerShape(3.dp)` en las cuatro esquinas, con un TODO que lo da por desactualizado (b/588071802) | Kit |
| Ancho del indicador primary | Ancho del contenido menos 2 por lado (20 sobre 24) | Ancho del contenido, mínimo 24 (`maxOf(contentWidth, 24.dp)`, "minimum touch target") | Kit (el mínimo de 24 no tiene sentido para algo que no se toca); el indicador de solo icono mide 20 |
| Margen de la scrollable | 52 al inicio | 52 a los dos lados (`layoutWidth = padding * 2 + …`) | 52 a los dos lados: el kit muestra solo el principio de la barra |

### Datos nuevos (el kit no los trae)

- Sin elegir con el puntero, el foco o presionada: etiqueta e icono `On Surface`
  (`Inactive{Hover,Focus,Pressed}{Icon,LabelText}Color`; en la secondary,
  `{Hover,Focus,Pressed}*`). Icono como la etiqueta en cada estado. Anillo de foco `Secondary`.
- Capa de estado: `Primary` en la elegida y `On Surface` en las demás (tokens de `@material/web`;
  Compose usa `selectedContentColor` para la onda de todas, que en la primary es `Primary`). El kit
  dice "capa Primary al 8 %" sin separar elegida y no elegida: se sigue a `@material/web`.
- Ancho mínimo de pestaña en la scrollable: 90 (`ScrollableTabRowMinTabWidth`).
- Movimiento: el indicador va de una pestaña a otra con `DefaultSpatial` (`tabIndicatorAnimationSpec`);
  el color con `DefaultEffects` al cambiar la elegida; la scrollable centra la elegida con
  `DefaultSpatial` (`ScrollableTabData.calculateTabOffset`). `@material/web` desliza el indicador
  con FLIP (`translateX` y `scaleX`, 250 ms con su easing enfatizado) y con movimiento reducido lo
  hace aparecer con un fundido.
- Insignia: `Tab` aplica `badgeBounds()` (la insignia de un `BadgedBox` queda dentro de la
  pestaña); va sobre el icono como en la barra de navegación.
- Deshabilitada: `Tab(enabled = false)` no cambia el color (`TabTransition` no recibe `enabled`) y
  `@material/web` no tiene pestañas deshabilitadas. matekit usa el deshabilitado general de Material 3
  (contenido `On Surface` al 38 %) para que se distinga.
- Dos líneas de etiqueta (`DoubleLineTextBaselineWithIcon`): no se aplica; en las fijas la etiqueta
  va en una línea y se recorta (ver ADR-0023).
- `@material/web`: activación manual por defecto (`autoActivate = false`), anillo de foco por dentro
  de radio 8 que en la elegida termina 1 arriba del indicador, barra sin barra de desplazamiento
  (`scrollbar-width: none`) y la pestaña traída a la vista con 48 de margen. matekit usa la
  activación automática por defecto (APG, con paneles que se muestran al instante) y centra como
  Compose.

## Top app bar

Revisado el 2026-11-26 para el ítem 19 (ADR-0024). Archivos en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`:
`tokens/AppBarTokens.kt`, `tokens/AppBarSmallTokens.kt`, `tokens/AppBarMediumFlexibleTokens.kt`,
`tokens/AppBarLargeFlexibleTokens.kt`, `tokens/AppBarMediumTokens.kt` y `tokens/AppBarLargeTokens.kt`
(commit `76990c62ac`, 2026-11-24), `AppBar.kt` (commit `ed93193ac9`, 2026-11-11). Uso web:
`@material/web` no tiene top app bar estable; `labs/gb/components/appbar/` (commit `9200eb8a0e`,
2026-09-21) trae tokens y una directiva que pone `app-bar-scrolled` con un evento `scroll`.

### Lo que confirma

- Small de 64 (`AppBarSmallTokens.ContainerHeight`), título Title Large, subtítulo Label Medium,
  relleno de 4 a los lados (`LeadingSpace`/`TrailingSpace` = `Space50`), sin separación entre
  acciones (`IconButtonSpace` = `Space0`), avatar de 32 e iconos de 24.
- Medium flexible de 112 con título Headline Medium y subtítulo Label Large; large flexible de 120
  con título Display Small y subtítulo Title Medium (los tokens y `labs` coinciden).
- Título On Surface, subtítulo On Surface Variant, Surface Container al desplazar
  (`OnScrollContainerColor`). Search de 56, radio completo, Surface Container, texto Body Large On
  Surface Variant (para el ítem 21).

### Conflictos y datos nuevos (el kit no los trae)

| Dato | Kit | Compose | Decisión |
|---|---|---|---|
| Fondo en reposo | Flat "sin relleno" | `ContainerColor` = Surface | Surface opaca: la banda tiene que tapar al título que se colapsa por debajo |
| Sombra al desplazar | Sin sombra | `OnScrollContainerElevation` = Level2 en los tokens, pero `AppBar.kt` solo pinta el color; `labs` sí suma `shadow-2` | Sin sombra (kit y la implementación de Compose) |
| Color del icono de inicio y de las acciones | No se distingue | `LeadingIconColor` On Surface, `TrailingIconColor` On Surface Variant | Compose |
| Alto con subtítulo | Medium 112 y large 120 (sin subtítulo) | 136 y 152 (`LargeContainerHeight`) | Compose; coincide con sumar el subtítulo a las medidas del kit (4 + 20 en el medium, 8 + 24 en el large) |
| Medium y large "no flexible" | — | `MediumTopAppBar` 112 con Headline Small y `LargeTopAppBar` 152 con Headline Medium | No se hacen: el medium y el large del kit son los flexible |
| Medium/large pinned | El kit muestra On-scroll para todos los tamaños | `TwoRowsTopAppBar` toma el color de `collapsedFraction`: sin colapsar no cambia nunca | matekit cambia el color del medium y el large fijos cuando hay contenido debajo, como el small (definición del kit) |

- Alto variable: la fila del título mide `max(alto, alto del título)` (`TopAppBarMeasurePolicy`):
  el título de las flexible ocupa las líneas que necesite y la barra crece.
- Título expandido apoyado abajo (`titleBottomPadding` de 24 en el medium y 28 en el large, medido
  desde la línea base). matekit sigue al kit (12 desde la caja de la línea del texto), que con los
  altos de línea de los tokens suma los 112 y 120 de Compose; la distancia a la línea base depende de
  la fuente y no se comparó.
  Sin icono de inicio, el título empieza a 16 (`TopAppBarTitleInset` 12 + relleno 4).
- Centrado: centrado sobre todo el ancho y corrido lejos de las acciones o el inicio si no entra
  (`placeTopAppBar`).
- Colapso: dos títulos cruzados; el chico con `TopTitleAlphaEasing` = `CubicBezierEasing(.8, 0, .8,
  .15)` y el grande con `1 - collapsedFraction`; la semántica pasa de uno a otro a la mitad. matekit
  deja siempre el grande como encabezado y oculta la copia chica (ADR-0024).
- Color: `lerp(containerColor, scrolledContainerColor, FastOutLinearInEasing(fraction))`; el medium y
  el large usan la fracción colapsada; el small, `overlappedFraction > 0.01` y anima el color con
  `DefaultEffects` en el tiempo. matekit ata el del small a los primeros 16 px de desplazamiento.
- Comportamientos: `pinned` solo cambia el color; `enterAlways` mueve `heightOffset` con cada
  desplazamiento (el small llega a esconderse entero; en el medium y el large el límite es la segunda
  fila, así que colapsan al small y no se esconden) y se acomoda al soltar (`settleAppBar`, a la
  mitad, con `snapAnimationSpec` = `DefaultEffects`); `exitUntilCollapsed` colapsa al bajar y se
  expande solo cuando el contenido vuelve al principio. Compose también deja arrastrar la barra; matekit
  no (en web el gesto es el desplazamiento del contenido).

## Sheets

Revisado el 2026-11-26 para el ítem 20 (ADR-0025). Archivos en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`:
`tokens/SheetBottomTokens.kt` y `tokens/ScrimTokens.kt` (commit `76990c62ac`, 2026-11-24),
`SheetDefaults.kt` (`5fd64f71fb`, 2026-10-27), `BottomSheet.kt` (`02b1dbcaeb`, 2026-10-07),
`ModalBottomSheet.kt` (`f22fad2ca7`, 2026-08-05), `BottomSheetScaffold.kt` y `Scrim.kt`
(`080d2b3e53`, 2026-07-24), `ComposeMaterial3Flags.kt`, `WideNavigationRail.kt` (`de12189a63`,
2026-11-11); `compose/foundation/.../gestures/AnchoredDraggable.kt` (`8f52852d7a`, 2026-11-20) y
`compose/ui/.../pointer/util/VelocityTracker.kt` (`641155416f`, 2026-11-20). Compose no tiene side
sheets: `material-components-android`, `lib/java/com/google/android/material/sidesheet/` (`d18d3119a7`,
2026-09-10).

### Lo que confirma

- Bottom sheet: `DockedContainerShape` = `CornerExtraLargeTop` (28 arriba), `DockedContainerColor` =
  Surface Container Low, asa de 32 × 4 con radio `extraLarge` (completo para 4 de alto).
- Side sheet modal: Surface Container Low y radio Corner Large (16) del lado del contenido
  (`m3_comp_sheet_side_docked_modal_container_shape` con `Corner.Left` para el de la derecha);
  standard: Surface, sin radio.

### Lo que el kit no trae (se toma de Compose o de MDC)

- Scrim: `Scrim` al 32 % (`ScrimTokens.ContainerOpacity`), aparece y se va con `DefaultEffects`.
- Ancho máximo del bottom sheet: 640 (`SheetMaxWidth`), arriba al centro, sin margen a los lados.
- Expandido: todo el alto del sheet, como mucho el de la ventana (`Expanded at max(0, fullHeight -
  sheetHeight)`); zonas seguras arriba y abajo en el relleno del contenido (`modalWindowInsets`).
- Umbrales al soltar: 56 dp de distancia (`PositionalThreshold`, absoluto: no la mitad del tramo que
  usa `AnchoredDraggable` por defecto) y 125 dp/s (`VelocityThreshold`); `computeTarget` va al ancla
  más cercana si no hay velocidad, a la siguiente en el sentido del gesto si la velocidad pasa el
  umbral, y si no, a la siguiente solo si se alejó 56 de la anterior. Velocidad de los últimos 100 ms,
  0 si el puntero se quedó quieto 40 ms (`VelocityTracker`). Touch slop de 8 dp.
- Movimiento: entrada y "expandir" con `defaultSpatialSpec` (resorte con rebote), salida y
  "contraer" con `fastEffectsSpec`; el asentamiento tras soltar con `defaultSpatialSpec`.
- Asa: al tocarla, parcial → expandido, expandido → cierra, oculto → muestra; acciones de
  accesibilidad para cerrar, expandir (si está parcial) y contraer (si está expandido y hay parcial).
- Side sheet (MDC): de alto completo contra el borde final (`layout_gravity end`), margen de 16 en el
  "detached" (no se hace), entra y sale deslizándose por ese borde.

### Diferencias y cómo se resolvieron

| Tema | Kit | Compose / MDC | Decisión |
|---|---|---|---|
| Color del asa | `Outline` | `DockedDragHandleColor` On Surface Variant | Kit (fuente 1). Los dos pasan 3:1 sobre Surface Container Low (`contrast.test.tsx`) |
| Alto de la cabecera del asa | 36 (16 arriba y abajo) | 48 (`DragHandleVerticalPadding` 22) | Kit para lo visible; el botón del asa mide 48 de ancho por el área táctil |
| Elevación | Modal sin elevación; standard 3 | `DockedModalContainerElevation` y `DockedStandardContainerElevation` = Level 1 | Kit para el modal (sin sombra); el standard no se hace en este ítem |
| Estado parcial | — | Por defecto (`isBottomSheetPartiallyExpandedDeterministicEnabled = true`) siempre existe y muestra la mitad del sheet (como mucho, de la ventana); antes, solo si el sheet pasaba la mitad de la ventana, y mostraba la mitad de la ventana | La regla anterior (ADR-0025): un sheet corto no abre a medias |
| Atrás / Escape desde expandido | — | `settleToDismiss`: si hay parcial, va al parcial | Escape cierra desde cualquier estado (APG "Dialog (Modal)") |
| Ancho del side sheet | 320 | 256 (`m3_comp_sheet_side_docked_container_width`) | Kit (fuente 1); el modal deja al menos 48 de scrim en ventanas angostas |
| Desplazamiento anidado | — | `ConsumeSwipeWithinBottomSheetBoundsNestedScrollConnection`: hacia arriba, el sheet consume antes que el contenido; hacia abajo, después (lo que sobra cuando el contenido llegó arriba) | Se decide al empezar el gesto (ADR-0025): en web no se puede pasar a mitad del gesto un desplazamiento nativo ya empezado |
| Rebote de la entrada | — | `verticalScaleUp` estira el sheet para no dejar hueco abajo | Un `::after` del color del sheet debajo |

## Search

Revisado el 2026-11-26 para el ítem 21 (ADR-0026). Archivos en
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`, todos en el commit
`76990c62ac` (2026-11-24): `tokens/SearchBarTokens.kt`, `tokens/SearchViewTokens.kt`,
`tokens/AppBarTokens.kt` y `SearchBar.kt` (`SearchBar`, `TopSearchBar`, `AppBarWithSearch`,
`ExpandedFullScreenSearchBar`, `ExpandedFullScreenContainedSearchBar`, `ExpandedDockedSearchBar`,
`ExpandedDockedSearchBarWithGap`, `SearchBarDefaults`, `SearchBarState`). Tercera fuente para el color
dentro de la barra superior: `@material/web` labs, `labs/gb/components/appbar/_app-bar-tokens.scss`
(commit `9200eb8a0e`).

### Lo que confirma

- Barra de 56 (`ContainerHeight`), `CornerFull`, Surface Container High (`ContainerColor`), texto y
  ayuda en Body Large, ayuda On Surface Variant, avatar de 30.
- Docked con separación (`ExpandedDockedSearchBarWithGap`): la lista separada 2 de la barra
  (`ContainedDockedBarResultsGap` = Space25), radio 12 (`dockedDropdownShape`), mismo color que la
  barra.
- Pantalla completa contenida (`ExpandedFullScreenContainedSearchBar`): la barra con 12 a los lados
  (`ContainedLeadingMargin`/`TrailingMargin` = Space150) y la lista con radio 12
  (`ContainedDockedResultsShape` = Corner Medium).

### Lo que el kit no trae (se toma de Compose)

- Iconos de 24; inicio On Surface, final On Surface Variant; anillo de foco Secondary; caret Primary
  (`FilledTextFieldTokens.CaretColor`, como el TextField).
- Separaciones de la barra contenida: 4 entre un icono y el texto (`ContainedIconLabelGap`), 16 sin
  iconos (`ContainedNoActionsLeadingSpace`/`TrailingSpace`): con el relleno de 4 dan los 20 del kit.
- Ancho máximo 720 (`SearchBarMaxWidth`). El mínimo de 360 (`SearchBarMinWidth`) no se aplica: en
  una ventana de 320 desbordaría; la barra es fluida.
- Fondo de la vista a pantalla completa contenida: Surface Container Low (`ContainedBackgroundColor`).
- Sombra de la lista docked: Level3 (`SearchViewTokens.ContainerElevation`). Compose dibuja la
  versión con separación sin sombra pero con un scrim; en web, sin scrim (la página sigue usable
  hasta que el foco sale), la sombra la separa del contenido.
- Lista docked de hasta la mitad de la ventana (`DockedExpandedWithGapTableMaxHeightScreenRatio`).
- Animación: la contenida usa `FastSpatial` para expandir y contraer
  (`rememberContainedSearchBarState`); la barra se estira desde su lugar hasta el de la vista.
- En la barra superior: 8 a los lados (`AppBarTokens.SearchLeadingSpace`/`TrailingSpace`), 4 arriba y
  abajo (`AppBarWithSearchVerticalPadding`), Surface Container Highest al desplazar
  (`SearchOnScrollContainerColor`).
- Cuándo docked y cuándo pantalla completa: Compose no lo elige (son dos composables); matekit elige
  por la clase de ventana (ADR-0026).

### Diferencias y cómo se resolvieron

- **Color dentro de la barra superior**: el kit (página App bars) y `AppBarTokens.SearchContainerColor`
  dicen Surface Container; `SearchBar.kt` (`appBarWithSearchColors`) usa `SearchBarDefaults.colors()`,
  es decir Surface Container High, y no lee ese token. Labs de `@material/web`
  (`md.comp.app-bar.search.container.color`) también dice Surface Container. Tres contra uno: dentro
  del TopAppBar, Surface Container; suelta, Surface Container High (página Search del kit).
- **Radio de la vista a pantalla completa**: el kit muestra 16; Compose `FullScreenContainerShape` es
  Corner None. Se usa 0: la vista ocupa la ventana, y con radio se verían las esquinas de la página
  inerte detrás; los 16 del kit coinciden con las esquinas de la pantalla del teléfono de la maqueta.
- **Separación barra–lista a pantalla completa**: kit 2; Compose deja 8 abajo de la barra
  (`SearchBarVerticalPadding`). Gana el kit (y coincide con `ContainedDockedBarResultsGap`).
- **Relleno lateral de la barra a pantalla completa**: kit y tokens 12; `SearchBar.kt` usa 8
  (`FullScreenExpandedHorizontalPadding`). Ganan kit y tokens.
- **Alto mínimo de la lista docked**: Compose 240 (`DockedExpandedTableMinHeight`). No se aplica: con
  una sola sugerencia la lista quedaría vacía en sus dos tercios.
- **Elementos de 64**: el kit dibuja sugerencias de 64 (de dos líneas); las sugerencias usan las
  reglas de List (52 con una línea, 64 con dos).

## Toolbars

Leído el 2026-11-26 en `androidx/androidx`, commit `76990c62ac`, carpeta
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`: `FloatingToolbar.kt`
(`HorizontalFloatingToolbar`, `VerticalFloatingToolbar`, `FloatingToolbarDefaults`,
`FloatingToolbarScrollBehavior`, `FloatingToolbarExitDirection`), `AppBar.kt`
(`FlexibleBottomAppBar`, `BottomAppBarDefaults`) y `tokens/{Floating,Docked,Standard,Vibrant}ToolbarTokens.kt`
y `tokens/FloatingToolbarFabTokens.kt`. Kit: `05-medidas.md` § Toolbars. Decisiones: ADR-0027.

### Lo que confirma

- Floating de 64 (`HorizontalContainerHeight`, `VerticalContainerWidth`), redonda (`CornerFull`),
  elevación 3 (`ContainerElevation`); docked de 64 (`ContainerHeight`), sin radio.
- Colores: Standard `SurfaceContainer` con iconos `OnSurfaceVariant` y seleccionados
  `SecondaryContainer`/`OnSecondaryContainer`; Vibrant `PrimaryContainer` con `OnPrimaryContainer` y
  seleccionados `SurfaceContainer`/`OnSurface`; deshabilitados `OnSurface` al 38 %. El botón sin
  seleccionar lleva el color de la barra (`ButtonContainerColor`). Hover, foco y presionado no cambian
  el color del contenido (la capa de estado lo tiñe).
- Relleno: 8 en la floating (`ContainerLeadingSpace`/`TrailingSpace`, hasta el área de 48) y 4 entre
  botones (`ContainerBetweenSpace`): con iconos de 40 visibles, 12 del borde y 12 entre iconos, lo que
  el kit mide como 12 en el eje corto. Docked: 16 a los lados (`ContainerLeadingSpace`).

### Lo que el kit no trae (se toma de Compose)

- Margen al borde: 16 en la horizontal (`HorizontalContainerExternalSpace` =
  `FloatingToolbarDefaults.ScreenOffset`) y 24 en la vertical (`VerticalContainerExternalSpace`).
- Docked: los botones repartidos (`FlexibleHorizontalArrangement = Arrangement.SpaceBetween`; con
  separación fija, `FlexibleFixedHorizontalArrangement` de 32 centrado, que no se hace) y las zonas
  seguras de abajo y los costados (`BottomAppBarDefaults.windowInsets`).
- Si no entra, la fila de la floating se desplaza a lo ancho (`horizontalScroll`).
- FAB acompañante: 8 entre barra y FAB (`FloatingToolbarFabTokens.BetweenSpace`), al final por defecto
  (`FloatingToolbarHorizontalFabPosition.End`), de 56 con la barra expandida y 80 contraída
  (`FabSizeRange`); el FAB queda fuera de la fila de la barra.
- Ocultar al desplazar: `exitAlwaysScrollBehavior(exitDirection)` sigue lo desplazado
  (`onPostScroll`), sale del todo por el borde (`offsetLimit` = tamaño más distancia al borde) y se
  acomoda al soltar (`settleFloatingToolbar`); la animación de la barra es `FastSpatial`
  (`FloatingToolbarDefaults.animationSpec`). Con TalkBack la barra no se contrae ni se esconde.

### Conflictos y cómo se resolvieron

- **Elevación**: kit y `FloatingToolbarTokens.ContainerElevation` dicen 3;
  `FloatingToolbarDefaults.ContainerExpandedElevation` usa 0 (con un `TODO read from token`) y 1 con FAB
  (`ContainerExpandedElevationWithFab`). Gana el kit con el token: 3, también con FAB.
- **Separación mínima de la docked**: kit 8; `DockedToolbarTokens.ContainerMinSpacing` 4. Gana el kit
  (solo importa cuando los botones casi no entran).
- **Color del FAB**: `FloatingToolbarFabTokens` dice `SecondaryContainer` con la Standard y
  `TertiaryContainer` con la Vibrant; `FloatingToolbarDefaults.standardFloatingToolbarColors` usa
  `PrimaryContainer` con la Standard (con un `TODO load colors from the toolbar tokens`). El kit no lo
  trae. La librería no fuerza el color del FAB (es un `Fab` del uso); el playground y la documentación
  usan los tokens.
- **Forma de los seleccionados**: el kit dibuja el icon button y el button seleccionables de la barra
  con radio completo (fondo de 40 × 40 con radio 100 en el icon button). Compose: `IconToggleButton`
  usa `IconButtonDefaults.standardShape` (redonda) con y sin seleccionar (IconButton.kt, commit
  `21843a1225`), así que coincide; `ToggleButton` pasa a `SelectedContainerShapeSquare` al
  seleccionar (`ToggleButtonDefaults.shapesFor`, ToggleButton.kt), que choca con el kit. Las muestras
  de Compose (`FloatingToolbarSamples.kt`, commit `43fe84dbc1`) solo usan `IconButton` y
  `FilledIconButton`, sin toggles. Gana el kit: dentro de la barra, los dos seleccionados quedan
  redondos (`--mk-icon-button-selected-round` y `--mk-button-selected-round`, ADR-0027); al presionar
  siguen pasando a la forma presionada, como los de Compose (`pressedShape`).
- **Docked con FAB**: ni el kit (configuraciones Docked y Floating, el FAB solo junto a la floating)
  ni `FlexibleBottomAppBar` (AppBar.kt, sin parámetro de FAB) lo definen; el `BottomAppBar` con
  `floatingActionButton` es el Bottom app bar que la docked reemplaza. No se hace (ADR-0027).
- **Contraer hacia el FAB**: `HorizontalFloatingToolbarWithFabLayout` encoge el ancho de la barra
  con el avance (`targetWidth = ancho máximo × progreso`) dejando el ancho total y el FAB en su lugar, y
  el FAB va de 56 a 80 (`FabSizeRange`); el umbral del desplazamiento es 40 dp
  (`ScrollDistanceThreshold`, `VerticalNestedScrollExpansionNode`).

## Button groups

Leído el 2026-11-28 (ítem 25, ADR-0031). Compose: `ButtonGroup.kt`, `ToggleButton.kt` y
`tokens/{Standard,Connected}ButtonGroupSmallTokens.kt` (commit `76990c62ac`, del 2026-11-24; solo existe
el tamaño Small), y las muestras `samples/.../ButtonGroupSamples.kt` (commit `b38de6fe08`, del
2026-08-05). Tercera fuente: `@material/web`, tokens generados
`tokens/versions/latest/sass/_md-comp-button-group-{standard,connected}-{xsmall,small,medium,large,xlarge}.scss`
(commit `763a97326f`, del 2026-04-06; mismo origen de tokens que Compose, versión 41.1.19) y la
implementación `labs/gb/components/buttongroup/` (commit `37aa14b843`, del 2026-11-10). m3.material.io no
se pudo leer (la página carga con JavaScript; solo trae el título).

### Lo que confirma

- Separación del standard por tamaño: kit 18 / 12 / 8 / 8 / 8; tokens de `@material/web` iguales;
  `StandardButtonGroupSmallTokens.BetweenSpace = Space150` (12).
- Connected: separación 2 (`BetweenSpace = Space25`) en todos los tamaños; exteriores redondas
  (`ContainerShape = CornerFull`); seleccionado redondo entero (`SelectedInnerCornerCornerSizePercent =
  50`, `connectedButtonCheckedShape = CornerFull`).
- Interiores en reposo: kit 4 / 8 / 8 / 16 / 20; labs de `@material/web` igual. Los tokens dicen 8 en XS
  (`corner-value-small`); el kit y labs, 4. Se usa 4.
- Square: las exteriores como las interiores (kit; labs, `outer-corner-square-*`).

### Datos nuevos (el kit no los trae)

- **Ensanche al presionar del standard** (`ButtonGroupScope.animateWidth`, `EnlargeOnPressNode`): el
  presionado crece `ExpandedRatio` = 15 % de su ancho (`PressedItemWidthMultiplierPercent = 15`) a costa de
  sus vecinos, cada uno hasta su `compressionLimit` (el relleno final del botón, por defecto
  `ButtonDefaults.ContentPadding`); el del medio toma la mitad de cada lado, el primero todo del siguiente,
  el último todo del anterior; resorte `FastSpatial`; al soltar espera a pasar el 75 % antes de volver.
  El connected no lo hace (las muestras usan `FlowRow` con `ToggleButton`, sin `ButtonGroup`). labs de
  `@material/web` lo hace con `calc-size()` (solo Chrome) y mide el ancho en JavaScript al apretar.
- Desborde: `ButtonGroup` pasa a un menú (`overflowIndicator`) los botones que no entran. No se trae
  (ADR-0031). El connected no usa ese componente: sus muestras son un `FlowRow` con 2 dp en los dos ejes, que pasa a otra
  fila lo que no entra, con las esquinas exteriores en el primero y el último de la lista (leído el 2026-12-21; se trae).
- Semántica: la muestra de selección simple marca cada `ToggleButton` con `Role.RadioButton`; la múltiple
  los deja como toggles. labs de `@material/web` usa `role="toolbar"` con toggles (`aria-pressed`) en los
  dos modos y `required` para la simple.
- Presionado gana sobre seleccionado (`shapeByInteraction`: `pressed` antes que `checked`).

### Conflictos y decisiones

| Tema | Kit | Compose | Tercera fuente | Decisión |
|---|---|---|---|---|
| Esquinas interiores del connected con la interacción | **crecen** con hover, foco y presionado: 12 / 12 / 16 / 28 / 32 | se **achican** al presionar (`PressedInnerCornerCornerSize = CornerValueExtraSmall`, 8 → 4 en Small); hover y foco no cambian la forma | tokens de `@material/web`: presionado 4 / 4 / 4 / 12 / 16 (`pressed-inner-corner-corner-size`); labs: `:active` las achica, sin regla de hover ni foco | **Se achican al presionar, 4 / 4 / 4 / 12 / 16, y hover y foco no cambian la forma.** Es un conflicto real, no un error evidente del kit (sus variantes son coherentes). Decide la tercera fuente: los tokens de `@material/web` y, sobre todo, labs, una implementación de noviembre de 2026 que sigue al kit donde los tokens difieren (XS 4, square por tamaño) y aun así achica. Además, en toda la familia Expressive presionar vuelve más cuadrado (Button, IconButton). Confirmado con el autor el 2026-11-28. Revertir es cambiar dos variables por tamaño en `button-group.css` y sumar las de hover y foco. |
| Colores del connected | toggle tonal: `secondary-container` / `secondary` | `ToggleButton` por defecto (los de su `toggleButtonColors`) | labs: el color del botón que se ponga | Vale el kit (tonal), por defecto en `ButtonGroupItem` dentro del connected. |

## Split button

Leído el 2026-11-28 (ítem 26, ADR-0032). Compose: `SplitButton.kt` (`SplitButtonLayout`, `SplitButtonDefaults`)
y `tokens/SplitButton{XSmall,Small,Medium,Large,XLarge}Tokens.kt` (commit `76990c62ac`, del 2026-11-24; están
los cinco tamaños), `HorizontalCenterOptically.kt` (mismo commit) y la muestra
`samples/.../SplitButtonSamples.kt` (commit `110b235eb0`, del 2026-08-11). Tercera fuente: `@material/web`,
`labs/gb/components/splitbutton/` (`split-button.scss`, `_split-button-tokens.scss`, `split-button-element.ts`;
commit `22cc24473e`, del 2026-08-04); `docs/components/` no trae split button.

### Lo que confirma

- Separación 2 (`BetweenSpace = Space25`), alto del Button por tamaño (32 / 40 / 56 / 96 / 136) y
  exteriores redondas (`OuterCornerCornerSizePercent = 50`, `ShapeDefaults.CornerFull`).
- Interiores en reposo 4 / 4 / 4 / 8 / 12 (`InnerCornerCornerSize`: ExtraSmall, ExtraSmall, ExtraSmall,
  Small, Medium), igual que el kit y labs.
- **Las interiores crecen con hover y presionado**, como dice el kit: `InnerHoveredCornerCornerSize` =
  `InnerPressedCornerCornerSize` = 8 / 12 / 12 / 20 / 20 (Small, Medium, Medium, LargeIncreased,
  LargeIncreased); el kit da Small 4 → 12, igual. labs lo aplica con `:hover` y `:active` (sin regla de
  foco). El código de Compose solo usa el presionado (`shapeByInteraction`, sin hover: es táctil), pero
  sus tokens tienen el de hover con el mismo valor. **No hay conflicto** (a diferencia del ButtonGroup
  connected, donde Compose y labs achicaban): se sigue al kit.
- Trailing: icono 22 / 22 / 26 / 38 / 50 (`TrailingIconSize`) y ancho 48 / 48 / 56 / 96 / 136 (relleno 13,
  13, 15, 29 y 43 a cada lado del icono), igual que el kit.
- Trailing abierto: redondo entero (`TrailingInnerSelectedCornerCornerSizePercent = 50`,
  `TrailingCheckedShape = CircleShape`) con el color del contenido encima al `PressedOpacity` (10 %), como el
  "Selected" del kit. labs: redondo con `:has(:popover-open)`.

### Datos nuevos (el kit no los trae)

- Presionado gana sobre abierto (`shapeByInteraction`: `pressed` antes que `checked`). labs, por
  especificidad, deja ganar al abierto; se sigue a Compose, como en el ButtonGroup (ADR-0031).
- Flecha girada 180° al abrir: la muestra de Compose (`animateFloatAsState(if (checked) 180f else 0f)`,
  `KeyboardArrowDown`) y labs (`rotate(180deg)` con `:has(:popover-open)`). El kit no la dibuja girada.
- Accesibilidad en la muestra: el trailing lleva `contentDescription` y `stateDescription`
  "Expanded"/"Collapsed" (en web, `aria-expanded`); el menú es un `DropdownMenu` aparte. labs: dos `<button>`
  en ranuras, el del menú con `popovertarget`.
- `SplitButtonLayout` mide primero el trailing (prioridad de ancho) y le da al leading lo que queda; los
  dos con el mismo alto.

### Diferencias menores y cómo se resolvieron

| Tema | Kit | Compose | Tercera fuente (labs) | Decisión |
|---|---|---|---|---|
| Relleno interior de la acción (leading) en XS y S | "las medidas del Button de su tamaño" (12 y 16 a los dos lados) | `LeadingButtonTrailingSpace` 10 (XS, `Space125`) y 12 (S, `Space150`); M, L y XL iguales al Button | 10 y 12 | **10 y 12** del lado interior (ADR-0004, regla 3: dos fuentes contra una descripción general del kit, que no midió ese lado). Revertir: dos variables en `split-button.css`. |
| Relleno del trailing (centrado óptico) | asimétrico, Small 12 al inicio y 14 al final | 13 y 13 con `horizontalCenterOptically`: corre el contenido 0,11 × (radio del inicio − radio del final), redondeado a píxel entero: Small −1,76 → 11 y 15 | 13 y 13, sin corrimiento | **La fórmula de Compose sin redondear** (11,24 y 14,76 en Small): da la asimetría del kit en los cinco tamaños (el kit solo trae Small) y la sigue en cada estado (presionado menos, abierto nada). Difiere del kit en 0,76 px. |
| Foco | no lista cambio de forma con foco (solo hover y presionado) | sin forma de foco | sin regla de foco | Foco no cambia la forma. |

## FAB menu

Leído el 2026-11-28 (ítem 27, ADR-0033). Compose: `FloatingActionButtonMenu.kt` (`FloatingActionButtonMenu`,
`FloatingActionButtonMenuItem`, `ToggleFloatingActionButton`, `ToggleFloatingActionButtonDefaults`) y
`tokens/FabMenu{Baseline,PrimaryContainer,SecondaryContainer,TertiaryContainer}Tokens.kt` (commit `76990c62ac`,
del 2026-11-24); la muestra `samples/.../FloatingActionButtonMenuSamples.kt` (commit `7442c6bf1f`, del
2026-09-03); `VectorConverters.kt` de animation-core (el entero se trunca: `it.value.toInt()`). Tercera fuente:
`@material/web` no tiene FAB menu (ni en `docs/components/` ni en labs; árbol de `main` revisado el mismo día),
así que no hay tercera fuente para lo que difiere.

### Lo que confirma

- Elemento de 56 (`ItemContainerHeight`, también ancho mínimo), redondo (`ItemContainerShape = CornerFull`),
  relleno 24 a los lados (`ItemLeadingSpace`/`ItemTrailingSpace = Space300`), icono 24, 8 hasta la etiqueta
  (`ItemIconLabelSpace = Space100`), Title Medium; 4 entre elementos (`ItemBetweenSpace = Space50`); 8 entre el
  último y el FAB (`CloseButtonBetweenSpace = Space100`). Igual que el kit.
- Colores de los elementos: `X-container` con `on-X-container` en todos los estados (los tres archivos de
  color). Botón de cerrar 56 × 56, redondo (`CloseButtonContainerShape = CornerFull`), icono 20, elevación 3,
  igual que el kit; el color abierto por defecto es `primary` (`ToggleFloatingActionButtonDefaults
  .containerColor`: de `primaryContainer` a `primary`, el icono de `onPrimaryContainer` a `onPrimary`).
- Alineación al final por defecto (`horizontalAlignment = Alignment.End`), con el layout espejado en RTL.

### Datos nuevos (el kit no los trae)

- **Transformación del FAB** (`ToggleFloatingActionButton`): un progreso animado con FastSpatial interpola el
  tamaño (56, 80 o 96 → 56), el radio (16, 20 o 28 → 28), el color del contenedor y del icono, y el tamaño del
  icono (24, 28 o 36 → 20). El botón reserva el tamaño inicial (`Box(Modifier.size(initialSize))`) y el
  contenedor se achica hacia `contentAlignment = Alignment.TopEnd`. La muestra cambia el icono (Add → Close)
  cuando el progreso pasa 0,5.
- **Escalonado**: un `Animatable<Int>` de 0 a N (abrir) o de N a 0 (cerrar) con SlowEffects (rigidez 800,
  amortiguación 1) y `visibilityThreshold = 1`; el elemento i se ve si i ≥ N − valor, así que al abrir aparecen
  desde el FAB hacia arriba y al cerrar se van desde arriba. Cada uno, al cambiar, anima su ancho de 0 al
  total desde el borde de alineación (FastSpatial; el contenido no se mueve, se recorta) y su opacidad
  (FastEffects). Para 3 elementos, las demoras salen 42 y 81 ms (`fabMenuStagger`).
- Accesibilidad en la muestra: el FAB con `contentDescription` fijo ("Toggle menu") y `stateDescription`
  "Expanded"/"Collapsed", primero en el recorrido; Tab o flecha abajo desde el FAB van al primer elemento (el de
  arriba), flecha arriba o Mayús+Tab desde el primero vuelven al FAB; los elementos son botones en el orden de
  recorrido (no un menú), el último con una acción "Close menu"; atrás (BackHandler) cierra. Sin scrim.
- Con más elementos de los que entran, la columna se desplaza (`verticalScroll`).
- **Alineación** (revisado el 2026-12-01 para M40, `FloatingActionButtonMenu.kt` en `76990c62ac`): `horizontalAlignment`
  (`Alignment.End` por defecto) alinea los elementos y el botón; la columna siempre va encima del botón, que la
  disposición ubica abajo. La demo (`FloatingActionButtonMenuDemos.kt`) prueba End, Center y Start (FAB en
  `BottomStart`, abierto en `TopStart`). Ninguna fuente lo pone en un encabezado arriba de la pantalla: matekit, en
  el encabezado de un rail, lo abre debajo y alineado al inicio (ADR-0033).

### Diferencias menores y cómo se resolvieron

- **Elevación de los elementos con estado** (tokens contra kit e implementación): los tokens traen
  `ListItemHoveredContainerElevation = Level4` y focused/pressed `Level3` (con `ItemContainerElevation = Level0`
  en reposo), pero `FloatingActionButtonMenuItem` es una `Surface` sin elevación y el kit no dibuja sombra en
  ningún estado. Sin tercera fuente. **Decidido con el autor el 2026-11-28: con sombra, la de los tokens**
  (nivel 4 con hover, 3 con foco y presionado, 0 en reposo). El recorte de la entrada se agrandó a 24 para
  no cortarla.
- Semántica: Compose los trata como botones en el orden de recorrido; matekit usa el `Menu` (APG "menu
  button", `role="menu"`), ver ADR-0033.
- Color durante la transformación: Compose interpola el color con el mismo progreso FastSpatial (que en
  Expressive pasa de 1); matekit lo transiciona con FastEffects para no extrapolar colores. El icono se cruza
  con opacidad (FastEffects) en vez de cambiar de golpe a la mitad.
- Sin desplazamiento de la columna: matekit la deja crecer (recomendado hasta seis acciones).

## Time picker (entrada por teclado)

Leído el 2026-11-30 (ítem 28b, fase 1; ADR-0042). Compose: `TimePicker.kt` (`TimeInput`, `TimeScroll`,
`TimePickerState`, `TimeInputImpl`, `VerticalPeriodToggle`), `TimePickerDialog.kt` (`TimePickerDialog`,
`TimePickerDialogDefaults.Title`, `TimePickerDisplayMode` con `Picker`, `Input` y `Scroll`) y
`tokens/TimeInputTokens.kt`, `tokens/TimePickerTokens.kt` (commit `5e7904ae97`, del 2026-11-19); textos de
`material3/src/androidMain/res/values/strings.xml`. Tercera fuente: Material Components Android
(`timepicker/res/values/dimens.xml`) para medidas, y React Aria (`useDateSegment.ts`, `useDateFieldState.ts`)
para el teclado.

### Lo que confirma

- Campo de 96 × 72 (`TimeFieldContainerWidth`/`Height`), `CornerSmall` (8), `SurfaceContainerHighest`, número en
  Display Medium `OnSurface`; con foco `PrimaryContainer`, borde de 2 `Primary` y número `OnPrimaryContainer`;
  etiqueta Body Small `OnSurfaceVariant` 7 debajo (`SupportLabelTop`); separador de 24 de ancho
  (`DisplaySeparatorWidth`) en Display Large `OnSurface`. Período de 52 de ancho, `CornerSmall`, borde de 1
  `Outline`, Title Medium, elegido `TertiaryContainer`/`OnTertiaryContainer`, sin elegir `OnSurfaceVariant`.
  Igual que el kit.
- Título del diálogo en Label Medium con 20 debajo (`TimePickerDialogDefaults.Title`); relleno 24
  (`TimePickerCustomLayout`); contenedor `SurfaceContainerHigh`, `CornerExtraLarge` (los del Dialog).
- La fila de la hora siempre de izquierda a derecha (`LocalLayoutDirection provides LayoutDirection.Ltr`); el
  período fuera de esa fila (en RTL, al inicio).
- La hora pasa sola al minuto con dos dígitos válidos (`shouldSwitchFocusToMinute`).

### Diferencias y cómo se resolvieron

- **Alto del período: 80 en el kit, 72 en los tokens** (`PeriodSelectorContainerHeight = 72`; Compose también
  usa 72 para el alto del separador). Tercera fuente: Material Components Android dibuja la pantalla del reloj
  con `material_clock_display_height = 80dp` (y `material_clock_period_toggle_width = 52dp`), así que 80 no es
  un error evidente del kit. **Se sigue al kit (80)**, por ADR-0004.
- **`TimeInput` "vibrant"** (Expressive, con `shapes`): campos de 100 × 120 (`VibrantTimeFieldWidth`/`Height`),
  número en Display Large, separador de 16, período de 56 × 120 a 8. El kit solo dibuja el estándar: queda fuera
  (sin tercera fuente que lo prefiera).
- **Dígitos del idioma**: Compose muestra los números con `toLocalString` (dígitos del idioma); matekit usa
  siempre `0`–`9`, el valor de `<input type="time">`. Pregunta abierta en ADR-0042.
- **Estado compartido**: Compose comparte un `TimePickerState` entre `TimeInput`, `TimeScroll` y el dial, con
  `hourInput`/`minuteInput` para lo que se está escribiendo; matekit comparte el valor `"HH:mm"` y las props
  (`hourCycle`, `locale`), y lo escrito vive en el componente.
- **Errores**: Compose anuncia "Hour must be 0–23" cuando lo escrito no es válido (`TimeInputErrorHandler`);
  matekit no deja escribir un número fuera de rango (empieza de nuevo con la tecla, como React Aria), así que no
  hay ese error. El estado `error` es de la app.
- **Botón de modo** (`modeToggleButton`, el icono `schedule` del kit): se omite hasta que exista otro modo (la
  rueda). Con la rueda (fase 2) lo compone la app: ver § Time picker, rueda.
- Rueda (`TimeScroll` sobre `ScrollField`, commits `4f86826719` y `ab1c0f3800`): leída en la fase 1 solo para la
  forma de la API; implementada en la fase 2 (abajo).

## Time picker, rueda (`ScrollField` y `TimeScroll`)

Leído el 2026-11-30 (ítem 28b, fase 2; ADR-0043). El kit no tiene la rueda (solo `Dial picker` y `Keyboard
picker`, revisado el 2026-11-29 y el 2026-11-30): la fuente es Compose. `ScrollField.kt` en su último cambio,
`a7db202ce7` del 2026-10-23 ("Reduce item gap to 16dp and default height to 120dp"); historia desde
`4f86826719` (2026-04-10, el componente) y `ab1c0f3800` (2026-06-30, la variante de rueda del `TimePicker`), con
`5be5282a83` (accesibilidad), `143f42f284` (semántica), `125e367ae7` (deshabilitado), `56216725c9` y
`bd41a9e8d5` (foco con la forma), `7514c1785d` (sin indicación en los números). `TimePicker.kt`
(`TimeScrollImpl`, `VerticalPeriodToggle`, constantes `Vibrant*`) y `TimePickerDialog.kt`
(`ScrollDisplayModeToggle`, `TimePickerDisplayMode.Scroll`) en `5e7904ae97`; muestra
`VibrantTimePickerScrollSample` en `samples/TimePickerSamples.kt`; textos de `strings.xml`.

### Datos (el kit no los trae)

- **ScrollField:** contenedor `ScrollFieldHeight` 120 (el ancho lo pone quien la usa: 100 en `TimeScroll`), forma
  `ShapeDefaults.Large` (16), `surfaceContainerLowest`; cada número en un lugar de 52 (`ItemHeight`, "16dp
  visual gap") con `SnapPosition.Center`; el número sin elegir en `displayMedium` `outline`, el elegido en
  `displayLargeEmphasized` `onSurface`, con `lerp` del estilo y del color animado con `fastSpatialSpec`.
  Deshabilitado: contenedor `surfaceContainerLowest` al 38 %, números `onSurface` al 38 %. Sin degradé en los
  bordes, sin banda de selección, sin indicación en los números (`7514c1785d`); el foco, con la forma del
  contenedor (`ripple(focusRingShape = shape)`).
- **Teclado:** solo flecha abajo (+1) y arriba (−1) (`onKeyEvent`, `animateScrollToPage`), con vuelta infinita.
  **Accesibilidad:** `clearAndSetSemantics` con `contentDescription` ("Select hour", "Select minutes"),
  `stateDescription` ("7 o'clock", "7 hours", "5 minutes"), un `progressBarRangeInfo` sobre las 100 000 páginas
  del pager infinito y `setProgress`; el KDoc avisa que, por la vuelta infinita, la descripción es lo único que
  dice el rango.
- **Clic** en un número que no está en el medio: `animateScrollToOption(index)`.
- **TimeScroll:** dos ScrollField de 100 × 120 (`VibrantTimeFieldHeight`; 136 con el botón de modo al costado,
  `UncontainedTimeFieldHeight`, y lugares de 60), separador de 16 × 120 (`VibrantSeparatorWidth`) con ":" en el
  estilo del campo (Display Large) `onSurface`, subido 4; la fila siempre de izquierda a derecha; en 12 horas la
  hora va de 1 a 12 (índice + 1) y el período es el `VerticalPeriodToggle` vibrant: 56 × 120 a 8, dos mitades
  separadas por 8 con forma `CornerFull` arriba y abajo, elegida `primaryContainer`/`onPrimaryContainer`, sin
  elegir `surfaceContainerLowest`.
- **Diálogo:** `TimePickerDialog(modeToggleButton = …)` con `TimePickerDialogDefaults.ScrollDisplayModeToggle`
  (IconButton con `Icons.Filled.Keyboard` en modo rueda y `Icons.Filled.SwipeVertical` en modo texto, tooltip y
  `contentDescription` "Switch to text input mode" / "Switch to scroll mode"), título "Select Time"
  (`m3c_time_scroll_dialog_title`); la muestra cambia entre `TimeInput` y `TimeScroll` sobre el mismo
  `TimePickerState`. Compose no tiene hápticos propios en la rueda (el `VerticalPager` no los pide); la web
  tampoco: nada que imitar.

### Diferencias y cómo se resolvieron

- **Vuelta infinita** (pager de 100 000 páginas): no por ahora (decidido con el autor, plan ítem 28b; mejora de
  prioridad baja). La rueda va de `min` a `max`; con `wrap`, el teclado da la vuelta con un salto sin animar
  (`TimeScroll` lo usa, como los campos de TimeInput).
- **Flechas:** Compose suma con flecha **abajo**; matekit sigue al spinbutton de APG (flecha **arriba** suma), como
  TimeInput: el rol manda y una app que cambia de modo no cambia de teclas. Se suman Re Pág/Av Pág (2 h, 15 min),
  Inicio, Fin y los dígitos.
- **Rango y valor anunciados:** Compose anuncia la página del pager infinito y depende de la descripción para el
  rango; matekit tiene rango real (`aria-valuemin`/`max`) y el valor (`aria-valuenow`), con "7 PM" en la hora de
  12 horas como TimeInput, y nombres "Hour"/"Minute" (los de TimeInput) en lugar de "Select hour"/"Select
  minutes".
- **Interlineado del elegido:** el número va en un lugar de 52 con el interlineado del lugar (52) en los dos
  estilos; el de la escala (64 en Display Large) desbordaba el lugar sin cambiar el centrado. Tamaño, peso y
  color, los de Compose.
- **Período:** el de TimeInput (kit: borde `Outline`, elegido `TertiaryContainer`) con el alto de la rueda (52 ×
  120 a 12), no el vibrant de Compose (56 × 120 a 8, `PrimaryContainer`): es de la familia vibrant que ADR-0042
  dejó fuera, y así los dos modos se ven iguales salvo los números.
- **Números vecinos en `outline`:** sobre `surfaceContainerLowest` dan 4,46 a 4,47:1 en contraste estándar y tema
  claro (paletas green, blue y orange; medido en `contrast.test.tsx` el 2026-11-30), por debajo de 4,5. Se sigue a
  Compose y se miden con 3:1: no son el valor (el lector anuncia el del medio) y se ven cortados por el borde.
  Pregunta abierta para el autor en ADR-0043 (`on-surface-variant` daría 4,5 en todas).
- **Sin botón de modo dentro de `TimeScroll`** (la variante `toggle` "uncontained" de Compose, con lugares de 60
  y la columna AM/PM/botón de 140): el botón lo compone la app en las acciones del `TimePickerDialog`, con los
  iconos `keyboard` y `swipe_vertical` sumados al juego de iconos.

## Carousel

Leído el 2026-12-02 (ítem 29 del plan, fase 1; ADR-0051). Carpeta
`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/` en `a139d58b4e` (2026-10-02,
"Rework CarouselParallaxScrollEffect API"; antes `98c93887a0`, "Rename maxItemWidth to preferredItemWidth"):
`Carousel.kt`, `Keylines.kt`, `Arrangement.kt`, `KeylineList.kt`, `Strategy.kt`, `KeylineSnapPosition.kt`,
`CarouselState.kt`, `CarouselItemScope.kt`; muestras en `samples/CarouselSamples.kt`. Compose no tiene tokens de carrusel;
`@material/web` tampoco tiene componente, solo `tokens/versions/latest/sass/_md-comp-carousel-item.scss` (contenedor
`surface`, forma `corner-extra-large`, elevación 0 y 1 al pasar el puntero, capas de estado `on-surface`, foco
`secondary`). MDC-Android (`lib/java/com/google/android/material/carousel/` y `docs/components/Carousel.md`) tiene las
mismas estrategias más `FullScreenCarouselStrategy`. m3.material.io no se pudo leer (página armada con JavaScript).

### Lo que confirma

- Alto 221 del contenedor y 205 del ítem, separación 8 y relleno 16 a los lados: las muestras de Compose usan esos
  números (`height(221.dp)`, `itemSpacing = 8.dp`, `PaddingValues(horizontal = 16.dp)`, ítem `height(205.dp)`) y el
  recorte con `MaterialTheme.shapes.extraLarge` (28).
- Hero 316 + 56 y hero centrado 56 + 252 + 56 en 380 de ancho útil: son lo que da el algoritmo de Compose con
  `preferredItemWidth` 316 y 252 (cálculo abajo).

### Cómo funciona (en palabras)

- **Todos los ítems miden lo mismo** en el eje del desplazamiento: el tamaño del ítem grande (`itemMainAxisSize`, el
  primer keyline focal). El `HorizontalPager` los ubica uno tras otro con `pageSpacing`; el desplazamiento total es el de
  una fila de ítems grandes. Lo que cambia al desplazar es una **máscara** (`clip` con un rectángulo centrado en el ítem,
  del ancho del keyline interpolado) y un **corrimiento** (`translationX = keyline.offset - centro sin ajustar`) que
  junta los ítems recortados. El contenido no se vuelve a medir: se recorta por los dos lados alrededor del centro
  (una imagen `ContentScale.Crop` se ve "por la mitad").
- **Keylines:** posiciones fijas del contenedor, cada una con un tamaño (`Keyline(size, offset, unadjustedOffset,
  isFocal, isAnchor, cutoff)`). Un ítem toma el tamaño y la posición interpolados entre el keyline anterior y el
  siguiente a su centro. A cada lado hay un ancla de 10 (`AnchorSize`, fuera de la vista) hacia donde se achica el
  ítem que sale.
- **Arreglo** (`Arrangement.findLowestCostArrangement`): prueba combinaciones de cantidades de grandes, medianos y
  chicos en orden de prioridad; para cada una ajusta primero el chico dentro de `[min, max]`, después calcula el grande
  que entra (`(espacio - (chicos + medianos/2) × chico) / (grandes + medianos/2)`), el mediano es `(grande + chico) / 2`
  y puede ceder o tomar un 10 % para devolverle al grande su tamaño; costo = `|grande pedido - grande obtenido| ×
  prioridad`; con costo 0 corta.
  - Multi-browse: grande pedido `min(preferred, ancho)`, chico pedido un tercio del grande dentro de `[40, 56]`
    (`MinSmallItemSize`, `MaxSmallItemSize`), un mediano y un chico; si sobran keylines para la cantidad de ítems, saca
    chicos y medianos (deja al menos un mediano).
  - Uncontained: tantos ítems de `itemWidth + separación` como entren y, con lo que sobra, un mediano recortado de 1,5
    veces el resto (mínimo el ancla, y no más del 85 % del grande, `MediumLargeItemDiffThreshold`).
  - Hero: grande pedido `preferred` o todo el ancho, un chico (dos si es centrado y hay 3 o más ítems), sin medianos; si
    el ancho no da para el chico más un grande 25 % mayor, sin chicos.
- **Bordes** (`Strategy`): cerca del principio y del final, los keylines se corren de a uno (`startKeylineSteps`,
  `endKeylineSteps`) para que el primero y los últimos ítems también lleguen a ser grandes; entre pasos, interpola. El
  `contentPadding` suma un paso más. En RTL se espeja el corrimiento.
- **Ajuste** (`KeylineSnapPosition`): cada ítem se ajusta con su primer keyline focal en su lugar de reposo; los de
  los bordes, en el paso que les corresponde (un desplazamiento distinto por ítem). Lanzamiento: `singleAdvanceFlingBehavior`
  (un ítem por gesto; por defecto en multi-browse y hero), `multiBrowseFlingBehavior` (según la velocidad) y
  `noSnapFlingBehavior` (sin ajuste; por defecto en uncontained).
- **Capas:** el ítem actual queda arriba (`zIndex = 1 / (1 + distancia)`).
- **Contenido:** `CarouselItemScope.maskClip(shape)` y `maskBorder` recortan y bordean con la máscara;
  `carouselItemDrawInfo` (tamaño, mínimo, máximo, rectángulo de la máscara) sirve para reaccionar. Compose no oculta
  texto solo: la app lo hace con `carouselItemDrawInfo`. MDC documenta el patrón: el título se corre al borde izquierdo
  de la máscara y se desvanece entre 0 y 80 px de máscara (`setOnMaskChangedListener`).
- **Accesibilidad:** solo `semantics { role = Role.Carousel }` en el pager; los ítems son páginas (el lector las
  recorre con sus acciones de desplazamiento). Sin teclado propio en `Carousel.kt` (el del pager).

### Cálculos comprobados con un port (sonda del 2026-12-02)

Con 380 de ancho útil (412 menos 16 y 16) y separación 8: multi-browse `preferred` 186 da **186 / 122 / 56**
(prioridad 5: un grande, un mediano y un chico, costo 0); `preferred` 188 da 188 / 122 / 54. Hero `preferred` 316 da
316 / 56; hero sin `preferred` da 332 / 40; hero centrado `preferred` 252 da 56 / 252 / 56. Uncontained 154: dos ítems
enteros y un tercero que Compose recorta a 84.

### Diferencias con el kit y cómo se resuelven (propuesta, ADR-0051)

- **Multi-browse 188 / 120 / 56 (kit) frente a 186 / 122 / 56 o 188 / 122 / 54 (Compose):** el kit es un ejemplo fijo;
  con las reglas de Compose (mediano = promedio, chico entre 40 y 56) no sale exacto. Se usa el algoritmo de Compose
  (calcula para cualquier ancho) con `itemSize` 186 por defecto, que conserva el chico de 56 del kit; diferencia de 2.
- **Ancho mínimo del chico:** el kit muestra 56 como el más chico; Compose permite de 40 a 56. Se toma el rango de
  Compose (el kit no trae rango; a 56 fijo no hay arreglo posible en anchos chicos).
- **Uncontained:** el kit corta el último ítem con el borde del contenedor (72 visibles, sin radio en el corte, sin
  relleno al final); Compose además lo enmascara a 84. Se sigue al kit (manda en lo visual, ADR-0004): sin máscara,
  solo el recorte del contenedor; así uncontained no necesita JavaScript para verse bien.
- **Hero sin tamaño pedido:** Compose llena el ancho y deja el chico en 40 (332 / 40); el kit muestra 316 / 56. Por
  defecto `itemSize` 316 (hero) y 252 (hero centrado), los números del kit.
- **Separación por defecto:** Compose 0 (`ItemSpacing`) y relleno 0; el kit 8 y 16 (las muestras de Compose también).
  Se sigue al kit.
- **Relleno horizontal** (anotado el 2026-12-02, entrega A): `Carousel.kt` le pasa al `HorizontalPager` solo el relleno
  de arriba y abajo; el horizontal va a `Strategy` (`beforeContentPadding`, `afterContentPadding`), así que los keylines
  se calculan sobre el ancho entero (412 en el teléfono) y el relleno es un paso más al principio y al final (con 186 en
  412 sale 2 × 178 + 40, no lo del kit). Los números del kit salen de calcular sobre el ancho sin el relleno (380). Se
  sigue al kit: keylines sobre el ancho útil de la fila, sin los pasos de relleno (ADR-0051, actualización).

## Date picker

Leído el 2026-12-02 (ítem 28a, fase 1; ADR-0052, propuesto). Compose: `DatePicker.kt` y `tokens/DatePickerModalTokens.kt`
(`76990c62ac`, 2026-11-24, "Update Material 3 tokens to v41.1.19"), `DateInput.kt` (`0b1b1baf3f`, 2026-09-03),
`DateRangePicker.kt` (`080d2b3e53`), `internal/CalendarModel.kt` (`e6d33dd5d0`), `tokens/DateInputModalTokens.kt`,
`DatePickerDialog.kt` y `androidMain/.../DatePickerDialog.android.kt`; textos de
`material3/src/androidMain/res/values/strings.xml`. No hay `DatePickerDockedTokens` en Compose (el docked no existe ahí).

### Lo que confirma

- Contenedor `SurfaceContainerHigh`, `CornerExtraLarge` (28), ancho 360 (`ContainerWidth`; el diálogo lo fija con
  `requiredWidth`). Encabezado de 120 (`HeaderContainerHeight`): título "Select date" en Label Large
  (`HeaderSupportingTextFont`) con relleno 24 al inicio, 12 al final y 16 arriba; fecha en Headline Large con 24, 12 y
  12 abajo; botón de modo con 12 al final y abajo; divisor debajo.
- Fila de mes y año de 56 (`MonthYearHeight`), relleno lateral de 12 (`DatePickerHorizontalPadding`); celdas de 48
  (`RecommendedSizeForAccessibility`) con contenedor de 40 × 40 (`DateContainerWidth`/`Height`), forma completa.
- Elegida `Primary`/`OnPrimary`; hoy con borde de 1 `Primary` (`DateTodayContainerOutlineWidth`) y número `Primary`;
  sin elegir `OnSurface`; iniciales de los días en Body Large `OnSurface`; en un rango, `SecondaryContainer` de 40 de
  alto y número `OnSecondaryContainer`. Igual que el kit.
- Años: grilla de 3 columnas (`YearsInRow`), años de 72 × 36 (`YearContainerWidth`/`Height`), forma completa, 16
  entre filas (`YearsVerticalPadding`), Body Large, elegido `Primary`/`OnPrimary`, sin elegir `OnSurfaceVariant`, el
  año actual con el borde de hoy. La vista ocupa el alto de 7 filas de 48 menos el divisor y reemplaza a los días; los
  botones de mes se ocultan mientras está abierta.

### Comportamiento y accesibilidad

- Un `DatePickerState` (`selectedDateMillis` en UTC al inicio del día, `displayedMonthMillis`, `displayMode`
  `Picker`/`Input`, `yearRange` 1900–2100 por defecto, `selectableDates` con `isSelectableDate(utcMillis)` e
  `isSelectableYear(year)`, `locale`) que comparten el calendario y la entrada de texto; `showModeToggle` pone el
  botón (`Icons.Filled.Edit` "Switch to text input mode", `Icons.Filled.DateRange` "Switch to calendar input mode").
- **Siempre 6 filas** (`MaxCalendarRows`); los días de otros meses son espacios vacíos. Los meses son un `LazyRow` con
  ajuste (se desliza entre meses); el lector no lo desplaza (`horizontalScrollAxisRange` en 0).
- Cada día: `Role.Button` con el texto "Today, <fecha>" (`yMMMMEEEEd`) o en un rango "Start date"/"End date"/"In range";
  las iniciales con el nombre completo como descripción. El mes y año del menu button es región viva `Polite` (se
  anuncia también al moverse con el teclado); el titular del encabezado también ("Current selection: …").
- Teclado: **no es la grilla de APG**: foco direccional entre días (las flechas de los costados pasan de mes en el
  primer y último día habilitados; Tab sale de los días hacia abajo; Mayús+Tab desde el primero vuelve al botón de
  mes siguiente), sin Re Pág/Av Pág ni Inicio/Fin. matekit sigue a APG (ADR-0052).
- Números con los dígitos del idioma (`toLocalString`); matekit, siempre `0`–`9` (decisión del autor del 2026-11-30).
- Entrada de texto (`DateInput`): un `OutlinedTextField` con relleno 24, 24 y 10 arriba (`InputTextFieldPadding`) y 16
  abajo sin error; etiqueta "Date" leída con la máscara ("Date, MM/DD/YYYY"), máscara como `placeholder`; solo dígitos
  (`KeyboardType.Number`), los separadores los pone una `OutputTransformation`; la máscara sale del patrón corto del
  idioma reducido a `dd`, `MM`, `yyyy` y un separador `/`, `-` o `.` (`datePatternAsInputFormat`). Errores propios
  como texto de apoyo: "Date does not match expected pattern: %s", "Date out of expected year range %s - %s", "Date not
  allowed: %s". El campo se enfoca tras `DurationMedium2` al abrir.
- Diálogo: botones confirmar y descartar al final (Tab salta el descartar y Mayús+Tab vuelve a él: el confirmar va
  primero en el foco), contenido con `weight(1f, fill = false)` para que los botones no se salgan en pantallas chicas.

### Diferencias con el kit y cómo se resuelven (ADR-0052)

- **Alto: 524 en el kit, 568 en los tokens** (`ContainerHeight`, con un `TODO(b/588071802)`: "This value is outdated, but
  updating it is a breaking visual change"). Se sigue al kit; el alto sale del contenido (encabezado, fila, 7 filas de
  48 y acciones), no se fija.
- **Color de la fecha del encabezado: `On Surface` en el kit, `OnSurfaceVariant` en los tokens** (`HeaderHeadlineColor`).
  Se sigue al kit (ADR-0004); falta una tercera fuente (`@material/web` no tiene date picker).
- **Formato de la fecha del encabezado:** el kit muestra "Mon, Aug 17" (día de la semana, mes corto, día); Compose usa
  `yMMMd` ("Aug 17, 2025"). Se propone el del kit (decisión abierta 7 del ADR).
- `DateInputModalTokens` es de Material 3 anterior (`Surface` con elevación 3 y 328 × 512); el código de Compose usa el
  color del diálogo (`containerColor`, `SurfaceContainerHigh`) en los dos modos. Se sigue al código.
- El kit no se leyó en detalle para las acciones, la vista de años, el docked, la entrada de texto ni el rango: pedidos al
  autor.

## No revisado

La tipografía (`TypeScaleTokens.kt`, descargado pero sin comparar).
