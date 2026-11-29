'use client'
// Partes cliente del ButtonGroup (ADR-0031): leen la selección del grupo por contexto, como el
// FilterChip del ChipGroup (ADR-0019). Dibujan un Button o un IconButton comunes, con `selected` y
// el clic que cambia el valor del grupo; el resto de las props llega al botón.

import type { MouseEvent } from 'react'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { Button, type ButtonProps } from '../../molecules/Button/Button.tsx'
import { IconButton, type IconButtonProps } from '../../molecules/IconButton/IconButton.tsx'
import { useButtonGroupContext } from './ButtonGroup.tsx'

/** The `<button>` form of Button and IconButton (no links: a link is not selected). */
type ButtonForm<P> = Extract<P, { href?: undefined; render?: undefined }>

interface ItemOwnProps {
  /** This button's value in the group's selection (also the `<button>`'s `value`). */
  value: string
}

/** `ButtonGroupItem` props: those of a `<button>` Button without `selected` (the group sets it), plus `value`. */
export type ButtonGroupItemProps = Omit<ButtonForm<ButtonProps>, 'selected' | 'value' | 'aria-pressed'> & ItemOwnProps

/** `ButtonGroupIconItem` props: those of a `<button>` IconButton without `selected`, plus `value`. */
export type ButtonGroupIconItemProps = Omit<ButtonForm<IconButtonProps>, 'selected' | 'value' | 'aria-pressed'> & ItemOwnProps

function useItem(part: string, value: string, onClick: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined) {
  const ctx = useButtonGroupContext()
  if (!ctx) throw partOutsideParent(part, 'ButtonGroup')
  return {
    connected: ctx.variant === 'connected',
    // Sin selección en el grupo, es un botón común (sin aria-pressed).
    selected: ctx.selectionMode === 'none' ? undefined : ctx.value.includes(value),
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event)
      if (!event.defaultPrevented) ctx.toggle(value, event)
    },
  }
}

/**
 * Text (and icon) button of a `ButtonGroup` that handles selection: selected according to the
 * group's `value` (`aria-pressed`). In the connected variant it defaults to `tonal` (the kit's
 * colors); in the standard one, to the Button's default style.
 *
 * ```tsx
 * <ButtonGroupItem value="week"><CalendarIcon />Week</ButtonGroupItem>
 * ```
 */
export function ButtonGroupItem({ value, variant, onClick, ...props }: ButtonGroupItemProps) {
  const item = useItem('ButtonGroupItem', value, onClick)
  return (
    <Button
      {...props}
      value={value}
      variant={variant ?? (item.connected ? 'tonal' : undefined)}
      selected={item.selected}
      onClick={item.onClick}
    />
  )
}

/**
 * Icon button of a `ButtonGroup` that handles selection (`label` is required, as in IconButton). In
 * the connected variant it defaults to `tonal`; in the standard one, to the IconButton's default
 * style.
 *
 * ```tsx
 * <ButtonGroupIconItem value="bold" label="Bold"><BoldIcon /></ButtonGroupIconItem>
 * ```
 */
export function ButtonGroupIconItem({ value, variant, onClick, ...props }: ButtonGroupIconItemProps) {
  const item = useItem('ButtonGroupIconItem', value, onClick)
  return (
    <IconButton
      {...props}
      value={value}
      variant={variant ?? (item.connected ? 'tonal' : undefined)}
      selected={item.selected}
      onClick={item.onClick}
    />
  )
}
