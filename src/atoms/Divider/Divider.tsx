// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.

import type { HTMLAttributes, Ref } from 'react'

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

export type DividerOrientation = 'horizontal' | 'vertical'
/** `start`: inset at the start (the kit's Inset). `both`: on both sides (Middle-inset). */
export type DividerInset = 'start' | 'both'

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  ref?: Ref<HTMLHRElement> | undefined
  /**
   * Horizontal, or vertical (stretches to the height of a flex or grid container). Defaults to
   * `horizontal`.
   */
  orientation?: DividerOrientation | undefined
  /**
   * 16 px inset (`--mk-divider-inset`): at the start of the line (left, or right in RTL; top in
   * the vertical one) or on both sides. When undefined, it spans the full length.
   */
  inset?: DividerInset | undefined
  /**
   * Hides the divider from screen readers. Use it when the line only accompanies a separation
   * that is already clear in another way (a section heading, a card's edge); without it, it is
   * announced as a separator (`<hr>`, `role="separator"`).
   */
  decorative?: boolean | undefined
}

/**
 * Divider: a 1 px line in `outline-variant` on an `<hr>` (role `separator`).
 *
 * ```tsx
 * <Divider />
 * <Divider inset="start" />
 * <div style={{ display: 'flex' }}>…<Divider orientation="vertical" />…</div>
 * ```
 */
export function Divider({ orientation = 'horizontal', inset, decorative, className, ...props }: DividerProps) {
  return (
    <hr
      {...(orientation === 'vertical' ? { 'aria-orientation': 'vertical' } : {})}
      {...(decorative ? { 'aria-hidden': true } : {})}
      {...(inset ? { 'data-inset': inset } : {})}
      {...props}
      className={cx('mk-divider', className)}
    />
  )
}

export interface DividerSubheadProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Divider with subhead (the kit's "Divider with subhead"): the line and, below it, the heading
 * of the section that starts, in Title Small and `on-surface-variant`, with 16 px on both sides.
 *
 * The heading is the child, and you choose its element (`<h2>`…`<h6>` by its level on the page)
 * so the section shows up in heading navigation. The line is decorative: the heading already
 * marks where the section starts, and announcing a separator too would repeat it.
 *
 * ```tsx
 * <DividerSubhead><h3>Recent</h3></DividerSubhead>
 * ```
 */
export function DividerSubhead({ className, children, ...props }: DividerSubheadProps) {
  return (
    <div {...props} className={cx('mk-divider-subhead', className)}>
      <Divider decorative />
      {children}
    </div>
  )
}
