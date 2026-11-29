// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Se muestra con :focus-visible del padre, resuelto en focus-ring.css.

import type { HTMLAttributes } from 'react'

export interface FocusRingProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * Material 3 focus ring: a 3 px outline in `secondary`, 2 px away from the element, shown only
 * on keyboard focus (`:focus-visible`), not on click.
 *
 * Place it as a direct child of the element that receives focus; it inherits its border radius.
 *
 * Customization with CSS variables:
 * - `--mk-focus-ring-color`: color. Defaults to `--md-sys-color-secondary`.
 * - `--mk-focus-ring-offset`: offset. Defaults to 2 px; negative to draw it inwards.
 * - `--mk-focus-ring-visible`: 1 to show it when focus is on another element, for example a
 *   hidden `<input>` that is a sibling of the ring.
 */
export function FocusRing({ className, ...props }: FocusRingProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={className ? `mk-focus-ring ${className}` : 'mk-focus-ring'}
    />
  )
}
