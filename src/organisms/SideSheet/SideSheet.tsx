'use client'
// Organismo interactivo (ADR-0003, ADR-0025): el side sheet modal es un <dialog> abierto con
// showModal() (efecto) con la misma base que el Dialog y el BottomSheet
// (src/internal/modal-dialog.ts). El standard no lo necesita, pero comparte las partes: el título
// registra su id para aria-labelledby y el botón de cerrar pide cerrar, los dos por contexto,
// así que SideSheetTitle y SideSheetClose son cliente. El resto de las partes son universales
// (SideSheetSlots.tsx).

import {
  createContext,
  use,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type DialogHTMLAttributes,
  type HTMLAttributes,
  type Ref,
} from 'react'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { CloseIcon } from '../../icons/icons.tsx'
import { useModalDialog, useRegisteredId } from '../../internal/modal-dialog.ts'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { sideSheetStrings } from './strings.ts'

interface SideSheetContextValue {
  titleId: string
  setTitleId: (id: string | undefined) => void
  requestClose: (reason: SideSheetCloseReason) => void
}

const SideSheetContext = createContext<SideSheetContextValue | null>(null)

function useSideSheet(part: string): SideSheetContextValue {
  const ctx = use(SideSheetContext)
  if (!ctx) throw partOutsideParent(part, 'SideSheet')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

/**
 * Why a side sheet asks to close (`onClose(reason)`):
 * - `close-button`: `SideSheetClose`;
 * - `escape`, `scrim`, `native` (modal only): Escape or the platform's close request, a click on
 *   the scrim, or the `<dialog>` closing itself (`<form method="dialog">`, `close()`), as in `Dialog`.
 */
export type SideSheetCloseReason = 'close-button' | 'escape' | 'scrim' | 'native'

interface SideSheetCommonProps {
  /**
   * A **close request**, with the reason (`SideSheetCloseReason`): `SideSheetClose` and, in the
   * modal, Escape, the scrim or a native close. The sheet does not close by itself: the app decides
   * by passing `open={false}`, or refuses by keeping `open` (the sheet stays open and, if modal,
   * modal), for example to confirm before discarding a form only when the reason is `'scrim'`.
   */
  onClose?: ((reason: SideSheetCloseReason) => void) | undefined
}

export interface SideSheetModalProps
  extends SideSheetCommonProps, Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'onClose'> {
  /** Modal: over the content, from the end edge, with a scrim and trapped focus. Defaults to `true`. */
  modal?: true | undefined
  /** Open (modal) or closed, controlled by the app (the sheet has no trigger of its own). Defaults to closed. */
  open?: boolean | undefined
  /** Whether a click on the scrim asks to close. Defaults to `true`. */
  closeOnScrimClick?: boolean | undefined
  /** Ref to the native `<dialog>`. */
  ref?: Ref<HTMLDialogElement> | undefined
}

export interface SideSheetStandardProps extends SideSheetCommonProps, HTMLAttributes<HTMLElement> {
  /** Standard: in the page flow, beside the content, with no scrim or trapped focus. */
  modal: false
  /** Shown or hidden (`hidden`), controlled by the app. Defaults to shown. */
  open?: boolean | undefined
  closeOnScrimClick?: never
  /** Ref to the `<aside>`. */
  ref?: Ref<HTMLElement> | undefined
}

export type SideSheetProps = SideSheetModalProps | SideSheetStandardProps

/**
 * Material 3 side sheet: secondary content or controls along the end edge of the window.
 *
 * ```tsx
 * <SideSheet open={open} onClose={() => setOpen(false)}>
 *   <SideSheetHeader>
 *     <SideSheetTitle>Filters</SideSheetTitle>
 *     <SideSheetClose />
 *   </SideSheetHeader>
 *   <SideSheetContent>…</SideSheetContent>
 *   <SideSheetActions>
 *     <Button onClick={apply}>Apply</Button>
 *     <Button variant="outlined" onClick={() => setOpen(false)}>Cancel</Button>
 *   </SideSheetActions>
 * </SideSheet>
 * ```
 *
 * - **Modal** (the default): a `<dialog>` with `showModal()`, like `Dialog` (trapped focus, inert
 *   page, scrim, Escape and a click on the scrim ask to close with `onClose(reason)`, animated exit,
 *   focus returned). It enters from the end edge (the left one in RTL), full height, with a 16
 *   radius on the content side. 320 px wide (`--mk-side-sheet-width`), and in a narrow window it
 *   leaves at least 48 px of scrim to tap and close.
 * - **Standard** (`modal={false}`): an `<aside>` (complementary region) in the page flow, with no
 *   radius and a divider on the content side (the start: it goes at the end of the row). With
 *   `open={false}` it is hidden, and `SideSheetClose` asks for that as in the modal.
 * - **Name:** from `SideSheetTitle` (`aria-labelledby`); without a title, pass `aria-label` or
 *   `aria-labelledby`. A modal sheet with none of them warns in development (`MK_SURFACE_UNNAMED`)
 *   once it opens. There is no description by default: point `aria-describedby` at a paragraph of
 *   your own if the sheet needs one.
 *
 * Native props and `ref` reach the `<dialog>` or the `<aside>`; so do `className` and `style`.
 */
export function SideSheet(props: SideSheetProps) {
  return props.modal === false ? <StandardSideSheet {...props} /> : <ModalSideSheet {...props} />
}

function useTitle() {
  const generatedId = useId()
  const [titleId, setTitleId] = useState<string | undefined>(undefined)
  return { fallback: `${generatedId}title`, titleId, setTitleId }
}

function ModalSideSheet({
  modal: _modal,
  open = false,
  onClose,
  closeOnScrimClick = true,
  className,
  children,
  ref,
  onCancel,
  onClick,
  onKeyDown,
  onPointerDown,
  ...props
}: SideSheetModalProps) {
  const { setRef, requestClose, dialogProps } = useModalDialog<'close-button'>({
    open,
    onRequestClose: onClose,
    closeOnScrimClick,
    ref,
    contentSelector: '.mk-side-sheet-content',
    unnamed: {
      component: 'SideSheet',
      fix: 'add a <SideSheetTitle>, or pass aria-label (<SideSheet aria-label="Filters">) or aria-labelledby',
    },
    onCancel,
    onClick,
    onKeyDown,
    onPointerDown,
  })
  const title = useTitle()
  const ctx = useMemo<SideSheetContextValue>(
    () => ({ titleId: title.fallback, setTitleId: title.setTitleId, requestClose }),
    // requestClose cambia con onClose.
    [title.fallback, title.setTitleId, onClose],
  )
  const labelledBy = props['aria-labelledby'] ?? title.titleId
  return (
    <SideSheetContext value={ctx}>
      <dialog
        {...props}
        {...dialogProps}
        ref={setRef}
        className={cx('mk-side-sheet mk-side-sheet-modal', className)}
        aria-labelledby={labelledBy || undefined}
      >
        {children}
      </dialog>
    </SideSheetContext>
  )
}

function StandardSideSheet({ modal: _modal, open = true, onClose, className, children, ...props }: SideSheetStandardProps) {
  const title = useTitle()
  const ctx = useMemo<SideSheetContextValue>(
    () => ({ titleId: title.fallback, setTitleId: title.setTitleId, requestClose: (reason) => onClose?.(reason) }),
    [title.fallback, title.setTitleId, onClose],
  )
  const labelledBy = props['aria-labelledby'] ?? title.titleId
  return (
    <SideSheetContext value={ctx}>
      <aside
        {...props}
        hidden={!open || props.hidden}
        className={cx('mk-side-sheet mk-side-sheet-standard', className)}
        aria-labelledby={labelledBy || undefined}
      >
        {children}
      </aside>
    </SideSheetContext>
  )
}

export interface SideSheetTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Ref to the `<h2>`. */
  ref?: Ref<HTMLHeadingElement> | undefined
}

/** The sheet's title (Title Large, `on-surface-variant`), in an `<h2>`. It is the sheet's accessible name. */
export function SideSheetTitle({ id, className, ...props }: SideSheetTitleProps) {
  const ctx = useSideSheet('SideSheetTitle')
  const ownId = useRegisteredId(id, ctx.titleId, ctx.setTitleId)
  return <h2 {...props} id={ownId} className={cx('mk-side-sheet-title', className)} />
}

export interface SideSheetCloseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** The button's accessible name (its `aria-label`). Defaults to "Close". */
  label?: string | undefined
  'aria-label'?: never
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * Close button of the header (standard icon button with `close`): asks the `SideSheet` to close
 * (`onClose('close-button')`), unless its own `onClick` calls `preventDefault()`.
 */
export function SideSheetClose({ label = sideSheetStrings.closeLabel, className, onClick, ...props }: SideSheetCloseProps) {
  const ctx = useSideSheet('SideSheetClose')
  return (
    <IconButton
      {...props}
      label={label}
      className={cx('mk-side-sheet-close', className)}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.requestClose('close-button')
      }}
    >
      <CloseIcon />
    </IconButton>
  )
}
