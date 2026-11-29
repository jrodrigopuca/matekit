// Partes universales del Dialog (ADR-0003): sin estado, efectos, contexto ni eventos; no
// llevan 'use client'. Se separan de Dialog.tsx, que es cliente, para que se puedan
// renderizar desde un Server Component sin arrastrarlo.

import type { HTMLAttributes, Ref } from 'react'

export interface DialogIconProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Optional icon above the headline: 24 px, `secondary` color. With an icon, the icon and the
 * headline are centered (the body text stays start-aligned, as in Compose).
 *
 * ```tsx
 * <DialogIcon><DeleteIcon /></DialogIcon>
 * ```
 */
export function DialogIcon({ className, ...props }: DialogIconProps) {
  return <span {...props} className={className ? `mk-dialog-icon ${className}` : 'mk-dialog-icon'} />
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the content container. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Body of the dialog (Body Medium, `on-surface-variant`): text, a list, a form. If it does not fit
 * on screen, only this part scrolls: the headline and the actions stay fixed. It is **not** the
 * dialog's description: for that, put the message in `DialogSupporting` inside it.
 */
export function DialogContent({ className, ...props }: DialogContentProps) {
  return <div {...props} className={className ? `mk-dialog-content ${className}` : 'mk-dialog-content'} />
}

export interface DialogActionsProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The dialog's actions, aligned to the end with 8 px between them; if they do not fit in one row,
 * they wrap to the next. Use `text` style `Button`s. The confirming action goes last.
 *
 * ```tsx
 * <DialogActions>
 *   <Button variant="text" onClick={cancel}>Cancel</Button>
 *   <Button variant="text" onClick={confirm}>OK</Button>
 * </DialogActions>
 * ```
 */
export function DialogActions({ className, ...props }: DialogActionsProps) {
  return <div {...props} className={className ? `mk-dialog-actions ${className}` : 'mk-dialog-actions'} />
}
