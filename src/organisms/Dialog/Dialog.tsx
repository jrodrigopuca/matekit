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
// Pantalla completa (ítem 24b del plan, ADR-0041): `view` solo escribe data-view; el cambio de
// presentación es CSS (dialog.css), también el de `auto` por el tamaño de la ventana, así el HTML del servidor y el del cliente son iguales (sin desajuste al hidratar).
// DialogClose pide cerrar por contexto ('close-button'), como SideSheetClose: es cliente y vive acá;
// DialogHeader, la barra, es universal (DialogSlots.tsx).
//
// Descripción (ADR-0035): solo DialogSupporting (o el aria-describedby de la app) describe el
// diálogo. Antes lo hacía todo DialogContent, y con una lista o un formulario adentro el lector leía
// todo al abrir.

import {
  createContext,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type DialogHTMLAttributes,
  type HTMLAttributes,
  type Ref,
} from 'react'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { CloseIcon } from '../../icons/icons.tsx'
import { useModalDialog, useRegisteredId } from '../../internal/modal-dialog.ts'
import { mkWarn, partOutsideParent } from '../../internal/diagnostics.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { dialogStrings } from './strings.ts'

interface DialogContextValue {
  headlineId: string
  supportingId: string
  setHeadlineId: (id: string | undefined) => void
  setSupportingId: (id: string | undefined) => void
  requestClose: (reason: DialogCloseReason) => void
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
 * - `close-button`: `DialogClose` (the close button of a full-screen dialog's header);
 * - `escape`: Escape, or the platform's close request (Android back), including the second
 *   Escape in a row that Chrome does not let the page cancel;
 * - `scrim`: a click on the scrim (with `closeOnScrimClick`);
 * - `native`: the `<dialog>` closed itself without matekit: a `<form method="dialog">`, a
 *   `command="close"` button or a call to `close()`.
 */
export type DialogCloseReason = 'close-button' | 'escape' | 'scrim' | 'native'

/**
 * How the dialog is presented (`view`):
 * - `basic`: the basic dialog, centered over a scrim;
 * - `full-screen`: it fills the window, for long forms or tasks on small screens;
 * - `auto`: full screen in a compact window (narrower than 600 px or shorter than 480 px, the same
 *   breakpoints as `NavigationSuite`), basic otherwise.
 */
export type DialogView = 'basic' | 'full-screen' | 'auto'

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'onClose'> {
  /**
   * Open (modal) or closed. Controlled: the app opens the dialog (it has no trigger of its own) and
   * the dialog only changes when `open` changes.
   */
  open?: boolean | undefined
  /**
   * A **close request**, with the reason (`DialogCloseReason`): `DialogClose`, Escape, the scrim or a
   * native close.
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
  /**
   * Presentation (`DialogView`). `full-screen` fills the window (`surface`, square corners, no
   * scrim) and slides up from the bottom, for long forms or tasks on small screens: put a
   * `DialogHeader` first, with `DialogClose`, the `DialogHeadline` and the confirming action (a
   * `text` `Button`). `auto` is full screen only in a compact window (narrower than 600 px or
   * shorter than 480 px, like `NavigationSuite`); otherwise it is a basic dialog with the same
   * header, 560 px wide by default. The switch is a CSS media query, so the server HTML and the
   * client HTML are the same.
   *
   * Defaults to `basic`.
   */
  view?: DialogView | undefined
  /** Ref to the native `<dialog>`. */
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
 * - **Full screen:** `view="full-screen"` (or `view="auto"`, only in compact windows), with a
 *   `DialogHeader`:
 *
 *   ```tsx
 *   <Dialog view="auto" open={open} onClose={() => setOpen(false)}>
 *     <DialogHeader>
 *       <DialogClose />
 *       <DialogHeadline>New event</DialogHeadline>
 *       <Button variant="text" type="submit" form="new-event">Save</Button>
 *     </DialogHeader>
 *     <DialogContent>
 *       <form id="new-event" onSubmit={save}>…</form>
 *     </DialogContent>
 *   </Dialog>
 *   ```
 *
 *   The header stays fixed while the content scrolls under it, and turns `surface-container` once
 *   there is content beneath. In a very short window (under 15rem, 240 px: a phone in landscape with
 *   the on-screen keyboard open), the header lies over the content and slides away as the content
 *   scrolls down, coming back as it scrolls up or when focus enters it, like a `TopAppBar` with
 *   `scrollBehavior="enter-always"`; whatever the browser scrolls into view (the focused field) lands
 *   below it. With `viewport-fit=cover` in the viewport meta tag, the dialog keeps
 *   its content inside the safe areas (`env(safe-area-inset-*)`). With
 *   `interactive-widget=resizes-content`, it shrinks above the on-screen keyboard; otherwise the
 *   browser pans to the focused field.
 *
 * Native props and `ref` reach the `<dialog>`; so do `className` and `style` (it is the visible
 * container). Default width 312 px (`--mk-dialog-width`), between 280 and 560.
 */
export function Dialog({
  open = false,
  onClose,
  closeOnScrimClick = true,
  alert = false,
  view = 'basic',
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
  const dialogNode = useRef<HTMLDialogElement>(null)
  const ownRef = useMemo(() => mergeRefs(dialogNode, ref), [ref])
  useShortWindowHeader(dialogNode, open && view !== 'basic')
  const { setRef, requestClose, dialogProps } = useModalDialog<'close-button'>({
    open,
    onRequestClose: onClose,
    closeOnScrimClick,
    ref: ownRef,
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
      requestClose,
    }),
    // requestClose cambia con onClose.
    [generatedId, onClose],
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
        data-view={view === 'basic' ? undefined : view}
        aria-labelledby={labelledBy || undefined}
        aria-describedby={describedBy || undefined}
      >
        {children}
      </dialog>
    </DialogContext>
  )
}

// M34: por debajo de 15rem de alto (dialog.css), la cabecera de la pantalla completa queda encima del
// contenido y se esconde como la TopAppBar enter-always (ADR-0024, TopAppBarScroll.tsx; Compose
// enterAlwaysScrollBehavior): el corrimiento baja con lo que el contenido se desplaza hacia abajo, sube
// con lo que se desplaza hacia arriba y, al terminar, se acomoda al estado más cercano. Solo corre con la
// ventana baja (matchMedia con el mismo corte que el CSS); el CSS solo usa las variables ahí.
const SHORT_WINDOW = '(height < 15rem)'
// Sin `scrollend` (Safari, según conocimiento previo), el desplazamiento terminó tras esta pausa.
const SCROLL_END_FALLBACK_MS = 150

function useShortWindowHeader(dialogRef: { current: HTMLDialogElement | null }, active: boolean) {
  useEffect(() => {
    const node = dialogRef.current
    if (!active || !node || typeof window.matchMedia !== 'function') return
    const found = node.querySelector<HTMLElement>(':scope > .mk-dialog-header')
    const next = found?.nextElementSibling
    if (!found || !(next instanceof HTMLElement) || !next.classList.contains('mk-dialog-content')) return
    const dialog: HTMLDialogElement = node
    const header: HTMLElement = found
    const content: HTMLElement = next
    const query = window.matchMedia(SHORT_WINDOW)
    let height = header.getBoundingClientRect().height
    let offset = 0
    let last = 0
    let frame = 0
    let endTimer: ReturnType<typeof setTimeout> | undefined
    const supportsScrollEnd = 'onscrollend' in window

    const readTop = () => Math.min(Math.max(content.scrollTop, 0), Math.max(content.scrollHeight - content.clientHeight, 0))
    const write = () => dialog.style.setProperty('--_header-offset', `${offset}px`)
    function update() {
      const top = readTop()
      offset = Math.min(Math.max(offset + top - last, 0), height)
      last = top
      write()
    }
    function settle() {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
      update()
      if (offset <= 0 || offset >= height) return
      dialog.dataset['headerSettling'] = ''
      offset = offset < height / 2 ? 0 : height
      write()
    }
    function onScroll() {
      delete dialog.dataset['headerSettling']
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          update()
        })
      }
      if (!supportsScrollEnd) {
        clearTimeout(endTimer)
        endTimer = setTimeout(settle, SCROLL_END_FALLBACK_MS)
      }
    }
    // Con el foco en la cabecera (Tab hacia cerrar o la acción), vuelve entera.
    function onFocusIn() {
      if (offset <= 0) return
      dialog.dataset['headerSettling'] = ''
      offset = 0
      last = readTop()
      write()
    }
    const resize = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0]
      height = box ? box.blockSize : header.getBoundingClientRect().height
      dialog.style.setProperty('--_header-height', `${height}px`)
      offset = Math.min(offset, height)
      write()
    })

    function start() {
      offset = 0
      last = readTop()
      write()
      resize.observe(header)
      content.addEventListener('scroll', onScroll, { passive: true })
      if (supportsScrollEnd) content.addEventListener('scrollend', settle)
      header.addEventListener('focusin', onFocusIn)
    }
    function stop() {
      resize.disconnect()
      cancelAnimationFrame(frame)
      frame = 0
      clearTimeout(endTimer)
      content.removeEventListener('scroll', onScroll)
      content.removeEventListener('scrollend', settle)
      header.removeEventListener('focusin', onFocusIn)
      delete dialog.dataset['headerSettling']
      for (const name of ['--_header-offset', '--_header-height']) dialog.style.removeProperty(name)
    }
    const onChange = () => (query.matches ? start() : stop())
    if (query.matches) start()
    query.addEventListener('change', onChange)
    return () => {
      query.removeEventListener('change', onChange)
      stop()
    }
  }, [dialogRef, active])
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
 * One per dialog. With your own `aria-describedby` on the `Dialog`, that one wins. Written directly
 * in the `Dialog` (next to `DialogHeadline`), it has no side margins: development builds warn
 * (`MK_PART_MISPLACED`).
 */
export function DialogSupporting({ id, className, ref, ...props }: DialogSupportingProps) {
  const ctx = useDialog('DialogSupporting')
  const ownId = useRegisteredId(id, ctx.supportingId, ctx.setSupportingId)
  const local = useRef<HTMLDivElement>(null)
  const setRef = useMemo(() => mergeRefs(local, ref), [ref])
  // M41: directo en el Dialog (como DialogHeadline) queda sin los márgenes de DialogContent y no se
  // desplaza con el contenido. Se mira el DOM después de cada render (también ve lo que dibuja un
  // componente propio); una vez por instancia.
  useEffect(() => {
    if (!isDevelopment()) return
    const el = local.current
    if (!el || el.closest('.mk-dialog-content')) return
    mkWarn(
      'MK_PART_MISPLACED',
      {
        component: 'DialogSupporting',
        problem: 'is not inside <DialogContent>, so it has no side margins and does not scroll with the content',
        fix: 'move it into <DialogContent>…</DialogContent>; DialogHeadline goes directly in the Dialog, the supporting text does not',
      },
      { container: 'DialogContent' },
      { once: local },
    )
  })
  return <div {...props} ref={setRef} id={ownId} className={cx('mk-dialog-supporting', className)} />
}

export interface DialogCloseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** The button's accessible name (its `aria-label`). Defaults to "Close". */
  label?: string | undefined
  'aria-label'?: never
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * Close button (standard icon button with `close`, `on-surface`), the first item of a full-screen
 * dialog's `DialogHeader`. It asks the `Dialog` to close (`onClose('close-button')`), unless its own
 * `onClick` calls `preventDefault()`. Like every close request, the app can refuse it, for example to
 * ask before discarding a form with changes.
 */
export function DialogClose({ label = dialogStrings.closeLabel, className, onClick, ...props }: DialogCloseProps) {
  const ctx = useDialog('DialogClose')
  return (
    <IconButton
      {...props}
      label={label}
      className={cx('mk-dialog-close', className)}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.requestClose('close-button')
      }}
    >
      <CloseIcon />
    </IconButton>
  )
}
