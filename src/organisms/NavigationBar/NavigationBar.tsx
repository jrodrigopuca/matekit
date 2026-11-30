// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// El elemento activo lo indica la aplicación (`current`); el componente no lee la URL. Los estados
// (hover, foco, presionado, activo) y la animación del indicador son CSS. Contiene la onda
// (Ripple), que es un átomo cliente: un componente universal puede renderizar uno cliente, así
// que la barra sigue sirviendo desde un Server Component (como IconButton).
//
// Partes y no props de contenido (ADR-0002), con el mismo criterio que MenuItemLeading:
// - NavigationBarItemIcon y NavigationBarItemLabel. El icono y la etiqueta van en cajas distintas
//   (el icono dentro del indicador, la etiqueta debajo o al lado) y la disposición cambia por
//   barra; con partes, el CSS ubica cada una en su celda de la grilla del elemento sin depender
//   del orden en que se escriban ni de qué librería de iconos se use. La etiqueta, además,
//   recorta con puntos suspensivos, y eso solo funciona sobre un elemento propio.
// - El icono activo (relleno en el kit) lo elige la aplicación con el mismo booleano que pasa a
//   `current`: `<StarIcon filled={current} />`. No hay dos iconos montados ni una función hija:
//   funciona con cualquier icono (otro componente, una fuente con eje FILL) y desde un Server
//   Component sin pasar funciones.
// - La insignia (Badge) es hija directa del elemento: el CSS la ubica sobre la esquina del icono,
//   y su texto oculto queda después de la etiqueta en el nombre accesible ("Correo 3
//   notificaciones nuevas").
//
// Enlaces y enrutadores (ADR-0010): con `href`, un `<a>`; sin `href`, un `<button>`; con
// `render={<Link href="/" />}`, el elemento que se pase, clonado con las clases, `aria-current`
// y las partes como hijos. Así sirve el `Link` de Next.js o el de React Router sin depender de
// ninguno. La lógica vive en el átomo Interactive (src/atoms/Interactive/), compartida con los
// FAB, y la del destino (aria-current, indicador y átomos), en src/internal/navigation-item.tsx,
// compartida con NavigationRailItem.

import type { HTMLAttributes, Ref } from 'react'
import type {
  ButtonElementProps,
  LinkElementProps,
  RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import { cx } from '../../internal/interactive.tsx'
import { navigationItem, type NavigationItemOwnProps } from '../../internal/navigation-item.tsx'
import { warnTooManyDestinations } from '../../internal/navigation-count.ts'

export type NavigationBarLayout = 'vertical' | 'horizontal'

/** Whether the destinations show their labels. */
export type NavigationBarLabels = 'visible' | 'hidden'

export interface NavigationBarProps extends HTMLAttributes<HTMLElement> {
  /**
   * Item layout: `vertical` (icon above the label, for phones in portrait) or `horizontal` (icon
   * next to the label, for medium screens). Defaults to `vertical`.
   */
  layout?: NavigationBarLayout | undefined
  /**
   * Destination labels: `visible` (the default) or `hidden`, icons only (Compose's
   * `ShortNavigationBarItem` with `label = null`; the same as `NavigationSuite labels="hidden"` and
   * `NavigationRail collapsedLabels="hidden"`). Hidden, every destination draws the 56 × 32 indicator
   * centered in the 64 px bar, with either `layout`. Each `NavigationBarItemLabel` stays in the DOM,
   * out of sight, as the destination's accessible name: keep writing it. Labels help people recognize
   * the destinations; hide them only when the icons are unmistakable.
   */
  labels?: NavigationBarLabels | undefined
  /** Ref to the `<nav>`. */
  ref?: Ref<HTMLElement> | undefined
}

/**
 * Material 3 Expressive navigation bar: a 64 px tall `<nav>` in `surface-container`, with the items
 * spread across its width. It adds the bottom margin of the system's safe area
 * (`env(safe-area-inset-bottom)`, with `viewport-fit=cover`).
 *
 * If the page has more than one `<nav>`, give it a name with `aria-label`.
 *
 * **Destinations: 3 to 5, in any window** (Material guidance). The destinations share the width
 * equally (like Compose's `weight(1f)`): with few, each one is wider; with more than fit at their
 * size, they shrink (the indicator and the label give way, the label is truncated with an ellipsis
 * and the accessible name stays complete) down to 24 px wide, the minimum target size of WCAG 2.5.8,
 * without overflowing the page. With more than 5, it warns in development
 * (`MK_NAVIGATION_TOO_MANY_DESTINATIONS`); the fix is to have fewer, or move the rest to a
 * `ModalNavigationRail` or a `Menu`. The warning counts the `NavigationBarItem` children (also in
 * arrays, fragments or wrapped one by one, as in a `Tooltip`); it does not see the ones another
 * component renders.
 *
 * ```tsx
 * <NavigationBar aria-label="Main">
 *   <NavigationBarItem href="/" current>
 *     <NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon>
 *     <NavigationBarItemLabel>Home</NavigationBarItemLabel>
 *   </NavigationBarItem>
 *   <NavigationBarItem href="/favorites">
 *     <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
 *     <NavigationBarItemLabel>Favorites</NavigationBarItemLabel>
 *     <Badge label="3 new">3</Badge>
 *   </NavigationBarItem>
 * </NavigationBar>
 * ```
 */
export function NavigationBar({ layout = 'vertical', labels = 'visible', className, ...props }: NavigationBarProps) {
  warnTooManyDestinations('NavigationBar', props.children, NavigationBarItem)
  return (
    <nav
      {...props}
      className={cx('mk-navigation-bar', className)}
      data-layout={layout}
      data-labels={labels === 'hidden' ? 'hidden' : undefined}
    />
  )
}

/** `current` and the children: icon (`NavigationBarItemIcon`), label (`NavigationBarItemLabel`) and `Badge`. */
type NavigationBarItemOwnProps = NavigationItemOwnProps

/** With `href`, the item is an `<a>`. */
export type NavigationBarItemLinkProps = NavigationBarItemOwnProps & LinkElementProps

/** Without `href`, the item is a `<button type="button">`. */
export type NavigationBarItemButtonProps = NavigationBarItemOwnProps & ButtonElementProps

/**
 * With `render`, the element passed (the router's `Link`), cloned with the classes, `aria-current`
 * and the parts as children.
 */
export type NavigationBarItemRenderProps = NavigationBarItemOwnProps & RenderElementProps

export type NavigationBarItemProps =
  | NavigationBarItemLinkProps
  | NavigationBarItemButtonProps
  | NavigationBarItemRenderProps

/**
 * A destination of the bar. An `<a>` if it gets `href`, a `<button type="button">` if not, or the
 * `render` element (the router's `Link`). The current one has `aria-current="page"`.
 *
 * The accessible name comes from the content: the label and the badge's `label`, in that order.
 * The icon is decorative. Without a visible label, `aria-label` is required.
 *
 * Keyboard: the native element's (Tab moves through; Enter follows a link; Enter and Space activate
 * a button).
 *
 * ```tsx
 * // Next.js (App Router): the bar can stay a Server Component.
 * <NavigationBarItem current={pathname === '/'} render={<Link href="/" />}>
 *   <NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon>
 *   <NavigationBarItemLabel>Home</NavigationBarItemLabel>
 * </NavigationBarItem>
 * ```
 */
export function NavigationBarItem(props: NavigationBarItemProps) {
  return navigationItem('NavigationBarItem', 'mk-navigation-bar-item', props)
}

export interface NavigationBarItemIconProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * The item's icon (24 px), inside the indicator. `on-surface-variant` when not current and
 * `on-secondary-container` when current. For the filled icon of the current one, pass it the same
 * boolean as `current`: `<StarIcon filled={current} />`. It is decorative (hidden from screen
 * readers).
 */
export function NavigationBarItemIcon({ className, ...props }: NavigationBarItemIconProps) {
  return <span aria-hidden="true" {...props} className={cx('mk-navigation-bar-item-icon', className)} />
}

export interface NavigationBarItemLabelProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * The item's label (Label Medium), on a single line; if it does not fit, it is truncated with an
 * ellipsis. `on-surface-variant` when not current; when current, `secondary` below the indicator
 * (vertical) or `on-secondary-container` inside it (horizontal).
 */
export function NavigationBarItemLabel({ className, ...props }: NavigationBarItemLabelProps) {
  return <span {...props} className={cx('mk-navigation-bar-item-label', className)} />
}
