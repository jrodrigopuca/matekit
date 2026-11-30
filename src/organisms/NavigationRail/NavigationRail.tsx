// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Si está contraído o expandido lo decide la aplicación (`expanded`); el componente no lee la URL
// ni el tamaño de la ventana. La transición entre los dos estados, los estados de los destinos y
// la alineación son CSS. Contiene la onda (Ripple), un átomo cliente que un componente universal
// puede renderizar (como NavigationBar), así que sirve desde un Server Component.
//
// Partes (ADR-0002), con nombres planos:
// - NavigationRailHeader: el bloque superior. La aplicación pone ahí su IconButton de menú y su
//   Fab o ExtendedFab (o un logo); el rail solo lo ubica (arriba, con 40 de separación) y lo deja
//   fuera del centrado en la alineación `middle`.
// - NavigationRailItem, NavigationRailItemIcon y NavigationRailItemLabel: las mismas partes que
//   la NavigationBar. El destino comparte la base con NavigationBarItem
//   (src/internal/navigation-item.tsx: `<a>`, `<button>` o `render` según ADR-0010,
//   `aria-current`, indicador y átomos) y la base de CSS (navigation-bar.css, reglas con
//   :is(.mk-navigation-bar-item, .mk-navigation-rail-item)). Las partes tienen nombre y clase
//   propios para que cada componente se lea completo (`NavigationRailItemIcon` dentro de
//   `NavigationRailItem`) y que un estilo propio sobre el rail no toque la barra.
// - Sin un contenedor de destinos: los NavigationRailItem son hijos directos del rail, como en la
//   barra. La alineación `middle` se resuelve con CSS sin envolverlos.
// - NavigationRailSection y NavigationRailSectionLabel (NavigationRailSection.tsx, cliente por el
//   contexto del título; ítem 24d): un grupo con título de destinos, para el rail expandido y el modal.
//   El divisor entre secciones lo pone navigation-rail.css.
//
// El `expanded` del rail no controla el ExtendedFab del bloque superior: la aplicación le pasa el
// mismo booleano (`<ExtendedFab expanded={expanded}>`). Así el FAB sigue siendo un componente
// independiente (con su propio resorte de Compose para expandir y contraer) y no hace falta que
// el rail conozca a sus hijos ni que fab.css dependa del rail.

import type { HTMLAttributes, Ref } from 'react'
import type {
  ButtonElementProps,
  LinkElementProps,
  RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import { cx } from '../../internal/interactive.tsx'
import { navigationItem, type NavigationItemOwnProps } from '../../internal/navigation-item.tsx'
import { warnTooManyDestinations } from '../../internal/navigation-count.ts'
// Solo para contar los destinos de adentro de las secciones; la sección es cliente (contexto) y este
// módulo sigue universal: importar un componente cliente no lo vuelve cliente.
import { NavigationRailSection } from './NavigationRailSection.tsx'

export type NavigationRailVariant = 'docked' | 'floating'
export type NavigationRailAlign = 'top' | 'middle'
export type NavigationRailCollapsedLabels = 'visible' | 'hidden'

export interface NavigationRailProps extends HTMLAttributes<HTMLElement> {
  /**
   * Expanded (220 px wide, destinations with the icon next to the label) or collapsed (96 px, icon
   * above the label). The app controls it; the change animates with the default spatial spring.
   * Defaults to `false`.
   */
  expanded?: boolean | undefined
  /**
   * `docked` (the default): no background, against the edge. `floating`: when expanded, a
   * `surface-container` background with radius 16. Collapsed, both look the same (the kit has no
   * floating collapsed rail).
   */
  variant?: NavigationRailVariant | undefined
  /**
   * `top` (the default): the destinations go below the header block. `middle`: the destinations are
   * centered in the rail's full height and the header block stays at the top; if there is no room,
   * the destinations move down so as not to cover the block.
   */
  align?: NavigationRailAlign | undefined
  /**
   * Destination labels when the rail is collapsed: `visible` (the default) or `hidden` (a 56 × 56
   * indicator with only the icon, the kit's "Show label"). Hidden, they are still each destination's
   * accessible name. Expanded, they are always shown.
   */
  collapsedLabels?: NavigationRailCollapsedLabels | undefined
  /** Ref to the `<nav>`. */
  ref?: Ref<HTMLElement> | undefined
}

/**
 * Material 3 Expressive navigation rail: a vertical `<nav>` for medium and large screens, collapsed
 * (96 px) or expanded (220 px).
 *
 * **When to use it** (Material 3 window size classes): in a compact window (less than 600 px wide),
 * a NavigationBar at the bottom; in a medium one (600 to 839 px), the collapsed rail; in an expanded
 * one (840 px or more), the collapsed or expanded rail, depending on how much room the app wants to
 * give it. The component decides none of that and has no media queries: the app chooses what to
 * render and whether it is `expanded` (for example with `matchMedia` or with the menu button).
 *
 * **Height and position:** it takes its container's height (`height: 100%`) and scrolls if the
 * destinations do not fit. The app places it (in a grid or flex next to the content, or fixed with
 * `position: sticky`). The expanded width changes with the `--mk-navigation-rail-expanded-width`
 * variable, between 220 and 360 px (Compose's minimum and maximum).
 *
 * Name: if the page has more than one `<nav>`, give it a name with `aria-label`.
 *
 * **Destinations:** collapsed, **3 to 7** (Material guidance), in any window; expanded, **no
 * limit**. If they do not fit in height, the rail scrolls vertically (both states); it never
 * overflows in width: long labels are truncated with an ellipsis. Collapsed with more than 7, it
 * warns in development (`MK_NAVIGATION_TOO_MANY_DESTINATIONS`); the fix is to have fewer, or move the
 * rest to a `ModalNavigationRail` or a `Menu`. The warning counts the `NavigationRailItem` children
 * (also in arrays, fragments, `NavigationRailSection`s or wrapped one by one, as in a `Tooltip`); it
 * does not see the ones another component renders.
 *
 * **Sections:** with many destinations (expanded or in a `ModalNavigationRail`), group them in
 * `NavigationRailSection`s with a `NavigationRailSectionLabel`; the rail draws the dividers.
 *
 * ```tsx
 * const [expanded, setExpanded] = useState(false)
 *
 * <NavigationRail aria-label="Main" expanded={expanded} id="rail">
 *   <NavigationRailHeader>
 *     <IconButton
 *       label="Navigation"
 *       aria-expanded={expanded}
 *       aria-controls="rail"
 *       size="md"
 *       shape="square"
 *       onClick={() => setExpanded(!expanded)}
 *     >
 *       {expanded ? <MenuOpenIcon /> : <MenuIcon />}
 *     </IconButton>
 *     <ExtendedFab expanded={expanded}><EditIcon />Write</ExtendedFab>
 *   </NavigationRailHeader>
 *   <NavigationRailItem href="/" current>
 *     <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
 *     <NavigationRailItemLabel>Home</NavigationRailItemLabel>
 *   </NavigationRailItem>
 *   <NavigationRailItem href="/favorites">
 *     <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
 *     <NavigationRailItemLabel>Favorites</NavigationRailItemLabel>
 *     <Badge label="3 new">3</Badge>
 *   </NavigationRailItem>
 * </NavigationRail>
 * ```
 */
export function NavigationRail({
  expanded = false,
  variant = 'docked',
  align = 'top',
  collapsedLabels = 'visible',
  className,
  ...props
}: NavigationRailProps) {
  if (!expanded) warnTooManyDestinations('NavigationRail', props.children, NavigationRailItem, [NavigationRailSection])
  return (
    <nav
      {...props}
      className={cx('mk-navigation-rail', className)}
      data-expanded={String(expanded)}
      data-variant={variant}
      data-align={align}
      data-collapsed-labels={collapsedLabels}
    />
  )
}

export interface NavigationRailHeaderProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The rail's header block: the menu button (a 56 px `IconButton`, `size="md" shape="square"`) and
 * the `Fab` or `ExtendedFab`, one below the other, 4 apart. The app fills it: if the button toggles
 * the rail, give it `aria-expanded` (and `aria-controls` with the rail's `id`) and a fixed label
 * ("Navigation"): `aria-expanded` announces the state, and changing the label too would repeat it
 * (WAI-ARIA APG, Disclosure pattern). The `ExtendedFab` gets the same `expanded` as the rail.
 */
export function NavigationRailHeader({ className, ...props }: NavigationRailHeaderProps) {
  return <div {...props} className={cx('mk-navigation-rail-header', className)} />
}

/** With `href`, the item is an `<a>`. */
export type NavigationRailItemLinkProps = NavigationItemOwnProps & LinkElementProps

/** Without `href`, the item is a `<button type="button">`. */
export type NavigationRailItemButtonProps = NavigationItemOwnProps & ButtonElementProps

/**
 * With `render`, the element passed (the router's `Link`), cloned with the classes, `aria-current`
 * and the parts as children.
 */
export type NavigationRailItemRenderProps = NavigationItemOwnProps & RenderElementProps

export type NavigationRailItemProps =
  | NavigationRailItemLinkProps
  | NavigationRailItemButtonProps
  | NavigationRailItemRenderProps

/**
 * A destination of the rail. An `<a>` if it gets `href`, a `<button type="button">` if not, or the
 * `render` element (the router's `Link`). The current one has `aria-current="page"`. Same as
 * `NavigationBarItem` (they share the code).
 *
 * With the rail collapsed, the icon goes above the label (56 × 32 indicator); expanded, beside it
 * (a 56 px tall indicator that wraps icon and label). A small `Badge` goes at the icon's corner;
 * the large one, over the icon when collapsed and after the label when expanded.
 *
 * The accessible name comes from the content: the label and the badge's `label`, in that order.
 * Without a label, `aria-label` is required.
 *
 * Keyboard: the native element's (Tab moves through; Enter follows a link; Enter and Space activate
 * a button).
 */
export function NavigationRailItem(props: NavigationRailItemProps) {
  return navigationItem('NavigationRailItem', 'mk-navigation-rail-item', props)
}

export interface NavigationRailItemIconProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * The destination's icon (24 px), inside the indicator. `on-surface-variant` when not current and
 * `on-secondary-container` when current. For the filled icon of the current one, pass it the same
 * boolean as `current`: `<StarIcon filled={current} />`. It is decorative (hidden from screen
 * readers). Expanded, it can be left out (a label-only destination, the kit's "Show icon").
 */
export function NavigationRailItemIcon({ className, ...props }: NavigationRailItemIconProps) {
  return <span aria-hidden="true" {...props} className={cx('mk-navigation-rail-item-icon', className)} />
}

export interface NavigationRailItemLabelProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * The destination's label, on a single line, truncated with an ellipsis if it does not fit.
 * Collapsed: Label Medium below the indicator, `secondary` when current. Expanded: Label Large next
 * to the icon, `on-secondary-container` when current. `on-surface-variant` when not current.
 */
export function NavigationRailItemLabel({ className, ...props }: NavigationRailItemLabelProps) {
  return <span {...props} className={cx('mk-navigation-rail-item-label', className)} />
}
