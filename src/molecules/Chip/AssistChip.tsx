// Molécula universal (ADR-0003): sin estado, efectos ni contexto; no lleva 'use client'.
// Estados y colores son CSS (chip.css). Contiene la onda (Ripple), un átomo cliente, como el
// Button: sigue sirviendo desde un Server Component.
//
// Elemento (ADR-0010): sin `href` ni `render`, un `<button type="button">`; con `href`, un `<a>`
// ("Ver en el mapa" navega); con `render={<Link href="…" />}`, el enlace del enrutador. Los tipos
// rechazan `disabled` en las formas de enlace (LinkModeExclusions). Un assist chip no es un
// toggle: no acepta `selected` (el kit no tiene assist seleccionado).

import type { ReactNode } from 'react'
import type { ToggleButtonOrLinkProps } from '../../internal/interactive.tsx'
import type { ChipVariant } from './chip-content.tsx'
import { chipElement } from './chip-element.tsx'

interface AssistChipOwnProps {
  /** `outlined` or `elevated`, for when the chip sits on an image. Defaults to `outlined`. */
  variant?: ChipVariant | undefined
  /** An optional icon and the text: `<EventIcon />Schedule`. */
  children?: ReactNode
  selected?: never
}

/** AssistChip props: its own plus one of the three forms of ADR-0010 (button, `href` or `render`). */
export type AssistChipProps = ToggleButtonOrLinkProps<AssistChipOwnProps>

/**
 * Assist chip: a smart or contextual action ("Add to calendar", "Get directions"). The leading
 * icon is in `primary`.
 *
 * ```tsx
 * <AssistChip onClick={schedule}><EventIcon />Add to calendar</AssistChip>
 * <AssistChip variant="elevated" href="/map">View on map</AssistChip>
 * ```
 */
export function AssistChip(props: AssistChipProps) {
  const { variant = 'outlined', className, children, ...rest } = props
  return chipElement(
    { name: 'AssistChip', type: 'assist', variant, selected: undefined, checkWhenSelected: false, className, children },
    rest,
  )
}
