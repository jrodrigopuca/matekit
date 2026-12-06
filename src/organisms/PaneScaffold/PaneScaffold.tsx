// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'. Lo
// único cliente son dos partes aisladas como TopAppBarScroll (ADR-0024): la grilla con el contexto de
// usePaneScaffold y del panel actual (PaneScaffoldGrid, ADR-0053), y el elemento de cada `Pane`, que lee de
// ese contexto si es el actual para ponerse role="main" (PaneElement, ADR-0057). El scaffold, los paneles y
// su contenido se siguen renderizando desde un Server Component.
// Paneles de lista y detalle y de contenido con panel de apoyo, como ListDetailPaneScaffold y
// SupportingPaneScaffold de Compose (docs/research/11-disposicion-adaptable-compose.md § 2). API y
// motivos: ADR-0030.
//
// Todo lo que cambia con el ancho es CSS (pane-scaffold.css): cuántos paneles se ven, cuáles, su
// ancho, su superficie y los márgenes salen del ancho del propio scaffold (container queries sobre la
// raíz, con los cortes de ventana de Compose); la ubicación del NavigationSuite (rail o barra) sigue
// a la ventana, como la suite. Las zonas seguras también son CSS. El componente solo escribe el caso y el
// panel de `pane` en atributos (`data-variant`, `data-current`) y el nombre de cada panel
// (`data-pane`); así el HTML del servidor ya es el correcto y no hay salto al hidratar.
//
// Los paneles ocultos quedan montados (`visibility: hidden`): su estado de React y lo desplazado
// sobreviven al cambiar de ventana o de panel actual (comprobado en los tres motores, ADR-0030).

import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutElementProps } from '../../internal/layout-element.tsx'
import { PaneElement } from './PaneElement.tsx'
import { PaneScaffoldGrid } from './PaneScaffoldGrid.tsx'

/** List-detail panes: the list, the detail of the chosen item and an optional extra one. */
export type ListDetailPaneName = 'list' | 'detail' | 'extra'
/** Supporting-pane panes: the main one, the supporting one and an optional extra one. */
export type SupportingPaneName = 'main' | 'supporting' | 'extra'
/** A pane's name, in either variant. */
export type PaneName = ListDetailPaneName | SupportingPaneName
/** The variant: `list-detail` (`ListDetailPaneScaffold`) or `supporting` (`SupportingPaneScaffold`). */
export type PaneScaffoldVariant = 'list-detail' | 'supporting'

const PANES: Record<PaneScaffoldVariant, readonly PaneName[]> = {
  'list-detail': ['list', 'detail', 'extra'],
  supporting: ['main', 'supporting', 'extra'],
}

interface PaneScaffoldCommonProps extends LayoutElementProps {
  /**
   * Whether the current pane (the `pane`) is the page's `main` landmark: its `Pane` gets `role="main"` unless it
   * has a `role` of its own. Set it to `false` when the app already has its own `<main>` around the scaffold (a
   * page can have only one), and then name the panes' landmarks yourself. Defaults to `true`.
   */
  mainLandmark?: boolean | undefined
  children?: ReactNode
}

export interface PaneScaffoldListDetailProps extends PaneScaffoldCommonProps {
  /** List and detail. Panes `list`, `detail` and, optionally, `extra`. Defaults to `list-detail`. */
  variant?: 'list-detail' | undefined
  /**
   * The pane the user is looking at: the only one shown when the scaffold fits one pane, and one of
   * those shown when it fits more (Compose's current destination). Defaults to `list` (Compose
   * starts on the list). Not `current`, which in matekit names the current navigation destination.
   */
  pane?: ListDetailPaneName | undefined
}

export interface PaneScaffoldSupportingProps extends PaneScaffoldCommonProps {
  /** Content with a supporting pane. Panes `main`, `supporting` and, optionally, `extra`. */
  variant: 'supporting'
  /** The pane the user is looking at (see the list-detail `pane`). Defaults to `main`. */
  pane?: SupportingPaneName | undefined
}

export type PaneScaffoldProps = PaneScaffoldListDetailProps | PaneScaffoldSupportingProps

/**
 * Material 3 pane layout, list-detail or content with a supporting pane, showing one, two or three
 * panes like Compose's `ListDetailPaneScaffold` and `SupportingPaneScaffold`. It counts panes by
 * **its own width, not the window's** (unlike `NavigationSuite`, which follows the window): inside a
 * layout with its own sidebar, a 900 px window can show the rail and a single pane.
 *
 * ```tsx
 * <PaneScaffold pane={selected ? 'detail' : 'list'}>
 *   <NavigationSuite aria-label="Main">…</NavigationSuite>
 *   <Pane name="list" render={<section aria-label="Inbox" />}>
 *     <TopAppBar><TopAppBarTitle>Inbox</TopAppBarTitle></TopAppBar>
 *     <List>…</List>
 *   </Pane>
 *   <Pane name="detail" render={<section aria-labelledby="subject" />}>
 *     <TopAppBar><TopAppBarTitle id="subject">…</TopAppBarTitle></TopAppBar>
 *     …
 *   </Pane>
 * </PaneScaffold>
 * ```
 *
 * - **How many panes:** by the width **of the scaffold** (rail included), with the window size class
 *   breakpoints: 1 below 840 px (`WINDOW_WIDTH.expanded`), 2 from 840 and 3 from 1200
 *   (`WINDOW_WIDTH.large`). Full screen, that is Compose's rule; inside a narrower layout (an app
 *   sidebar), it counts the room it really has. They are container queries: no JavaScript, also from
 *   a Server Component. The root has `container-type: inline-size`: in a context that sizes to its
 *   content (a flex item without a width), give it a width.
 * - **What depends on the number of panes:** the scaffold publishes it, so the app does not repeat its
 *   breakpoints. For CSS, the scaffold sets the read-only `--mk-pane-scaffold-panes` (`1`, `2` or `3`: the
 *   panes **shown**, not the ones that fit, so a single `Pane` is `1` at any width) on its children and
 *   everything inside them, also in the server HTML; read it with a style query, for example
 *   `@container not style(--mk-pane-scaffold-panes: 1) { .back { display: none } }` for a back button only
 *   needed with one pane. In app logic, `usePaneScaffold()` from any
 *   descendant: `{ panes, isShown(name) }`, or `null` on the server and during hydration (the list row
 *   that is `current` only while its detail shows). The container query on the scaffold
 *   (`@container mk-pane-scaffold (width >= 52.5rem) { … }`) still works.
 * - **Which:** with one, the `pane`. With more, the `pane` and the higher-priority ones (Compose: the
 *   detail or the main pane, then the list or the supporting one, then the extra), from start to end:
 *   list, detail, extra; or main, supporting, extra. The rest stay mounted and hidden (also from
 *   accessibility): their state and scroll position are kept. Only the panes that exist take room: a
 *   scaffold with a single `Pane` (a screen with no supporting content) fills the width at any size,
 *   and the detail or main pane with the extra one and no list or supporting pane shows those two.
 * - **Landmarks:** the `Pane` that is the `pane` is the page's `main` on its own (`role="main"`), so there
 *   is always exactly one visible `main` (on a phone, whichever pane is on screen) and the
 *   `NavigationSuite`, a `<nav>`, stays outside it. It also works when the panes come from other
 *   components (a Next.js page inside a layout) and it is already in the server HTML. Give each pane a
 *   named `<section>` with `render`, as in the example: the others stay named regions. Changing `pane`
 *   changes the attribute, never the element, so the pane is not mounted again and keeps its state and
 *   scroll position. A `role` of your own on a `Pane` wins (`role={pane === 'list' ? 'main' : undefined}`,
 *   the recipe before 0.5.0, still works), and a `render` element that is already a landmark
 *   (`<main>`, `<nav>`, `<aside>`) keeps it; a fixed `render={<main />}` is only for a pane that is always
 *   the only one (a single-pane screen). If the app already has its own `<main>` around the scaffold, set
 *   `mainLandmark={false}`.
 * - **Widths:** the secondary pane is 360 (412 from 1200), the detail or main pane takes the rest, 24
 *   between panes; if they do not fit, all shrink equally (Compose's split).
 * - **Look (kit):** `surface` background. From a scaffold width of 600, panes with a surface (all but
 *   the list, or what `surface` says) are `surface-container-lowest` with a 28 top radius, 24 below
 *   the top edge and down to the bottom one, 24 at the start (0 next to the rail) and 16 at the end.
 *   Narrower (a phone, or a scaffold in little room), panes touch the edges, with no surface.
 * - **Scrolling:** each pane scrolls on its own; a `TopAppBar` as first child sticks and collapses
 *   inside its pane (ADR-0024).
 * - **Navigation:** a `NavigationSuite` child places itself: the rail at the start (panes stick to it)
 *   and the bar at the bottom, full width. Rail or bar is still decided by the window (ADR-0029). With
 *   a `NavigationSuiteBarFab` showing, each pane ends with room for the FAB
 *   (`--mk-navigation-suite-fab-inset`), so scrolled to the end its content is not under the FAB.
 * - **Height:** the window's (`100dvh`); inside another layout, set it with `style` or a class.
 * - **Safe areas** (`env(safe-area-inset-*)`, with `viewport-fit=cover`): above the panes, on the sides
 *   and at the bottom (inside the pane, so it scrolls to the end), except where the `NavigationSuite`
 *   already takes them.
 *
 * Native props, `ref` and `render` (for example `render={<div role="presentation" />}`) reach the root
 * `<div>`.
 */
export function PaneScaffold({ variant = 'list-detail', pane, mainLandmark = true, className, style, children, ...props }: PaneScaffoldProps) {
  const shown = pane ?? (variant === 'supporting' ? 'main' : 'list')
  if (isDevelopment()) warnPanesNotInVariant(variant, children)
  return layoutElement(
    'PaneScaffold',
    cx('mk-pane-scaffold', className),
    style,
    { ...props, 'data-variant': variant, 'data-current': shown },
    // La grilla va en un hijo: la raíz es el contenedor cuyo ancho deciden las container queries, y
    // una container query no puede cambiar al propio contenedor (ADR-0030). La dibuja la parte cliente,
    // que suma el contexto de usePaneScaffold (ADR-0053) y el panel actual que leen los `Pane` (ADR-0057).
    <PaneScaffoldGrid pane={shown} mainLandmark={mainLandmark}>
      {children}
    </PaneScaffoldGrid>,
  )
}

export interface PaneProps extends LayoutElementProps {
  /**
   * Which pane it is: `list`, `detail` or `extra` in list-detail; `main`, `supporting` or `extra` in
   * supporting. It decides its place, its priority and its width.
   */
  name: PaneName
  /**
   * Whether it has its own surface (`surface-container-lowest`, radius 28) from a width of 600.
   * Defaults to `true` for every pane except `list`, which sits on the background as in the kit (its
   * items bring their own background). In a compact window no pane has one.
   */
  surface?: boolean | undefined
  children?: ReactNode
}

/**
 * A pane of the `PaneScaffold`: a `<div>` that scrolls on its own (or the `render` element, usually a
 * named `<section aria-label="…" />`). While it is the scaffold's `pane` it is the page's `main`
 * landmark (`role="main"`), with no code in the app: a `role` of your own wins, a `render` element that
 * is already a landmark (`<main>`, `<nav>`, `<aside>`) keeps it, and the scaffold's
 * `mainLandmark={false}` turns it off (see Landmarks in `PaneScaffold`). It goes in the scaffold in
 * start-to-end order (list, detail, extra), which is also the reading and Tab order; it can be drawn by a
 * component of your own (a page inside a layout) and still knows whether it is the current one. Outside a
 * `PaneScaffold` it never gets the role.
 *
 * Its first child can be a `TopAppBar`: it sticks to the top of the pane and collapses as the pane
 * scrolls. Native props, `ref` and `render` reach the element. Its content renders where it is written
 * (from a Server Component, on the server); only the pane's element reads the scaffold on the client.
 */
export function Pane({ name, surface = name !== 'list', className, style, children, ...props }: PaneProps) {
  // El elemento se arma acá (universal); la parte cliente solo le suma role="main" si es el panel actual.
  return (
    <PaneElement name={name}>
      {layoutElement(
        'Pane',
        cx('mk-pane', className),
        style,
        { ...props, 'data-pane': name, 'data-surface': surface ? '' : undefined },
        children,
      )}
    </PaneElement>
  )
}

// Los `Pane` entre los hijos: directos, en arrays y en fragmentos.
function panesIn(children: ReactNode): PaneName[] {
  const names: PaneName[] = []
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ children?: ReactNode; name?: PaneName }>(child)) continue
    if (child.type === Pane && child.props.name) names.push(child.props.name)
    else if (child.type === Fragment) names.push(...panesIn(child.props.children))
  }
  return names
}

// En desarrollo, avisa una vez si un `Pane` tiene un nombre de otro caso (`main` en lista y detalle):
// nunca se mostraría. Mira los hijos directos, en arrays y en fragmentos; no ve los paneles que
// dibuja otro componente.
function warnPanesNotInVariant(variant: PaneScaffoldVariant, children: ReactNode) {
  const valid = PANES[variant]
  for (const name of panesIn(children)) {
    if (valid.includes(name)) continue
    mkWarn(
      'MK_PANE_NOT_IN_VARIANT',
      {
        component: 'PaneScaffold',
        problem: `has a <Pane name="${name}">, which is not a pane of variant="${variant}" and is never shown`,
        fix: `use one of ${valid.map((n) => `"${n}"`).join(', ')}, or set variant="${variant === 'list-detail' ? 'supporting' : 'list-detail'}"`,
      },
      { name, variant, valid },
    )
  }
}
