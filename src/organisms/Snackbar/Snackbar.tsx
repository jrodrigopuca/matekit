// Partes visuales del snackbar: universales (ADR-0003), sin estado ni eventos propios. Las usa el
// SnackbarHost (cliente), que les pasa los manejadores; también sirven para dibujar un snackbar
// fijo, por ejemplo en una página de documentación renderizada en el servidor. Decisiones:
// ADR-0022.

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, Ref } from 'react'
import { cx } from '../../internal/interactive.tsx'
import { Button } from '../../molecules/Button/Button.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { CloseIcon } from '../../icons/icons.tsx'
import { snackbarStrings } from './strings.ts'

export interface SnackbarProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The action below the text, aligned to the end (the kit's "longer action", Compose's
   * `actionOnNewLine`). It is a decision of whoever writes the text, not a measurement: Compose
   * doesn't decide it on its own either. Defaults to `false`.
   */
  actionOnNewLine?: boolean | undefined
  /** Ref to the snackbar's `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Material 3 snackbar: the container (radius 4, Inverse Surface, elevation 3). Children:
 * `SnackbarMessage`, and optionally `SnackbarAction` and `SnackbarClose`, in that order.
 *
 * To show transient messages, use `SnackbarHost` and its queue (`useSnackbar().show(…)`), which
 * adds the top layer, the live region, the duration and focus handling. This component only draws.
 *
 * ```tsx
 * <Snackbar>
 *   <SnackbarMessage>Photo archived</SnackbarMessage>
 *   <SnackbarAction>Undo</SnackbarAction>
 *   <SnackbarClose />
 * </Snackbar>
 * ```
 */
export function Snackbar({ actionOnNewLine, className, ...rest }: SnackbarProps) {
  return (
    <div
      {...rest}
      className={cx('mk-snackbar', className)}
      data-action-on-new-line={actionOnNewLine ? '' : undefined}
    />
  )
}

export interface SnackbarMessageProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  ref?: Ref<HTMLDivElement> | undefined
}

/** The snackbar text (Body Medium, Inverse On Surface). Material recommends up to two lines. */
export function SnackbarMessage({ className, ...rest }: SnackbarMessageProps) {
  return <div {...rest} className={cx('mk-snackbar-message', className)} />
}

// Sin `color`: el atributo HTML obsoleto que trae React chocaría con el `color` de Button (M23); la
// acción tiene su color propio (Inverse Primary).
export interface SnackbarActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  ref?: Ref<HTMLButtonElement> | undefined
}

/** The action: a text button in Inverse Primary. Only one per snackbar. */
export function SnackbarAction({ className, ...rest }: SnackbarActionProps) {
  return <Button {...rest} variant="text" className={cx('mk-snackbar-action', className)} />
}

export interface SnackbarCloseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** Accessible name of the button (its `aria-label`). Defaults to "Close". */
  label?: string | undefined
  'aria-label'?: never
  ref?: Ref<HTMLButtonElement> | undefined
}

/** The close button: a 24 `close` icon in a 40 circle, in a 48 target at the end. */
export function SnackbarClose({ label = snackbarStrings.closeLabel, className, ...rest }: SnackbarCloseProps) {
  return (
    <IconButton {...rest} label={label} className={cx('mk-snackbar-close', className)}>
      <CloseIcon />
    </IconButton>
  )
}
