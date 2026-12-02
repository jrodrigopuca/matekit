# ADR-0050: El atributo `hidden` en todos los componentes, con una regla en una capa final (`matekit.hidden`)

- Status: accepted (2026-12-02)
- Contexto: hallazgo M28 del plan (anotado con el autor el 2026-11-30, prioridad baja, para la 0.3.0). Casi todos
  los componentes fijan `display` en su raíz (`flex`, `grid`, `inline-flex`…) y reciben `hidden` con las props
  nativas, pero lo ignoran: el `[hidden] { display: none }` de la hoja del navegador pierde contra cualquier `display`
  de autor, aunque esté dentro de `@layer` (comprobado en los tres motores el 2026-11-30, `docs/motores.md` § CSS
  nuevo). Hasta ahora solo `NavigationSuite` y `SideSheet` standard lo respetaban, cada uno con su
  `.mk-x[hidden] { display: none }`; la regla de CLAUDE.md pedía repetir eso en cada componente que lo necesite.
  Además, en `Checkbox`, `RadioButton`, `Switch` y `Slider` las props nativas van al `<input>`: `hidden` ocultaba el
  input (ya invisible) y dejaba la etiqueta a la vista.
- Fuentes: HTML (el atributo `hidden` y su valor `until-found`, que el navegador oculta con
  `content-visibility: hidden` y no con `display: none`, para que la búsqueda en la página lo encuentre y lo revele con
  `beforematch`); CSS Cascade 5 (las declaraciones normales de una capa posterior ganan a las de una anterior sin
  importar la especificidad, y lo que no está en ninguna capa gana a todas). Lo comprobado de `until-found` en los
  tres motores: `docs/motores.md` § Animaciones (TabPanel `findable`, 2026-11-29).
- Drivers: que `hidden` haga lo que dice en cualquier componente sin que cada CSS lo recuerde; no romper
  `hidden="until-found"`; que la app siga pudiendo ganarle con su CSS sin capa (como al del navegador); no tocar la
  especificidad de cada componente; que la renderización condicional de React siga siendo lo normal.
- Opciones consideradas:
  1. **Una regla `[hidden]` por componente** (lo que pedía CLAUDE.md). Cincuenta hojas que recordar y cada una con la
     especificidad justa para ganarle a sus propias variantes (`.mk-top-app-bar[data-size='md']`…); se olvida.
  2. **Una regla común con `!important`** en `matekit.components`. Gana a todo, también a la app sin capa (una
     declaración importante en una capa le gana a la importante y a la normal de afuera): la app no podría mostrar un
     elemento con `hidden` aunque quisiera, y el `!important` se contagia.
  3. **Una regla común en una capa propia, la última de matekit** (elegida). La capa posterior gana a
     `matekit.components` sin importar la especificidad; la app sin capa sigue ganando.
- Decision:
  - **Capa nueva `matekit.hidden`, la última**: el orden pasa a
    `@layer matekit.tokens, matekit.palettes, matekit.atoms, matekit.components, matekit.hidden;` en `styles.css`,
    `styles-no-fonts.css` y las hojas generadas que lo declaran (paletas y `shapes.css`, por `scripts/lib/palette-css.ts`
    y `scripts/build-shapes.ts`); `check-package` comprueba el orden en el CSS de una app.
  - **Una sola regla** en `src/internal/hidden.css`:
    `:where([class^='mk-'], [class*=' mk-'])[hidden]:not([hidden='until-found' i]) { display: none }`. Vale para
    cualquier elemento con una clase `mk-` (la raíz y las partes; el `render` de una app conserva su clase y suma la de
    matekit, por eso las dos formas del selector). `until-found` queda afuera.
  - **`hidden` va a la raíz en los componentes que mandan las props nativas a un control interno**: `Checkbox`,
    `RadioButton` y `Switch` lo ponen en su `<label>` y `Slider` en su contenedor (con `SliderLabel`, en el de afuera),
    como `className` y `style`.
  - Se quitan las reglas propias de `NavigationSuite` y `SideSheet` standard (quedan cubiertas). La de `:root` de la
    suite, que pone `--mk-navigation-suite-layout: none` con `hidden`, no cambia.
  - **Documentación** (guía Introduction, "Hiding a component"; guía Theming, capas): la renderización condicional de
    React sigue siendo lo normal; `hidden` sirve para ocultar sin desmontar (conservar estado y desplazamiento) o solo
    con CSS (el mismo HTML del servidor); `until-found` queda en manos del navegador (lo usa `TabPanel findable`).
- Tradeoff accepted:
  - Una capa más en el orden público: una app que declara sus capas antes de importar matekit y nombra las de matekit
    puede dejarla afuera de su lista; igual queda después de `matekit.components`, porque una capa nueva se agrega al
    final del orden.
  - La regla alcanza también partes internas: un `hidden` puesto por matekit en una parte que debiera verse con un
    `display` propio dejaría de verse (revisado con `grep`: los únicos `hidden` que pone matekit son los del `TabPanel`
    y el `SideSheet` standard, que deben ocultar).
  - `hidden="until-found"` en un componente que no sea `TabPanel` deja su caja (relleno, bordes y alto mínimo) a la
    vista, vacía: es lo que hace el navegador; `TabPanel` la anula a propósito.
  - El selector por atributo de clase es una búsqueda de texto: una clase de la app que empiece con `mk-` también entra
    (el prefijo es de matekit, ADR-0005).
- Revisit if: el navegador cambia su regla de `[hidden]` (por ejemplo, la pasa a una capa o a `!important`); una
  pieza de matekit necesita mostrarse con `hidden` puesto; o una app pide excluir sus elementos con clases `mk-`.
- Evidencia: `src/test/hidden.test.tsx` (26 pruebas: 24 componentes representativos, raíz con y sin `hidden`, más
  `TabPanel findable` con `until-found` y el CSS de la app que gana; fallaban 22 antes, y las de `Checkbox`,
  `RadioButton`, `Switch` y `Slider` además porque `hidden` iba al input). Las pruebas de `NavigationSuite`, `SideSheet`,
  `PaneScaffold` y `Tabs` siguen pasando sin sus reglas propias. Falsificado quitando la capa del orden y la regla
  (fallan las 22).
