// Partes universales de la search bar (ADR-0003): sin estado, efectos, contexto ni eventos, no
// llevan 'use client'. La barra (SearchBar, cliente) las ubica por clase en su grilla, así que el
// orden de los hijos no importa (como TextFieldLeading y TextFieldTrailing).

import type { HTMLAttributes, Ref } from 'react'
import { cx } from '../../internal/interactive.tsx'

export interface SearchBarPartProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ref to the part's `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * The start of the bar: an `IconButton` (menu, back) or a 24 icon (the magnifier). In a 48 area,
 * On Surface color (kit; Compose `SearchBarTokens.LeadingIconColor`).
 */
export function SearchBarLeading({ className, ...props }: SearchBarPartProps) {
  return <span {...props} className={cx('mk-search-bar-leading', className)} />
}

/**
 * The end of the bar: one or two `IconButton`s (voice, more options) or an avatar (a 30 round
 * `<img>` in a 50 area, kit). On Surface Variant color. The bar adds the clear button by itself,
 * before this part, while there is text.
 */
export function SearchBarTrailing({ className, ...props }: SearchBarPartProps) {
  return <span {...props} className={cx('mk-search-bar-trailing', className)} />
}
