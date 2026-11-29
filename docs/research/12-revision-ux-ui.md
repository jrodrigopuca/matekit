# Revisión de UX/UI: experiencia de quien usa la librería y de quien usa la app

Escrita el 2026-11-28, antes de dar por cerrado el conjunto de componentes. Es una revisión
heurística: leí el código público (`src/index.ts`, los tipos y el JSDoc de cada componente), los ADR,
el plan y `docs/diagnostics.md`, y recorrí el playground (`http://localhost:5175`) en Chrome con
Playwright: capturas a 320, 700, 900 y 1300 px, tema claro y oscuro, contraste alto, RTL, movimiento
reducido, y apertura y cierre de Menu, SplitButton, FabMenu, Dialog y sheets con el mouse y con
Escape. No reemplaza ver a alguien usar una app hecha con matekit.

Las capturas citadas están en
`/private/tmp/claude-501/-Users-juan-Developer/3f57739d-a813-4abf-8797-0d70eb6c902a/scratchpad/ux-review/`
(carpeta temporal: se pueden borrar al reiniciar; cada hallazgo dice también la página `#id` para
repetirlo).

## Veredicto

**Sí, la experiencia es coherente y sólida, y lo es más para quien usa la app que para quien
programa con la librería.** Para el usuario final, los componentes se sienten de una sola familia:
mismas formas y radios por tamaño, capas de estado y anillo de foco iguales en todos, áreas táctiles
de 48 resueltas en los tamaños chicos, foco que vuelve al disparador al cerrar cualquier capa, RTL
correcto incluso en las capas ancladas, y el movimiento reducido quita los desplazamientos y deja
los fundidos. No encontré nada que bloquee una tarea.

Lo más débil está en dos lugares:

1. **Cobertura:** falta un **Select** (el menú desplegable expuesto de Material) y no está en el
   plan. Es lo único que haría falta en casi cualquier formulario, y el propio ejemplo del playground
   lo resuelve con un botón y un Menu, con costos para el usuario y para quien programa.
2. **Quien programa:** la API es consistente por familias, pero las familias no se conocen entre sí.
   `variant` quiere decir estilo, color o ubicación según el componente; abrir y cerrar se escribe de
   dos maneras; el destino actual se llama `active` en un lado y `current` en otro; y el JSDoc, que
   es la documentación que ve quien usa la librería en su editor, está en español mientras los
   diagnósticos y los textos están en inglés.

Nada de lo anterior es caro de arreglar hoy; después de publicar, los nombres de props sí lo son.
Por eso recomiendo resolver los hallazgos de API (D1 a D3) antes de declarar el conjunto cerrado.

## Hallazgos

Severidad: **alto** (deja una tarea común sin resolver o la vuelve propensa a errores),
**medio** (confunde o hace equivocarse), **bajo** (detalle).

### Transversal

#### T1. Falta un Select, y no está en el plan (alto)

- **Qué:** no hay un campo para elegir una opción de una lista cerrada (en Material, el "exposed
  dropdown menu"; en `@material/web`, `md-filled-select` / `md-outlined-select`). Busqué "select",
  "dropdown" y "exposed" en `docs/plan/`, `docs/adr/` y `docs/research/04-componentes.md`: no
  aparece. Los pickers de fecha y hora y el Carousel sí están planeados (ítems 28 y 29).
- **Dónde:** `#examples`, campo "Asunto" (`playground/pages/ExamplesPage.tsx`, líneas 98 a 117):
  un `Button variant="outlined"` con `ArrowDropDownIcon` dentro de un `Menu`, cada opción un
  `MenuItem type="radio"` con el `CheckIcon` puesto a mano, y la etiqueta "Asunto" atada como
  `aria-describedby`. Captura: `examples-1300.png`, `examples-320.png`.
- **Por qué importa:**
  - *Usuario:* el "campo" no se ve como los TextField que lo rodean (es un botón píldora entre campos
    rectangulares), no tiene texto de ayuda ni estado de error, y un lector de pantalla oye
    "Consulta, botón" con "Asunto" como descripción en vez de "Asunto, Consulta".
  - *Quien programa:* el valor no viaja en el `<form>` (no hay `name`), no hay `required` ni
    validación nativa, y cada app va a reinventar el mismo patrón con detalles distintos. Es el
    primer componente que un formulario real pide después de TextField y Checkbox.
- **Recomendación:** sumar `Select` al plan antes de los pickers (riesgo menor, uso mucho mayor).
  Forma sugerida, coherente con lo que ya existe: la caja de `TextField` (filled y outlined, con
  `TextFieldLabel`, texto de ayuda y `error`) como disparador con rol `combobox` de solo lectura
  (patrón "select-only combobox" de APG), el `MenuContent` actual como lista (`listbox`, ya tiene
  teclado, posicionamiento y forma), `value`/`defaultValue`/`onValueChange(value, event)` como
  `RadioGroup`, y un `<input type="hidden" name>` para que viaje en el formulario. Es el mismo
  reparto de partes que ya usan Search y TextField, así que no pide decisiones nuevas de API.

### Usuario final

#### U1. El Dialog describe por defecto todo su contenido (medio)

- **Qué:** `Dialog` pone `aria-describedby` apuntando a `DialogContent` siempre que exista
  (`src/organisms/Dialog/Dialog.tsx`, líneas 140 a 152). Con un texto corto está bien; con una lista
  o un formulario, el lector de pantalla lee todo el contenido al abrir.
- **Dónde:** `#dialog`, casos "Lista larga con scroll" y "Formulario": el playground tiene que pasar
  `aria-describedby=""` para evitarlo (`playground/pages/DialogPage.tsx`, líneas 116 y 140). Lo mismo
  vale para quien no lea el JSDoc.
- **Por qué importa:** el usuario de lector de pantalla oye una lista entera antes de poder hacer
  nada. El defecto correcto depende del contenido, y hoy el seguro es el que hay que recordar.
- **Recomendación:** describir solo cuando `DialogContent` es texto (por ejemplo, una prop
  `describe` en `DialogContent` que por defecto sea `true` solo si sus hijos son texto o párrafos),
  o invertir el defecto: no describir y que `DialogContent describes` lo active. Lo mismo para
  `BottomSheet` y `SideSheet` si hacen igual. Y sumar un aviso en desarrollo cuando el `<dialog>`
  queda sin nombre (sin `DialogHeadline`, `aria-label` ni `aria-labelledby`), como ya hace
  `MK_TAB_UNNAMED` con las pestañas: hoy queda sin nombre en silencio.

#### U2. Tabs fijas que no entran se vuelven ilegibles sin aviso (bajo)

- **Qué:** seis pestañas `fixed` en 320 px se recortan a "I…", "F…", "B…" (el nombre accesible sí
  queda completo).
- **Dónde:** `#tabs`, "Fixed en un ancho chico". Captura: `tabs.png`.
- **Por qué importa:** quien ve la pantalla no puede leer ninguna pestaña. El playground lo explica
  como lo que no hay que hacer, pero en una app nadie lo explica.
- **Recomendación:** un aviso en desarrollo cuando un `TabList layout="fixed"` recorta etiquetas
  (medible con `scrollWidth > clientWidth` en la etiqueta), con el `Fix:` "use layout=\"scrollable\"".
  Alternativa sin JavaScript: que `fixed` pase a desplazarse si no entra, como hace Compose con
  `PrimaryScrollableTabRow`; eso ya sería una decisión de comportamiento para el autor.

#### U3. El ejemplo mezcla campos outlined y filled en el mismo formulario (bajo, playground)

- **Qué:** "Nombre" y "Correo" son outlined y "Mensaje" es filled.
- **Dónde:** `#examples` (`playground/pages/ExamplesPage.tsx`, línea 119). Captura: `examples-1300.png`.
- **Por qué importa:** es la única pantalla armada de la librería y quien la copie va a copiar la
  mezcla. Material pide un solo estilo de campo por formulario: la mezcla hace que "Mensaje" parezca
  de otra jerarquía.
- **Recomendación:** el mismo `variant` en los tres campos del ejemplo.

### Quien programa con la librería

#### D1. `variant` significa cosas distintas según el componente (medio)

- **Qué:** la misma prop elige estilo, color o ubicación:

  | Componente | `variant` | Qué elige |
  |---|---|---|
  | Button, IconButton, Card, Chips, TextField, List, ButtonGroup | `filled`, `outlined`, `elevated`, … | estilo |
  | Fab | `primary-container` … `tertiary` | color (6) |
  | FabMenu | `primary`, `secondary`, `tertiary` | familia de color (3) |
  | Menu | `standard`, `vibrant` | esquema de color |
  | Toolbar | `docked`, `floating` (y el color va en **`color`**: `standard`, `vibrant`) | ubicación |
  | NavigationRail | `docked`, `floating` | ubicación |
  | Tabs | `primary`, `secondary` | tipo |

- **Dónde:** `src/molecules/Fab/Fab.tsx:39`, `src/organisms/FabMenu/FabMenu.tsx:39`,
  `src/organisms/Menu/Menu.tsx:263`, `src/organisms/Toolbar/Toolbar.tsx:32-34`.
- **Por qué importa:** el caso que más confunde es real: `<Fab variant="primary">` dibuja el FAB en
  `primary` (el tono fuerte), y `<FabMenu variant="primary">` dibuja el FAB cerrado en
  `primary-container` (el claro; captura `fab-menu.png`). La misma palabra da otro color en dos
  componentes que van juntos. Y "vibrant" se pide con `variant` en el Menu y con `color` en la
  Toolbar.
- **Recomendación:** una regla y aplicarla: `variant` = estilo o ubicación (como lo nombra Material),
  `color` = rol de color. Concretamente: `Fab color="primary-container"`, `FabMenu color="primary"`
  (y documentar que es la familia, o mejor alinear sus valores con los del Fab), `Menu color="vibrant"`,
  y la Toolbar queda como está. Es un cambio de nombres que hoy no rompe a nadie.

#### D2. Abrir y cerrar se escribe de dos maneras, sin una regla escrita (medio)

- **Qué:** las capas ancladas (Menu, Tooltip, RichTooltip, SplitButton, FabMenu) usan
  `open`/`defaultOpen`/`onOpenChange(open)`; las superficies modales (Dialog, BottomSheet, SideSheet,
  ModalNavigationRail) usan `open` controlado y `onClose()` sin `defaultOpen`. Además,
  `BottomSheet` usa `state`/`defaultState`/`onStateChange(state, reason)` y `ToolbarLayout`
  `expanded`/`defaultExpanded`/`onExpandedChange(expanded, reason)`.
- **Dónde:** `src/organisms/Menu/Menu.tsx:127`, `src/organisms/Tooltip/tooltip-behavior.ts:69`,
  `src/organisms/Dialog/Dialog.tsx:42-51`, `src/organisms/BottomSheet/BottomSheet.tsx`. Los ADR
  0025 y 0029 copian el `open`/`onClose` del Dialog, pero ninguno explica por qué no es
  `onOpenChange`.
- **Por qué importa:** quien aprendió el Menu escribe `<Dialog onOpenChange>` y no funciona (y como
  `DialogProps` extiende los atributos de `<dialog>`, el error de tipos no lo guía a `onClose`).
  Además, `onClose()` no dice por qué se pidió cerrar (Escape, scrim, arrastre), mientras que
  `onStateChange` y `onExpandedChange` sí traen `reason`: no se puede, por ejemplo, confirmar antes
  de perder un formulario solo cuando el cierre fue por el scrim.
- **Recomendación:** si la división es intencional (las modales no tienen disparador propio, por eso
  no tienen `defaultOpen`), escribirla como regla en `CLAUDE.md` y en el JSDoc de `Dialog`. Y, aun
  así, pasar `reason` a `onClose(reason)` (`'escape' | 'scrim' | 'drag' | 'close-button' |
  'browser'`), que es compatible hacia atrás y empareja con `onStateChange`. Más ambicioso: aceptar
  `onOpenChange(false, reason)` en las modales como sinónimo, para que haya una sola forma de
  escribirlo en toda la librería.

#### D3. El JSDoc, que es lo que se ve en el editor, está en español (medio, según el público)

- **Qué:** `CLAUDE.md` pide comentarios en español, y eso incluye el JSDoc público (por ejemplo,
  `DialogProps.open`: "Abierto (modal) o cerrado. El diálogo es controlado…"). El ADR-0028 ya decidió
  que lo que sale hacia quien usa la librería (diagnósticos, textos por defecto) va en inglés.
- **Por qué importa:** no hay sitio de documentación todavía; hoy el JSDoc **es** la documentación.
  Un desarrollador que no lee español ve los mensajes de error en inglés y la ayuda del editor en
  español. El razonamiento del ADR-0028 aplica igual al JSDoc: es salida de la librería.
- **Recomendación:** si el paquete apunta a un público internacional (el nombre `@matekit/react` y
  los textos en inglés sugieren que sí), JSDoc de lo exportado en inglés y comentarios internos en
  español. Es la decisión que más trabajo mecánico cuesta, así que conviene tomarla antes de que
  crezca. Si el público es hispanohablante, dejarlo escrito en el ADR-0028 para que no parezca un
  descuido.

#### D4. Destino actual: `active` en la navegación, `current` en la lista (bajo)

- **Qué:** `NavigationBarItem`, `NavigationRailItem`, `NavigationSuiteItem` y `TabLink` usan
  `active` (`src/internal/navigation-item.tsx:25`, `src/organisms/Tabs/TabLink.tsx:23`);
  `ListItemAction` usa `current` (`src/organisms/List/List.tsx:220`). Los dos ponen
  `aria-current="page"`. `PaneScaffold` usa `current` para otra cosa (el panel visible).
- **Por qué importa:** en una app con navegación en la barra y en una lista (el menú del propio
  playground es una `List` con `current`), quien programa escribe las dos y tiene que recordar cuál
  va en cada una.
- **Recomendación:** un solo nombre para "este es el destino actual". `current` dice mejor lo que
  pasa (`aria-current`) y no choca con el `:active` de CSS; `PaneScaffold` podría usar `pane` o
  `visiblePane` para liberar la palabra.

#### D5. Lo que la librería no avisa (bajo)

- **Qué:** hay 12 diagnósticos, buenos y con `Fix:` concreto, pero varios usos que funcionan mal en
  silencio no avisan: Dialog o sheet sin nombre (U1), `TextField` sin `TextFieldLabel` (el `<input>`
  queda sin nombre), `TabList fixed` que recorta (U2), `Search` dentro de un `Menu` u otras
  combinaciones de capas.
- **Por qué importa:** los avisos de matekit son de lo mejor que tiene para quien programa (formato
  fijo, código estable, catálogo). Extenderlos a los errores de accesibilidad más comunes los
  convierte en la guía que hoy falta por no haber documentación.
- **Recomendación:** priorizar `MK_DIALOG_UNNAMED` (o un `MK_UNNAMED` general por causa, como pide
  el ADR-0028) para Dialog, BottomSheet, SideSheet y TextField.

#### D6. PaneScaffold mide su contenedor y NavigationSuite la ventana (bajo, ya documentado)

- **Qué:** en `#pane-scaffold` a 900 px, el rail aparece (lo decide la ventana) pero hay un solo
  panel (el recuadro mide unos 570). Captura: `pane-900.png`; a 1300, dos paneles (`pane-1300.png`).
- **Por qué importa:** es la decisión correcta (ADR-0029 y 0030) y en una app a pantalla completa
  coinciden. Pero quien meta el scaffold en un layout con barra lateral propia va a ver "un panel con
  rail" y no va a saber por qué.
- **Recomendación:** que el JSDoc de `PaneScaffold` lo diga en la primera línea ("cuenta paneles por
  su propio ancho, no por la ventana"), con el ejemplo del recuadro del playground.

#### Detalles menores

- `Search` llama a `onValueChange(value)` sin el evento, cuando `RadioGroup`, `Slider`, `ChipGroup`,
  `ButtonGroup` y `Tabs` lo pasan como segundo argumento (`src/organisms/Search/Search.tsx`).
- `FabMenu` y `Fab` usan `size` `sm`/`md`/`lg` (56/80/96) mientras Button, IconButton, Slider y
  SplitButton usan `xs`…`xl` con otras alturas: un `sm` de FAB mide lo que un `md` de botón. Viene de
  los nombres de Material y no lo cambiaría, pero el JSDoc de `FabSize` ya lo aclara y conviene
  repetirlo en `FabMenuTrigger`.

## Fidelidad a Material 3 Expressive

No encontré nada que un diseñador vea como "no es Expressive". Lo que miré a propósito porque podía
parecer inconsistente resultó fiel al kit y a Compose:

- **Seleccionado en cada familia:** chips en `secondary-container` con marca, ButtonGroup connected
  en `secondary` (redondo entero al elegir), NavigationBar y List con píldora `secondary-container`,
  Tabs con el indicador `primary`, y el Menu con el elegido en `tertiary-container` (rosado). Se ven
  distintos entre sí (capturas `chips.png`, `button-group.png`, `navigation-bar.png`, `tabs.png`,
  `menu-selected.png`), pero es lo que define Material para cada uno; no lo cambiaría.
- **Menús en tres lugares:** Menu, SplitButton y FabMenu abren con el mouse y el teclado igual, el
  foco va al primer elemento sin anillo cuando se abre con el mouse, y Escape devuelve el foco al
  disparador en los tres (comprobado: "Más opciones", "Más opciones de envío", "Crear"). El FabMenu
  cambia de forma (columna de píldoras sobre el FAB que se vuelve "cerrar") porque así lo define
  Expressive (`int-menu-open.png`, `int-split-open.png`, `int-fabmenu-open.png`).
- **Superficies modales:** Dialog, bottom sheet y side sheet comparten scrim, foco inicial, Escape y
  devolución del foco (base común `useModalDialog`); el foco visible después de Escape aparece porque
  la última interacción fue de teclado, que es lo correcto. En tema oscuro el scrim casi no se nota
  (`sheet-short-dark.png`): es el mismo negro al 32 % de Material sobre una superficie oscura, no un
  error.
- **NavigationSuite sin rail expandido a 1300+:** sigue a Compose (ADR-0029). No lo discuto sin una
  fuente que diga otra cosa.

## Lo que revisé y está bien

- Formas, radios por tamaño y cambio de forma al presionar en Button, IconButton, SplitButton y
  ButtonGroup: una sola escala, se ve como familia (`split-button.png`, `button-group.png`).
- Contraste alto en claro y oscuro (`button-hc-dark.png`, `toolbar-hc.png`), con seleccionado y no
  seleccionado distinguibles también por el icono relleno.
- RTL en SplitButton y FabMenu abiertos: la capa se alinea al borde correcto
  (`rtl-fab-menu-open.png`).
- Movimiento reducido: con `prefers-reduced-motion`, los resortes espaciales pasan a 0 ms y los de
  efectos se mantienen (150 ms): sin desplazamientos, con fundidos.
- 320 px sin desborde horizontal en `#examples` y `#pane-scaffold`; la List reacomoda el texto de
  final debajo del de apoyo (`examples-320.png`, `pane-320.png`).
- Áreas táctiles de 48 en los tamaños chicos de Button, IconButton, Chip, Checkbox y RadioButton
  (leído en el CSS), y la barra de navegación no baja de 24 (ADR-0029).
- Cobertura automática: los organismos nuevos (ButtonGroup, SplitButton, FabMenu, PaneScaffold,
  NavigationSuite) están en las pruebas de alto contraste, axe y contraste.
- API por composición: los nombres planos (`DialogHeadline`, `MenuItemLeading`) son predecibles, el
  error `MK_PART_OUTSIDE_PARENT` dice exactamente qué envolver, y `value`/`defaultValue`/
  `onValueChange` es igual en RadioGroup, Slider, ChipGroup, ButtonGroup, Tabs y Search.
- Textos por defecto: todos cambiables por prop y reunidos en `defaultStrings`; el playground los
  pasa en español como lo haría una app.

## Lo que no pude comprobar

- Firefox y WebKit a ojo: recorrí solo Chrome (las pruebas automáticas sí corren en los tres).
- Modo de colores forzados de Windows a ojo: me apoyé en que los componentes están en
  `forced-colors.test.tsx`.
- Lectores de pantalla y dispositivos reales (fuera de alcance; ítem 24a del plan).
- La sensación del movimiento en tiempo real: vi capturas fijas, no las animaciones.
- Arrastre táctil de sheets y rail modal.
- Rendimiento con listas largas e hidratación desde el servidor.
- Cómo se descubre la librería sin el playground: no hay sitio de documentación ni README de uso
  para evaluar, y eso en sí es parte de D3.
