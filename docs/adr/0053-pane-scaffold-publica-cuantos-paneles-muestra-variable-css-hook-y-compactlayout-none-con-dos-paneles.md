# ADR-0053: El PaneScaffold publica cuántos paneles muestra (una variable de CSS y un hook), y `compactLayout="none"` no oculta la barra cuando caben dos paneles

- Status: accepted (2026-12-05, por el autor, con las cuatro decisiones abiertas tal como las recomienda este ADR)
- Complementa: [ADR-0030](0030-scaffold-de-paneles-con-una-grilla-por-media-queries-paneles-montados-y-bottom-sheet-standard.md)
  (el scaffold, que cuenta los paneles por su propio ancho con container queries),
  [ADR-0029](0029-navigation-suite-con-una-sola-estructura-y-media-queries-y-navigation-rail-modal.md) y
  [ADR-0045](0045-lo-que-flota-con-la-navigation-suite-forma-en-root-fab-de-la-barra-y-snackbar-encima.md) (la suite y
  sus variables en `:root`), [ADR-0003](0003-componentes-universales-e-interactivos.md) (universal y cliente),
  [ADR-0024](0024-top-app-bar-sticky-en-su-contenedor-animaciones-por-desplazamiento-y-parte-cliente-aislada.md) (una
  parte cliente aislada dentro de un componente universal).
- Drivers:
  - **M47, punto 1 de la `0.5.0`** (revisión de UX/UI de mk-mail y evaluación técnica, 2026-12-05). El scaffold sabe
    cuántos paneles muestra y no se lo dice a nadie. mk-mail se lo pregunta cuatro veces: dos repiten la container query
    de 52.5rem (`.detail-back`, `.details-button`) y dos lo necesitan en JavaScript y hoy están mal.
  - **El hallazgo de severidad alta:** en un teléfono acostado (844 × 390), la conversación de Direct Messages muestra
    dos paneles sin barra, sin rail y sin flecha de volver (comprobado: el rail mide 0×0, `.detail-back` tiene
    `display: none`). mk-mail pide `compactLayout="none"` para la conversación a pantalla completa en el teléfono; en
    una ventana baja pero ancha, el scaffold muestra dos paneles y la suite igual se oculta.
  - **El ítem "abierto" sin detalle:** en el teléfono, la lista de correos marca un ítem como actual (`current`) aunque
    el detalle no se vea; la app no tiene cómo saber si el detalle está a la vista.
  - **El FAB extendido** del inbox depende de lo mismo.
- Fuentes:
  - **Compose** (`androidx/androidx`, `compose/material3/adaptive/adaptive-layout`, leído el 2026-12-05):
    `calculatePaneScaffoldDirective` decide `maxHorizontalPartitions` por la clase de ancho de la ventana: 1 en
    compacta y mediana, 2 en expandida, 3 arriba (`PaneScaffoldDirective.kt`, `61b015c30d`). `calculateThreePaneScaffoldValue`
    le asigna a cada panel un `PaneAdaptedValue` (`Expanded`, `Hidden` o `Levitated`), y la app pregunta por el panel:
    `scaffoldValue[ListDetailPaneScaffoldRole.Detail] == PaneAdaptedValue.Hidden` (`ThreePaneScaffoldValue.kt`,
    `PaneAdaptedValue.kt`, `0e6d66048a`). El conteo (`expandedCount`) es interno: lo público es el estado de cada panel.
  - **El kit** no cubre el comportamiento: dibuja pantallas de uno, dos y tres paneles.
  - **matekit hoy** (ADR-0030): el scaffold cuenta por su propio ancho con `@container mk-pane-scaffold`, sin
    JavaScript; la suite decide barra, rail u oculta por la ventana con media queries, y publica en `:root`
    `--mk-navigation-suite-layout` y los insets con `:has()` (ADR-0045). Desde `:root` no se ven las container queries
    del scaffold: por eso que `compactLayout` "cuente paneles" no sale solo publicando un número.
  - **Style queries** sobre propiedades heredadas: responden en los tres motores de Playwright (`docs/motores.md`
    § CSS nuevo, ADR-0045 y M21); la librería ya las usa (`--mk-contrast-level`, `--mk-navigation-suite-layout`).

## Decisión propuesta

### 1. Una variable de CSS: `--mk-pane-scaffold-panes`

El scaffold escribe `--mk-pane-scaffold-panes` (`1`, `2` o `3`) en sus hijos directos (los paneles, la suite y lo que
la app ponga), desde las mismas container queries que reparten los paneles: sin JavaScript, también en el HTML del
servidor. Cuenta los paneles que **se muestran**, no los que caben: un scaffold de un solo `Pane` vale `1` a cualquier
ancho (como hoy, cuando ocupa todo).

- La app la lee con una style query, sin repetir el corte de 52.5rem:
  `@container style(--mk-pane-scaffold-panes: 1) { .detail-back { … } }`. La container query de hoy sigue valiendo.
- Pública y de solo lectura, como `--mk-navigation-suite-layout` (ADR-0045) y `--mk-contrast-level` (ADR-0008).

### 2. Un hook: `usePaneScaffold()`

Para la lógica de la app (qué es `current`, si se muestra un botón), en el estilo de Compose: el estado de cada panel,
no solo el número.

```tsx
const scaffold = usePaneScaffold()
// En el servidor y antes de medir: null (no se sabe). Después:
// { panes: 1 | 2 | 3, isShown: (name: PaneName) => boolean }
const detailVisible = scaffold?.isShown('detail') ?? false
<ListItem current={detailVisible && id === openId}>…</ListItem>
```

- Se usa dentro del `PaneScaffold` (cualquier descendiente). Fuera, error de uso con código propio (`MK_PART_OUTSIDE_PARENT`).
- **Cómo lo sabe:** el `PaneScaffold` (universal) suma una parte cliente chica, como la `TopAppBar` (ADR-0024), que
  envuelve a los hijos con el contexto, observa el ancho del scaffold (`ResizeObserver`) y lee el estado del CSS: el
  número de la variable del punto 1 y qué paneles se ven. Así **los cortes viven solo en el CSS**; el hook no repite
  840 ni 1200.
- **`null` en el servidor y en la hidratación** (`useSyncExternalStore` con `getServerSnapshot` en `null`), para que el
  HTML del servidor y el primer render del cliente coincidan. La app elige qué hacer mientras tanto.
- El nombre en singular y sin "Panes": devuelve el estado del scaffold, y deja lugar para sumar otros datos sin
  renombrar (por ejemplo el panel actual, punto 6 de M47).

### 3. `compactLayout="none"` no oculta la barra si la ventana es lo bastante ancha para dos paneles

Hoy `compactLayout="none"` oculta la suite en toda ventana compacta: `(width < 37.5rem), (height < 30rem)`. La regla
pasa a `(width < 37.5rem), (height < 30rem) and (width < 52.5rem)`: un teléfono acostado de 844 de ancho muestra dos
paneles, ahí no hay pantalla inmersiva y la barra vuelve. Se cambian las dos reglas (el `display: none` de la suite y
el `:root:has(…)` de las variables del ADR-0045), así los insets siguen coincidiendo con lo que se ve.

- **Por la ventana, no por el scaffold:** desde `:root` no se ve la container query (ver Fuentes). Coincide con el
  conteo del scaffold cuando el scaffold ocupa la ventana, que es el caso de `compactLayout` (una suite dentro del
  scaffold, en un teléfono). Un scaffold más angosto que la ventana (dentro de una barra lateral propia) en una
  ventana baja y ancha podría mostrar un panel con la barra visible: se documenta.
- Es lo que haría Compose en ese teléfono: ancho expandido (2 particiones) y alto compacto, con `NavigationBar`.
- Arregla el hallazgo de severidad alta **sin cambios en mk-mail** y sin JavaScript.

## Opciones descartadas

- **Solo el número (sin `isShown`):** obliga a la app a recalcular la prioridad de los paneles (Compose: el actual,
  después el detalle o el principal, después la lista o el de apoyo). El estado por panel es lo que expone Compose.
- **El hook con los cortes en JavaScript** (`matchMedia` con `WINDOW_WIDTH.expanded`): cuenta por la ventana y no por el
  scaffold, y repite los cortes del CSS.
- **Que `compactLayout` lea `--mk-pane-scaffold-panes`** con una style query: oculta bien la suite, pero las variables
  de `:root` (insets, FAB) no se enteran y los paneles quedarían debajo de la barra o con hueco.
- **Un `onPanesChange` en el `PaneScaffold`:** una función como prop impide renderizarlo desde un Server Component.

## Consecuencias

- El `PaneScaffold` deja de ser solo universal: suma una parte cliente chica (el contexto y el `ResizeObserver`), que se
  hidrata aunque la app no use el hook. Sigue renderizándose en el servidor.
- `compactLayout="none"` cambia en un caso (ventana baja de 840 o más): la barra se ve. Va en el CHANGELOG como cambio
  de comportamiento.
- mk-mail: la navegación acostado se arregla sola; `current` y el FAB extendido pasan a `usePaneScaffold()`;
  `.detail-back` y `.details-button` pueden pasar a la style query.

## Decisiones abiertas (para el autor)

1. **El nombre de la variable:** `--mk-pane-scaffold-panes`. Recomiendo este.
2. **El hook:** `usePaneScaffold()` con `{ panes, isShown(name) }` y `null` en el servidor. Recomiendo este, por ser lo
   que expone Compose.
3. **La parte cliente dentro del `PaneScaffold`** (se hidrata siempre) o un componente aparte que la app pone solo si
   usa el hook (`<PaneScaffoldState>`). Recomiendo dentro: una sola forma de usarlo, y el costo es chico.
4. **`compactLayout="none"` con el corte de 52.5rem por la ventana.** Recomiendo aceptarlo con la salvedad documentada.

## Pruebas previstas

- La variable vale 1, 2 y 3 en los anchos de corte, y 1 con un solo `Pane` a cualquier ancho; una style query de la app
  la lee (los tres motores).
- El hook: `null` en el servidor y en la hidratación sin advertencias; después, `panes` e `isShown` correctos en 400,
  900 y 1300, y al cambiar `pane`; se actualiza al cambiar el ancho; error fuera del scaffold.
- `compactLayout="none"`: oculta a 390 × 844; se ve a 844 × 390, con `--mk-navigation-suite-layout: bar` y el inset de 64;
  sigue oculta a 700 × 390.

## Actualización (2026-12-05): implementación

Hecho tal como está decidido. Lo que quedó resuelto al implementar:

- **La variable se escribe en la grilla** (`.mk-pane-scaffold-grid`), con `1` por defecto y `2` o `3` junto a cada
  `--_panes` de las reglas que eligen una plantilla de dos o tres pistas: los hijos directos la heredan y el número no
  puede separarse de la plantilla. Un scaffold anidado escribe la suya.
- **La parte cliente es `PaneScaffoldGrid`** (`'use client'`, junto al componente, como `TopAppBarScroll`): dibuja la
  grilla con el contexto. `PaneScaffold` sigue sin la directiva. Los observadores (`ResizeObserver` sobre la raíz;
  `MutationObserver` sobre `data-current`, `data-variant`, los paneles que entran o salen y su `data-pane`) existen
  solo mientras alguien usa el hook: sin consumidores, la parte cliente hidrata pero no mide.
- **`isShown` lee la `visibility` calculada de cada `Pane`** hijo directo, no las variables internas: un panel que no
  existe da `false` aunque sea el `pane`. Si el `pane` no existe, `panes` vale 1 y ningún `isShown` es `true`, como la
  variable. Antes de medir, el hook devuelve `null` también en un montaje solo de cliente.
- **El error fuera del scaffold** es un `mkError` con `MK_PART_OUTSIDE_PARENT` ("was called outside a
  `<PaneScaffold>`"), con `details.parent`; el catálogo (`docs/diagnostics.md`) suma el hook.
- **Una tercera regla, que este ADR no nombraba:** con la barra a la vista en una ventana baja desde 52.5rem, el
  `--_bottom` de `pane-scaffold.css` vuelve a `0px`; si no, el panel conservaba la zona segura de abajo, que en ese caso
  es de la barra. Un cambio en esta condición va en las dos reglas de `navigation-suite.css` y en esta.
- **La documentación recomienda `@container not style(--mk-pane-scaffold-panes: 1)`** para lo que se oculta con más de un
  panel (el botón de volver); `not` responde en los tres motores (`docs/motores.md`). El Overview de la página ya no marca
  `current` en la lista sin detalle a la vista; el patrón está en el ejemplo "What is shown".
- **Pruebas:** `PaneScaffoldPanes.test.tsx` (18, fallaban las 18 con un hook que devolvía `null`) y
  `NavigationSuiteHidden.test.tsx` (5: las de 844 × 390 con y sin FAB y la de la zona segura fallaban; las de 390 × 844 y
  700 × 390 fijan lo que no cambia). Falsificado rompiendo la plantilla de tres paneles, la condición del `:root`, la del
  `display: none` de la suite y la regla de `--_bottom`: falla alguna prueba en cada caso.

