'use client'
// Molécula interactiva (excepción al ADR-0003, ADR-0019): lee la selección del ChipGroup por
// contexto, que solo existe en el cliente, como RadioButton con RadioGroup (ADR-0012). Suelto,
// sin grupo, es un toggle controlado como el Button (`selected` y `onClick`).
//
// Siempre es un `<button type="button">` con `aria-pressed` (patrón APG "Button", toggle), también
// dentro de un grupo de selección simple, como el filter chip de @material/web
// (chips/internal/filter-chip.ts). Un filtro no es un enlace: no acepta `href` ni `render`.

import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react'
import type { ChipVariant } from './chip-content.tsx'
import { chipElement } from './chip-element.tsx'
import { useChipGroupContext } from './ChipGroup.tsx'

export interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'value'> {
  /** `outlined` or `elevated`. Defaults to `outlined`. */
  variant?: ChipVariant | undefined
  /**
   * Selected (controlled). When undefined: the `ChipGroup` with selection decides by `value`, or
   * `false` outside a group. When selected, the leading icon becomes a check mark.
   */
  selected?: boolean | undefined
  /** The filter's value in a `ChipGroup` with `selectionMode`. Also goes to the button's `value`. */
  value?: string | undefined
  /** An optional icon, the text and, if needed, a trailing icon (a dropdown). */
  children?: ReactNode
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * Filter chip: a toggle that filters content ("Vegan", "Free shipping"). When selected, it is
 * filled in `secondary-container` and shows a check mark at the start.
 *
 * ```tsx
 * <FilterChip selected={vegan} onClick={() => setVegan(!vegan)}>Vegan</FilterChip>
 * <ChipGroup aria-label="Diet" selectionMode="multiple" defaultValue={['vegan']}>
 *   <FilterChip value="vegan">Vegan</FilterChip>
 *   <FilterChip value="gluten-free">Gluten-free</FilterChip>
 * </ChipGroup>
 * ```
 *
 * Your own `onClick` is called before the group is notified; with `event.preventDefault()`, the
 * group doesn't change the selection.
 */
export function FilterChip(props: FilterChipProps) {
  const { variant = 'outlined', selected: selectedProp, value, onClick, className, children, ...rest } = props
  const group = useChipGroupContext()
  const fromGroup = selectedProp === undefined && value !== undefined && group !== null && group.selectionMode !== 'none'
  const selected = selectedProp ?? (fromGroup ? group.value.includes(value) : false)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (fromGroup && !event.defaultPrevented) group.toggle(value, event)
  }

  return chipElement(
    { name: 'FilterChip', type: 'filter', variant, selected, checkWhenSelected: true, className, children },
    { ...rest, value, onClick: handleClick },
  )
}
