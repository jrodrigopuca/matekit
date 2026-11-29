// Partes universales del TextField (ADR-0003): sin estado, efectos, contexto ni eventos; no
// llevan 'use client'. Se separan de TextField.tsx, que es cliente, para que se puedan
// renderizar desde un Server Component sin arrastrarlo.

import type { HTMLAttributes } from 'react'

export interface TextFieldSlotProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * Leading icon of the field, in a 48 × 48 area with the 24 icon centered. It can hold an icon
 * (decorative) or an `IconButton`.
 *
 * ```tsx
 * <TextFieldLeading><SearchIcon /></TextFieldLeading>
 * ```
 */
export function TextFieldLeading({ className, ...props }: TextFieldSlotProps) {
  return <span {...props} className={className ? `mk-text-field-leading ${className}` : 'mk-text-field-leading'} />
}

/**
 * Trailing icon or button of the field, in a 48 × 48 area. In error, an icon or a standard
 * `IconButton` takes the error color. If the field is disabled, pass `disabled` to the
 * `IconButton` too.
 *
 * ```tsx
 * <TextFieldTrailing><IconButton label="Clear" onClick={clear}><CancelIcon /></IconButton></TextFieldTrailing>
 * ```
 */
export function TextFieldTrailing({ className, ...props }: TextFieldSlotProps) {
  return <span {...props} className={className ? `mk-text-field-trailing ${className}` : 'mk-text-field-trailing'} />
}
