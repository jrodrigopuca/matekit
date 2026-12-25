# Medidas internas del primer conjunto

Leído del kit el 2026-11-24 con [tools/extract-figma.js](tools/extract-figma.js) (solo lectura).
Unidades en dp del kit; en web equivalen a px. Los colores son roles del esquema
([data/color-schemes.csv](data/color-schemes.csv)); "capa X %" es la capa de estado del
color indicado con esa opacidad ([03-tokens.md](03-tokens.md#capas-de-estado)).

Notación de rellenos: arriba, derecha, abajo, izquierda.

## Convenciones del kit que se repiten

- **Área táctil de 48.** Los componentes pequeños tienen un marco exterior de 48 de alto
  aunque lo visible sea menor (botón XS de 32, botón S de 40, checkbox de 18, icon button
  pequeño de 40). En web esto es un área de clic ampliada, no tamaño visible.
- **Capa de estado aparte.** Cada componente tiene un nodo "State-layer" encima del
  contenedor; hover, foco y presionado solo cambian ese nodo.
- **Deshabilitado = 38 %** de opacidad sobre el contenido, y un contenedor de
  `On Surface` al 10 % (o al 4 % en el campo de texto).
- **Iconos con dos versiones.** Los componentes con selección usan un icono de contorno
  sin seleccionar y uno relleno al seleccionar (por ejemplo `stars` y `stars_filled`).

## Button

Variantes consultadas: Filled Round en los cinco tamaños, Filled Square M, Tonal, Outlined,
Elevated y Text en M, Toggle M seleccionado y sin seleccionar, Icon button standard M.

### Tamaños

| Tamaño | Alto visible | Área exterior | Relleno (vert. / horiz.) | Separación | Icono | Texto |
|---|---|---|---|---|---|---|
| XSmall | 32 | 48 | 6 / 12 | 4 | 20 | Label Large |
| Small | 40 | 48 | 10 / 16 | 8 | 20 | Label Large |
| Medium | 56 | 56 | 16 / 24 | 8 | 24 | Title Medium |
| Large | 96 | 96 | 32 / 48 | 12 | 32 | Headline Small |
| XLarge | 136 | 136 | 48 / 64 | 16 | 40 | Headline Large |

Los anchos de la tabla de variantes (83, 95, 120, 199, 262) corresponden a la etiqueta
"Label" con icono; el ancho real depende del texto.

### Forma

- **Round:** radio completo (100 en el kit).
- **Square:** radio 16 en Medium. No se consultaron los demás tamaños.

### Colores por estilo (estado Enabled)

| Estilo | Contenedor | Texto e icono | Otros |
|---|---|---|---|
| Filled | `Primary` | `On Primary` | |
| Tonal | `Secondary Container` | `On Secondary Container` | |
| Outlined | ninguno | `On Surface Variant` | borde 1 interior `Outline Variant` |
| Elevated | `Surface Container Low` | `Primary` | sombra de elevación del kit (nivel por confirmar) |
| Text | ninguno | `Primary` | |

Estados del Filled: ver [03-tokens.md](03-tokens.md#capas-de-estado).

### Toggle button (Medium)

| | Contenedor | Texto e icono | Forma | Icono |
|---|---|---|---|---|
| Seleccionado | `Primary` | `On Primary` | radio 16 (cuadrada) | relleno |
| Sin seleccionar | `Surface Container` | `On Surface Variant` | radio completo | contorno |

La forma cambia al seleccionar: de redonda a cuadrada. Es el cambio de forma propio de
Expressive.

### Icon button

- Standard Medium (ancho Default): 56 × 56, radio completo, icono 24, sin relleno.
- Small (usado dentro del campo de texto): 40 visible dentro de un área de 48, icono 24.
- Anchos Narrow, Default y Wide: ver tabla de variantes en
  [04-componentes.md](04-componentes.md).
- Tamaños visibles, iconos, espacios laterales y colores de toggle completados con Compose:
  ver [07-jetpack-compose.md](07-jetpack-compose.md#iconbutton).

### Button groups

Leído del kit el 2026-11-28 (página Buttons; conjuntos `Standard button group` 58424:8117 con Type
Round o Square, Size XSmall a XLarge, Color Tonal, Outline o Filled y Button type Icon o Label, de 4
a 7 botones; `Connected button group` 57998:47111 con Type Round o Square y Size, de 2 a 5
segmentos; y los bloques `Building Blocks/Button group/Connected segments/{XSmall,Small,Medium,Large,
Xlarge}` 57998:46886, :46931, :46976, :47021, :47066 con Selected y State). El Segmented button
(53923:36615) es el anterior y queda en "Baseline": lo reemplaza el connected.

- **Standard:** botones o icon buttons comunes, separados según el tamaño: XSmall 18, Small 12,
  Medium 8, Large 8, XLarge 8. Cada botón conserva su forma (Round o Square). Alto del grupo = área
  exterior del botón (48, 48, 56, 96, 136). Icon buttons del grupo: 40, 52, 72, 128 y 184 de ancho
  en el kit (los anchos de los icon buttons de cada tamaño).
- **Connected:** separación 2 en todos los tamaños. Alto visible 32, 40, 56, 96 y 136 (XSmall y
  Small dentro de un área de 48). Colores (Toggle tonal):
  - Sin seleccionar: `Secondary Container` con `On Secondary Container`.
  - Seleccionado: `Secondary` con `On Secondary`.
  - Deshabilitado: `On Surface` al 10 % con contenido `On Surface` (la opacidad del contenido no
    figura en el bloque; la del Button deshabilitado).
  - Capas: hover y presionado 8 %, foco 10 %, del color de contenido.
- **Radios del connected** (por tamaño XS / S / M / L / XL):
  - Esquinas interiores en reposo: 4 / 8 / 8 / 16 / 20.
  - Esquinas interiores con hover, foco o presionado (sin seleccionar): 12 / 12 / 16 / 28 / 32. Es
    decir, en el kit **crecen** con la interacción.
  - Esquinas exteriores: Round, la mitad del alto (16 / 20 / 28 / 48 / 68); Square, el radio
    interior en las cuatro esquinas (el primero y el último iguales a los del medio).
  - Seleccionado: redondo entero (radio completo en las cuatro esquinas), en cualquier posición.
- **Rellenos y contenido del segmento** (horizontal / vertical, separación icono-texto, icono,
  texto): XS 12 / 6, 4, 20, Label Large; S 16 / 10, 8, 20, Label Large; M 24 / 16, 8, 24, Title
  Medium; L 48 / 32, 12, 32, Headline Small; XL 64 / 48, 16, 40, Headline Large (los del Button).
  Seleccionado muestra el icono relleno (`Icon (selected)`).

### Split button

Leído del kit el 2026-11-28 (página Buttons; conjunto `Split button` 57994:15751 con Size XSmall a
XLarge, Color Filled, Tonal, Elevated u Outlined, Leading state Enabled, Hovered, Focused, Pressed o
Disabled y Trailing state Enabled, Hovered, Focused, Pressed, Disabled o Selected).

- Dos botones unidos con separación 2: el principal (leading, etiqueta e icono opcional, con las
  medidas del Button de su tamaño) y el del menú (trailing, solo un icono de flecha).
- Alto visible y área exterior como el Button (32 y 40 dentro de 48; 56, 96, 136).
- Trailing: ancho 48 / 48 / 56 / 96 / 136 (XS a XL); icono 22 / 22 / 26 / 38 / 50, con relleno
  asimétrico (más al final que al inicio, por ejemplo 12 y 14 en Small: centrado óptico).
- Radios: exteriores la mitad del alto (16 / 20 / 28 / 48 / 68); interiores en reposo 4 / 4 / 4 / 8 /
  12. Con hover o presionado, las interiores del botón tocado **crecen** (Small: 4 → 12), en el
  principal y en el del menú. Trailing seleccionado (menú abierto): redondo entero, con la capa al
  10 % (en el kit la flecha no figura rotada; ver Compose).
- Colores como el Button de cada estilo: Filled `Primary` / `On Primary`; Outlined sin relleno, borde
  1 `Outline Variant`, contenido `On Surface Variant`; Tonal y Elevated, los del Button. Capas: hover y
  presionado 8 %, foco y seleccionado 10 %.

### FAB menu

Leído del kit el 2026-11-28 (página Buttons; conjunto `FAB menu` 57998:42986 con Color Primary
container, Secondary container o Tertiary container y 3 segmentos; bloques `.Building Blocks/FAB
Menu/{Primary,Secondary,Tertiary}/{Segment,FAB}` 57998:42953, :42971, :42921, :42939, :42889, :42907
con State Enabled, Hovered, Focused o Pressed).

- Abierto: una columna de elementos alineados al final (al borde del FAB), 4 entre elementos, y 8
  entre el último y el FAB.
- Elemento: 56 de alto, radio 28 (redondo), relleno 24 a los lados y 16 arriba y abajo, icono 24 y
  etiqueta en Title Medium, separación 8; el ancho sigue a la etiqueta. Sin sombra en el kit.
  Colores por variante: `Primary Container` / `On Primary Container` (y Secondary o Tertiary
  container con su `On`). Capas: hover y presionado 8 %, foco 10 %, del color de contenido.
- FAB abierto (el botón de cerrar): 56 × 56, redondo, `Primary` con `On Primary` (o `Secondary` /
  `Tertiary` con su `On`), icono de cerrar de 20, elevación 3. Es el FAB del menú ya transformado: el
  cerrado es un FAB común (ver "FAB y FAB extendido").

## Text field

Variantes consultadas: Filled en Enabled, Hovered, Focused, Error, Disabled y con texto
escrito; Outlined en Enabled, Focused y Error. Todas con iconos a ambos lados y etiqueta.

### Estructura

- Contenedor de 56 de alto.
- Capa de estado: relleno 4 / 0, separación 4, en fila.
- Iconos inicial y final: icon button Small (área 48, visible 40, icono 24).
- Bloque de texto: relleno 4 / 0, en columna, centrado verticalmente.
- Texto de ayuda (supporting text): bloque de 20 de alto, relleno 4, 16, 0, 16; estilo
  Body Small.

No se consultó la variante sin iconos, así que el relleno lateral sin icono queda pendiente.
Resuelto con Jetpack Compose: 16 (ver [07-jetpack-compose.md § TextField](07-jetpack-compose.md#textfield)).

### Tipografía

| Elemento | Estilo | Color |
|---|---|---|
| Etiqueta en reposo (campo vacío) | Body Large | `On Surface Variant` |
| Etiqueta flotante (con foco o con texto) | Body Small | `On Surface Variant`; `Primary` con foco |
| Texto escrito | Body Large | `On Surface` |
| Texto de ayuda | Body Small | `On Surface Variant` |
| Cursor | trazo 1 | `Primary` |

### Filled

- Radio 4 solo en las esquinas superiores. Contenedor `Surface Container Highest`.
- Indicador activo: línea inferior.

| Estado | Indicador | Otros cambios |
|---|---|---|
| Enabled | 1, `On Surface Variant` | |
| Hovered | 1, `On Surface` | capa `On Surface` 8 % |
| Focused | 3, `Primary` | etiqueta flotante en `Primary` |
| Error | 1, `Error` | etiqueta, texto de ayuda e icono final (`error`) en `Error` |
| Disabled | 1, `On Surface` al 38 % | contenedor `On Surface` 4 %; contenido y ayuda al 38 % |

### Outlined

- Radio 4 en las cuatro esquinas. Sin relleno. Borde interior.
- La etiqueta flotante lleva relleno 0, 4 y fondo `Surface`: así "corta" el borde.

| Estado | Borde |
|---|---|
| Enabled | 1, `Outline` |
| Focused | 3, `Primary` |
| Error | 1, `Error` |

### Select (sin componente en el kit)

Buscado en el kit el 2026-11-29 (páginas Text fields y Menu; nombres "dropdown", "select", "exposed",
"autocomplete"): **no hay Select ni "exposed dropdown menu"**. El `Text field` (52798:24373; Style Filled
u Outlined, State Enabled, Hovered, Focused, Error o Disabled, Leading icon y Trailing icon) solo trae un
icono final genérico. El Select se arma con las medidas de este campo (arriba) y la lista con las del
elemento de menú Expressive (`Menu item/Standard` 58966:4101…, 48 de alto, con Selected; ver "## Menu").
La flecha, su giro al abrir y el ancho de la lista igual al del campo salen de Compose
(`ExposedDropdownMenuBox`, `ExposedDropdownMenuDefaults.TrailingIcon`).

## Checkbox

- Área exterior 48 con relleno 4. Capa de estado circular de 40.
- Caja de 18 × 18, radio 2.
- Icono de 24 (`check_small` o `check_indeterminate_small`), dibujo de 12 × 9,4 (marca)
  o 12 × 2 (indeterminado).

| Estado | Caja | Icono | Capa de estado |
|---|---|---|---|
| Sin marcar | borde 2 interior `On Surface Variant` | | |
| Marcado / indeterminado | `Primary` | `On Primary` | |
| Marcado, hover | `Primary` | `On Primary` | `Primary` 8 % |
| Marcado, foco | `Primary` | `On Primary` | `Primary` 10 % |
| Marcado, presionado | `Primary` | `On Primary` | `Primary` 10 % y onda `On Surface` 20 % |
| Error marcado | `Error` | `On Primary` en el kit | |
| Error sin marcar | borde 2 `Error` | | |
| Deshabilitado marcado | `On Surface` | `Surface` | todo al 38 % |
| Deshabilitado sin marcar | borde 2 `On Surface` | | todo al 38 % |

Posible error del kit: el icono del checkbox en error usa `On Primary` y no `On Error`.
Revisar contra la especificación.

## Switch

- Pista de 52 × 32, radio completo.
- Área táctil de 48 y capa de estado circular de 40, centradas en el control deslizante
  (handle).

| Estado | Pista | Handle | Capa de estado |
|---|---|---|---|
| Activado | `Primary`, relleno 2, 4 | 24, `On Primary` | |
| Desactivado | `Surface Container Highest`, borde 2 `Outline`, relleno 2, 8 | 16, `Outline` | |
| Desactivado con icono | igual, relleno 4 | 24, `Outline`, icono `close` 16 | |
| Activado con icono | igual que activado | 24, `On Primary`, icono `check` 16 | |
| Activado, hover | `Primary` | 24, `Primary Container` | `Primary` 8 % |
| Activado, foco | `Primary` | 24, `Primary Container` | `Primary` 10 % |
| Activado, presionado | `Primary`, relleno 2 | 28, `Primary Container` | `Primary` 10 % |
| Desactivado, presionado | relleno 2 | 28, `On Surface Variant` | `On Surface` 10 % |
| Activado, deshabilitado | `On Surface` 10 % | 24, `Surface` | |
| Desactivado, deshabilitado | `Surface Variant` 10 %, borde `On Surface` 10 % | 16, `On Surface` 38 % | |

El handle crece al presionar (16 o 24 → 28). No se consultó el hover sin activar; se tomó de
Jetpack Compose, junto con el color de los iconos (ver
[07-jetpack-compose.md § Switch](07-jetpack-compose.md#switch)).

## Dialog (básico)

- Ancho 312 en el kit, radio 28, fondo `Surface Container High`.
- No tiene sombra en el kit.
- Contenido: relleno 24, 24, 0, 24; separación 16.
- Icono opcional: 24, color `Secondary`. Con icono, todo el contenido se centra.
- Título: Headline Small, `On Surface`.
- Texto: Body Medium, `On Surface Variant`.
- Acciones: 88 de alto, relleno 20, 24, 20, 8, separación 8, alineadas a la derecha.
  Son botones Text Small.
- Diálogo con lista: el título lleva relleno 24 en los cuatro lados; las acciones, 16 a la
  izquierda. La lista usa elementos de lista "baseline" de 56–57 de alto.
- Pantalla completa (buscado el 2026-11-29): la página Dialogs solo trae `Basic dialog`,
  `List dialog`, `Scrollable list dialog` y `XR/XR Dialog`. El kit no dibuja el diálogo a pantalla
  completa: sus medidas salen de Compose y de la guía de Material.

## Menu

### Contenedor

- Ancho 208 en el kit, radio 16 (`Corner/Large`).
- Fondo `Surface Container Low`, sombra de elevación 3.
- Lista con relleno 2 arriba y abajo. El último elemento lleva radio 16 abajo.

### Elemento (Standard)

- Alto 48: relleno exterior 2, 4. Contenido interno de 44, radio 4 (`Corner/Extra-small`).
- Capa de estado: relleno 12, separación 8, en fila.
- Elementos inicial y final: iconos de 20.

| Estado | Cambio |
|---|---|
| Hover | capa `On Surface` 8 % |
| Focused | capa `On Surface` 10 % |
| Pressed | capa `On Surface` 8 % y onda `On Surface` 10 % |
| Active (submenú abierto) | capa `On Surface` 8 % |
| Disabled | iconos al 38 % |
| Selected | fondo `Tertiary Container`, radio 12 (`Corner/Medium`), icono relleno |

- Active (leído el 2026-11-29, `58966:4165` Standard y `58966:4236` Vibrant): el mismo elemento de 48 con la capa al 8 % y, como elemento final, el icono `arrow_right` de Material Symbols (20, triángulo de 4,17 × 8,33). El kit no dibuja el submenú abierto (ni separación con el padre ni posición): eso sale de Compose y del APG.

### Elemento (Vibrant)

- Fondo del elemento `Tertiary Container`.
- Seleccionado: fondo `Tertiary`, radio 12.

### Etiqueta de sección

- 32 de alto; relleno exterior 0, 4; interior 6, 12, 0, 12. Radio 4.
- Label Large. Básica: `On Surface Variant` sobre `Surface Container Low`.
  Vibrant: `On Tertiary Container` sobre `Tertiary Container`.

Pendiente: el estilo y color del texto del elemento (está dentro de una instancia que el
script no abrió) y los colores de texto en Vibrant.
Los colores se completaron con Jetpack Compose y la tipografía queda sin confirmar: ver
[07-jetpack-compose.md § Menu](07-jetpack-compose.md#menu).

## Navigation bar

- 64 de alto, fondo `Surface Container`. Los elementos se reparten el ancho.

### Elemento vertical (icono sobre etiqueta)

- Relleno 6 arriba y abajo, separación 4.
- Indicador: 56 × 32, radio 16. Seleccionado: `Secondary Container`.
- Icono 24: `On Surface Variant` (contorno) sin seleccionar; `On Secondary Container`
  (relleno) seleccionado.
- Etiqueta: Label Medium. `On Surface Variant` sin seleccionar. Seleccionado: `Secondary`
  en la variante sin insignia y `On Secondary Container` en la variante con insignia; el kit
  es inconsistente.
- Hover: capa `On Surface` 8 % sobre el indicador.

### Elemento horizontal (icono junto a etiqueta)

- Indicador de 40 de alto, radio 20, relleno 8, 16, separación 4.
- Etiqueta Label Medium.

### Insignia (badge) grande

- 16 de alto, relleno 0, 4, radio completo, `Error`.
- Texto Label Small, `On Error`.

## Navigation rail

### Contraída

- 96 de ancho. Relleno 44 arriba, 56 abajo. Separación 40 entre el bloque superior y los
  elementos. Sin fondo.
- Bloque superior: icon button Square Medium (56, radio 16) para el menú y FAB de 56,
  radio 16, `Primary Container`.
- Elementos: 96 × 64, separación 4, igual que el elemento vertical de la barra.

### Expandida

- 220 de ancho, relleno 44, 20, 20, 20, separación 40.
- Docked: sin fondo. Floating: fondo `Surface Container`, radio 16.
- Bloque superior con FAB extendido (alto 56, radio 16).
- Elementos horizontales: 56 de alto, radio completo, relleno 16, separación 8, icono 24,
  etiqueta Label Large. Seleccionado: `Secondary Container` y texto e icono
  `On Secondary Container`.

### Variantes y detalles (leídos del kit el 2026-11-25)

- Conjuntos: `Navigation Rail` (contraída: Alignment Top o Middle, Nav items 3 a 6, Show Menu,
  Show FAB) y `Navigation Rail: Expanded` (lo mismo más Type Docked o Floating). La contraída
  no tiene variante Floating en el kit.
- Alineación Middle: los elementos quedan centrados en el alto. En la contraída, el bloque de
  menú y FAB queda arriba (y = 44) fuera del flujo; en la expandida, el bloque va arriba en el
  flujo y los elementos se centran en el alto total (en 800 de alto, y = 288 para 224 de
  elementos).
- Floating expandida: `Surface Container`, radio 16, sin sombra en el kit.
- Bloque superior: 116 de alto (menú 56, separación 4, FAB 56).
- Elemento vertical (contraída), con etiqueta: relleno 6 arriba y abajo, separación 4;
  indicador 56 × 32, radio 16, `Secondary Container`; icono 24 (relleno 4, 20 a los lados);
  etiqueta Label Medium (12/16, 500), `On Surface Variant` y activa `Secondary`. Icono
  `On Surface Variant` y activo `On Secondary Container`. El kit tiene un icono distinto para
  el seleccionado ("Icon (selected)"): la versión rellena.
- Elemento vertical sin etiqueta ("Show label" = False): relleno 4, indicador 56 × 56 de radio
  28 con el icono centrado.
- Insignia en el elemento vertical: sobre la esquina del icono (grande en x = 28, y = 2 dentro
  del indicador de 56 × 32), `Error` con texto Label Small `On Error`, 16 de alto, relleno 4.
- Elemento horizontal (expandida): 56 de alto, radio completo, relleno 16, separación 8 entre
  icono y etiqueta; etiqueta Label Large (14/20, 500). Activo: fondo `Secondary Container`,
  icono y etiqueta `On Secondary Container`; inactivo: `On Surface Variant`. La insignia grande
  va en línea después de la etiqueta (separación 8), no sobre el icono. Tiene "Show icon":
  el icono puede omitirse.

### Secciones (del Navigation Drawer obsoleto, leído el 2026-11-29)

Ni el rail ni su elemento definen secciones. El Navigation Drawer de la sección "Deprecated" de la página
Navigation (`51593:5827`) las arma así, y es la única medida del kit para un título de sección y su divisor:

- Título (`Building Blocks / Section header`, `51593:5251`): alto 56, relleno 18 arriba y abajo y 16 a los
  lados, texto Title Small (`M3/title/small`, 14/20 Medium) en `On Surface Variant`.
- Divisor entre secciones: 1 px, con 16 de margen a cada lado (línea de 304 en un contenido de 336), sin
  separación extra arriba ni abajo: el título de la sección siguiente empieza justo debajo.
- También existe `.Building Blocks / Headline` (`53033:28556`), el título del drawer entero: 56 de alto,
  relleno 8, 8, 8, 16, Title Small en `On Surface Variant`.

## FAB y FAB extendido

Leído del kit el 2026-11-25 (página Buttons, conjuntos `FAB` y `Extended FAB`; variante
Primary container, Enabled, salvo que se indique). Variantes del kit: Size, Color (Primary
container, Secondary container, Tertiary container, Primary, Secondary, Tertiary) y State
(Enabled, Hovered, Focused, Pressed). No hay variante deshabilitada ni "lowered".

| Componente | Tamaño | Medida | Radio | Relleno | Separación | Icono | Texto |
|---|---|---|---|---|---|---|---|
| FAB | Default | 56 × 56 | 16 | 16 | — | 24 | — |
| FAB | Medium | 80 × 80 | 20 | 26 | — | 28 | — |
| FAB | Large | 96 × 96 | 28 | 30 | — | 36 | — |
| Extended FAB | Small | alto 56 (ancho 104 con "Label") | 16 | 16 | 8 | 24 | Title Medium (16/24, 500) |
| Extended FAB | Medium | alto 80 (ancho 146) | 20 | 26 | 12 | 28 | Title Large (22/28, 400) |
| Extended FAB | Large | alto 96 (ancho 167) | 28 | 30 arriba y abajo, 28 a los lados | 16 | 36 | Headline Small (24/32, 400) |

Colores (iguales en FAB y extendido): contenedor `X` y contenido (icono y texto) `On X`, para
X = Primary Container, Secondary Container, Tertiary Container, Primary, Secondary y Tertiary.

Estados (Primary container):

| Estado | Elevación | Capa de estado |
|---|---|---|
| Enabled | 3 | — |
| Hovered | 4 | On Primary Container 8 % |
| Focused | 3 | On Primary Container 10 %, con indicador de foco |
| Pressed | 3 | On Primary Container 8 % (más la onda) |

## Indicador de carga (Loading indicator)

Leído del kit el 2026-11-25 (página Loading & progress, conjunto `Loading indicator`;
variantes Steps 1 a 7 y Show container).

- 48 × 48 en total; la forma va dentro de un área de 38 × 38 ("Shape container").
- Sin contenedor: la forma en `Primary`.
- Con contenedor: círculo de 48 en `Primary Container` y la forma en `On Primary Container`.
- Los 7 pasos, en orden: Soft burst, 9-sided cookie, Pentagon, Pill, Sunny, 4-sided cookie y
  Oval (los mismos que `LoadingIndicatorDefaults` de Compose). La forma de cada paso mide
  unos 30 a 34 dentro del área de 38.

## Radio button

Leído del kit el 2026-11-25 (página Radio button, conjunto `Radio buttons` 51739:4608;
variantes Selected True/False × State Enabled, Hovered, Focused, Pressed, Disabled). No hay
variante de error.

- Área exterior 48 × 48; contenedor circular de 40 (radio completo) centrado, que es la capa
  de estado.
- Icono de 24 (`radio_button_checked` o `radio_button_unchecked`), dibujo de 20 × 20 centrado
  (relleno 8 dentro de la capa de 40).

| Estado | Icono, seleccionado | Capa, seleccionado | Icono, sin seleccionar | Capa, sin seleccionar |
|---|---|---|---|---|
| Enabled | `Primary` | — | `On Surface Variant` | — |
| Hovered | `Primary` | `Primary` 8 % | `On Surface` | `On Surface` 8 % |
| Focused | `Primary` | `Primary` 10 % | `On Surface` | `On Surface` 10 % |
| Pressed | `Primary` | `On Surface` 10 % | `On Surface` | `Primary` 10 % |
| Disabled | `On Surface` al 38 % | — | `On Surface` al 38 % | — |

Al presionar, la capa toma el color del estado de destino (al revés que en hover y foco):
`On Surface` sobre el seleccionado y `Primary` sobre el sin seleccionar. Compose no lo define
(ya no trae colores de capa); lo confirman los tokens de `@material/web`: ver
[07-jetpack-compose.md § RadioButton](07-jetpack-compose.md#radiobutton).

## Divider

Leído del kit el 2026-11-25 (página Dividers; componentes sueltos, sin conjunto).

- Línea de 1 en `Outline Variant`.
- Horizontal: Full-width (sin sangría), Inset (16 al inicio), Middle-inset (16 a ambos
  lados). Vertical: lo mismo arriba y abajo (Full-width, Inset 16 arriba, Middle-inset 16 y 16).
- "Divider with subhead" (horizontal): relleno 16 a ambos lados, la línea y debajo, con
  separación 4, un subtítulo Title Small (14/20, 500) en `On Surface Variant`; 25 de alto.

## Indicadores de progreso (lineal y circular)

Leído del kit el 2026-11-25 (página Loading & progress; conjuntos
`Linear-determinate progress indicator` 58005:7997, `Linear-indeterminate progress indicator`
58005:8284, `Circular-determinate progress indicator` 58005:8459 y
`Circular-indeterminate progress indicator` 58005:8525; piezas en
`.Building Blocks/Progress indicator/`). Variantes: Type Flat o Wave, Thickness 4 u 8 dp, y
Progress 0, 10, 20 (30 en el circular), 50, 80 y 100, o Step 0 a 2 en los indeterminados.

### Lineal

- Contenedor de 12 de alto (14 en Wave de 8); el ancho lo da el padre (404 en el kit).
- Pista: `Secondary Container`, alto igual al grosor (4 u 8), radio la mitad (2 o 4).
- Indicador activo: trazo `Primary` del grosor (4 u 8) con extremos redondos (`cap=ROUND`). Los
  extremos sobresalen medio grosor: el kit lo compensa con relleno 2 (grosor 4) o 4 (grosor 8)
  al inicio, y al 100 % también al final.
- Separación visible entre el indicador y la pista: 4 en los dos grosores (relleno 6 menos 2 del
  extremo redondo con grosor 4; 8 menos 4 con grosor 8).
- Punto de parada (stop): cuadrado de 4 × 4 `Primary`, redondo, al final de la pista y centrado
  en su alto. Con grosor 4 toca el borde final; con grosor 8 queda a 2 del final (centrado en un
  cuadrado de 8). Se ve de 0 % a 80 %; al 100 % no hay pista ni punto.
- 0 %: solo pista y punto, sin indicador activo.
- Wave: el indicador activo es una onda de 12 de alto (medida del trazado, sin el grosor del
  trazo), longitud de onda 40 en el determinado y 20 en el indeterminado; el primer tramo va
  girado 180°. La pista sigue plana.
- Indeterminado: pista, separación, indicador activo, separación, pista (Step 1: pista de unos
  40, indicador de unos 120 y el resto pista, en 404).

### Circular

- Tamaño total: Flat 4 dp 40 × 40, Flat 8 dp 44 × 44, Wave 4 dp 48 × 48, Wave 8 dp 52 × 52.
- Pista `Secondary Container` e indicador activo `Primary` (en el kit son vectores rellenos:
  el grosor, la separación y la onda se toman de Compose).
- Indeterminado: el indicador gira (en Step 1 el conjunto está rotado unos −100°).

## Slider

Leído del kit el 2026-11-25 (página Sliders; conjuntos `Standard slider` 58008:10356,
`Centered slider` 58008:10979 y `Range slider` 58008:11810; piezas en `.Building Blocks/`).
Variantes: Orientation Horizontal o Vertical, Size XSmall a XLarge, State Enabled, Hovered,
Pressed y Disabled (no hay Focused), y Value 0, 50 y 100 (−50, 0 y +50 en centered y range).

| Tamaño | Alto de la pista | Radio exterior | Alto del handle (= alto total) |
|---|---|---|---|
| XSmall | 16 | 8 (completo) | 44 |
| Small | 24 | 8 | 44 |
| Medium | 40 | 12 | 52 |
| Large | 56 | 16 | 68 |
| XLarge | 96 | 28 | 108 |

- Handle: barra de 4 de ancho, radio 2, `Primary`; al presionar se angosta a 2 (las pistas
  crecen 1 de cada lado).
- Separación de 6 entre el handle y cada pista. Las esquinas de la pista junto al handle tienen
  radio 2; las de los extremos, el radio exterior de la tabla.
- Pista activa `Primary`; pista inactiva `Secondary Container`.
- Punto de parada (track stop): círculo de 4 `On Secondary Container`, centrado en el alto y a 4
  del final de la pista inactiva. En el slider con pasos ("Stops"), puntos de 4 repartidos con
  4 de margen en los extremos; sobre la pista activa van en `Secondary Container`.
- Valor 0: sin pista activa, el handle a 4 del inicio. Valor 100: sin pista inactiva ni punto,
  el handle a 4 del final.
- Hover: capa `On Primary` al 8 % sobre el handle. Presionado: capa `On Primary` al 10 %, handle
  de 2 y el indicador de valor.
- Indicador de valor (presionado): píldora de 48 × 44 (radio completo), `Inverse Surface`,
  relleno 12 arriba y abajo y 16 a los lados, texto Label Large en `Inverse On Surface`, 4 por
  encima del handle.
- Deshabilitado: pista activa y handle `On Surface` al 38 %, pista inactiva `On Surface` al
  10 %, punto `On Surface` al 38 %. (En el kit la pista activa deshabilitada pierde el radio:
  probable error del kit.)
- Vertical: el mismo dibujo girado; la pista activa abajo y la inactiva arriba.
- Centered: la pista activa va del centro al valor; puntos de parada en los dos extremos; 4 de
  separación entre la pista inactiva izquierda y la activa en el centro.
- Range: dos handles con la pista activa entre ellos; con los dos en el mismo valor, un punto en
  el centro ("Track dot - centered").

## Card

Leído del kit el 2026-11-25 (página Cards; conjuntos `Stacked card` 52346:27573 y
`Horizontal card` 52350:27876, con Style Outlined, Elevated o Filled y Layout "Media & text" o
"Slot"; estados en `.Building Blocks/Card states/{Outlined,Elevated,Filled}`).

- Radio 12 (`Corner/Medium`) en los tres estilos.
- Tipografía del layout "Media & text" (leída el 2026-12-02, igual en Outlined, Elevated y Filled): encabezado
  de arriba ("Header") en Title Medium y su subtítulo en Body Medium; en el bloque de texto, el título ("Title") en
  **Body Large**, el subtítulo y el texto de apoyo en Body Medium. Ninguna variante trae el título del contenido en un
  estilo Title (M38).

| Estilo | Contenedor | Enabled | Hovered | Focused | Pressed | Dragged |
|---|---|---|---|---|---|---|
| Elevated | `Surface Container Low` | elevación 1 | elevación 2, capa 8 % | capa 10 % | elevación 1, capa 10 % | elevación 4, capa 16 % |
| Filled | `Surface Container Highest` | sin elevación | elevación 1, capa 8 % | (no extraído) | elevación 1, capa 10 % | (no extraído) |
| Outlined | `Surface` y borde 1 interior `Outline Variant` | sin elevación | elevación 1, capa 8 % | capa 10 % | capa 10 % | elevación 3, capa 16 % |

La capa de estado es siempre `On Surface`.

- Ejemplo apilado ("Media & text", 360 × 480):
  - Cabecera de 72: relleno 12 arriba y abajo, 16 al inicio y 4 al final. Avatar de 40 y,
    separado 16, el título en Title Medium y el subtítulo en Body Medium (los dos en
    `On Surface`, separación 4). Al final, un icon button standard Small.
  - Imagen de 188 de alto a todo el ancho (`Surface Container High` de fondo).
  - Texto: relleno 16 y separación 32 entre bloques. Título en Body Large (`On Surface`),
    subtítulo y texto de apoyo en Body Medium (`On Surface Variant`). Acciones alineadas al
    final, separación 8: un botón outlined Small y uno filled Small.
- Ejemplo horizontal (360 × 80): contenido con relleno 16 y separación 16 (avatar de 40,
  título y subtítulo) e imagen de 80 × 80 al final.
- "Slot": contenido libre que ocupa toda la tarjeta (el kit muestra una zona de 16 de margen).

## List

Leído del kit el 2026-11-25 (página Lists). El kit trae dos generaciones: los conjuntos
"baseline" anteriores (`List item/List Item: 0 Density (baseline)`, con densidades 0, −2 y −4)
y los de Expressive, que son los que se usan acá: `List` 59106:13028 (Type Standard, Segmented
(filled), Expandable, Draggable; Multi-line), `List item` 59106:13183 (Alignment Middle o Top,
State Enabled, Hovered, Focused, Pressed, Dragged, Disabled; Selected), `List item - Accordion`,
`List Item - Swipe` y las piezas en `Building blocks/`.

- Elemento: relleno 10 arriba y abajo y 16 a los lados; separación 12 entre partes. Alto: 52
  con una línea, 64 con dos y 80 con tres (100 alineado arriba en el ejemplo del kit).
- Contenido: overline en Label Medium `On Surface Variant`; texto principal en Body Large
  `On Surface`; texto de apoyo en Body Medium `On Surface Variant`.
- Inicio (leading): icono de 20 (en una caja de 20 × 28), sangría de 20, imagen de 56 × 56
  (radio 4, borde 1 `Outline Variant`; seleccionada lleva un check de 20 en `Primary`), video
  de 114 × 64 (radio 4), avatar de 40 o icon button.
- Final (trailing): texto en Label Large `On Surface Variant` y/o icono de 20 (separación 8);
  checkbox o radio (48), switch (52 × 32) o icon button tonal angosto; el texto puede
  acompañar a cualquiera.
- Alineación Middle (todo centrado en el alto) o Top (inicio y final arriba, a 10 del borde).
- Radio del elemento: 4 (`Corner/Extra-small`) en reposo; la capa de hover tiene radio 12
  (`Corner/Medium`); con foco, presionado o seleccionado, radio 16 (`Corner/Large`).
- Estados (capa `On Surface`): hover 8 %, foco 10 %, presionado 8 % más la onda al 10 %.
- Seleccionado: fondo `Secondary Container`, icono relleno, texto final y capas en
  `On Secondary Container` (8 % hover, 10 % foco).
- Deshabilitado: inicio, contenido y final al 38 %; seleccionado y deshabilitado, fondo
  `On Surface` al 10 %.
- Arrastrado: el elemento en `Tertiary Container` con capa `On Tertiary Container` al 16 %,
  sobre un hueco en `Surface Container`.
- Tipos de lista: Standard (elementos pegados); Segmented (filled): separación 2, cada
  elemento con fondo `Surface` y el contenedor con radio 16; Expandable: acordeón con un botón
  de 32 × 40 (radio completo, icono de 20 `keyboard_arrow_down`/`up`, capa
  `On Surface Variant`); expandido, el elemento con fondo `Surface` y el botón en
  `Surface Container`; Draggable; y Swipe (acciones que aparecen al deslizar).

## Chips

Leído del kit el 2026-11-25 (página Chips; conjuntos `Assistive chip` 53923:28089,
`Filter chip` 53923:28270, `Input chip` 53923:27888, `Suggestion chip` 53923:28679 y
`Chip groups` 57376:5501). Variantes: Style Outlined o Elevated (assist, filter, suggestion),
State Enabled, Hovered, Focused, Pressed, Dragged, Disabled, Selected (filter, input y
suggestion) y la configuración de iconos.

- Alto 32, radio 8; el input chip con avatar es redondo (radio completo).
- Rellenos (arriba, final, abajo, inicio): con icono al inicio 6, 16, 6, 8; solo texto 6, 16,
  6, 16; con icono al final (filter) 6, 8, 6, 16; input solo texto con cerrar 6, 8, 6, 12; input
  con icono y cerrar 6, 8, 6, 8; input con avatar 4, 8, 4, 4. Separación 8 entre partes.
- Iconos de 18 (avatar de 24). Texto en Label Large.
- Outlined: borde 1 interior `Outline Variant`, sin fondo (con hover o foco, fondo `Surface`).
  Elevated: `Surface Container Low` y elevación 1.
- Colores del texto: assist `On Surface`; filter, input y suggestion `On Surface Variant`.
  Icono al inicio `Primary`; icono al final y cerrar `On Surface Variant`.
- Seleccionado (filter, input, suggestion): fondo `Secondary Container`, sin borde; texto, icono
  de check (filter) y cerrar en `On Secondary Container`. En el filter el icono de inicio pasa a
  un check de 18; en el input con avatar, el avatar pasa a un check sobre
  `On Secondary Container`. En el suggestion seleccionado el icono de inicio sigue en `Primary`.
- Estados (capa `On Surface Variant`; seleccionado, `On Secondary Container`): hover 8 % (el
  filter seleccionado además sube a elevación 1), foco 10 %, presionado 10 %; arrastrado capa
  `On Surface` 16 % y elevación 4.
- Deshabilitado: borde `On Surface` al 10 % (outlined) o fondo `On Surface Variant` al 10 %
  (elevated y seleccionado); icono y texto `On Surface` al 38 %.
- Grupos: una fila con desplazamiento horizontal (relleno 8 arriba y abajo, separación 8) o
  varias filas con envoltura (separación 8 entre chips y 16 entre filas, en el kit).

## Tooltip

Leído del kit el 2026-11-26 (página Tooltips; conjunto `Plain Tooltip` 54061:33881 con Type
Single line y Multi line, y componente `Rich Tooltip` 54061:33872). El kit no trae estados ni
flecha.

- Plain: relleno 4 arriba y abajo y 8 a los lados, radio 4, fondo `Inverse Surface`, texto en
  Body Small (`Inverse On Surface`); 24 de alto con una línea. El multilínea del kit mide 200 de
  ancho (ancho máximo a confirmar en Compose).
- Rich: 312 de ancho, radio 12, fondo `Surface Container`, elevación 2.
  - Contenido: relleno 12 arriba, 16 a los lados y 4 abajo, separación 4; subtítulo en Title Small
    y texto en Body Medium, los dos en `On Surface Variant`.
  - Acciones: fila con relleno 4 a los lados y 8 abajo (del contenedor), separación 8, con botones
    de texto Small (40 de alto). El conjunto separa contenido y acciones por 8.

## Snackbar

Leído del kit el 2026-11-26 (página Snackbar; conjunto `Snackbar` 53977:33575 con Configuration
Text only, Text & action o Text & longer action, una o dos líneas y Show close affordance; piezas
`.Building Blocks/Snackbar-action` y `Snackbar-close-affordance` con sus estados).

- Contenedor: radio 4, fondo `Inverse Surface`, elevación 3; 344 de ancho en el kit. Texto en
  Body Medium `Inverse On Surface`, con 16 al inicio.
- Una línea: 48 de alto. Solo texto: relleno 14 arriba y abajo, 16 a los lados. Con acción:
  relleno 4 arriba y abajo, 8 al final, separación 4 entre texto y acción. Con cerrar, el botón de
  cerrar de 48 queda pegado al final (sin relleno).
- Dos líneas: 68 de alto, relleno 10 arriba y abajo; acción y cerrar a la derecha del texto.
- Acción más larga ("longer action"): la acción pasa debajo del texto, alineada al final; 112 de
  alto (texto con relleno 14 arriba y 16 a los lados; fila de acción con 8 al inicio o 8 y 4 sin
  cerrar).
- Acción: botón de texto de 40 de alto, radio completo, relleno 10/12, Label Large en
  `Inverse Primary`; capa `Inverse Primary` al 8 % (hover) y 10 % (foco y presionado).
- Cerrar: área de 48 con un círculo de 40 e icono `close` de 24 en `Inverse On Surface`; capa
  `Inverse On Surface` al 8 % y 10 %.

## Tabs

Leído del kit el 2026-11-26 (página Tabs; conjunto `Tabs` 54563:40023 con Configuration Fixed o
Scrollable, Style Primary o Secondary y Layout Label only, Icon only o Label & icon; pestañas en
`Primary tabs/{Icon and label, Icon only, Label only}` y `Secondary tabs/{Label only, Icon and
label}` con Selected y State Enabled, Hovered, Focused, Pressed).

- Barra: fondo `Surface`, divisor inferior de 1 en `Outline Variant` a todo el ancho. Fixed:
  pestañas de igual ancho que llenan la barra (3 × 120 en 360). Scrollable: pestañas del ancho de
  su contenido, con 52 de margen al inicio en el kit.
- Pestaña: relleno 16 a los lados; etiqueta en Title Small.
- Primary:
  - Solo etiqueta: 48 de alto. Con icono y etiqueta: 64 de alto, icono de 24 arriba y etiqueta
    debajo (separación 2, relleno 10 arriba y 8 abajo). Solo icono: 48.
  - Indicador: 3 de alto, radio completo arriba y 0 abajo, `Primary`, del ancho del contenido
    (en el kit 20 sobre 24 de contenido: 2 de margen a cada lado), pegado abajo.
  - Seleccionada: etiqueta `Primary` (e icono, según Compose); sin seleccionar `On Surface Variant`.
  - Estados: capa `Primary` al 8 % (hover y presionado) y onda al 10 % en la seleccionada.
- Secondary:
  - 48 de alto; con icono, icono y etiqueta en línea (separación 8).
  - Indicador: 2 de alto, a todo el ancho de la pestaña, `Primary`, pegado abajo.
  - Seleccionada: etiqueta `On Surface`; sin seleccionar `On Surface Variant`.

## Top app bar

Leído del kit el 2026-11-26 (página App bars; conjunto `App bar` 58114:20565 con Configuration
Small, Small-centered, Small-image, Search, Medium y Large, y Elevation Flat u On-scroll; textos
en `.Building Blocks/App bar/Content/Text {Small,Medium,Large}` con Alignment Left o Centered).
También están `Bottom app bar` (reemplazado por la Docked toolbar en Expressive, ítem 22) y las
variantes XR (fuera del plan).

- Fondo: Flat sin relleno (la superficie de atrás); On-scroll (con contenido desplazado debajo)
  `Surface Container`.
- Small (y Small-centered, Small-image, Search): 64 de alto, relleno 8 arriba y abajo y 4 a los
  lados, separación 4. Icon button de inicio de 48 (Small standard), título y acciones al final
  (icon buttons de 48 o un avatar de 32 en un área de 48).
  - Título: Title Large `On Surface`; subtítulo opcional Label Medium `On Surface Variant`
    (bloque de 44 con los dos). Centered: el título centrado en la barra.
  - Small-image: una imagen (logo) de 40 de alto en lugar del título.
  - Search: una search bar de 56 de alto, radio 28, `Surface Container`, con el texto de ayuda en
    Body Large `On Surface Variant` (se arma con el Search, ítem 21).
- Medium: 112 de alto. Fila de iconos de 56 arriba (relleno 8 arriba, 4 a los lados) y debajo el
  título en Headline Medium con 16 a los lados, separación 8 y 12 abajo. Subtítulo opcional Label
  Large (separación 4).
- Large: 120 de alto. Igual que Medium con el título en Display Small; subtítulo opcional Title
  Medium (separación 8).
- Los títulos Medium y Large del kit son de una línea; los "flexible" de Expressive en Compose
  permiten más líneas y alto variable (ver Compose).

## Sheets

Leído del kit el 2026-11-26 (página Sheets; conjuntos `Bottom sheet` 51827:5859 con Modal True o
False y `Side Sheet` 53198:27851 con Type Modal o Standard y Show back).

- Bottom sheet:
  - Radio 28 arriba y 0 abajo, fondo `Surface Container Low`; 412 de ancho en el kit (a todo el
    ancho de la ventana compacta).
  - Cabecera de 36 con el asa de arrastre (drag handle): 32 × 4, radio completo, `Outline`,
    centrada, con 16 arriba y abajo.
  - Modal: sobre un scrim (`Scrim`; la opacidad, de Compose), sin elevación propia. Standard (no
    modal): elevación 3.
- Side sheet (320 × 700 en el kit):
  - Modal: radio 16, `Surface Container Low`. Standard: sin radio, `Surface`, con un divisor
    vertical de 1 en `Outline Variant` del lado del contenido.
  - Cabecera de 76: relleno 12 arriba, 12 al final, 16 abajo y 4 al inicio; botón de volver
    opcional (icon button standard angosto, 48), título en Title Large `On Surface Variant` (12 al
    inicio) y botón de cerrar (icon button standard, 48).
  - Contenido libre.
  - Acciones al pie: divisor horizontal de 1 en `Outline Variant` y una fila con relleno 12
    arriba, 24 a los lados y 20 abajo (del contenedor), separación 8, con un botón filled Small y
    uno outlined Small.

## Search

Leído del kit el 2026-11-26 (página Search; conjunto `Search bar` 52977:33813 con State Enabled,
Hovered o Pressed y Show avatar; los diseños de Expressive `Search full-screen layout` 59178:4963
y `Search docked layout` 59178:4992, con Configuration Input text o Supporting text; los
"baseline" anteriores no se usan).

- Search bar: 56 de alto, radio 28, `Surface Container High` (en la página de App bars, la barra
  dentro del app bar figura en `Surface Container`: conflicto a resolver con Compose). Relleno 4;
  icon button de inicio de 48 (por ejemplo volver o menú), el texto de ayuda en Body Large
  `On Surface Variant` con 20 a los lados, y al final uno o dos icon buttons de 48 o un avatar de
  30 (área de 50, relleno 8 al inicio y 12 al final). Hover: capa `On Surface` al 8 %.
- Docked (sugerencias pegadas a la barra): la barra y debajo, separadas por 2, una lista de
  sugerencias con fondo `Surface Container High` y radio 12, de elementos de lista de 64.
- Full-screen: contenedor con radio 16; la barra con 12 a los lados, y debajo (separación 2) la
  lista de sugerencias con radio 12, sin fondo propio.
- Escribiendo: el texto ingresado ocupa el lugar del texto de ayuda (Body Large); al final, el
  botón de borrar.

## Toolbars

Leído del kit el 2026-11-26 (página Toolbars; conjunto `Toolbar` 58467:8206 con Configuration
Docked o Floating, Orientation Horizontal o Vertical (vertical solo floating) y Color Standard o
Vibrant; botones en `Building Blocks/{Standard,Vibrant}/{Icon button, Icon button toggleable,
Button toggleable}` con sus estados; las variantes XR, fuera del plan).

- Floating: 64 de grosor, radio 32 (redonda), relleno 12 en el eje corto y 8 en el largo,
  separación 4 entre botones, elevación 3. Standard en `Surface Container`; Vibrant en
  `Primary Container`. Vertical: lo mismo girado (64 × alto).
- Docked: 64 de alto a todo el ancho, sin radio ni elevación, relleno 12 arriba y abajo y 16 a
  los lados, botones repartidos (separación mínima 8). Mismos colores que la floating.
- Icon button (48 de área, 40 visibles, radio completo, icono de 24): Standard `On Surface
  Variant`; Vibrant `On Primary Container`; deshabilitado `On Surface` al 38 %.
- Icon button seleccionable (toggle): sin seleccionar como el anterior (icono de contorno);
  seleccionado con fondo de 40: Standard `Secondary Container` e icono relleno `On Secondary
  Container`; Vibrant `Surface Container` e icono relleno `On Surface`.
- Button seleccionable (icono de 20 y etiqueta Label Large, 40 de alto, radio completo, relleno
  10/16, separación 8): sin seleccionar `Surface Container` con `On Surface Variant` (Standard);
  seleccionado `Secondary Container` con `On Secondary Container`.

## Scaffold de paneles

Leído del kit el 2026-11-28 (página Examples, que no tiene un componente de paneles: se midieron
los diseños web `Examples/Messaging-Web` 56615:46667, lista y detalle sin navegación,
`Examples/Detailed view-Web` 56615:47706 y `Examples/Library-Web` 56615:48317, un panel con
navigation rail, todos de 905 × 680 con una barra de navegador de 68 arriba; y el conjunto
`Examples/Layout grid` 56384:120). La lógica de cuántos paneles y de qué ancho es de Compose
(`docs/research/11-disposicion-adaptable-compose.md` § 2); el kit da la apariencia.

- Fondo de la ventana: `Surface`.
- Panel con superficie (el detalle, o el único panel junto al rail): `Surface Container Lowest`,
  radio 28 (`corner-extra-large`). Empieza 24 debajo del borde superior del área de la app y
  llega hasta el borde inferior de la ventana (en el kit el contenedor es más alto que lo visible:
  las esquinas de abajo quedan fuera, y el contenido se desplaza dentro del panel).
- Panel de lista (Messaging): **sin superficie propia**, sobre el `Surface` del fondo, 24 del
  borde de inicio y 24 arriba; los elementos de lista llevan su propio fondo `Surface`. Lista de
  313 de ancho en una ventana de 905 (el ancho preferido de Compose es 360; el kit lo achica al
  ejemplo).
- Separación entre paneles: 24 (de 337 a 361), igual que Compose.
- Margen del final: 15 a 19 según el ejemplo (≈ 16); con navigation rail, el panel empieza
  pegado al rail (sin separación) y deja ≈ 16 al final.
- La barra superior del panel va dentro de la superficie, como primer hijo (el small top app
  bar de 64 del kit, o el medium de 112 en Library), coherente con ADR-0024.
- `Layout grid` (la retícula de columnas anterior, no los paneles): compact 4 columnas, margen
  16, separación 16; medium 8 columnas, margen 32 (con rail: 32 del rail), separación 16;
  expanded 12 columnas, margen 24, separación 24 (con rail de 72: margen 32 y separación 12);
  large 12 columnas, margen 200, separación 24 (rail de 72); extra-large 12 columnas de 72
  centradas, separación 24 (rail de 80; expandido de 360). No se usa para los paneles: queda como
  referencia de márgenes.

Bottom sheet standard (no modal), de `BottomSheetScaffold` (`BottomSheetScaffold.kt` y
`SheetDefaults.kt`, `080d2b3e53`, 2026-07-24) con el kit de Sheets:

- Asomo (`SheetPeekHeight`) 56; ancho máximo (`SheetMaxWidth`) 640, centrado; radio 28 arriba
  (`CornerExtraLargeTop`), `Surface Container Low`, asa de 32 × 4. Al quedar oculto la forma pasa
  a sin radio (`DockedMinimizedContainerShape`).
- Estados: asomado (`PartiallyExpanded`, el inicial) y expandido (alto de su contenido, sin pasar
  el del scaffold); oculto solo si la app lo habilita (`skipHiddenState = true` por defecto).
  Sin scrim: el contenido de atrás sigue usable. El contenido del scaffold recibe un relleno
  inferior igual al asomo.
- Elevación: el kit dice 3 en el standard; Compose usa `DockedStandardContainerElevation` =
  Level 1 (y `BottomSheetDefaults.Elevation` = `DockedModalContainerElevation`, también Level 1).
  Conflicto ya anotado en `07-jetpack-compose.md` (Sheets); por ADR-0004 manda el kit (nivel 3).
- El scaffold de Compose también recibe `topBar` y `snackbarHost`.

## Time picker (entrada por teclado)

Leído el 2026-11-30 de la página Date & time pickers (`55141:14175`). El kit lo llama `Keyboard picker`
(`52949:28053`, variantes `Format=24 hour` y `Format=12 hour`); también trae el `Dial picker`
(`52949:27916`) y **no trae la rueda** (`Scroll` de Compose).

- Contenedor: 264 × 243 (24 h) o 328 × 243 (12 h), radio 28, `Surface Container High`, columna con
  separación 20, sin relleno propio (cada bloque lleva el suyo).
- Encabezado: relleno 24 arriba y a los lados; texto "Enter time" en Label Medium, `On Surface Variant`.
- Fila de hora y minuto: relleno 24 a los lados. Cada campo (`Direct Input (keyboard) input`,
  `52949:28121`) es una columna de 96 de ancho con separación 7: la caja de 96 × 72, radio 8, relleno
  9 y 16, y debajo la etiqueta ("Hour", "Minute") en Body Small, `On Surface Variant`.
  - Caja sin foco: `Surface Container Highest`, número en Display Medium (45) `On Surface`.
  - Caja con foco: `Primary Container`, borde de 2 `Primary`, número `On Primary Container`, cursor de
    2 × 42 en `Primary`.
  - Separador ":" de 24 × 72, 57 px (Display Large), `On Surface`.
- Selector de período (12 h, `Period Selector`, `52949:28132`): 52 × 80, radio 8, borde de 1
  `Outline`, dos mitades de 40 (AM arriba, PM abajo), Title Medium. Elegido: fondo `Tertiary Container`
  y texto `On Tertiary Container`; sin elegir: `On Surface Variant` sobre el contenedor. Capa de estado
  8 % al pasar el puntero y 10 % con foco (en `On Tertiary Container` sobre el elegido). Queda a 12 de
  los campos (328 − 48 de relleno − 216 de campos − 52). Existe también una versión horizontal
  (`Period Selector - Horizontal`, `52949:28175`) para el dial apaisado.
- Acciones: relleno 0, 24, 20, 12; a la izquierda un icon button estándar con `schedule` (cambia al
  dial), a la derecha "Cancel" y "OK", botones de texto Small, separación 8.

## Carousel

Leído el 2026-12-02 de la página Carousel (`55141:14172`): `Carousel` (`53912:27480`) con `Context` Mobile o Tablet y
`Layout` Multi-browse, Uncontained, Hero, Center-aligned hero y Multi-aspect ratio; `Carousel - Full screen`
(`54577:26060`, solo Mobile); y los bloques `Building blocks/General item` (`58973:3158`, 316 × 204) y
`Building blocks/Multi-ratio items/{16:9, 4:3, 1:1, 9:16, 3:4}` (de 362 a 116 de ancho, todos de 204 de alto).

- Ítem: radio 28 (`Corner/Extra-large`), fondo `Surface Container High` (donde no hay imagen), alto 205 en el móvil.
- Contenedor (móvil, 412 de ancho, alto 221): fila con relleno 8 arriba y abajo y 16 a los lados, separación 8 entre ítems.
- Multi-browse (móvil): tres ítems de 188, 120 y 56 (grande, mediano, chico). El chico de 56 es el ancho mínimo de un ítem
  en el kit.
- Uncontained: relleno 16 solo al inicio (0 al final); ítems de un mismo ancho (154) y el último cortado por el borde del
  contenedor (72 visibles), sin radio en el lado del corte.
- Hero: un ítem grande (316) y uno chico (56) al final.
- Center-aligned hero: chico (56), grande (252) y chico (56), centrado.
- Full screen: un ítem que llena la vista (412 × 892 dentro de un marco de radio 16), sin relleno.
- Multi-aspect ratio y la versión Tablet: no leídas en detalle (pedir si hacen falta).

## Date picker

Leído el 2026-12-02 de la página Date & time pickers (`55141:14175`): `Modal date picker` (`51954:18136`, tipos Day, Year
y Full-screen (range)), `Docked input date picker [desktop]` (`51954:18567`, Day, Month, Year), `Input date picker`
(`51954:18540`, Single input y Range), y los bloques `.Building Blocks/Local M3 calendar cell` (`51954:18817`),
`.Building Blocks/Year` (`51954:18918`) y `.Building Blocks/Menu button` (`51954:18957`).

- Modal (Day): 360 × 524, radio 28, `Surface Container High`, columna sin relleno.
  - Encabezado de 120 con relleno 16, 12, 12, 24 y separación 8, borde inferior `Outline Variant`: "Select date" en
    Label Large `On Surface Variant` y, 36 más abajo, la fecha elegida ("Mon, Aug 17") en Headline Large `On Surface`;
    a la derecha un icon button estándar (cambia a la entrada de texto).
  - Fila de selección de 56, relleno 4, 12, 4, 16: un "menu button" de 40 de alto, radio completo, relleno 10, 4, 10, 8,
    con el mes y año ("August 2025") en Label Large `On Surface Variant` y una flecha de 18; a la derecha dos icon
    buttons (mes anterior y siguiente).
  - Grilla de 288 con relleno 12 a los lados: fila de días de la semana de 48 (iniciales en Body Large `On Surface`)
    y semanas de 48; cada celda de 48 × 48 con un contenedor de 40 × 40.
- Celda del calendario: número en Body Large.
  - Elegida: contenedor `Primary` de radio completo, número `On Primary`.
  - Hoy: borde de 1 `Primary`, número `Primary`, sin relleno.
  - En medio de un rango: banda `Secondary Container` (40 de alto, que se extiende de celda a celda) y número
    `On Secondary Container`.
  - Estados Hover, Focused, Pressed y Disabled en el conjunto (no leídos en detalle).
- Alto del modal: 120 (encabezado) + 56 (fila de selección) + 288 (grilla) + 60 (acciones) = 524. **El marco de la grilla
  mide 288 pero su contenido mide 336** (fila de días + 6 semanas de 48; la sexta empieza en y = 288 y el marco no recorta):
  un descuido del kit. El alto real sale del contenido, 120 + 56 + 336 + 60 = 572 (revisado el 2026-12-03). La grilla tiene
  siempre **6 semanas** de 48 más la fila de días de la semana. Los días de otros meses son celdas `Type=Prev/Next`, con el
  número en Body Large `On Surface` al 38 % de opacidad; las vacías son `Type=Null`, sin número.
- Acciones: fila de 60, relleno 4, 12, 8, 12, separación 8; a la izquierda "Clear" y a la derecha "Cancel" y "OK",
  botones de texto Small en `Primary` (Label Large).
- Celda: hover capa `On Surface` 8 %, focus 10 % (con radio completo), deshabilitada al 38 % de opacidad.
- Iconos: `edit` en el encabezado (pasar a la entrada de texto), `today` para volver al calendario (en la entrada),
  `arrow_drop_down` (18) en el botón de mes y año, `chevron_backward`/`chevron_forward` para el mes. No se leyó si la
  flecha gira con la vista de años abierta.
- La fecha del encabezado es `On Surface` en el kit (Compose usa `OnSurfaceVariant`).
- Vista de años (modal, Type=Year): contenedor de 280 de alto; filas de 312 con separación 8 y tres años por fila; cada
  año ocupa 52 de alto y, elegido, es una píldora `Primary` de 72 × 36 con el año en Title Medium `On Primary`; sin elegir,
  el año va en Body Large `On Surface Variant`. Las
  acciones llevan un borde superior `Outline Variant` en esta vista.
- Entrada de texto (`Input date picker`, Single input): 328 × 278, radio 28, `Surface Container High`; encabezado de 128
  (relleno 16, 12, 8, 24, separación 36) con "Select date" y "Enter date" en Headline Large `On Surface`, y un icon
  button ancho (52 × 40) con `today`; bloque del campo con relleno 18, 24, 16, 24: un `TextField` delineado de
  280 × 56 con la etiqueta "Date" y el formato como placeholder ("mm/dd/yyyy", Body Large); acciones como el modal.
- El rango a pantalla completa no se leyó en detalle: pedir si hace falta.

### Docked input date picker [desktop]

Leído el 2026-12-06 (`51954:18567`; variantes Type=Day `51954:18568`, Type=Month `51954:18648` y Type=Year `51954:18662`).
Un campo de fecha con el calendario pegado debajo, para escritorio.

- **Campo:** `Text field` delineado de 312 × 56 (estado Focused: borde de 3 en `Primary`), con la etiqueta "Date" (Body
  Small `Primary`), el texto en Body Large `On Surface` ("08/17/2025"), el formato como texto de ayuda ("MM/DD/YYYY", Body
  Small `On Surface Variant`, bloque de 20 con relleno 4, 16, 0, 16) y un icono final: `Icon button - standard` de 48
  (visible 40) con `calendar_today`; en la captura está presionado (capa `On Surface Variant` al 8 % y forma de 8).
- **Tarjeta:** 360 de ancho, radio 16, `Surface Container High`, **sin elevación**; arranca 7 debajo del texto de ayuda
  (campo en y 8, tarjeta en y 91). Alto 460 en Day y 428 en Month y Year.
- **Fila de selección (Day):** 64 de alto. Dos selectores de 48 de alto: el del mes (160: icon button estándar de 48 con
  `chevron_left`, un "menu button" de 64 × 40 y otro icon button con `chevron_right`) al inicio, y el del año (167, igual)
  al final. El menu button: radio completo, relleno 10, 4, 10, 8, separación 8, el texto en Label Large `On Surface
  Variant` ("Aug", "2025") y `arrow_drop_down` de 18.
- **Grilla (Day):** como la del modal: relleno 0, 12, 4, 12; fila de días de la semana de 48 y semanas de 48 (336 de
  ancho, celdas de 48). Seis semanas (alto 340). Los días de los meses vecinos en gris (como el modal; matekit los deja
  vacíos, decisión del autor del ADR-0052).
- **Acciones:** 56 de alto, relleno 4, 12, 4, 12, separación 8: Cancel y OK, botones de texto Small (también hay un
  Clear oculto).
- **Vista de meses (Type=Month) y de años (Type=Year):** la misma tarjeta; la fila de selección (64, relleno 0, 54, 0,
  48) lleva un borde inferior de 1 `Outline Variant` y muestra solo el menu button activo ("Aug ▾" en meses, "2025 ▾" en
  años); el otro queda como texto al 38 % de opacidad. Debajo, 8 de separación y una lista de 336 de alto que se desplaza
  (con barra de desplazamiento), con relleno inferior de 20 en la tarjeta. Cada ítem es un `List item` de una línea de 48
  (relleno 4, 16, separación 16): un lugar de 24 al inicio y el texto en Body Large `On Surface` ("August", "2025"). El
  elegido lleva `check` de 24 en ese lugar y la capa `On Surface` al 8 % de fondo (en la vista de años, el actual es el
  primero de la lista: 2025, 2026, …).
- Compose no tiene un date picker docked (`DatePicker.kt` solo trae los modos de calendario y de entrada, y la vista de
  años es una grilla, no una lista); en la web es un patrón de escritorio del kit.

## Diferencias con la especificación a revisar

- El indicador con foco del campo de texto mide 3 en el kit. Confirmar en m3.material.io.
- Icono del checkbox en error con `On Primary`.
- Color de la etiqueta seleccionada en la barra de navegación (`Secondary` frente a
  `On Secondary Container`).

## Avatar

Página Avatars (`55595:3788`), leída el 2026-12-25. Trae un solo componente, `Generic avatar` (`50731:13725`), sin
descripción, y 30 ilustraciones de 120 × 120 (`3D Avatars / 1` a `30`), que son contenido de ejemplo.

- Propiedades: `Style` (`Avatar`, `Monogram`, `Check`) y `Letter` (texto, "A"). No hay propiedad de tamaño, foto, estado,
  ni grupo de avatares.
- Las tres: círculo de 40 en Primary Container, contenido en On Primary Container.
  - `Avatar`: silueta de persona de 28,2 × 25,6 (x 5,9; y 10), recortada por el círculo.
  - `Monogram`: una letra de 16/24 con tracking 0,1, centrada. Son los valores de Title Medium; el nombre del estilo y el
    peso no se leyeron.
  - `Check`: icono `check_24px` en (8, 8), medido 24,2. Es la marca de elegido.
- Otras medidas de avatar del kit, ya en este archivo: 24 en el input chip, 30 en la búsqueda, 32 en la app bar, 40 en la
  lista y la card.
- Compose y `@material/web` no tienen un componente Avatar. Compose da el tamaño por lugar, en tokens
  (leídos el 2026-12-25), iguales a los del kit: `InputChipTokens.AvatarSize` 24, `SearchBarTokens.AvatarSize` 30,
  `AppBarTokens.AvatarSize` 32 y `ListTokens.ItemLeadingAvatarSize` 40 (círculo, Primary Container, Title Medium).
  Sus ejemplos: Reply usa 40, y 32 en la barra de búsqueda y la app bar; Jetchat, 42.

## Badge y Utilities

Leídas el 2026-12-25. Confirman lo que matekit ya tiene; ningún cambio.

- **Badge** (`51592:4768`, `Size` Large y Small): pequeña de 6 × 6, sin contenido, que hasta ahora salía solo de Compose;
  grande de 16 de alto y 16 de ancho mínimo, relleno 0, 4, Label Small. Las dos en `Error` con radio completo; el texto en
  `On Error`. La descripción la ubica en el borde final del icono, dentro de otro componente.
- **Focus indicator** (`58683:23015`): borde de 3 en `Secondary`, por fuera. Sobre un cuadrado de 100 con radio 2: no muestra
  separación, así que los 2 de `FocusRing` siguen siendo los de `@material/web`.
- **Scrim** (`55412:16960`): `Scrim` al 32 %, la opacidad que se había tomado de Compose.
- El resto son piezas para maquetas: un hueco reemplazable, barra de estado, barra de gestos, teclado y marco de teléfono.

## List: deslizar

`List Item - Swipe` (`59106:13321`) y `Building blocks/Reveal element` (`59106:13386`), leídos el 2026-12-25. Fila de
ejemplo de 280 × 52.

- Cuatro estados: Default, Initiate reveal, Revealed y Swipe Action. La fila se corre hacia el inicio y los botones aparecen
  al final, separados 2 entre sí y de la fila.
- **Initiate reveal:** cada botón es una barra de 8 de ancho, del alto de la fila, redondeada.
- **Revealed:** de uno a tres botones de 48 de ancho (52 si es uno solo) y el alto de la fila, redondos del todo, icono de 24.
  El último, pegado al borde, en `Primary`; los demás, en `Secondary Container`.
- **Swipe Action:** el principal crece a 120 y los demás vuelven a barras de 8.
- La fila conserva su fondo `Surface` y su radio de 4. No hay deslizamiento desde el inicio.
- Compose, `RevealListTokens`: los mismos colores (iconos en `On Primary` y `On Secondary Container`).
