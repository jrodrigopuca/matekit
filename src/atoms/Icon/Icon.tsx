// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.

import type { CSSProperties, HTMLAttributes } from 'react'

export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Text announced by screen readers. Without it, the icon is decorative and hidden (the usual
   * case when it accompanies text, as in a button with a label).
   */
  label?: string | undefined
  /** Size in px or any CSS length. When undefined, uses the size of the component that contains it. */
  size?: number | string | undefined
}

/**
 * Icon container: gives size, color (the text color) and accessibility to any SVG. Works with
 * matekit's icons, your own SVGs or another library's.
 *
 * The size comes from `--mk-icon-size`, set by components (20 px in a small button, 40 in an XL
 * one); outside them, 24 px.
 *
 * ```tsx
 * <Icon><svg viewBox="0 0 24 24">…</svg></Icon>
 * <Icon label="Favorite" size={32}><MyStar /></Icon>
 * ```
 */
export function Icon({ label, size, className, style, children, ...props }: IconProps) {
  const sized: CSSProperties | undefined =
    size === undefined
      ? style
      : ({ ...style, '--mk-icon-size': typeof size === 'number' ? `${size}px` : size } as CSSProperties)
  return (
    <span
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
      className={className ? `mk-icon ${className}` : 'mk-icon'}
      style={sized}
    >
      {children}
    </span>
  )
}
