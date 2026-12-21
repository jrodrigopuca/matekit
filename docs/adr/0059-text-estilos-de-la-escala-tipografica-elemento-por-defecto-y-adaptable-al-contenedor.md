# ADR-0059: `Text`, los estilos de la escala tipográfica para el texto suelto, con elemento por defecto, `level` y adaptable al ancho del contenedor

- Status: accepted (2026-12-13, por el autor, después de comprobar los paneles como contenedores; decidido con el autor en la conversación de ese día: componente para el texto que queda
  fuera de los componentes, elemento por defecto según el estilo con `level` para corregirlo, adaptable como prop y por
  el contenedor, los paneles del `PaneScaffold` como contenedores, los cortes de ventana y la escalera de abajo)
- Complementa: [ADR-0017](0017-stack-y-group.md) (sonda de container queries de `Stack`; `layoutElement` y `render`),
  [ADR-0030](0030-scaffold-de-paneles-con-una-grilla-por-media-queries-paneles-montados-y-bottom-sheet-standard.md)
  (los paneles pasan a ser contenedores), [ADR-0016](0016-escala-de-espaciado-y-cortes-de-ventana.md) (cortes),
  [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (`variant` es el nombre de estilo de Material), [ADR-0038](0038-roboto-flex-alojada-en-el-paquete-con-respaldo-ajustado.md)
  (fuente).
- Drivers:
  - Pedido del autor (2026-12-13): un título o un texto suelto de una pantalla hoy se escribe con cuatro o cinco líneas de
    `style` con los tokens `--md-sys-typescale-*` (`playground/examples/examples/ContactForm.tsx`, la receta de
    `CardHeadline` del M38), y no hay forma de que cambie con el espacio sin escribir las consultas a mano.
  - Las partes con título ya traen su estilo y su elemento: `CardHeadline` (`level`, `h3` por defecto), `TopAppBarTitle`
    (`level`, `h1`), `DialogHeadline` (`h2`). `Text` es para lo que queda afuera; no las reemplaza ni las usa por dentro.
  - Universal (ADR-0003): sin JavaScript para elegir el tamaño, y el HTML del servidor ya con el estilo correcto.
  - El nivel del encabezado es estructura y el estilo es aspecto: deducir uno del otro sin salida deja mal el índice del
    lector de pantalla (WCAG 1.3.1) sin que se vea.
- Fuentes (consultadas el 2026-12-13):
  - **Kit de Figma**: la colección de variables `Typescale` tiene un solo modo (`Baseline`): los estilos no cambian por
    ventana. Nombres de los estilos: `M3/<rol>/<tamaño>` y `M3/<rol>/<tamaño>-emphasized` (por ejemplo
    `M3/display/small-emphasized`).
  - **Kit, página Examples** (`55594:2480`): siete pantallas en teléfono (412) y web (905, expandida). En cinco el
    título más grande es igual en las dos. En dos cambia, y es el título de la barra superior: Home (`56615:82356` y
    `56615:82332`) pasa de `headline-medium` enfatizado (28) a `display-small` enfatizado (36), y Library (`56615:48333`
    y `56615:48317`) de `title-large` (22) a `headline-medium` enfatizado (28). En las dos versiones web el título ocupa
    casi todo el ancho (817 de 905): el kit no distingue entre ventana y contenedor.
  - **Compose**: esos tres estilos son los títulos de las barras (`AppBarSmallTokens.TitleFont` = `TitleLarge`,
    `AppBarMediumFlexibleTokens` = `HeadlineMedium`, `AppBarLargeFlexibleTokens` = `DisplaySmall`). La tipografía es
    una sola; ningún código ni ejemplo la cambia por clase de ventana (`SimpleTopAppBarWithAdaptiveActions` cambia la
    cantidad de acciones, no el texto).
  - **`@material/web`** (`docs/theming/typography.md`): tokens `--md-sys-typescale-<rol>-<tamaño>-*` y clases
    `.md-typescale-<rol>-<tamaño>`, sin nada adaptable. De ahí la forma de los nombres de `variant`.
  - **m3.material.io** (no se pudo leer directamente; fragmentos de un buscador, sin verificar): los display "funcionan
    mejor en pantallas grandes" y en todo tamaño se ajustan márgenes y estilos para tener 40 a 60 caracteres por línea.
    El largo de la línea depende del ancho del lugar, no de la ventana: por eso el contenedor.
- Opciones consideradas:
  1. **Clases públicas** (`mk-typescale-display-small`), como `@material/web`. Sin componente, pero ninguna clase de
     matekit es API (ADR-0046), y no tendría tipos, `level` ni elemento por defecto.
  2. **Dos componentes**, uno simple y otro adaptable sobre una base común. Mismas props y mismo elemento: dos páginas y
     cambiar de componente para prender la adaptación. Los precedentes de una adaptación como valor son props
     (`Stack switchAt`, `Dialog view="auto"`, `Search` `auto`).
  3. **El nivel dentro de `variant`** (`variant="h1"` o `page-title`/`section-title`). El mismo aspecto necesita
     niveles distintos según la página; harían falta nombres para cada combinación o elegir un aspecto para conseguir
     un nivel, y `variant` dejaría de ser el nombre de Material.
  4. **Nivel por anidamiento** (una `Section` que suma uno). Acierta siempre, pero necesita contexto (cliente, contra el
     ADR-0003) y que cada página envuelva sus secciones.
  5. **Adaptar con el propio `Text` como contenedor** (`container-type: inline-size` en él y una parte interna que
     consulta). Descartada por la sonda: donde el ancho sale del contenido mide 0.
  6. **Adaptar por la ventana** (media queries). Sin riesgos de disposición, pero un título en un panel angosto de una
     pantalla ancha sale grande.
  7. **Componente con `variant`, elemento por defecto, `level` y `adaptive` por el contenedor más cercano, con la
     ventana de respaldo** (elegida).
- Decision:
  - **`Text`** en los átomos (`src/atoms/Text/`), universal, sobre `layoutElement`; props nativas, `ref`, `className`,
    `style` y `render` (con `MK_RENDER_NOT_ELEMENT`), como `Stack` y `VisuallyHidden`.
  - **`variant`**: uno de los 15 estilos con los nombres de los tokens (`display-large` … `label-small`, tipo
    `TextVariant`). Cada fuente escribe el mismo nombre a su manera: "Display Small" en el kit, `displaySmall` en
    Compose y Flutter, `display-small` en los tokens CSS y las clases de `@material/web`. Se elige el de los tokens
    porque es el texto que la app ya ve y escribe en su propio CSS (`--md-sys-typescale-display-small-size`), y porque
    los valores de varias palabras de matekit ya van así (`full-screen`, `close-button`, `exit-until-collapsed`). Los
    otros dos se pasan a este cambiando solo la forma. El enfatizado es la prop `emphasized`, no un estilo más
    (`display-small-emphasized` en el kit), para no duplicar los 15. Por defecto `body-medium`, el texto de cuerpo de Material (confirmado con el autor frente a
    `body-large`, el de los campos y la lista).
  - **`emphasized`**: el peso enfatizado del kit (`--md-sys-typescale-*-weight-emphasized`).
  - **Elemento por defecto según el estilo**: `display` → `h1`, `headline` → `h2`, `title` → `h3`, `body` → `p`,
    `label` → `span`. Es una suposición: el JSDoc y la página lo dicen, con un ejemplo de cuándo corregirlo.
  - **`level`** (`1` a `6`): el encabezado `h1` a `h6` con cualquier estilo, como en `CardHeadline` y `TopAppBarTitle`.
    `level` y `render` se excluyen en los tipos. Para que un estilo de título no sea encabezado, `render={<p />}`.
  - **`adaptive`** (por defecto `false`): el estilo cambia con el ancho del **contenedor más cercano** (consulta sin
    nombre), y si no hay ninguno, con el de la **ventana**. En el CSS van primero las reglas por ventana y después las
    de contenedor, que cubren los tres rangos y ganan cuando hay un contenedor. Cortes: 37.5rem y 52.5rem (600 y 840,
    los de ventana, ADR-0016) también para el contenedor.
  - **La escalera** (solo `display` y `headline`; `title`, `body` y `label` no cambian): `variant` es el estilo desde
    52.5rem; por debajo baja dos lugares en el orden `display-large`, `display-medium`, `display-small`,
    `headline-large`, `headline-medium`, `headline-small`, `title-large` por cada corte, sin pasar de `title-large`.
    Para `display-small` da `display-small` → `headline-medium` → `title-large`, la escalera del kit y de las tres
    barras; el resto es extrapolación de matekit a partir de esos dos casos, no un dato de Material. Mantiene
    `emphasized`.
  - **Cada `Pane` del `PaneScaffold` es contenedor** (`container: mk-pane / inline-size`), para que un título adaptable
    en un panel se mida por el panel y no por el scaffold. Hoy todas las container queries de `src/` tienen nombre
    (`mk-card`, `mk-list`, `mk-pane-scaffold`), así que ninguna cambia de contenedor; el `Text` dentro de una `Card` o
    una `List` se mide por ellas.
  - **Para otra escalera u otros cortes**: `className` o `style` con los tokens; no hay props por ancho.
  - El CSS (`src/atoms/Text/text.css`, en `matekit.atoms`) lo genera `pnpm tokens` (`buildText` en
    `scripts/build-tokens.ts`) desde `tokens/typescale.json` y `tokens/breakpoints.json`, para que no se separe de
    `typescale.css`; la escalera es la constante `LADDER` del generador. Cada estilo carga sus tokens en variables
    internas con prefijo propio (`--_text-size`, …): se heredan, y un componente dentro del texto no debe leerlas.
  - `layoutElement` acepta también `p` y `h1` a `h6` como elemento por defecto.
- Consecuencias:
  - Las partes con título (`CardHeadline`, `DialogHeadline`, `TopAppBarTitle`, los sheets) no cambian. Las recetas de
    un título más fuerte (M38) pueden pasar a `<CardHeadline><Text variant="title-medium" render={<span />}>`, o
    quedarse con los tokens; se decide al escribir la página.
  - Un `Text adaptive` sin contenedor alrededor sigue a la ventana: dentro de un elemento angosto de la app que no es
    contenedor, sale grande. El JSDoc lo dice y da la receta (`container-type: inline-size` en el padre).
  - Contener el ancho de cada `Pane` hace que su ancho mínimo deje de salir del contenido. Las pistas de la grilla ya
    son `minmax(0, …)`, así que no debería cambiar el reparto; se comprueba con las pruebas del `PaneScaffold` antes de
    aceptar este ADR. Comprobado: las pruebas del `PaneScaffold` y de la `NavigationSuite` pasan igual en los tres
    motores.
  - Una consulta de tamaño **sin nombre** de la app dentro de un panel pasa a medir el panel y no el scaffold: va en el
    CHANGELOG, con el nombre (`mk-pane-scaffold`) para conservar lo anterior. Un `position: fixed` dentro del panel sigue
    a la ventana como antes (medido en los tres motores el 2026-12-21).
  - Los ejemplos `ContactForm`, `Chat` y el del Carousel con botones usan `Text` en lugar de los tokens a mano, y la
    Introduction lo nombra; página nueva en el grupo `foundations`.
- Revisit if: Material publica una guía de estilos por tamaño (o el kit suma modos a `Typescale`); `@container`
  acepta `var()` en la condición (cortes como prop); o una app necesita la escalera por la ventana aunque haya un
  contenedor.
- Evidencia:
  - `src/atoms/Text/Text.test.tsx` (12 pruebas, en los tres motores): los 15 estilos y el enfatizado contra los tokens
    resueltos, el elemento por estilo, `level`, `render` con las props nativas y la ref, sin márgenes y con el color del
    padre, la escalera de los 6 estilos que cambian en contenedores de 1000, 700 y 360, `title`/`body`/`label` y sin
    `adaptive` quietos, la ventana sin contenedor (414, 700 y 900), una fila flex y una columna con `flex-start` en una
    línea, el HTML del servidor y el error de `render`. `PaneScaffold.test.tsx`: "cada panel es un contenedor" (a 1200
    de ventana, el título del panel de lista sale `title-large`). Falsificado: sin el contenedor del panel y sin la regla
    `@container (width >= 52.5rem)` fallan las dos pruebas de contenedor. Galería `Layout` de `a11y.test.tsx`.
- Sondas en Chrome, Firefox y WebKit (2026-12-13, archivo temporal en `src/test/`, borrado), mismos números
  en los tres:
  - Texto como su propio contenedor: a 360, 700 y 900 elige 22, 28 y 36 px; en una fila flex, una columna con
    `align-items: flex-start`, una columna `auto` de grilla y un `inline-block` mide 0 de ancho y 140 de alto (una
    palabra por línea).
  - Consulta al contenedor más cercano: mismos estilos como bloque; en esos cuatro casos toma el ancho del contenido
    (235,9 y 386) con el estilo del contenedor; dentro de una `.mk-card` de 360 dentro de una caja de 900, 22 px (gana
    la tarjeta); sin contenedor, 36 px a 360 (no se adapta).
  - Con la ventana de respaldo: sin contenedor, 22 px en la ventana de prueba (414); con un contenedor de 900, 36 px
    aunque la ventana mida 414.
