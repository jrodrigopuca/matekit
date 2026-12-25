// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
//
// La foto es una imagen de fondo y no un <img> (ADR-0060): si un <img> no carga, Chrome y Safari
// pintan su icono de imagen rota encima de las iniciales, también con alt="", y sacarlo pide
// JavaScript. Un fondo que no carga no pinta nada, en los tres motores.

import { Children, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { PersonIcon } from '../../icons/icons.tsx'

export type AvatarSize = 24 | 32 | 40

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * URL of the photo. It covers the initials or the icon; while it loads, or if it fails, they are
   * what shows.
   */
  src?: string | undefined
  /**
   * Alternative text of the photo, as in an `<img>`. `""`, or leaving it out, makes the avatar
   * decorative: the usual case, next to the written name. It names the whole avatar, also when the
   * photo fails.
   */
  alt?: string | undefined
  /** Accessible name of the avatar, with or without a photo. Wins over `alt`. */
  label?: string | undefined
  /**
   * Diameter in px. Inside a component that already has a circle for the avatar
   * (`ListItemLeading variant="avatar"`, `ChipAvatar`, the end of a `SearchBar`), it takes the size
   * of that circle. Defaults to `40`.
   */
  size?: AvatarSize | undefined
  /**
   * The initials, of which at most the first two characters are shown, or an icon. Without
   * children, a person icon.
   */
  children?: ReactNode
  /** Ref to the avatar's `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

// Se crea al usarlo: una llamada al cargar el módulo impediría que el empaquetador lo descarte.
let graphemes: Intl.Segmenter | undefined

// Los dos primeros caracteres como los ve una persona: una letra con su acento aparte o un emoji
// compuesto cuentan como uno.
function firstTwo(text: string): string {
  graphemes ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  let result = ''
  let count = 0
  for (const { segment } of graphemes.segment(text)) {
    if (!segment.trim()) continue
    result += segment
    if (++count === 2) break
  }
  return result
}

// Texto: hasta dos iniciales. Un elemento (un icono propio) pasa como está. Nada: la persona.
function avatarContent(children: ReactNode): ReactNode {
  const parts = Children.toArray(children)
  if (parts.some((part) => typeof part !== 'string' && typeof part !== 'number')) return children
  return firstTwo(parts.join('')) || <PersonIcon filled />
}

// Dentro de url("…"), la comilla, la barra invertida y los saltos de línea van escapados: la URL
// puede venir de los datos de la app y no debe poder cerrar el url().
const cssUrl = (src: string) =>
  `url("${src.replace(/["\\\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`

/**
 * A person or an account in a circle: a photo, one or two initials, or a person icon.
 *
 * The photo has priority; if it fails to load, the initials (or the icon) show, without JavaScript.
 * A photo with transparent areas lets them show through.
 *
 * It is decorative by default, because the name is usually written next to it. Alone, for example
 * in a list of participants without names, give it `alt` or `label`.
 *
 * ```tsx
 * <Avatar src="ana.jpg" alt="" />
 * <Avatar src={user.photo} alt="">AR</Avatar>
 * <Avatar size={32} label="Ana Ruiz">AR</Avatar>
 * ```
 */
export function Avatar({ src, alt, label, size = 40, className, children, ...props }: AvatarProps) {
  const name = label || alt || props['aria-label']
  const named = Boolean(name || props['aria-labelledby'])
  return (
    <span
      {...(named ? { role: 'img' } : { 'aria-hidden': true })}
      {...props}
      {...(name ? { 'aria-label': name } : {})}
      className={className ? `mk-avatar ${className}` : 'mk-avatar'}
      data-size={size}
    >
      <span className="mk-avatar-content">{avatarContent(children)}</span>
      {src && <span className="mk-avatar-photo" style={{ backgroundImage: cssUrl(src) }} />}
    </span>
  )
}
