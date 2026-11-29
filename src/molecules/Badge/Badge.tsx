// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
//
// Vive en molecules/ y no en atoms/: tiene significado propio (avisa de algo nuevo y lleva su
// propio texto para lectores de pantalla), que es lo que ADR-0002 separa de las primitivas sin
// significado. La usan NavigationBar y, más adelante, NavigationRail; también sirve sola o
// sobre un IconButton. Dónde se ubica la decide el componente que la contiene: la Badge solo se
// dibuja.

import type { HTMLAttributes, Ref } from 'react'

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'aria-label'> {
  /**
   * Text announced by screen readers, for example "3 new notifications" or "New". Required, like
   * the IconButton's `label`, so the badge is never silent by mistake: the visible number alone
   * doesn't say what it counts. It goes as hidden text inside the badge, so it is added to the
   * name of the element that contains it (a link or a button). With `""`, the badge is decorative
   * (for example, if the element's name already says it).
   */
  label: string
  /** Ref to the badge's `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Material 3 badge: without children it is the small one, a 6 px dot; with children (a short
 * number, "99+") it is the large one, 16 px tall. `error` background and `on-error` text.
 *
 * The visible content is hidden from screen readers; what they announce is `label`.
 *
 * ```tsx
 * <Badge label="New" />
 * <Badge label="3 new notifications">3</Badge>
 * ```
 */
export function Badge({ label, className, children, ...props }: BadgeProps) {
  const large = children !== undefined && children !== null && children !== false && children !== ''
  return (
    <span
      {...(label ? {} : { 'aria-hidden': true })}
      {...props}
      className={className ? `mk-badge ${className}` : 'mk-badge'}
      data-size={large ? 'large' : 'small'}
    >
      {large && <span aria-hidden="true">{children}</span>}
      {/* El espacio inicial separa el texto del que lo precede en el nombre accesible
          ("Correo 3 notificaciones nuevas" y no "Correo3 notificaciones nuevas"). Chrome ya
          separa porque la insignia es inline-flex (comprobado en su árbol de accesibilidad); el
          espacio queda por los motores que no lo hagan (Safari y Firefox, sin comprobar). */}
      {label && <span className="mk-badge-label">{` ${label}`}</span>}
    </span>
  )
}
