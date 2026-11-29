// Partes universales del Select (ADR-0003): sin estado, efectos, contexto ni eventos; no llevan
// 'use client'. Como TextFieldSlots.tsx, se separan de Select.tsx (cliente) para que se puedan
// renderizar desde un Server Component sin arrastrarlo.

import type { HTMLAttributes } from 'react'

export interface SelectLeadingProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * Leading icon of the field, the same as `TextFieldLeading`: a 48 × 48 area with the 24 px icon
 * centred. Decorative (the field's name comes from `SelectLabel`); a click on it opens the list.
 *
 * ```tsx
 * <SelectLeading><MailIcon /></SelectLeading>
 * ```
 */
export function SelectLeading({ className, ...props }: SelectLeadingProps) {
  return <span {...props} className={className ? `mk-text-field-leading ${className}` : 'mk-text-field-leading'} />
}
