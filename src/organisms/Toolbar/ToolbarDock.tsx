// Parte universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
//
// M17 (actualización del ADR-0027): el contenedor sticky de la toolbar docked y de lo que va encima de
// ella (respuestas sugeridas, "New messages"). Ni el kit ni Compose tienen una parte para eso: en
// Compose, el `bottomBar` del Scaffold es un slot que acepta cualquier composable (una Column con las
// sugerencias y la BottomAppBar). En la web, dos elementos sticky abajo del mismo contenedor se pisan
// (cada uno se pega al borde por su cuenta), así que el sticky pasa a este contenedor y la barra
// adentro queda en el flujo. Lo de encima no va dentro del `role="toolbar"`: un ChipGroup o un botón
// ahí serían paradas del foco itinerante de la barra.

import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { cx } from '../../internal/interactive.tsx'

export interface ToolbarDockProps extends HTMLAttributes<HTMLDivElement> {
  /** What goes above the toolbar, then the `Toolbar variant="docked"` as the last child. */
  children?: ReactNode
  /** Ref to the `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The sticky container of a docked toolbar and of what goes right above it (suggested replies, a
 * "New messages" button), like the content of Compose's `Scaffold` `bottomBar` slot. A `<div>` with
 * no role: put it as the last child of the scrolling container, with the content above first and the
 * `Toolbar variant="docked"` last. The container sticks to the bottom (the toolbar inside stops
 * sticking on its own), and with `scrollBehavior="exit-always"` on the toolbar the whole dock hides
 * on scroll. It has no background: give the content above one if it should cover what scrolls under
 * it.
 *
 * ```tsx
 * <ToolbarDock>
 *   <ChipGroup layout="scroll" aria-label="Suggested replies">…</ChipGroup>
 *   <Toolbar variant="docked" label="Message composer">…</Toolbar>
 * </ToolbarDock>
 * ```
 */
export function ToolbarDock({ className, ...props }: ToolbarDockProps) {
  return <div {...props} className={cx('mk-toolbar-dock', className)} />
}
