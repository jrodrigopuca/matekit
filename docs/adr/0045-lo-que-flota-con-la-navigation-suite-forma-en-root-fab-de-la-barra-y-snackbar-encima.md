# ADR-0045: Lo que flota con la `NavigationSuite`: su forma resuelta en `:root`, el FAB de la barra como parte y el snackbar por encima de los dos

- Status: accepted (2026-11-30)
- Contexto: hallazgos M6 y M14 de mk-mail (el port del Reply de Compose, `mk-mail/docs/matekit-findings.md` § 6;
  plan, "Lo que encontró mk-mail"). M6: el `ExtendedFab` de Reply aparece solo con la barra, y la app no puede saber
  desde CSS si la suite es barra o rail sin repetir su media query (`app/app.css`, `.compose-fab-slot`); lo mismo
  para subir el snackbar por encima de la barra (`--mk-snackbar-offset: 64px` bajo la misma media query). M14: en un
  teléfono, "Draft saved" tapa el FAB. Primera tanda de la `0.2.0`.
- Fuentes (Compose, `androidx/androidx`):
  - `compose/material3/material3-adaptive-navigation-suite/src/commonMain/kotlin/androidx/compose/material3/adaptive/navigationsuite/NavigationSuiteScaffold.kt`
    (commit `85f242ae80`, 2026-11-05): `primaryActionContent` "displayed inside vertical navigation components as part
    of their header, and above horizontal navigation components"; `NavigationSuiteScaffoldLayout` lo ubica con una
    barra abajo al final (`primaryActionContentHorizontalAlignment`, por defecto `End`) a `PrimaryActionContentPadding`
    (16) sobre la barra y del borde. Reply (el ejemplo) decide su FAB por `NavigationSuiteType`: la app *sabe* la forma.
  - `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Scaffold.kt` (commit `cc19260e63`,
    2026-10-23): `fabOffsetFromBottom = bottomBarHeight + fab.height + FabSpacing (16)` y
    `snackbarOffsetFromBottom = snackbarHeight + (fabOffsetFromBottom ?: bottomBarHeight ?: inset)`. **El `Scaffold`
    de Material 3 no sube el FAB: pone el snackbar encima del FAB**, que no se mueve. (Subir el FAB era la conducta
    del `CoordinatorLayout` de las vistas de Android con Material 2; el plan lo daba como de Compose y no lo es.)
  - Sonda del 2026-11-30 (Playwright 1.65: Chrome 158 del sistema, Firefox 159, WebKit 27.2): una style query sobre
    una propiedad personalizada heredada (`@container style(--x: bar)`) responde en los tres. `if()` no existe en
    Firefox. Firefox estable sin verificar (el de Playwright es un Nightly).
- Drivers: CSS primero y el mismo HTML en el servidor (la suite es universal, ADR-0029); nada que repetir de los
  cortes (si matekit los cambia, la app no se desincroniza); sin salto de diseño (nada se mueve cuando aparece un
  snackbar); movimiento reducido intacto; lo más chico que resuelva los dos hallazgos.
- Opciones consideradas:
  1. **Exportar la media query** (cadena lista para `@media`, la sugerencia de mk-mail). Sigue repitiendo la regla en
     la app (una por cada `layout`, porque `bar` y `rail` fijos no dependen de la ventana) y no ayuda al snackbar.
  2. **`SnackbarHost` mide su alto y lo publica** (variable en un ancestro) para que un FAB suba con `translate`. Es
     la conducta de Material 2, no la de Compose M3; necesita JavaScript y `ResizeObserver`, mueve el FAB (salto de
     lo que el usuario estaba por tocar) y el host no sabe dónde está el FAB.
  3. **Un componente de disposición que reúna barra, FAB y snackbar** (un `Scaffold`). Duplica a `PaneScaffold`, que
     ya ubica la suite (ADR-0030), y el snackbar vive en la capa superior, fuera de cualquier disposición.
  4. **La forma resuelta como propiedades en `:root` + el FAB de la barra como parte de la suite + el snackbar que
     lee lo que ocupa la barra** (elegida).
- Decision:
  - **`:root` recibe, mientras haya una `NavigationSuite` en la página, `--mk-navigation-suite-layout`** (`bar` o
    `rail`, ya resuelto por la ventana o por `layout`) **y `--mk-navigation-suite-bottom-inset`** (lo que la barra ocupa
    abajo sin la zona segura del dispositivo: 64, más el FAB de la barra y sus 16 si lo hay; `0px` como rail). Las
    pone `navigation-suite.css` con `:root:has(.mk-navigation-suite…)` dentro de las mismas media queries que eligen la
    barra: ningún JavaScript, el HTML del servidor ya las da, y cambian con la ventana. `:root` y no la suite: el
    snackbar es hermano de la app, no descendiente de la suite, y las propiedades se heredan a todo el documento. El
    orden entre reglas sale de la especificidad del argumento de `:has()` (con suite < con forma < con FAB). Una app
    las usa en `calc()` o con una style query (`@container style(--mk-navigation-suite-layout: bar) { … }`).
  - **`NavigationSuiteBarFab`** (universal, un `<div>` dentro del `<nav>`): el `primaryActionContent` de Compose con
    la barra. Abajo al final, 16 sobre la barra y 16 del borde (más la zona segura del costado), fuera del flujo de la
    fila (no le quita ancho a los destinos); `display: none` como rail, donde el FAB va en `NavigationSuiteHeader`
    (puede ser otro: Reply usa un `Fab` en el rail y un `ExtendedFab` con la barra). Se escribe antes de los
    destinos. Su alto entra en el inset por el tamaño del FAB (`data-size` de `Fab`/`ExtendedFab`: 56, 80 o 96).
  - **El snackbar del `SnackbarHost` sube por `--mk-navigation-suite-bottom-inset` cuando la app no fija
    `--mk-snackbar-offset`**: queda 12 sobre la barra, o 12 sobre el FAB de la barra, que no se mueve (Compose). La
    variable de la app sigue mandando.
  - Supuesto escrito en el JSDoc: una suite por página, abajo de la ventana.
- Consecuencias:
  - Cambio de conducta (en el CHANGELOG, `Changed`): una app con suite en forma de barra y sin
    `--mk-snackbar-offset` ve ahora el snackbar sobre la barra (antes la tapaba). Una app que ya fijaba
    `--mk-snackbar-offset` no cambia.
  - Una página con varias suites (el sitio de documentación) toma la forma de cualquiera que sea barra.
  - `:root:has()` se reevalúa con cambios del DOM; el argumento es una clase con un hijo directo, el caso que los
    motores optimizan.
  - Un FAB que la app ubica por su cuenta (no en `NavigationSuiteBarFab`) no entra en el inset: puede mostrarse solo
    con la barra con la style query, y el snackbar queda sobre la barra pero no sobre ese FAB.
  - Rodeos de mk-mail que se pueden quitar: `.compose-fab-slot` y su media query (`app/app.css`, mover el
    `ExtendedFab` a `NavigationSuiteBarFab` en `AppShell.tsx`), y el bloque `--mk-snackbar-offset: 64px`.
- Revisit if: hace falta más de una suite por página o una suite que no está abajo; Material pide subir el FAB; o los
  navegadores dan otra forma de publicar un estado de CSS hacia arriba (por ejemplo `if()` con style queries en los
  tres motores estables).
- Evidencia: `src/organisms/NavigationSuite/NavigationSuiteBarFab.test.tsx` (21 pruebas: la forma y el inset en cinco
  ventanas y layouts, la style query que sigue a la ventana, el FAB de la barra en LTR y RTL, oculto como rail, los
  tres tamaños, y el snackbar 12 sobre la barra, 12 sobre el FAB, abajo con el rail, con `--mk-snackbar-offset` de la
  app y sin suite), en Chrome, Firefox y WebKit; falsificado quitando el respaldo del snackbar (fallan 2) y la
  visibilidad del FAB en la barra (fallan 4). Galería de `a11y.test.tsx`.
- Actualización (2026-11-30, M16 del plan, para la 0.2.0): con la suite oculta (`layout="none"`, o
  `compactLayout="none"` en una ventana compacta, ADR-0029), `:root` recibe `--mk-navigation-suite-layout: none` y
  `--mk-navigation-suite-bottom-inset: 0px`: lo que flota baja al borde (el snackbar del host queda a 12 de la ventana)
  y una style query de la app puede reaccionar a `none`. La regla de `compactLayout` lleva `nav` en el `:has()` para
  pesar (0,4,1) y ganarle a la de la barra con FAB (0,4,0) sin depender del orden.
- Actualización (2026-11-30, tanda 3 del 0.2.0): (1) **la `Toolbar` lee la forma** (M17, ADR-0027): sobre la barra
  (`--mk-navigation-suite-layout: bar`) la docked no suma la zona segura de abajo y la floating no la suma a su
  distancia al borde, y junto al rail no suman la del inicio; es lo que hace el `NavigationSuiteScaffold` de Compose al
  consumir esos insets para el contenido. Se lee con `@container style(…)` sin nombre, que mira la variable heredada de
  `:root`. (2) **El atributo nativo `hidden`** en la suite cuenta como `layout="none"`: `:root` recibe `none` y `0px`
  con una regla `:root:has(nav.mk-navigation-suite[data-layout][hidden][hidden])` que pesa (0,5,1), más que todas las
  anteriores sin depender del orden, y el `PaneScaffold` ignora una suite oculta así (`:not([hidden])` en sus
  `:has()`).
- Actualización (2026-12-01, M39 del plan, hallado por mk-mail, para la 0.3.0): **el lugar del FAB de la barra, para que
  el final del contenido no quede debajo.** A 390 × 844 desplazado al final, el último botón de Groups terminaba en
  y=724 y el `NavigationSuiteBarFab` empezaba en 708 (en el inbox, la estrella del último correo); mk-mail rellenaba a
  mano con `--mk-navigation-suite-bottom-inset` menos 64 (el alto de la barra escrito en la app).
  - `:root` recibe también **`--mk-navigation-suite-fab-inset`**: lo que el contenido deja libre arriba de la barra,
    el FAB con 16 abajo (hasta la barra) y 16 arriba (`FabSpacing` de Compose): 88 con el FAB de 56, 112 con el de 80,
    128 con el de 96; `0px` sin FAB de la barra, como rail o con la suite oculta (las mismas reglas de `:root:has()`
    que el inset de abajo, con la misma especificidad).
  - **El `PaneScaffold` lo reserva solo** al final de cada panel (`--_fab-room` en su relleno de abajo) cuando su suite
    tiene un `NavigationSuiteBarFab` y no está oculta; un scaffold anidado no lo suma dos veces. Compose deja ese
    relleno a la app (`Scaffold` da `contentPadding` sin el FAB); acá el scaffold ya reserva la zona segura y el
    asomado del sheet, y el FAB es una parte suya conocida. Cambio de conducta (CHANGELOG, `Changed`): con un FAB de
    la barra, los paneles pueden desplazarse 88 px más.
  - Fuera de un `PaneScaffold`, la app suma la variable a su relleno (`padding-block-end:
    var(--mk-navigation-suite-fab-inset, 0px)`).
  - Pruebas en `NavigationSuiteBarFab.test.tsx` (los tres tamaños, `0px` sin FAB, como rail y oculta, y el panel
    desplazado al final que termina 16 sobre el FAB a 390 × 844, que fallaba con −72); falsadas quitando la reserva
    del scaffold. Rodeo de mk-mail que se puede quitar: el relleno de `.groups, .email-list` en `app/app.css`
    (comentario "matekit finding (34)").
