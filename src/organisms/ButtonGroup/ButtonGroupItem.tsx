'use client'
// Partes cliente del ButtonGroup (ADR-0031): leen la selección del grupo por contexto, como el
// FilterChip del ChipGroup (ADR-0019). Dibujan un Button o un IconButton comunes, con `selected` y
// el clic que cambia el valor del grupo; el resto de las props llega al botón.

import type { MouseEvent } from 'react'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { Button, type ButtonProps } from '../../molecules/Button/Button.tsx'
import { IconButton, type IconButtonProps } from '../../molecules/IconButton/IconButton.tsx'
import { useButtonGroupContext } from './ButtonGroup.tsx'

/** La forma `<button>` de los Button e IconButton (sin enlaces: un enlace no se elige). */
type ButtonForm<P> = Extract<P, { href?: undefined; render?: undefined }>

interface ItemOwnProps {
  /** Valor de este botón en la selección del grupo (también el `value` del `<button>`). */
  value: string
}

/** Props de `ButtonGroupItem`: las de un Button `<button>` sin `selected` (lo pone el grupo), más `value`. */
export type ButtonGroupItemProps = Omit<ButtonForm<ButtonProps>, 'selected' | 'value' | 'aria-pressed'> & ItemOwnProps

/** Props de `ButtonGroupIconItem`: las de un IconButton `<button>` sin `selected`, más `value`. */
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
 * Botón con texto (e icono) de un `ButtonGroup` que maneja selección: elegido según el `value` del
 * grupo (`aria-pressed`). En el connected es `tonal` por defecto (los colores del kit); en el
 * standard, el estilo por defecto del Button.
 *
 * ```tsx
 * <ButtonGroupItem value="week"><CalendarIcon />Semana</ButtonGroupItem>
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
 * Botón de icono de un `ButtonGroup` que maneja selección (`label` obligatorio, como el IconButton).
 * En el connected es `tonal` por defecto; en el standard, el estilo por defecto del IconButton.
 *
 * ```tsx
 * <ButtonGroupIconItem value="bold" label="Negrita"><BoldIcon /></ButtonGroupIconItem>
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
