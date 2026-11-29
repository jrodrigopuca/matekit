// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// API y motivos: ADR-0017.

import type { CSSProperties } from 'react'
import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutElementProps } from '../../internal/layout-element.tsx'
import type { SpaceStep } from '../../tokens/space.ts'

export type StackDirection = 'row' | 'column'
/** `align-items`: in a column, the horizontal axis; in a row, the vertical one. */
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
/** `justify-content`: `between`, `around` and `evenly` are `space-between`, `space-around` and `space-evenly`. */
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

interface StackOwnProps {
  /**
   * Gap between children (`gap`), as a step of the Material 3 scale: `gap={200}` is
   * `--md-sys-space-200`, 16 px. The number is the token's (hundredths of 8), not px: the types
   * only accept the 18 steps. When undefined, 0 (as in CSS).
   */
  gap?: SpaceStep | undefined
  /** Alignment on the cross axis (`align-items`). When undefined, the CSS default: `stretch`. */
  align?: StackAlign | undefined
  /** Distribution on the main axis (`justify-content`). When undefined, the CSS default: at the start. */
  justify?: StackJustify | undefined
}

/** Fixed direction. */
interface StackFixedProps {
  /** Column or row. Both follow the text direction (RTL). Defaults to `column`. */
  direction?: StackDirection | undefined
  /** Lets children wrap to the next line when they don't fit (`flex-wrap: wrap`). Defaults to `false`. */
  wrap?: boolean | undefined
  switchAt?: undefined
}

/** Direction by available space (the "switcher" pattern). */
interface StackSwitchProps {
  /**
   * Width of the Stack (a CSS length, preferably in rem: `"30rem"`) from which the children go in
   * a row, sharing the width equally; below it, in a column, each at full width. It measures the
   * Stack itself (the space its container gives it), not the window, and needs no extra
   * container. Stored in `--mk-stack-switch-at`.
   */
  switchAt: string
  direction?: undefined
  wrap?: undefined
}

export type StackProps = LayoutElementProps & StackOwnProps & (StackFixedProps | StackSwitchProps)

/**
 * Stack: the children in a column or a row with `display: flex`, separated by a step of the
 * spacing scale. It is a thin layer over flex (ADR-0017): anything not here is written in CSS with
 * `className` or `style`.
 *
 * To make a child take the leftover space (Compose's `weight`), give it
 * `style={{ flex: 1, minInlineSize: 0 }}` (or the same in its CSS): `flex: 1` shares the leftover
 * and `minInlineSize: 0` lets it shrink below its content.
 *
 * ```tsx
 * <Stack gap={200}>…</Stack>
 * <Stack direction="row" gap={100} align="center" wrap>…</Stack>
 * <Stack switchAt="30rem" gap={150}>…</Stack>
 * <Stack render={<ul />} gap={100}>…<li /></Stack>
 * ```
 */
export function Stack({ direction, wrap, switchAt, gap, align, justify, className, style, children, ...props }: StackProps) {
  const switching = switchAt !== undefined
  const ownStyle = switching ? ({ '--mk-stack-switch-at': switchAt } as CSSProperties) : undefined
  return layoutElement(
    'Stack',
    cx('mk-stack', className),
    ownStyle || style ? { ...ownStyle, ...style } : undefined,
    {
      ...props,
      'data-direction': switching ? undefined : direction === 'row' ? 'row' : undefined,
      'data-wrap': wrap ? '' : undefined,
      'data-switch': switching ? '' : undefined,
      'data-gap': gap === undefined ? undefined : String(gap),
      'data-align': align,
      'data-justify': justify,
    },
    children,
  )
}
