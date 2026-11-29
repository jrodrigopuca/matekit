'use client'
// Organismo interactivo (ADR-0003): el <dialog> nativo solo queda modal (foco atrapado, fondo
// inerte, ::backdrop como scrim) si se abre con showModal(), que es una llamada del navegador;
// además escucha Escape (cancel) y el clic en el fondo, y espera el fin de la animación de
// salida antes de close(). Todo eso necesita efectos y eventos en el cliente.
//
// El título y el texto de apoyo comparten ids con el <dialog> para aria-labelledby y
// aria-describedby; esos ids viajan por contexto, así que DialogHeadline y DialogSupporting también
// son cliente (mismo patrón que TextFieldLabel y TextFieldSupporting). DialogIcon, DialogContent y
// DialogActions no necesitan nada de eso y son universales: están en DialogSlots.tsx.
//
// Descripción (ADR-0035): solo DialogSupporting (o el aria-describedby de la app) describe el
// diálogo. Antes lo hacía todo DialogContent, y con una lista o un formulario adentro el lector leía
// todo al abrir.

import {
  createContext,
  use,
  useId,
  useMemo,
  useState,
  type DialogHTMLAttributes,
  type HTMLAttributes,
  type Ref,
} from 'react'
import { useModalDialog, useRegisteredId } from '../../internal/modal-dialog.ts'
import { partOutsideParent } from '../../internal/diagnostics.ts'

interface DialogContextValue {
  headlineId: string
  supportingId: string
  setHeadlineId: (id: string | undefined) => void
  setSupportingId: (id: string | undefined) => void
}

const DialogContext = createContext<DialogContextValue | null>(null)

function useDialog(part: string): DialogContextValue {
  const ctx = use(DialogContext)
  if (!ctx) throw partOutsideParent(part, 'Dialog')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

/**
 * Why a dialog asks to close (`onClose(reason)`):
 * - `escape`: Escape, or the platform's close request (Android back), including the second
 *   Escape in a row that Chrome does not let the page cancel;
 * - `scrim`: a click on the scrim (with `closeOnScrimClick`);
 * - `native`: the `<dialog>` closed itself without matekit: a `<form method="dialog">`, a
 *   `command="close"` button or a call to `close()`.
 */
export type DialogCloseReason = 'escape' | 'scrim' | 'native'

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'onClose'> {
  /**
   * Open (modal) or closed. Controlled: the app opens the dialog (it has no trigger of its own) and
   * the dialog only changes when `open` changes.
   */
  open?: boolean | undefined
  /**
   * A **close request**, with the reason (`DialogCloseReason`): Escape, the scrim or a native close.
   * The dialog does not close by itself: the app decides by passing `open={false}`, or refuses by
   * keeping `open` (the dialog stays open and modal), for example to confirm before discarding a
   * form only when the reason is `'scrim'`.
   */
  onClose?: ((reason: DialogCloseReason) => void) | undefined
  /**
   * Whether a click on the scrim asks to close (`onClose('scrim')`). Defaults to `true`, as in
   * Compose (`DialogProperties.dismissOnClickOutside`) and `@material/web`. With `false`, only
   * Escape or the actions close it; useful for alerts that demand an answer.
   */
  closeOnScrimClick?: boolean | undefined
  /**
   * Alert dialog (`role="alertdialog"`): an important message that demands an answer, such as a
   * destructive confirmation. Same as `type="alert"` in `@material/web`. Put the message in
   * `DialogSupporting` so it is announced with the headline (APG: an alert dialog is described by its
   * message).
   */
  alert?: boolean | undefined
  /** Referencia al `<dialog>` nativo. */
  ref?: Ref<HTMLDialogElement> | undefined
}

/**
 * Material 3 modal dialog, on the native `<dialog>` opened with `showModal()`: focus is trapped,
 * the rest of the page is inert and the scrim is the `::backdrop`.
 *
 * ```tsx
 * const [open, setOpen] = useState(false)
 *
 * <Dialog open={open} onClose={() => setOpen(false)}>
 *   <DialogIcon><DeleteIcon /></DialogIcon>
 *   <DialogHeadline>Delete file?</DialogHeadline>
 *   <DialogContent>
 *     <DialogSupporting>This cannot be undone.</DialogSupporting>
 *   </DialogContent>
 *   <DialogActions>
 *     <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
 *     <Button variant="text" onClick={remove}>Delete</Button>
 *   </DialogActions>
 * </Dialog>
 * ```
 *
 * - **Open and close:** the app opens it with `open`; the dialog asks to close with `onClose(reason)`
 *   (Escape, scrim, a native close; see `DialogCloseReason`) and the app decides. It has no trigger
 *   of its own, so it reports a close request, not an open state (`onOpenChange` is for components
 *   with a trigger part, like `Menu`). To refuse, do not change `open`:
 *
 *   ```tsx
 *   <Dialog
 *     open={open}
 *     onClose={(reason) => {
 *       // A stray click on the scrim must not lose the form: ask first.
 *       if (reason === 'scrim' && dirty) setConfirming(true)
 *       else setOpen(false)
 *     }}
 *   >
 *   ```
 * - **Name:** from `DialogHeadline` (`aria-labelledby`), without passing ids. Without a headline,
 *   pass `aria-label` or `aria-labelledby`; with none of them, development builds warn
 *   (`MK_SURFACE_UNNAMED`) once the dialog opens.
 * - **Description:** only what you ask for. `DialogSupporting` (the supporting text, usually inside
 *   `DialogContent`) becomes the `aria-describedby`, read together with the name on open; or pass
 *   your own `aria-describedby`. `DialogContent` alone is not a description: a list or a form in it
 *   would be read in full before the user can act.
 * - **Focus:** on open, the browser focuses the first focusable element (or the dialog, if there
 *   is none); mark another one with `data-autofocus`. React's `autoFocus` does not work here: React
 *   does not write the attribute, it calls `focus()` on mount, while the dialog is still closed. On
 *   close, focus returns to the element that had it before opening.
 * - **Animated exit:** with `open={false}` the dialog animates out and only then calls `close()`.
 *   Keep the `Dialog` mounted and change `open` to see it; unmounted, it disappears at once.
 * - While open, the page does not scroll (`overflow: hidden` on `<html>`, in CSS).
 *
 * Native props and `ref` reach the `<dialog>`; so do `className` and `style` (it is the visible
 * container). Default width 312 px (`--mk-dialog-width`), between 280 and 560.
 */
export function Dialog({
  open = false,
  onClose,
  closeOnScrimClick = true,
  alert = false,
  className,
  children,
  ref,
  onCancel,
  onClick,
  onKeyDown,
  onPointerDown,
  ...props
}: DialogProps) {
  // El ciclo de vida modal (showModal, Escape, scrim, Tab, salida animada, devolución del foco)
  // es la base común de src/internal/modal-dialog.ts (ADR-0025).
  // Controlado: Escape, el scrim y el cierre nativo piden cerrar con su motivo (ADR-0034).
  const { setRef, dialogProps } = useModalDialog({
    open,
    onRequestClose: onClose,
    closeOnScrimClick,
    ref,
    contentSelector: '.mk-dialog-content',
    unnamed: {
      component: 'Dialog',
      fix: 'add a <DialogHeadline>, or pass aria-label (<Dialog aria-label="Delete file">) or aria-labelledby',
    },
    onCancel,
    onClick,
    onKeyDown,
    onPointerDown,
  })
  const generatedId = useId()
  const [headlineId, setHeadlineId] = useState<string | undefined>(undefined)
  const [supportingId, setSupportingId] = useState<string | undefined>(undefined)

  const ctx = useMemo<DialogContextValue>(
    () => ({
      headlineId: `${generatedId}headline`,
      supportingId: `${generatedId}supporting`,
      setHeadlineId,
      setSupportingId,
    }),
    [generatedId],
  )

  const labelledBy = props['aria-labelledby'] ?? headlineId
  const describedBy = props['aria-describedby'] ?? supportingId

  return (
    <DialogContext value={ctx}>
      <dialog
        role={alert ? 'alertdialog' : undefined}
        {...props}
        {...dialogProps}
        ref={setRef}
        className={cx('mk-dialog', className)}
        aria-labelledby={labelledBy || undefined}
        aria-describedby={describedBy || undefined}
      >
        {children}
      </dialog>
    </DialogContext>
  )
}

export interface DialogHeadlineProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Ref to the `<h2>`. */
  ref?: Ref<HTMLHeadingElement> | undefined
}

/**
 * Dialog headline (Headline Small, `on-surface`), in an `<h2>`. It is the dialog's accessible name
 * (`aria-labelledby`). With `DialogIcon`, it is centered.
 */
export function DialogHeadline({ id, className, ...props }: DialogHeadlineProps) {
  const ctx = useDialog('DialogHeadline')
  const ownId = useRegisteredId(id, ctx.headlineId, ctx.setHeadlineId)
  return <h2 {...props} id={ownId} className={cx('mk-dialog-headline', className)} />
}

export interface DialogSupportingProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the text container. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Supporting text of the dialog (the kit's "supporting text", Compose's `text`): the message that
 * explains the headline. It is the dialog's accessible description (`aria-describedby`), so a screen
 * reader reads it with the name on open. Place it inside `DialogContent` (it scrolls with it):
 *
 * ```tsx
 * <DialogContent>
 *   <DialogSupporting>This cannot be undone.</DialogSupporting>
 * </DialogContent>
 * ```
 *
 * Before a list or a form, it describes just the intro, not the controls:
 *
 * ```tsx
 * <DialogContent>
 *   <DialogSupporting>Choose where to save the copy.</DialogSupporting>
 *   <List>…</List>
 * </DialogContent>
 * ```
 *
 * One per dialog. With your own `aria-describedby` on the `Dialog`, that one wins.
 */
export function DialogSupporting({ id, className, ...props }: DialogSupportingProps) {
  const ctx = useDialog('DialogSupporting')
  const ownId = useRegisteredId(id, ctx.supportingId, ctx.setSupportingId)
  return <div {...props} id={ownId} className={cx('mk-dialog-supporting', className)} />
}
