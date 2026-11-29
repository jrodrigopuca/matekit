// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Los estados (hover, foco, presionado) los resuelve state-layer.css con pseudo-clases.

import type { HTMLAttributes } from 'react'

export interface StateLayerProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * Material 3 state layer: an overlay in the content color that becomes visible on hover (8 %),
 * keyboard focus (10 %) and press (10 %).
 *
 * Place it as a direct child of the interactive element; it reacts to that parent's states and
 * inherits its border radius. It is not shown if the parent is disabled or contains a disabled
 * control as a direct child (for example a hidden `<input>`).
 *
 * Customization with CSS variables:
 * - `--mk-state-layer-color`: layer color. Defaults to `currentColor`.
 * - `--mk-state-layer-opacity`: resting opacity; use it to show a state when the element that
 *   receives the pointer or focus is not the direct parent.
 */
export function StateLayer({ className, ...props }: StateLayerProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={className ? `mk-state-layer ${className}` : 'mk-state-layer'}
    />
  )
}
