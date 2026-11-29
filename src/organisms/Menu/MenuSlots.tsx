// Partes universales del Menu (ADR-0003): sin estado, efectos, contexto ni eventos; no llevan
// 'use client'. Se separan de Menu.tsx, que es cliente, para que se puedan renderizar desde un
// Server Component sin arrastrarlo.
//
// Por qué partes y no `leading={…}` (ADR-0002): el icono inicial y el contenido final son
// contenido, y el ADR elige subcomponentes en vez de propiedades de contenido (el mismo motivo
// por el que no hay `startIcon`). Además cada uno tiene su propia caja en el kit: el inicial es
// un icono de 20 en `on-surface-variant` (no en el color del texto) o una sangría vacía para
// alinear con otros elementos que sí tienen icono; el final puede ser un atajo de texto, un
// icono o una insignia, pegado al borde derecho. Es la misma forma que `TextFieldLeading` y
// `TextFieldTrailing`. El texto del elemento no necesita parte: va como hijo de `MenuItem`.

import type { HTMLAttributes, Ref } from 'react'
import { Divider, type DividerProps } from '../../atoms/Divider/Divider.tsx'

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

export interface MenuItemLeadingProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Leading icon of a `MenuItem` (20 px, `on-surface-variant`). Empty, it leaves an icon's indent to
 * align the text with the items that have one. It goes first even if written after the text. When
 * selected, the kit uses the filled version of the icon (`<StarIcon filled />`).
 *
 * ```tsx
 * <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Edit</MenuItem>
 * ```
 */
export function MenuItemLeading({ className, ...props }: MenuItemLeadingProps) {
  return <span {...props} className={cx('mk-menu-item-leading', className)} />
}

export interface MenuItemTrailingProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Trailing content of a `MenuItem`, against the end edge: a keyboard shortcut, an icon or a badge,
 * in `on-surface-variant`. It is part of the item's accessible name; if it is a shortcut, also add
 * `aria-keyshortcuts` to the `MenuItem`.
 *
 * ```tsx
 * <MenuItem aria-keyshortcuts="Control+C">Copy<MenuItemTrailing>Ctrl+C</MenuItemTrailing></MenuItem>
 * ```
 */
export function MenuItemTrailing({ className, ...props }: MenuItemTrailingProps) {
  return <span {...props} className={cx('mk-menu-item-trailing', className)} />
}

// Sin orientation ni decorative: en un menú el divisor es siempre horizontal y separa grupos
// que el lector de pantalla tiene que poder distinguir.
export type MenuDividerProps = Omit<DividerProps, 'orientation' | 'decorative'>

/**
 * Divider between groups of items (`role="separator"`): the `Divider` atom with a 6 px margin above
 * and below. It is not focusable. Separate a group of `type="radio"` items from the rest with
 * dividers, as APG asks.
 */
export function MenuDivider({ className, ...props }: MenuDividerProps) {
  // El rol explícito repite el implícito del <hr>, como antes de usar el átomo.
  return <Divider role="separator" {...props} className={cx('mk-menu-divider', className)} />
}
