# Playground como documentación: plantilla, navegación y plan (P1)

Escrito el 2026-11-29 por el agente ux-ui, para el ítem P1 del plan (`docs/plan/README.md` § "Playground
como documentación"). Parte de lo ya decidido con el autor ese día: el playground es el borrador del sitio
de documentación, **en inglés**; las tablas de props se **generan de las declaraciones** (`.d.ts`); los
ejemplos viven en archivos propios y se muestran con su código (`?raw`); **sin dependencias nuevas** (ni
MDX ni un framework de documentación); y las páginas siguen siendo el banco de pruebas manual, con las
matrices de estados y las URL `#id` sin cambios.

Objetivo del autor: "que sea más cómodo de recorrer" y "usarlo como documentación".

**Maquetas** (se conservan, son parte de la especificación):
[`data/playground-mockups/index.html`](data/playground-mockups/index.html), una maqueta navegable en HTML y
CSS sin dependencias (abrir el archivo en el navegador; páginas `#start`, `#button`, `#select`, `#dialog` y
`#localization`; `?dark`, `?nav`, `?search` y `?sheet` fijan un estado para capturas). Usa los roles de
color de `src/tokens/color.css` con `light-dark()`; los componentes de las vistas previas son dibujos
aproximados, no matekit: lo que decide es la estructura, no el aspecto de cada componente. Capturas en la
misma carpeta (citadas abajo). Comprobado con Playwright en Chrome: sin desborde horizontal a 320, 700,
1000 y 1440 px en las cinco páginas, sin errores de JavaScript.

## Qué hay hoy y qué falta

Recorrí `#button`, `#select`, `#dialog`, `#text-field` y `#card` a 1300 y 390 px, claro y oscuro, y leí
`App.tsx`, `PageNav.tsx` y las páginas. Capturas del estado actual (temporales) en
`/private/tmp/claude-501/-Users-juan-Developer/3f57739d-a813-4abf-8797-0d70eb6c902a/scratchpad/docs-design/now-*.png`.

Lo que ya sirve y se conserva: el panel lateral con `List` y el rail modal en pantallas chicas (ADR-0029),
el enrutado por hash con atrás y adelante, el enlace de salto, las matrices de estados (`.pg-grid`) y las
URL con parámetros (`#dialog?open=basic`).

Lo que falta para que sea documentación:

1. **La página no dice qué es.** Ninguna página tiene título (`<h1>`) ni descripción: arranca en
   "Interactivo". Quien llega por un enlace no sabe en qué página está salvo por el panel.
2. **No hay API.** Las props están solo en el editor (JSDoc). Nada dice qué partes existen ni cuáles son
   obligatorias.
3. **El código que se ve no es el que corre.** Solo 8 de 37 páginas muestran código, y es una cadena
   armada a mano (`ButtonPage` concatena `variant="…"`): no se puede copiar un ejemplo completo.
4. **Lo que importa está en los `pg-hint`** (101 párrafos de ayuda): teclado, decisiones y trampas
   ("Escape o un clic en el fondo llaman a `onClose(reason)`…") mezclados con instrucciones de prueba
   ("Probá el teclado…"). Para documentación hacen falta separados.
5. **Estilos de campo mezclados en el mismo armazón:** los controles de las páginas son `<select>` y
   casillas nativas al lado de los campos de Material (`now-select-1300-light.png`). Es lo que la revisión
   12 notó en otro lugar (U3).
6. **Grupos por capa** (átomos, moléculas, organismos): útiles para quien mantiene la librería, opacos
   para quien busca "algo para elegir una opción". La cabecera ocupa 170 px a 390 px de ancho con cuatro
   selectores antes del contenido (`now-button-390-light.png`).
7. Textos de las páginas en español y textos de los componentes en español (`strings-es.ts`), mientras el
   sitio pasa a inglés.

## Decisiones

### D1. Dos plantillas: página de componente y página de guía

La de **componente** fija el orden de las secciones; la página solo llena lo que tiene, y lo que no tiene
(sin textos por defecto, sin avisos) **no aparece**: nunca una sección vacía. La de **guía** (Introduction,
Theming, Localization, Server Components, Tokens, Layout, Shapes, Icons) es título, entrada y secciones
libres con los mismos bloques (ejemplo, tabla, nota).

Motivo: con 37 páginas, la consistencia la tiene que dar el código, no la disciplina. Si el orden lo fija
`<ComponentPage>`, una página nueva no lo puede romper y quien lee aprende dónde está cada cosa una sola vez.

### D2. Orden de la página de componente

Del uso a la referencia: primero lo que hace falta para usarlo, después lo que hace falta para usarlo
bien, al final el banco de pruebas. Cada sección con su ancla (D6).

| # | Sección (inglés) | Qué lleva | De dónde sale |
|---|---|---|---|
| 0 | Encabezado | Grupo (overline), `<h1>` con el nombre, una o dos frases, insignias (capa: Atom, Molecule, Organism; **Universal** o **Client**), enlaces (Material 3 spec, Source) y la línea de `import` con botón de copiar | Resumen: primera oración del JSDoc del componente principal, que la página puede reemplazar. Universal o Client: si el archivo tiene `'use client'`. Import: las partes de la página |
| 1 | Overview (sin título) | Un ejemplo representativo con el código **abierto** | Archivo de ejemplo |
| 2 | When to use | Dos columnas: "Use it for" y "Use something else" con enlaces a los componentes vecinos | A mano, 2 a 4 líneas por columna |
| 3 | Anatomy | Árbol de partes (composición plana, ADR-0002) con las necesarias resaltadas, qué elemento dibuja cada una y una nota de reglas ("order does not matter", "outside its parent throws `MK_PART_OUTSIDE_PARENT`") | Las partes salen de los datos de API; la marca de necesaria y la nota, a mano. Solo en componentes con partes |
| 4 | Examples | Un `<h3>` por caso (variantes, tamaños, toggle, como enlace, controlado, en un formulario, error…), cada uno con una frase y su bloque de ejemplo, el código cerrado | Archivos de ejemplo |
| 5 | Try it | Los controles de props de hoy ("Interactivo") con la vista y el código generado, rotulado "Generated from the controls" | La página (lo que hoy es la sección Interactivo) |
| 6 | API | Una subsección por parte (D7) y, si las hay, las variables CSS públicas | Generado |
| 7 | Default strings | Tabla prop → texto por defecto, y una línea que lleva a Localization | `defaultStrings` en tiempo de ejecución |
| 8 | Accessibility | Tabla de teclado (tecla → acción; con dos columnas "Closed/Open" cuando cambia, como en el Select), rol y patrón APG, nombre accesible, foco, movimiento reducido, alto contraste | A mano (datos estructurados en la página) |
| 9 | Diagnostics | Los códigos que el componente puede emitir: código, nivel (Warning/Error), qué pasó y el arreglo, con enlace a la entrada del catálogo | Lista de códigos a mano; textos leídos de `docs/diagnostics.md` |
| 10 | Design decisions | 2 a 5 viñetas "qué y por qué", cada una con su ADR | A mano |
| 11 | Test bench | Las matrices de hoy, con sus ids del DOM | La página actual, movida (D3) |
| — | Anterior y siguiente | Dos tarjetas con el grupo y el nombre | El orden de `PAGES` |

Por qué API después de los ejemplos y antes de accesibilidad: en la primera visita se busca "cómo se
usa" (ejemplos); en las siguientes, "qué props tiene", y para eso está el índice lateral, que llega a la
API con un clic desde cualquier punto. Accesibilidad, textos y avisos son "lo que hay que saber antes de
publicar": juntos, después.

Maquetas: `button-1440.png` (página entera en `index.html#button`), `select-anatomy-1440.png`,
`dialog-1000.png`.

### D3. Las matrices de estados quedan en la misma página, al final, en "Test bench"

Opciones pesadas:

| Opción | A favor | En contra |
|---|---|---|
| **A. Misma página, al final** (elegida) | Las capturas de `#button` siguen viendo las matrices; Ctrl+F las encuentra; costo de migración casi nulo (se mueven, no se reescriben) | Página más larga |
| B. Pestaña "States" | Página corta | El contenido oculto no sale en la captura de `#button` ni en Ctrl+F; hay que cambiar los scripts de captura |
| C. Ruta aparte (`#button-states`) | Separación limpia | Rompe la regla de que `#id` muestra lo que mostraba; dos páginas por componente para mantener |

Cómo: la sección va dentro de `<TestBench>` (un `<section id="test-bench">` con separador punteado y la
frase "State matrices for manual checks and screenshots. Not part of the usage docs."). **Los ids del DOM
que ya existen se conservan tal cual** (`como-enlace`, `pg-loading-matrix`, …), aunque el texto pase al
inglés. Los parámetros de URL de prueba (`#dialog?open=basic`) siguen funcionando y se nombran en la
frase del banco de pruebas. `<TestBench>` deja la puerta abierta a ocultarlo en un sitio publicado con
una sola bandera, sin decidirlo ahora.

### D4. Navegación por tarea, con la capa como insignia

Opciones pesadas:

| | Por capa (hoy) | Por tarea (elegida) |
|---|---|---|
| Para quien busca un componente | Tiene que saber si Select es molécula u organismo | "Necesito que elijan una opción" → Inputs |
| Para quien mantiene | Refleja `src/` | La capa sigue a la vista como insignia en cada página |
| Cerca de Material 3 | No | Sí: m3.material.io agrupa por tarea (Actions, Communication, Containment, Navigation, Selection, Text inputs) |
| Costo | Ninguno | Cambiar el campo `group` de `PAGES` |

Grupos y orden (el orden dentro del grupo es **conceptual**, no alfabético: el principal primero y las
variantes después, así anterior y siguiente forman un recorrido de lectura; con 8 páginas como máximo por
grupo y búsqueda, encontrar por nombre no depende del orden):

| Grupo | Páginas (id) |
|---|---|
| Get started | Introduction (nueva, hash vacío), Theming (nueva), Localization (nueva), Server Components (nueva) |
| Foundations | `tokens`, `layout` ("Layout: Stack and Group"), `shapes`, `icons`, `interactive` |
| Actions | `button`, `icon-button`, `button-group`, `split-button`, `fab`, `fab-menu`, `menu`, `toolbar` |
| Inputs | `text-field`, `select`, `checkbox`, `radio-button`, `switch`, `slider`, `chips` |
| Navigation | `navigation-suite`, `navigation-bar`, `navigation-rail`, `tabs`, `top-app-bar`, `search` |
| Containment | `card`, `list`, `dialog`, `sheets`, `divider`, `pane-scaffold` |
| Feedback | `snackbar`, `tooltip`, `progress-indicator`, `loading-indicator` |
| Examples | `examples` ("Sample screens") |

Notas: "Inputs" junta Selection y Text inputs de Material porque para quien programa son lo mismo (valores
de un formulario); `menu` va en Actions (un `role="menu"` es de acciones, no de valores: lo que elige un
valor es el Select). `pane-scaffold` va en Containment y `navigation-suite` encabeza Navigation, que es por
donde se empieza una app adaptable. Los nombres del menú son los exportados cuando la página documenta un
componente (`IconButton`) y un nombre común cuando junta varios ("Sheets", "Progress indicators"); la
búsqueda encuentra también los exportados (`BottomSheet`, `LinearProgressIndicator`).

Es la única decisión que cambia una convención escrita (`CLAUDE.md` § Playground: "`group`, la capa del
componente"), por eso está también en las preguntas.

### D5. Búsqueda: el `Search` de matekit en la cabecera, sobre páginas, partes, props y secciones

- **Dónde:** la barra de búsqueda de la cabecera, con `view="auto"`: docked en ventanas anchas,
  pantalla completa en compactas (detrás de un `IconButton` de lupa). Atajo `/` (y `Ctrl`/`Cmd`+`K`), con el
  atajo visible en la barra. Es uso real del Search (ADR-0026), no forzado: es exactamente su caso.
- **Qué encuentra**, en grupos con `SearchSuggestionGroup`: **Pages** (nombre, nombres exportados de sus
  partes, palabras clave de la página), **Props** (nombre de prop → "Select › API", con el tipo en una
  línea), **Sections** (los `<h2>` y `<h3>` de las páginas: "Open and close › Dialog"). Al elegir, navega a
  `#pagina/seccion` y el foco va a la sección.
- **De dónde:** un índice armado en el build desde los datos de API (props y partes) y desde una lista de
  secciones que cada página declara (las mismas que alimentan su índice lateral); sin leer el DOM de las
  páginas no montadas. Coincidencia sin tildes ni mayúsculas, como hoy `fold` en `PageNav.tsx`, y por
  prefijo de palabra en camelCase (`oc` encuentra `onOpenChange`: opcional, si sale barato).
- **Reemplaza el filtro del panel.** Dos cajas de búsqueda que hacen casi lo mismo confunden; la nueva
  cubre lo que hacía el filtro (Enter abre el primer resultado). El panel queda solo como índice.
- **Sin resultados:** "No results for "x". Try a component name or a prop." con la región viva que el
  Search ya trae.

Maqueta: `search-1440.png` (consulta "onOpen").

### D6. URL: `#pagina`, `#pagina/seccion`, `#pagina?parametros`

- `#button`, `#dialog?open=basic` y todos los `#id` actuales **no cambian**.
- Secciones con barra: `#button/api`, `#select/api-selectoption`, `#button/variants`. `readHash` pasa a leer
  `id[/seccion][?parametros]`; el id de la sección es el `id` del elemento en la página montada (los ids
  solo tienen que ser únicos dentro de la página, que es lo único montado).
- Cada `<h2>` y `<h3>` tiene un enlace `#` que aparece con hover y foco, para copiar el enlace a la
  sección.
- **Hash vacío** (`http://localhost:5175/`): hoy muestra Button; pasa a Introduction. No es un `#id`, así
  que no rompe la regla, pero si alguna nota o script captura la raíz esperando Button, cambia (pregunta 2).
- **Id desconocido:** hoy cae en Button sin aviso; pasa a una página "Page not found" con la búsqueda
  abierta. Un enlace roto que muestra otra página parece funcionar y engaña.
- **Foco al cambiar de página:** al `<h1>` (con `tabIndex={-1}`, sin anillo visible), así el lector de
  pantalla anuncia la página nueva; con sección en la URL, a esa sección. Hoy el foco se queda en el
  enlace del panel.

### D7. Cómo se ve la API generada

Una subsección por parte (`<h3><code>SelectOption</code></h3>`), en el orden del árbol de anatomía, con una
fila de chips arriba para saltar entre partes cuando son más de tres (`select-api-390.png`,
`index.html#select/api`). Por parte:

- **Tabla Prop | Type | Default | Description**, en el orden de declaración (el JSDoc ya las ordena con
  criterio). Varias props hermanas con el mismo tipo y una descripción común pueden ir en una fila
  (`open` · `defaultOpen`) solo si la página lo pide; por defecto, una fila por prop.
- **Obligatoria:** etiqueta "Required" debajo del nombre (texto, no solo un asterisco o un color).
- **Tipo:** sin el `| undefined` que agrega `exactOptionalPropertyTypes`. Un alias de uniones literales
  muestra su nombre chico arriba (`ButtonVariant`) y los valores como chips debajo, que cortan línea; una
  función, su firma, y si un parámetro es un alias de uniones (`SelectOpenChangeReason`), sus valores como
  chips debajo de la firma. `ReactNode`, `Ref<HTMLSelectElement>` y otros tipos como texto.
- **Default:** de la frase ``Defaults to `x`.`` del JSDoc (convención ya escrita en `CLAUDE.md`, así que
  se puede leer sin ambigüedad); sin ella, "—". Si un default no es un literal ("the option's text"), en
  texto.
- **Description:** el JSDoc de la prop, con `código` y enlaces; sin la frase "Defaults to", que ya está en
  su columna.
- **Atributos heredados**, en una línea al pie y no fila por fila: "Also accepts `<div>` attributes, except
  `color`, `defaultValue`… `ref` and `id` go to the combobox; `className` and `style` to the field box." La
  lista de excepciones sale del `Omit<…>`; a dónde van `ref`, `className` y `style`, del JSDoc del
  componente cuando no es el elemento raíz.
- **Partes sin props propias** juntas en un párrafo: "No props of their own. They accept the attributes of
  their element and `ref`." (`SelectLabel`, `SelectLeading`, `SelectSupporting`).
- **Formas de elemento** (ADR-0010: `ToggleButtonOrLinkProps`, `Interactive`, FAB, destinos): un recuadro
  de tres filas antes de la tabla — sin `href` ni `render` → `<button type="button">` con `disabled` y
  `selected`; con `href` → `<a>`, sin `selected` ni `disabled`; con `render` → el elemento propio. Es lo
  que una unión discriminada de tres ramas no deja ver en una tabla plana.
- **Variables CSS** en su propia tabla (Variable | Changes), de los `--mk-*` que nombra el JSDoc del
  componente.

Forma de los datos que la interfaz necesita (el generador de P2 decide cómo los obtiene; esto es el
contrato con la plantilla):

```ts
interface ApiComponent {
  name: string                 // 'SelectOption'
  summary: string              // primera oración del JSDoc
  description: string          // JSDoc completo del componente (texto con `código`)
  client: boolean              // 'use client' en su archivo
  layer: 'atom' | 'molecule' | 'organism'
  element: string | null       // 'div', 'dialog', 'button'… (el de la base de HTMLAttributes)
  forms?: { when: string; element: string; notes: string }[]  // solo las uniones de ADR-0010
  props: {
    name: string
    type: string               // sin "| undefined"
    alias?: string             // 'ButtonVariant'
    values?: string[]          // valores literales de la unión, si los hay
    required: boolean
    default?: string           // de "Defaults to `x`."
    description: string        // sin la frase del default
  }[]
  inherits: { from: string; omit: string[] } | null
  cssVariables: { name: string; description: string }[]
}
```

### D8. Bloque de ejemplo

- **Archivo:** `playground/examples/<id-de-pagina>/<Nombre>.tsx` con un `export default function`. La página
  lo importa dos veces: el componente y su texto (`import source from './examples/button/Variants.tsx?raw'`),
  y `<Example source={source}><Variants /></Example>`. Así el código que se ve es el que corre.
- **Importa de `@matekit/react`**, no de `../../src/index.ts`: un alias en `playground/vite.config.ts`
  (`resolve.alias`) y en `tsconfig.json` (`paths`) apunta a `src/index.ts`. No es una dependencia, es
  configuración, y hace que el código copiado funcione tal cual en una app.
- **Reglas del archivo** (convención para P3): en inglés; sin clases `pg-*` ni estado de la página; sin
  textos de `strings-es.ts`; hasta unas 40 líneas (si es más, es un ejemplo de pantalla y va a Examples);
  disposición con `Stack` de matekit, no CSS propio.
- **Aspecto:** escenario (`surface-container-low`, radio 16, alto mínimo 140, centrado o al inicio), barra
  con el nombre del archivo, "Show code"/"Hide code" (`aria-expanded`) y copiar; el código debajo en
  `surface-container-highest`. El Overview abre el código; los demás, cerrado (una página con todo abierto
  es una página de código).
- **Copiar:** `IconButton` "Copy code" que pasa a un icono de hecho por 2 s y anuncia "Copied" en una región
  viva cortés. Si el portapapeles falla (permiso, contexto no seguro): "Couldn't copy. Select the code and
  copy it." en la misma región, y el código se abre si estaba cerrado. Sin Snackbar: es demasiado para
  confirmar un copiado.
- **Sin resaltado de sintaxis en P2.** Monoespaciada en `on-surface` sobre `surface-container-highest`
  (contraste alto en los dos temas y en las paletas). Un resaltador propio con expresiones regulares se
  puede sumar después; no bloquea nada.
- **Si el ejemplo falla al dibujarse:** un límite de error por bloque muestra "This example crashed:
  <mensaje>" en el escenario y el código sigue visible; el resto de la página funciona. Hoy un error en una
  sección tira la página entera, que es lo peor para un banco de pruebas.
- **Dirección y fondo por ejemplo:** no. La dirección es global (D10); un ejemplo que necesita RTL a la
  fuerza (los de hoy) lo escribe en su archivo con `dir="rtl"`.

### D9. "Try it" con componentes de matekit

Los controles de props pasan de `<select>` y casillas nativas a matekit, por un componente compartido
`<Knobs>`: **ButtonGroup** connected `xs` para enumeraciones de hasta 5 valores (32 px de alto; un Select de
56 por cada prop haría la barra más alta que la vista), **Switch** para booleanos, **TextField** outlined
para textos y **Select** outlined para listas largas (paleta). Resuelve los estilos de campo mezclados y es
uso real de cuatro componentes. El código de "Try it" es generado y lo dice; los ejemplos de Examples son
los que se copian.

### D10. Cabecera: TopAppBar con búsqueda, tema y "Appearance"

- `TopAppBar` small pegado arriba: botón de menú (solo debajo de 840), marca "matekit 0.0.0 · draft"
  (vuelve a Introduction), búsqueda (D5), un `IconButton` de tema (claro/oscuro, el cambio más frecuente) y
  un `IconButton` "Appearance" (icono `tune`).
- **Appearance** abre una hoja con los ajustes que hoy son cuatro `<select>` en la cabecera, más dirección:
  Theme (System, Light, Dark), Contrast (System, Standard, Medium, High), Palette (Select), Motion scheme
  (Expressive, Standard; con la nota "Reduced motion follows the system setting") y Direction (LTR, RTL).
  ButtonGroup para los de pocas opciones, Select para la paleta. En ventanas anchas es un `SideSheet`
  **standard** (no modal: hay que ver el cambio mientras se elige; empuja el contenido en vez de taparlo),
  en compactas un `BottomSheet` modal. Se guarda en `localStorage` (con `try`/`catch`; sin almacenamiento,
  vuelve a los valores del sistema).
- **Dirección global** sobre todo el documento, cromo incluido: también se prueba el rail modal y la
  cabecera en RTL. **Sin selector de idioma de los textos** (D11).
- Resultado a 390 px: la cabecera pasa de 170 px con cuatro selectores a 64 px con tres iconos
  (`button-390.png`).

Maqueta: `appearance-1440.png` (la maqueta la superpone; la implementación la pone en la grilla).

### D11. `strings-es.ts`: queda como el ejemplo de traducción, y las páginas usan los textos en inglés

Opciones:

- **Selector global de idioma** (inglés o español para todos los ejemplos): sin un proveedor de textos
  (fuera por ahora, plan § textos por defecto), cada ejemplo tendría que leer el idioma elegido y pasarlo
  por props, y ese código se vería en el ejemplo copiado: algo que una app no escribe. Descartado mientras
  no haya proveedor.
- **Borrarlo:** se pierde la única prueba de que `MatekitStrings` sirve para armar una traducción completa
  (el tipo avisa al compilar cuando se suma un texto nuevo sin traducir) y el ejemplo de plurales con
  `Intl.PluralRules`.
- **Elegida: queda como ejemplo en la página Localization.** Se mueve a
  `playground/examples/localization/es.ts` (su contenido no cambia) y se muestra con `?raw`, junto a una
  vista con Search, Snackbar y un BottomSheet y un ButtonGroup "English / Español" que cambia **solo ese
  ejemplo**. La misma página tiene la tabla de todos los textos por defecto, leída de `defaultStrings` en
  tiempo de ejecución (no puede quedar desactualizada). Las demás páginas dejan de importar `es` y muestran
  los textos por defecto; cada página con textos los lista en "Default strings" con un enlace a
  Localization (`localization-1440-dark.png`).
- Revisar si: se suma un proveedor de textos para toda la app. Entonces el selector global sale barato y
  los ejemplos no cambian.

### D12. Disposición, pantallas chicas y tema oscuro

Cortes de ADR-0016 (los mismos de `WINDOW_WIDTH`):

| Ventana | Disposición |
|---|---|
| Desde 1200 (large) | Panel 280 · contenido (máx. 880, prosa a 72 caracteres) · índice "On this page" de 220, pegado arriba, con la sección actual marcada |
| 840 a 1199 (expanded) | Panel 280 · contenido; el índice pasa a un `<details>` "On this page" debajo del encabezado |
| 600 a 839 (medium) | Contenido a todo el ancho; panel en el `ModalNavigationRail` de hoy (D4 cambia los grupos, no el componente) |
| Menos de 600 (compact) | Igual, márgenes de 16; búsqueda como icono a pantalla completa; tablas de props apiladas: una tarjeta por prop (nombre y default en una línea, tipo y descripción debajo); las matrices del banco de pruebas se desplazan dentro de su contenedor, como hoy |

Superficies (roles, así el tema oscuro, las paletas y los niveles de contraste salen solos): cuerpo
`surface`; panel `surface-container-low`; destino actual `secondary-container`; escenario de ejemplo
`surface-container-low` con borde `outline-variant`; código e `import` `surface-container-highest` con
`on-surface`; textos secundarios `on-surface-variant`. Solo pares `on-X` sobre `X` y contenido sobre
superficies (regla de ADR-0008). El CSS del armazón usa los tokens `--md-sys-*` como hoy y pasa a ser el
único estilo propio de las páginas: lo que hoy es `pg-field`, `pg-check` y `pg-controls` desaparece con
`<Knobs>`.

Maquetas: `button-390.png`, `nav-390.png`, `select-api-390.png` (compact), `dialog-1000.png` (expanded, con el
índice plegado), `button-1440-dark.png`.

### D13. Inicio y guías

**Introduction** (hash vacío): qué es en dos frases, una nota "Draft: not on npm yet", cuatro pasos (Install,
Import the styles once, Use a component, Pick a theme), cuatro tarjetas de conceptos (Universal or Client,
Composition by parts, Default strings, Diagnostics) y los grupos como tarjetas (`start-1440.png`). Los
pasos de instalación y la ruta de la hoja de estilos **dependen del empaquetado, que no está decidido**
(`package.json` es privado y sin `exports`): P2 los escribe con lo que exista y la nota de borrador, sin
inventar rutas definitivas.

**Theming** (atributos `data-theme`, `data-palette`, `data-contrast`, `data-motion`; ADR-0008 y ADR-0009),
**Server Components** (qué significa Universal y Client, ADR-0003, y la tabla de qué componente es cuál,
generada) y **Localization** (D11) son guías nuevas. Tokens, Layout, Shapes e Icons ya existen y pasan a
la plantilla de guía.

### D14. Estados del armazón

| Estado | Qué se ve |
|---|---|
| Búsqueda sin resultados | "No results for "x". Try a component name or a prop.", anunciado |
| Id desconocido | "Page not found" con la búsqueda abierta (D6) |
| Ejemplo que falla | Error en su escenario, código visible, resto de la página bien (D8) |
| Copiar que falla | Mensaje en la región viva, código abierto (D8) |
| Datos de API ausentes o viejos | En desarrollo, la sección API dice "API data is missing. Run `pnpm docs:api`." en vez de una tabla vacía; la prueba de P2 lo frena en CI |
| Página sin textos, sin avisos o sin partes | La sección no aparece (D1) |
| Extremos | Uniones largas y firmas de función cortan línea (`overflow-wrap: anywhere` en el tipo); 320 px sin desborde horizontal (comprobado en la maqueta) |

## Las páginas piloto

Descritas en la maqueta; acá lo que cada una prueba de la plantilla.

**Button** (`index.html#button`, `button-1440.png`). La página más completa sin partes: Overview con
Create/Save draft/Cancel; When to use con IconButton, FAB, ButtonGroup y Chips como alternativas; Examples
Variants, Sizes and shape, Toggle, As a link; Try it con los controles de hoy pasados a `<Knobs>`; API con
el recuadro de las tres formas (ADR-0010) y la tabla de variables CSS (`--mk-button-*`); Accessibility con
Enter/Espacio y la diferencia con un enlace; decisiones con ADR-0010, ADR-0003 y ADR-0034; Test bench con
"Estilos y estados", "Como enlace" (id `como-enlace` intacto) y "Tamaños". Sin Anatomy (no tiene partes),
sin Default strings, sin Diagnostics (no emite ninguno propio).

**Select** (`index.html#select`, `select-anatomy-1440.png`, `select-api-390.png`). Prueba las partes: Anatomy
con el árbol de siete partes (cuatro necesarias), API con chips para saltar entre partes, tabla larga del
`Select` (17 props, la firma de `onOpenChange` con los seis motivos como chips), `SelectOption` con `value`
Required, y las tres partes sin props juntas; Accessibility con la tabla de teclado de dos columnas
(cerrado/abierto) del patrón APG; Diagnostics con `MK_FIELD_UNNAMED`, `MK_OPTION_TEXT_UNRESOLVED` y
`MK_PART_OUTSIDE_PARENT`; Examples Open list, In a form, Controlled, Error and disabled; Test bench con
Estados, la lista larga y RTL de hoy.

**Dialog** (`index.html#dialog`, `dialog-1000.png`). Prueba un componente que se abre: el Overview muestra el
botón que lo abre (el dibujo del diálogo abierto es solo de la maqueta) con el código abierto, que es donde
se ve el patrón `open`/`onClose`; Anatomy con DialogSupporting dentro de DialogContent y la regla de
ADR-0035; Examples Alert, Scrolling content, Form, Ask before closing (el veto de `onClose`); API del
`Dialog` (4 props, `onClose` con sus motivos) y las cinco partes sin props en un párrafo; Accessibility con
foco inicial, `data-autofocus` y movimiento reducido; Diagnostics `MK_SURFACE_UNNAMED`; Test bench con los
cinco casos y `#dialog?open=…`.

Más **Introduction** y **Localization** como las dos guías piloto: la primera porque es la puerta de
entrada, la segunda porque resuelve `strings-es.ts`.

## Plan: qué hace P2 y qué P3

### P2: infraestructura y pilotos (agente senior-dev)

En orden de incertidumbre, lo más riesgoso primero:

1. **Generador de API (ADR nuevo).** TypeScript 7 no tiene API de JavaScript: los `.d.ts` emitidos por
   `tsc` hay que leerlos con un analizador propio para el subconjunto que usa `src/` (interfaces con
   JSDoc, alias de uniones literales, `extends Omit<…>`, las uniones de ADR-0010). Es lo que más puede
   salir mal, por eso va primero: una prueba con Button, Select y Dialog antes de escribir la plantilla. La
   emisión de declaraciones con imports `.ts` pide `rewriteRelativeImportExtensions` o un `tsconfig`
   aparte (hoy es `noEmit`). Salida: `playground/generated/api.json` **versionado** (como `src/tokens/*.css`),
   un comando (`pnpm docs:api`, nombre a elegir) y la prueba que el plan ya pide: regenerar da lo mismo y
   la API generada coincide con los tipos.
2. **Enrutado y armazón:** `readHash` con `id/seccion?parametros`, foco al `<h1>`, página no encontrada,
   hash vacío a Introduction, grupos nuevos en `PAGES` (con `keywords` para la búsqueda), TopAppBar,
   panel sin filtro, índice lateral y su versión plegada, anterior y siguiente.
3. **Componentes del armazón** en `playground/site/` (nombre a elegir; no `docs/`, que choca con la carpeta
   del repositorio): `ComponentPage`, `GuidePage`, `PageHeader`, `Section` (ancla y registro en el índice),
   `Example` (con `?raw`, copiar y límite de error), `CodeBlock`, `Knobs`, `Usage`, `Anatomy`, `ApiReference`
   (lee el JSON), `KeyboardTable`, `DefaultStrings` (lee `defaultStrings`), `Diagnostics` (lee
   `docs/diagnostics.md` con `?raw`: título y primer párrafo de cada `## MK_…`), `Decisions`, `TestBench`,
   `Pager`. Alias `@matekit/react` en Vite y `tsconfig`.
4. **Búsqueda** con el índice de páginas, partes, props y secciones.
5. **Appearance** (SideSheet standard / BottomSheet) con `localStorage`.
6. **Pilotos:** Button, Select, Dialog, Introduction y Localization (mueve `strings-es.ts` y saca su import de
   las páginas que lo usan solo si P3 no llega antes; ver nota de convivencia).
7. **Convenciones escritas:** `CLAUDE.md` § Playground (plantilla, archivos de ejemplo y sus reglas,
   grupos por tarea, `TestBench` con los ids intactos, alias) y la casilla de la lista de componente nuevo
   del plan ("Página en el playground" pasa a "página con la plantilla").

Hecho de P2: las cinco páginas con la plantilla, claro y oscuro, a 320, 600, 900 y 1400 px sin desborde
(como la revisión del 2026-11-25), las capturas `#button`, `#select`, `#dialog` mostrando las matrices, y
`pnpm typecheck` y `pnpm test` en verde.

**Convivencia:** hasta terminar P3, las páginas sin pasar se montan dentro de un `GuidePage` mínimo con su
título (el `label`) y un aviso "Not migrated yet", para que ninguna quede sin `<h1>` y el armazón nuevo no
espere a las 32 restantes.

### P3: el resto de las páginas (34 existentes: 29 de componente y 5 de guía, más las guías nuevas Theming y Server Components)

Trabajo por página, con una lista fija:

1. Entrada en `PAGES` con grupo nuevo, orden y `keywords`.
2. Encabezado: resumen (o el del JSDoc), enlace a la especificación.
3. Overview y 3 a 6 ejemplos en archivos (casi siempre salen de las secciones de hoy: la mayoría ya son
   casos con nombre).
4. When to use (2 a 4 viñetas por columna), Anatomy si tiene partes.
5. "Interactivo" pasa a Try it con `<Knobs>`.
6. Teclado y accesibilidad: sacar de los `pg-hint` lo que es documentación; lo que es instrucción de
   prueba queda en el banco de pruebas.
7. Avisos (lista de códigos) y decisiones con sus ADR.
8. Lo demás, a `<TestBench>`, en inglés, **con los ids del DOM intactos**.
9. Quitar el import de `es` si lo tenía.

Para que salga barato: el orden y las secciones vacías los resuelve `ComponentPage`; la API, los textos y
los avisos no se escriben; los ejemplos se mueven, no se inventan. Se pasa por grupos (Actions con
Button ya hecho, después Inputs, Navigation, Containment, Feedback, Foundations), en tandas de 5 a 8 páginas
revisables por separado, cada una con su captura a 1400 y 390 px.

## Preguntas para el autor

1. **¿Grupos por tarea (Actions, Inputs, Navigation, Containment, Feedback) en lugar de por capa?**
   Recomiendo que sí, con la capa como insignia en cada página (D4): es como se busca un componente y como
   lo agrupa Material. Cambia la convención de `group` en `CLAUDE.md`.
2. **¿La raíz sin hash (`localhost:5175/`) muestra Introduction en vez de Button?** Recomiendo que sí: es
   la puerta de entrada del sitio, y ningún `#id` cambia. Solo importa si alguna captura o nota usa la raíz
   esperando Button.
3. **Los enlaces de Diagnostics, ¿al catálogo en GitHub o a una página del sitio?** Recomiendo GitHub por
   ahora: los mensajes de la librería ya enlazan ahí (`CATALOG_URL` en `src/internal/diagnostics.ts`) y
   dibujar el Markdown completo sin dependencias pide un intérprete propio. La página "Diagnostics" del sitio
   se decide cuando se publique, junto con el `CATALOG_URL`.

## Fuera de alcance

- El aspecto de cada componente (es matekit; la maqueta solo los dibuja aproximados).
- Publicar el sitio, el dominio, versiones de la documentación y el empaquetado (`exports`, hoja de estilos
  publicada).
- Resaltado de sintaxis, búsqueda en el texto de las descripciones y modo "abrir en un sandbox".
- Probar el sitio con personas: la recomendación es que, terminado P2, alguien que no conoce matekit intente
  armar un formulario con Select y Dialog usando solo el sitio, y anotar dónde se traba.
