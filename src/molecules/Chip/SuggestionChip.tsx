// Molécula universal (ADR-0003): sin estado, efectos ni contexto; no lleva 'use client'.
// Como AssistChip (ver su comentario): botón, `href` o `render` (ADR-0010). El kit también tiene
// el suggestion seleccionado (Compose no): con `selected`, y solo como `<button>`, es un toggle
// con `aria-pressed`, como el Button.

import type { ReactNode } from 'react'
import type { ToggleButtonOrLinkProps } from '../../internal/interactive.tsx'
import type { ChipVariant } from './chip-content.tsx'
import { chipElement } from './chip-element.tsx'

interface SuggestionChipOwnProps {
  /** `outlined` or `elevated`. Defaults to `outlined`. */
  variant?: ChipVariant | undefined
  /** An optional icon and the text. */
  children?: ReactNode
}

/**
 * SuggestionChip props: its own plus one of the three forms of ADR-0010. Only the `<button>`
 * accepts `selected` (toggle) and `disabled`.
 */
export type SuggestionChipProps = ToggleButtonOrLinkProps<SuggestionChipOwnProps>

/**
 * Suggestion chip: a suggested reply or search the user picks ("Sounds good").
 *
 * ```tsx
 * <SuggestionChip onClick={() => reply('Sure')}>Sure</SuggestionChip>
 * <SuggestionChip href="/search?q=empanadas">Empanadas</SuggestionChip>
 * ```
 */
export function SuggestionChip(props: SuggestionChipProps) {
  const { variant = 'outlined', selected, className, children, ...rest } = props
  return chipElement(
    { name: 'SuggestionChip', type: 'suggestion', variant, selected, checkWhenSelected: false, className, children },
    rest,
  )
}
