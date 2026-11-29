'use client'
// Organismo interactivo (ADR-0003): el <dialog> nativo solo queda modal (foco atrapado, fondo
// inerte, ::backdrop como scrim) si se abre con showModal(), que es una llamada del navegador;
// además escucha Escape (cancel) y el clic en el fondo, y espera el fin de la animación de
// salida antes de close(). Todo eso necesita efectos y eventos en el cliente.
//
// El título y el texto comparten ids con el <dialog> para aria-labelledby y aria-describedby;
// esos ids viajan por contexto, así que DialogHeadline y DialogContent también son cliente
// (mismo patrón que TextFieldLabel y TextFieldSupporting). DialogIcon y DialogActions no
// necesitan nada de eso y son universales: están en DialogSlots.tsx.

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
  contentId: string
  setHeadlineId: (id: string | undefined) => void
  setContentId: (id: string | undefined) => void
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
   * Diálogo de alerta (`role="alertdialog"`): un mensaje importante que exige respuesta, como
   * una confirmación destructiva. Equivale a `type="alert"` de `@material/web`.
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
 *   <DialogContent>This cannot be undone.</DialogContent>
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
 * - **Name and description:** from `DialogHeadline` (`aria-labelledby`) and `DialogContent`
 *   (`aria-describedby`), without passing ids. Without a headline, pass `aria-label`. If the
 *   content is long or complex (a list, a form), avoid reading it all as the description:
 *   `aria-describedby=""` removes it, or point it at a paragraph of your own.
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
    onCancel,
    onClick,
    onKeyDown,
    onPointerDown,
  })
  const generatedId = useId()
  const [headlineId, setHeadlineId] = useState<string | undefined>(undefined)
  const [contentId, setContentId] = useState<string | undefined>(undefined)

  const ctx = useMemo<DialogContextValue>(
    () => ({
      headlineId: `${generatedId}headline`,
      contentId: `${generatedId}content`,
      setHeadlineId,
      setContentId,
    }),
    [generatedId],
  )

  const labelledBy = props['aria-labelledby'] ?? headlineId
  const describedBy = props['aria-describedby'] ?? contentId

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
  /** Referencia al `<h2>`. */
  ref?: Ref<HTMLHeadingElement> | undefined
}

/**
 * Título del diálogo (Headline Small, `on-surface`), en un `<h2>`. Es el nombre accesible
 * del diálogo. Con `DialogIcon`, se centra.
 */
export function DialogHeadline({ id, className, ...props }: DialogHeadlineProps) {
  const ctx = useDialog('DialogHeadline')
  const ownId = useRegisteredId(id, ctx.headlineId, ctx.setHeadlineId)
  return <h2 {...props} id={ownId} className={cx('mk-dialog-headline', className)} />
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Referencia al contenedor del texto. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Texto o contenido del diálogo (Body Medium, `on-surface-variant`). Es la descripción
 * accesible del diálogo. Si no entra en la pantalla, se desplaza solo esta parte: el título
 * y las acciones quedan fijos.
 */
export function DialogContent({ id, className, ...props }: DialogContentProps) {
  const ctx = useDialog('DialogContent')
  const ownId = useRegisteredId(id, ctx.contentId, ctx.setContentId)
  return <div {...props} id={ownId} className={cx('mk-dialog-content', className)} />
}
