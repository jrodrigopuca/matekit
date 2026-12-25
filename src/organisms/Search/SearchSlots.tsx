// Partes universales de la search bar (ADR-0003): sin estado, efectos, contexto ni eventos, no
// llevan 'use client'. La barra (SearchBar, cliente) las ubica por clase en su grilla y, desde la
// 0.1.1 (M1 del plan), pone SearchBarTrailing después del <input> en el DOM (antes iban las dos
// antes y Tab llegaba al botón del final primero): el orden de los hijos no importa.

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
 * The end of the bar: one or two `IconButton`s (voice, more options) or an avatar (an `Avatar` or an
 * `<img>`, a 30 circle in a 50 area, kit). On Surface Variant color. The bar adds the clear button by itself,
 * before this part, while there is text. Write it as a direct child of `SearchBar` (or inside a
 * fragment): the bar renders it after the input in the DOM, so Tab and screen readers reach the
 * field first. Wrapped in a component of your own it is not recognized and stays before the input.
 */
export function SearchBarTrailing({ className, ...props }: SearchBarPartProps) {
  return <span {...props} className={cx('mk-search-bar-trailing', className)} />
}
