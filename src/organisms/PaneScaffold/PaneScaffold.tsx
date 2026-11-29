// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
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
// Los paneles ocultos quedan montados (`display: none`): su estado de React y lo desplazado
// sobreviven al cambiar de ventana o de panel actual (comprobado en los tres motores, ADR-0030).

import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutElementProps } from '../../internal/layout-element.tsx'

/** Paneles de lista y detalle: la lista, el detalle del elemento elegido y uno extra opcional. */
export type ListDetailPaneName = 'list' | 'detail' | 'extra'
/** Paneles de contenido con apoyo: el principal, el de apoyo y uno extra opcional. */
export type SupportingPaneName = 'main' | 'supporting' | 'extra'
/** Nombre de un panel, en cualquiera de los dos casos. */
export type PaneName = ListDetailPaneName | SupportingPaneName
/** El caso: `list-detail` (`ListDetailPaneScaffold`) o `supporting` (`SupportingPaneScaffold`). */
export type PaneScaffoldVariant = 'list-detail' | 'supporting'

const PANES: Record<PaneScaffoldVariant, readonly PaneName[]> = {
  'list-detail': ['list', 'detail', 'extra'],
  supporting: ['main', 'supporting', 'extra'],
}

interface PaneScaffoldCommonProps extends LayoutElementProps {
  children?: ReactNode
}

export interface PaneScaffoldListDetailProps extends PaneScaffoldCommonProps {
  /** Lista y detalle (por defecto). Paneles `list`, `detail` y, opcional, `extra`. */
  variant?: 'list-detail' | undefined
  /**
   * The pane the user is looking at: the only one shown when the scaffold fits one pane, and one of
   * those shown when it fits more (Compose's current destination). Defaults to `list` (Compose
   * starts on the list). Not `current`, which in matekit names the current navigation destination.
   */
  pane?: ListDetailPaneName | undefined
}

export interface PaneScaffoldSupportingProps extends PaneScaffoldCommonProps {
  /** Contenido con panel de apoyo. Paneles `main`, `supporting` y, opcional, `extra`. */
  variant: 'supporting'
  /** The pane the user is looking at (see the list-detail `pane`). Defaults to `main`. */
  pane?: SupportingPaneName | undefined
}

export type PaneScaffoldProps = PaneScaffoldListDetailProps | PaneScaffoldSupportingProps

/**
 * Counts panes by **its own width, not the window's** (unlike `NavigationSuite`, which follows the
 * window): inside a layout with its own sidebar, a 900 px window can show the rail and a single pane.
 * Material 3 pane layout, list-detail or content with a supporting pane, showing one, two or three
 * panes like Compose's `ListDetailPaneScaffold` and `SupportingPaneScaffold`.
 *
 * ```tsx
 * <PaneScaffold pane={selected ? 'detail' : 'list'}>
 *   <NavigationSuite aria-label="Main">…</NavigationSuite>
 *   <Pane name="list" render={<nav aria-label="Messages" />}>
 *     <TopAppBar><TopAppBarTitle>Inbox</TopAppBarTitle></TopAppBar>
 *     <List>…</List>
 *   </Pane>
 *   <Pane name="detail" render={<main />}>
 *     <TopAppBar>…</TopAppBar>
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
 *   content (a flex item without a width), give it a width. Whatever the app shows depending on the
 *   number of panes (a back button only needed with one) uses the same container:
 *   `@container mk-pane-scaffold (width >= 52.5rem) { … }`.
 * - **Which:** with one, the `pane`. With more, the `pane` and the higher-priority ones (Compose: the
 *   detail or the main pane, then the list or the supporting one, then the extra), from start to end:
 *   list, detail, extra; or main, supporting, extra. The rest stay mounted and hidden (also from
 *   accessibility): their state and scroll position are kept.
 * - **Widths:** the secondary pane is 360 (412 from 1200), the detail or main pane takes the rest, 24
 *   between panes; if they do not fit, all shrink equally (Compose's split).
 * - **Look (kit):** `surface` background. From a scaffold width of 600, panes with a surface (all but
 *   the list, or what `surface` says) are `surface-container-lowest` with a 28 top radius, 24 below
 *   the top edge and down to the bottom one, 24 at the start (0 next to the rail) and 16 at the end.
 *   Narrower (a phone, or a scaffold in little room), panes touch the edges, with no surface.
 * - **Scrolling:** each pane scrolls on its own; a `TopAppBar` as first child sticks and collapses
 *   inside its pane (ADR-0024).
 * - **Navigation:** a `NavigationSuite` child places itself: the rail at the start (panes stick to it)
 *   and the bar at the bottom, full width. Rail or bar is still decided by the window (ADR-0029).
 * - **Height:** the window's (`100dvh`); inside another layout, set it with `style` or a class.
 * - **Safe areas** (`env(safe-area-inset-*)`, with `viewport-fit=cover`): above the panes, on the sides
 *   and at the bottom (inside the pane, so it scrolls to the end), except where the `NavigationSuite`
 *   already takes them.
 *
 * Native props, `ref` and `render` (for example `render={<div role="presentation" />}`) reach the root
 * `<div>`.
 */
export function PaneScaffold({ variant = 'list-detail', pane, className, style, children, ...props }: PaneScaffoldProps) {
  const shown = pane ?? (variant === 'supporting' ? 'main' : 'list')
  if (isDevelopment()) warnPanesNotInVariant(variant, children)
  return layoutElement(
    'PaneScaffold',
    cx('mk-pane-scaffold', className),
    style,
    { ...props, 'data-variant': variant, 'data-current': shown },
    // La grilla va en un hijo: la raíz es el contenedor cuyo ancho deciden las container queries, y
    // una container query no puede cambiar al propio contenedor (ADR-0030).
    <div className="mk-pane-scaffold-grid">{children}</div>,
  )
}

export interface PaneProps extends LayoutElementProps {
  /**
   * Qué panel es: `list`, `detail` o `extra` en lista y detalle; `main`, `supporting` o `extra` en
   * contenido con apoyo. Decide su lugar, su prioridad y su ancho.
   */
  name: PaneName
  /**
   * Si lleva superficie propia (`surface-container-lowest`, radio 28) desde 600 de ancho. Por defecto
   * todos menos `list`, que va sobre el fondo como en el kit (sus elementos traen su fondo). En una
   * ventana compacta ningún panel la lleva.
   */
  surface?: boolean | undefined
  children?: ReactNode
}

/**
 * Un panel del `PaneScaffold`: un `<div>` que se desplaza por su cuenta (o el elemento de `render`:
 * `<main />` para el detalle, `<nav aria-label="…" />` o `<section aria-label="…" />` para la lista).
 * Va como hijo directo del scaffold, en el orden de inicio a fin (lista, detalle, extra), que es
 * también el orden de lectura y de Tab.
 *
 * Su primer hijo puede ser un `TopAppBar`: se pega arriba del panel y colapsa con lo que se desplaza
 * adentro. Las props nativas, `ref` y `render` llegan al elemento.
 */
export function Pane({ name, surface = name !== 'list', className, style, children, ...props }: PaneProps) {
  return layoutElement(
    'Pane',
    cx('mk-pane', className),
    style,
    { ...props, 'data-pane': name, 'data-surface': surface ? '' : undefined },
    children,
  )
}

/** Los `Pane` entre los hijos: directos, en arrays y en fragmentos. */
function panesIn(children: ReactNode): PaneName[] {
  const names: PaneName[] = []
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ children?: ReactNode; name?: PaneName }>(child)) continue
    if (child.type === Pane && child.props.name) names.push(child.props.name)
    else if (child.type === Fragment) names.push(...panesIn(child.props.children))
  }
  return names
}

/**
 * En desarrollo, avisa una vez si un `Pane` tiene un nombre de otro caso (`main` en lista y detalle):
 * nunca se mostraría. Mira los hijos directos, en arrays y en fragmentos; no ve los paneles que
 * dibuja otro componente.
 */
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
