// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// API y contrato con los hijos: ADR-0017.

import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutElementProps } from '../../internal/layout-element.tsx'

export type GroupOrientation = 'horizontal' | 'vertical'

export interface GroupProps extends LayoutElementProps {
  /**
   * Blocks in a row or in a column. Decides which corners are outer: in a row, the first one's
   * start corners and the last one's end corners (in RTL, reversed on screen); in a column, the
   * first one's top corners and the last one's bottom corners. Defaults to `horizontal`.
   */
  orientation?: GroupOrientation | undefined
}

/**
 * Group of connected blocks: a minimal gap between children and a shape by position, with large
 * outer corners and small inner ones (Material 3 Expressive's segmented List and connected Button
 * groups). CSS resolves it by position (`:first-child`, `:last-child`), so it works with any number
 * of children and on the server.
 *
 * Each use sets three variables (on the group or on a child, also per state):
 * - `--mk-group-gap`: gap. Defaults to `--md-sys-space-25` (2 px).
 * - `--mk-group-outer-radius`: radius of the outer corners. Defaults to 16 (`corner-large`).
 * - `--mk-group-inner-radius`: radius of the inner ones. Defaults to 4 (`corner-extra-small`).
 *
 * The group sets each corner's radius on every direct child (`--mk-group-corner-start-start`,
 * `-start-end`, `-end-start` and `-end-end`, not inherited by grandchildren). A child without a
 * radius of its own (a `<div>`, an `<li>`) gets it automatically; a component with its own radius
 * takes part if it reads those variables (ADR-0017). The variables are computed on each child, so a
 * child can change its inner radius when pressed by redefining `--mk-group-inner-radius` in its
 * `:active`, and the radius animates if the child has a `border-radius` transition.
 *
 * It adds no roles: the blocks can be a list (`render={<ul />}`), buttons (a button group takes
 * `role="group"` and a name, passed as props) or cards.
 *
 * ```tsx
 * <Group orientation="vertical" render={<ul />}>
 *   <li>…</li><li>…</li><li>…</li>
 * </Group>
 * ```
 */
export function Group({ orientation, className, style, children, ...props }: GroupProps) {
  return layoutElement(
    'Group',
    cx('mk-group', className),
    style,
    { ...props, 'data-orientation': orientation === 'vertical' ? 'vertical' : 'horizontal' },
    children,
  )
}
