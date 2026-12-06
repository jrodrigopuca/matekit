// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Elige entre barra y rail con media queries (navigation-suite.css), no con JavaScript: el mismo
// HTML sirve en el servidor y en el cliente, y no hay salto al hidratar (ADR-0029).
//
// Una sola estructura: un <nav> con destinos que son los de la NavigationBar (la base compartida
// de src/internal/navigation-item.tsx con la clase `mk-navigation-bar-item`, más
// `mk-navigation-suite-item`). Se puede porque el destino del rail contraído es, en el kit y en
// Compose, el destino vertical de la barra en una columna de 96 (indicador 56 × 32, etiqueta
// debajo, 64 de alto). Lo que cambia por ventana es el contenedor (fila abajo o columna al inicio)
// y, en la barra con alto compact, la disposición horizontal de los destinos. Las pruebas comparan
// cada presentación con una NavigationBar y un NavigationRail reales.
//
// Partes (ADR-0002): NavigationSuiteHeader (el bloque superior del rail; en la barra no se
// muestra), NavigationSuiteItem, NavigationSuiteItemIcon y NavigationSuiteItemLabel, con los mismos
// contratos que las de NavigationBar (enlace, botón o `render`, ADR-0010 y ADR-0020; `current` con
// `aria-current="page"`; `Badge` como hija).

import type { HTMLAttributes, Ref } from 'react'
import type {
  ButtonElementProps,
  LinkElementProps,
  RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import { cx } from '../../internal/interactive.tsx'
import { navigationItem, type NavigationItemOwnProps } from '../../internal/navigation-item.tsx'
import { warnTooManyDestinations } from '../../internal/navigation-count.ts'

/**
 * Which presentation it uses. With `auto` (the default) the window chooses, following Compose's
 * rule (`NavigationSuiteScaffoldDefaults.navigationSuiteType`):
 * - compact width (under 600 px, `WINDOW_WIDTH.medium`): a bar with vertical destinations;
 * - otherwise, compact height (under 480 px, `WINDOW_HEIGHT.medium`; a phone in landscape): a bar
 *   with horizontal destinations;
 * - otherwise: a collapsed rail (also from 1200 px: matekit, like Compose, does not expand the rail
 *   by itself).
 *
 * `bar` always uses the bar (vertical destinations at compact width, horizontal from 600) and
 * `rail` the collapsed rail, in any window. `none` shows nothing in any window (Compose's
 * `NavigationSuiteType.None`): a full-screen task. To hide it only where it would be a bar, use
 * `compactLayout="none"` with `auto`. The native `hidden` attribute hides it the same way as `none`,
 * with any `layout`.
 */
export type NavigationSuiteLayout = 'auto' | 'bar' | 'rail' | 'none'

/**
 * What `layout="auto"` shows in a compact window (under 600 wide, or under 480 tall and under 840 wide):
 * `bar` or `none`.
 */
export type NavigationSuiteCompactLayout = 'bar' | 'none'

/** Whether the destinations show their labels. */
export type NavigationSuiteLabels = 'visible' | 'hidden'

export interface NavigationSuiteProps extends HTMLAttributes<HTMLElement> {
  /**
   * Presentation: `auto` (by the window), `bar`, `rail` or `none` (hidden). See `NavigationSuiteLayout`.
   * Defaults to `auto`.
   */
  layout?: NavigationSuiteLayout | undefined
  /**
   * With `layout="auto"`, what a compact window shows where `auto` picks the bar: `bar` or `none`, no
   * navigation at all, like Compose's `NavigationSuiteType.None` chosen for a compact window. For a
   * screen that needs the whole height on a phone, such as a conversation with the on-screen keyboard
   * open. `none` hides it under 600 px wide, and under 480 px tall only while the window is also under
   * 840 px wide (`WINDOW_WIDTH.expanded`): a phone in landscape at 840 or wider fits two panes, so there
   * is no full-screen view and the bar stays (with `bar` in `--mk-navigation-suite-layout` and its
   * insets). Wider and taller windows keep the rail. It decides by the **window**, not by a
   * `PaneScaffold`'s width: it matches the scaffold's pane count when the scaffold fills the window; a
   * scaffold narrower than the window (beside a sidebar of your own) in a short, wide window can show one
   * pane with the bar visible. Still CSS only: it follows the window without JavaScript. Ignored with
   * another `layout`. Defaults to `bar`.
   */
  compactLayout?: NavigationSuiteCompactLayout | undefined
  /**
   * Destination labels: `visible` (the default) or `hidden`, icons only in the bar and the rail
   * (Compose's `NavigationSuiteItem` with `label = null`; `NavigationRail collapsedLabels="hidden"`).
   * Hidden, the rail draws a 56 × 56 indicator and the bar the 56 × 32 one centered in its 64 (also in
   * a short window, where labeled destinations go beside the icon). Each `NavigationSuiteItemLabel`
   * stays in the DOM, out of sight, as the destination's accessible name: keep writing it. Labels
   * help people recognize the destinations; hide them only when the icons are unmistakable.
   */
  labels?: NavigationSuiteLabels | undefined
  /** Ref to the `<nav>`. */
  ref?: Ref<HTMLElement> | undefined
}

/**
 * Adaptive navigation: the destinations are written once and shown as a `NavigationBar` or as a
 * collapsed `NavigationRail` depending on the window, like Compose's `NavigationSuiteScaffold`. To
 * choose by hand, use `NavigationBar` and `NavigationRail` directly.
 *
 * ```tsx
 * <NavigationSuite aria-label="Main">
 *   <NavigationSuiteHeader>
 *     <Fab label="Write"><EditIcon /></Fab>
 *   </NavigationSuiteHeader>
 *   <NavigationSuiteItem href="/" current>
 *     <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
 *     <NavigationSuiteItemLabel>Home</NavigationSuiteItemLabel>
 *   </NavigationSuiteItem>
 *   …
 * </NavigationSuite>
 * ```
 *
 * - **No JavaScript:** the choice is CSS (media queries with the `WINDOW_WIDTH` and
 *   `WINDOW_HEIGHT` breakpoints), so it works from a Server Component and does not change on
 *   hydration.
 * - **Bar:** 64 tall on `surface-container`, destinations spread out, safe area at the bottom and
 *   the sides. **Rail:** 96 wide, no background, as tall as its container (scrolls if it does not
 *   fit), 44 at the top and 56 at the bottom, 4 between destinations, safe area at the top, bottom
 *   and start.
 * - **Placement:** the app places it in its layout (at the bottom for the bar, at the start for the
 *   rail) with the same media queries (`(width < 37.5rem), (height < 30rem)`), or puts it inside a
 *   `PaneScaffold`, which places it.
 * - **What floats with it, without repeating the media query:** while a suite is on the page, the
 *   root (`:root`) gets `--mk-navigation-suite-layout` (`bar` or `rail`, resolved) and
 *   `--mk-navigation-suite-bottom-inset` (what the bar takes at the bottom, without the device's safe
 *   area: 64 px, plus the `NavigationSuiteBarFab` and its 16 px gap; `0px` as a rail). The
 *   `SnackbarHost` snackbar rises by it; an app rule can use it in `calc()` or react to the form with
 *   a style query: `@container style(--mk-navigation-suite-layout: bar) { … }`. It assumes one suite
 *   per page, at the bottom of the window.
 * - `--mk-navigation-suite-fab-inset`: the room to leave above the bar so the end of the content is not
 *   under the `NavigationSuiteBarFab`: the FAB plus 16 px below and above it (88 px for a 56 px FAB);
 *   `0px` without a bar FAB, as a rail or hidden. A `PaneScaffold` adds it at the end of each pane by
 *   itself; elsewhere, add it to the bottom padding of your scrolling content.
 * - **Hidden** (`layout="none"`, or `compactLayout="none"` in a compact window under 840 px wide): `display: none`, so
 *   the landmark, its destinations and the bar's FAB leave the accessibility tree and the Tab order;
 *   `--mk-navigation-suite-layout` is `none`, `--mk-navigation-suite-bottom-inset` and
 *   `--mk-navigation-suite-fab-inset` `0px`, and a
 *   `PaneScaffold` lays out its panes as without a suite (they take the safe area at the bottom). It
 *   changes at once, without a transition. If focus was inside when it hides, the browser drops it on
 *   the page: move focus to the new screen's content (its heading), as on any navigation.
 * - **Expanded rail:** there is none. To expand, the menu button in the header opens a
 *   `ModalNavigationRail` with the same destinations (like Compose's `ModalWideNavigationRail`), or
 *   the app uses `NavigationRail` with `expanded`.
 *
 * Native props and `ref` reach the `<nav>`. If the page has more than one `<nav>`, name it with
 * `aria-label`.
 *
 * **Destinations: 3 to 5** in any window, because in a compact (or short) one it is shown as a bar
 * (Material guidance); with `layout="rail"`, which is never a bar, **3 to 7**. As a bar, the
 * destinations share the width and shrink down to 24 px without overflowing (like `NavigationBar`);
 * as a rail, it scrolls vertically if they do not fit. Above the limit it warns in development
 * (`MK_NAVIGATION_TOO_MANY_DESTINATIONS`). It counts the child `NavigationSuiteItem`s (also in
 * arrays, fragments or wrapped one by one, as in a `Tooltip`); it does not see those rendered by
 * another component.
 */
export function NavigationSuite({
  layout = 'auto',
  compactLayout = 'bar',
  labels = 'visible',
  className,
  ...props
}: NavigationSuiteProps) {
  warnTooManyDestinations(layout === 'rail' ? 'NavigationSuiteRail' : 'NavigationSuite', props.children, NavigationSuiteItem)
  return (
    <nav
      {...props}
      className={cx('mk-navigation-suite', className)}
      data-layout={layout}
      // Solo con auto: con otra presentación no cambia nada (M16).
      data-compact-layout={layout === 'auto' && compactLayout === 'none' ? 'none' : undefined}
      data-labels={labels === 'hidden' ? 'hidden' : undefined}
    />
  )
}

export interface NavigationSuiteHeaderProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The rail's header (Compose's `primaryActionContent`): the menu button and the `Fab`, one below
 * the other with 4 between them and 40 to the destinations, like `NavigationRailHeader`. It is not
 * shown in the bar: there, Compose puts the primary action above the bar, which is
 * `NavigationSuiteBarFab`.
 */
export function NavigationSuiteHeader({ className, ...props }: NavigationSuiteHeaderProps) {
  return <div {...props} className={cx('mk-navigation-rail-header mk-navigation-suite-header', className)} />
}

export interface NavigationSuiteBarFabProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The screen's FAB while the suite is a bar (Compose's `primaryActionContent` with a horizontal
 * navigation component): it floats at the bottom end, 16 px above the bar and 16 px from the edge.
 * As a rail it is not shown: put that FAB in `NavigationSuiteHeader` (it can be another one, as in
 * Reply: a `Fab` in the rail, an `ExtendedFab` with the bar). Write it before the destinations.
 *
 * ```tsx
 * <NavigationSuite aria-label="Main">
 *   <NavigationSuiteHeader><Fab label="Compose"><EditIcon /></Fab></NavigationSuiteHeader>
 *   <NavigationSuiteBarFab><ExtendedFab><EditIcon />Compose</ExtendedFab></NavigationSuiteBarFab>
 *   …
 * </NavigationSuite>
 * ```
 *
 * While it is shown, `--mk-navigation-suite-bottom-inset` adds its height and the 16 px gap, so a
 * `SnackbarHost` snackbar appears above it instead of covering it, as in Compose's `Scaffold`.
 * Measured with the matekit FAB sizes (`Fab` and `ExtendedFab`, `sm` to `lg`). The FAB's room above the
 * bar is `--mk-navigation-suite-fab-inset`, which a `PaneScaffold` reserves at the end of its panes.
 */
export function NavigationSuiteBarFab({ className, ...props }: NavigationSuiteBarFabProps) {
  return <div {...props} className={cx('mk-navigation-suite-bar-fab', className)} />
}

/** With `href`, the element is an `<a>`. */
export type NavigationSuiteItemLinkProps = NavigationItemOwnProps & LinkElementProps

/** Without `href`, the element is a `<button type="button">`. */
export type NavigationSuiteItemButtonProps = NavigationItemOwnProps & ButtonElementProps

/**
 * With `render`, the element passed (the router's `Link`), cloned with the classes,
 * `aria-current` and the parts as children.
 */
export type NavigationSuiteItemRenderProps = NavigationItemOwnProps & RenderElementProps

export type NavigationSuiteItemProps =
  | NavigationSuiteItemLinkProps
  | NavigationSuiteItemButtonProps
  | NavigationSuiteItemRenderProps

/**
 * A destination. An `<a>` when given `href`, a `<button type="button">` otherwise, or the `render`
 * element (the router's `Link`). The current one gets `aria-current="page"`. It is the
 * `NavigationBar` destination (they share code and CSS): icon above the label in a phone's bar and
 * in the rail, beside it in the bar of a short window.
 *
 * The accessible name comes from the content (the label and the badge's `label`); without a label,
 * `aria-label` is required.
 */
export function NavigationSuiteItem(props: NavigationSuiteItemProps) {
  return navigationItem('NavigationSuiteItem', 'mk-navigation-bar-item', {
    ...props,
    className: cx('mk-navigation-suite-item', props.className),
  })
}

export interface NavigationSuiteItemIconProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * The destination's icon (24 px), inside the indicator; decorative. For the filled icon of the
 * current destination, pass it the same boolean as `current`: `<StarIcon filled={current} />`.
 */
export function NavigationSuiteItemIcon({ className, ...props }: NavigationSuiteItemIconProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={cx('mk-navigation-bar-item-icon mk-navigation-suite-item-icon', className)}
    />
  )
}

export interface NavigationSuiteItemLabelProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/** The destination's label (Label Medium), on one line, truncated with an ellipsis if it does not fit. */
export function NavigationSuiteItemLabel({ className, ...props }: NavigationSuiteItemLabelProps) {
  return <span {...props} className={cx('mk-navigation-bar-item-label mk-navigation-suite-item-label', className)} />
}
