// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Componente y no clase pública (ADR-0046): como Stack y Group, el elemento sale de `render` y la
// clase `mk-visually-hidden` queda como detalle de implementación.

import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutElementProps } from '../../internal/layout-element.tsx'

export interface VisuallyHiddenProps extends Omit<LayoutElementProps, 'ref' | 'render'> {
  /** Ref to the element (the `<span>`, or the `render` element if it does not bring its own). */
  ref?: LayoutElementProps['ref']
  /**
   * The element rendered instead of the `<span>`: `render={<h1 id="…" />}`. It is cloned with the
   * component's class added (its own is kept), the other props and the children; its own props win.
   */
  render?: LayoutElementProps['render']
  /**
   * Shows the content while focus is inside it, and hides it again when focus leaves: for a skip
   * link (`<a href="#main">Skip to content</a>`), which must be visible when it is focused (WCAG
   * 2.4.7). Without it, the content stays hidden even when focused, as a heading with
   * `tabIndex={-1}` that a router focuses after navigating should. Defaults to `false`.
   */
  revealOnFocus?: boolean | undefined
}

/**
 * Content that screen readers read but that is not shown: a heading of a screen whose visible
 * title is something else (a search bar), extra context for a link or a button, a skip link.
 *
 * It stays in the accessibility tree (it is clipped to 1 × 1 px out of the flow, not
 * `display: none`, `visibility: hidden` or `aria-hidden`) and adds no Tab stop of its own: only
 * focusable content inside it is focusable. A `<span>` by default; `render` gives it its semantics.
 *
 * ```tsx
 * <VisuallyHidden render={<h1 id="inbox-title" />}>Inbox</VisuallyHidden>
 * <a href="/report.pdf">Download<VisuallyHidden> the 2026 report (PDF)</VisuallyHidden></a>
 * <VisuallyHidden revealOnFocus><a href="#main">Skip to content</a></VisuallyHidden>
 * ```
 *
 * Do not hide interactive controls with it (a sighted keyboard user would not see where focus
 * is), except a skip link with `revealOnFocus`.
 */
export function VisuallyHidden({ revealOnFocus = false, className, style, children, ...props }: VisuallyHiddenProps) {
  return layoutElement(
    'VisuallyHidden',
    cx('mk-visually-hidden', className),
    style,
    { ...props, 'data-reveal-on-focus': revealOnFocus ? '' : undefined },
    children,
    'span',
  )
}
