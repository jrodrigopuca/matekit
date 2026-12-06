# ADR-0057: El `Pane` actual del `PaneScaffold` es el landmark `main` sin que la app lo calcule

- Status: accepted (2026-12-06, por el autor, con sus tres decisiones y con la parte cliente aislada dentro de `Pane`, en lugar de `Pane` cliente o dos componentes)
- Reabre: la decisión de landmarks del [ADR-0030](0030-scaffold-de-paneles-con-una-grilla-por-media-queries-paneles-montados-y-bottom-sheet-standard.md)
  (M3, "Landmarks: el `main` sigue al panel actual"), que eligió una receta y anotó "Revisar si: un uso real no puede
  saber en cada panel cuál es el actual (entonces, una ayuda del componente)".
- Complementa: [ADR-0053](0053-pane-scaffold-publica-cuantos-paneles-muestra-variable-css-hook-y-compactlayout-none-con-dos-paneles.md)
  (la parte cliente del `PaneScaffold` con su contexto), [ADR-0003](0003-componentes-universales-e-interactivos.md).
- Drivers:
  - **M47, punto 6 de la `0.5.0`** (evaluación técnica de la revisión de UX/UI de mk-mail, 2026-12-05): el landmark `main`
    se calcula a mano en cada panel. En mk-mail viaja un `isCurrent` desde cada `page.tsx` hasta el panel para poner
    `role` (`EmailDetailPane`, `GroupMainPane`, `GroupDetailsPane`, `ChatPane`; `ChatListPane` lo deduce de la ruta), y
    cada página tiene que acertar el valor (`app/(inbox)/page.tsx` pasa `isCurrent={false}`, `inbox/[id]` `true`). Es
    el caso que el ADR-0030 dejó para revisar: la app sabe cuál es el actual, pero en el panel no lo tiene a mano.
- Fuentes:
  - **Compose:** no tiene landmarks (en Android el equivalente es el orden de recorrido); no hay nada que copiar.
  - **WAI-ARIA y HTML:** un solo `main` visible por página; la navegación del sitio afuera del `main`; un landmark
    oculto (`visibility: hidden`) no cuenta. Es la regla que la receta del ADR-0030 ya cumple.
  - **Por qué el ADR-0030 no lo automatizó:** (b) "que el componente ponga el rol: es universal (sin contexto) y con el
    App Router de Next los paneles llegan como `children` opacos de un layout, así que no puede reconocerlos para
    clonarlos". Lo primero cambió con el ADR-0053: el `PaneScaffold` ya tiene una parte cliente (`PaneScaffoldGrid`) con
    un contexto, que existe también en el render del servidor.

## Decisión propuesta

1. **`Pane` lee del contexto del scaffold cuál es el panel actual** (la prop `pane`) y, si es él, se pone
   `role="main"`. Así funciona aunque el `Pane` llegue opaco (una página de Next dentro de un layout), y el rol sale en
   el HTML del servidor, porque el contexto del `PaneScaffoldGrid` existe también ahí.
2. **`Pane` sigue universal y delega su elemento en una parte cliente aislada** (el patrón de `TopAppBarScroll` y
   `CarouselScroll`, ADR-0024): el módulo de `Pane` no lleva `'use client'`; adentro, una pieza cliente chica lee el
   panel actual del contexto y dibuja el elemento de `render` con o sin `role="main"`. Para la app hay un solo `Pane`.
   **`Pane` lee su contexto, no sus hijos:** el contenido pasa sin tocarse, sigue siendo un contenedor donde va
   cualquier cosa, y lo que llega como `children` desde un Server Component sigue renderizándose en el servidor (no se
   vuelve cliente). Lo que se hidrata es solo el envoltorio.
3. **Un `role` explícito en el `Pane` gana:** una
   pantalla de un solo panel que hoy pone `role="main"` o `render={<main />}` sigue igual.
4. **Con dos o tres paneles, el `main` es el actual,** y los otros quedan como regiones con su nombre, como en la
   receta. Se cambia el atributo, nunca el elemento de `render` (no se vuelve a montar el panel).
5. **Para una app que ya tiene su propio `<main>` alrededor del scaffold** (dos `main` serían un error), el
   `PaneScaffold` suma `mainLandmark={false}`, que apaga el rol automático en todos sus paneles.

## Opciones descartadas

- **Clonar los `Pane` desde el `PaneScaffold`** (como `panesIn` para los avisos): no ve los paneles que llegan como
  `children` opacos, que es justo el caso de mk-mail.
- **Poner el rol desde el DOM** después de hidratar: el HTML del servidor quedaría sin `main`, y React y el DOM no
  coincidirían en ese atributo.
- **Seguir con la receta:** es el problema que se quiere resolver; queda documentada para quien apague el automático.
- **Dos componentes públicos** (un `Pane` que no sabe cuál es el actual y otro que sí): dos piezas para la misma idea,
  que la app tiene que elegir en cada panel y puede mezclar en un scaffold; el que no sabe es justo el que deja a un
  teléfono sin `main`; y el ahorro es solo un envoltorio hidratado. Quien no quiera nada en el cliente tiene
  `mainLandmark={false}` y la receta.
- **`Pane` como componente cliente entero** (`'use client'` en su módulo): funciona igual, pero la parte cliente
  aislada es la forma de la librería para un componente universal que necesita poco del cliente.

## Consecuencias

- El envoltorio de cada `Pane` se hidrata (la parte cliente que lee el contexto); el módulo de `Pane` y su contenido siguen
  universales.
- mk-mail quita los `isCurrent` de cuatro paneles y la deducción por ruta de `ChatListPane`; las pantallas de un solo
  panel con `role="main"` explícito no cambian.
- La receta del ADR-0030 sigue valiendo (un `role` explícito gana), así que el cambio es compatible.

## Decisiones abiertas (para el autor)

1. **Que `Pane` lea el contexto** (para el `main` en el HTML del servidor y con paneles opacos). Aceptado con la parte
   cliente aislada dentro de `Pane` (conversado con el autor el 2026-12-06: `Pane` no conoce sus hijos, sigue siendo un
   contenedor, y no se divide en dos componentes públicos).
2. **El `role` explícito gana.** Recomiendo esto, por compatibilidad.
3. **`mainLandmark={false}` en el `PaneScaffold`** para apagarlo. Recomiendo esto; el nombre se puede ajustar.

## Pruebas previstas

- Un `main` visible y en el panel actual a 400, 700, 900 y 1300 (las pruebas "landmarks" de `PaneScaffold.test.tsx`,
  ahora sin `role` en los paneles), también con los paneles envueltos en un componente propio (opacos).
- El `main` ya está en el HTML del servidor, y la hidratación no da errores.
- Al cambiar `pane`, el `main` se mueve sin volver a montar el panel (el desplazamiento se conserva).
- Un `role` explícito gana; `mainLandmark={false}` deja todos los paneles sin `main`.
- axe sin violaciones de landmarks (un solo `main`, la suite afuera).

## Actualización (2026-12-06): implementación

Hecho con la forma acordada: `Pane` (universal, sin `'use client'`) arma su elemento con `layoutElement` como antes y se
lo pasa como único hijo a `PaneElement` (`'use client'`), que lee del contexto del `PaneScaffoldGrid` el panel actual y
`mainLandmark` y, si corresponde, le suma `role="main"` con `cloneElement`. Los hijos no se tocan.

- **La parte cliente recibe el elemento ya armado,** no `render` y los hijos por separado: `layoutElement` (con su
  error `MK_RENDER_NOT_ELEMENT`) sigue corriendo en el `Pane` universal. Si el hijo no llega como elemento, el panel se
  dibuja sin rol en lugar de romperse.
- **Qué cuenta como `role` explícito:** el del `Pane` o el del elemento de `render`; `role={undefined}` no cuenta, así la
  receta de la 0.1.1 a la 0.4 (`role={main(nombre)}`) da exactamente lo mismo.
- **Un `render` que ya es un landmark conserva su semántica** (decisión del implementador, confirmada por el autor el 2026-12-06):
  `<main>`, `<nav>`, `<aside>`, `<search>`, `<header>` y `<footer>` no reciben el rol. El punto 3 nombraba solo `<main>`;
  con `<nav>` también se protege la receta de la 0.1.0 (`render={<nav />}` en la lista), que si no pasaba a ser `main`
  en un teléfono. Es una constante (`OWN_LANDMARK` en `PaneElement.tsx`).
- **Los ejemplos en vivo del sitio llevan `mainLandmark={false}`** (confirmado por el autor el 2026-12-06): el sitio envuelve cada
  página en su `<main>`; sin la prop habría un `main` anidado. Cada ejemplo lo explica en un comentario, porque se
  copia a apps de pantalla completa, donde se quita.
- **El valor del contexto se memoriza** con `pane` y `mainLandmark`: un render del scaffold por otra causa no vuelve a
  renderizar los paneles.
- **Límites:** un `pane` que no existe deja la página sin `main` (como con la receta); una app con su propio `<main>`
  alrededor y sin `role` pasa a tener dos hasta que sume `mainLandmark={false}` (en el CHANGELOG como cambio).
- **Pruebas:** el bloque "landmarks" de `PaneScaffold.test.tsx`, sin `role` en los paneles (fallaban 11 de 15 antes:
  400, 700, 900 y 1300 con paneles directos y opacos, el `main` que se mueve sin volver a montar, props y `ref`, y el
  HTML del servidor con paneles opacos e hidratación sin errores); axe `landmark-one-main` sobre la página (fallaban los 4
  casos). Falsificado quitando la regla del `role` explícito, la de `mainLandmark` y la de los landmarks propios. Un
  modelo del mecanismo con el `react-server-dom-webpack` de Next 16 confirmó que el elemento armado en un Server
  Component pasa a la parte cliente y sale con el rol; la confirmación completa es el uso en mk-mail.

