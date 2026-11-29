'use client'
// Organismo interactivo (ADR-0003, ADR-0025): como el Dialog, el <dialog> solo queda modal si se
// abre con showModal() (efecto), y además el sheet tiene estado (parcial o expandido), mide su alto
// para ubicar el parcial y sigue el puntero al arrastrar (eventos y medidas en el cliente).
//
// El título comparte su id con el <dialog> para aria-labelledby y el asa lee y cambia el estado:
// los dos viajan por contexto y son cliente. BottomSheetContent no necesita nada de eso y es
// universal (BottomSheetSlots.tsx).
//
// Arrastre (ADR-0025): eventos de puntero sobre el <dialog>, con la decisión al soltar portada de
// Compose (src/internal/anchored-drag.ts). Dentro de BottomSheetContent, un gesto táctil hacia abajo con el
// contenido arriba de todo, o cualquier gesto vertical con el sheet parcial, mueve el sheet en lugar
// de desplazar (el desplazamiento anidado de Compose, ConsumeSwipeWithinBottomSheetBounds…): se
// decide al pasar el umbral de 8 px y, si el sheet se queda con el gesto, un `touchmove` no pasivo
// cancela el desplazamiento nativo. El resto de los gestos desplazan el contenido como siempre.

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type DialogHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type Ref,
} from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { onScrim, useModalDialog, useRegisteredId } from '../../internal/modal-dialog.ts'
import { computeTarget, DRAG_SLOP, VelocityTracker, type Anchor } from '../../internal/anchored-drag.ts'
import { bottomSheetStrings } from './strings.ts'
import {
  BottomSheetContext,
  useBottomSheet,
  type BottomSheetContextValue,
  type BottomSheetCloseReason,
  type BottomSheetState,
  type BottomSheetStateChangeReason,
} from './bottom-sheet-context.ts'
import { StandardBottomSheet, type BottomSheetStandardProps } from './StandardBottomSheet.tsx'

export type { BottomSheetCloseReason, BottomSheetState, BottomSheetStateChangeReason } from './bottom-sheet-context.ts'
export type { BottomSheetStandardProps } from './StandardBottomSheet.tsx'

// Variable CSS con el avance del sheet: lo visible de su alto, de 0 (cerrado) a 1 (expandido).
const PROGRESS = '--mk-bottom-sheet-progress'

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

// Campos donde el mouse selecciona o edita: ahí no empieza un arrastre con mouse.
const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

// Hay un elemento con desplazamiento vertical, ya desplazado, entre `target` y el sheet.
function scrolledBetween(target: Element, sheet: Element): boolean {
  for (let el: Element | null = target; el && el !== sheet; el = el.parentElement) {
    if (el.scrollTop > 0 && el.scrollHeight > el.clientHeight) {
      const overflow = getComputedStyle(el).overflowY
      if (overflow === 'auto' || overflow === 'scroll') return true
    }
  }
  return false
}

// Alto del bloque que contiene al sheet: la ventana, sin barras de desplazamiento.
const viewportHeight = () => document.documentElement.clientHeight

interface Drag {
  id: number
  mouse: boolean
  inContent: boolean
  target: Element
  startX: number
  startY: number
  // Desplazamiento del sheet al empezar (px hacia abajo desde expandido).
  from: number
  offset: number
  active: boolean
  tracker: VelocityTracker
}

export interface BottomSheetModalProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'onClose'> {
  /** Modal (the default): a `<dialog>` over the content, with a scrim and trapped focus. */
  modal?: true | undefined
  /**
   * Open (modal) or closed. Controlled: the app opens the sheet (it has no trigger of its own) and
   * the sheet only changes when `open` changes.
   */
  open?: boolean | undefined
  /**
   * A **close request**, with the reason (`BottomSheetCloseReason`): Escape, the scrim, a drag (or
   * fling) down from the lowest state, the handle without a partial state, or a native close. The
   * sheet does not close by itself: the app decides by passing `open={false}`, or refuses by keeping
   * `open` (the sheet goes back to its state and stays modal), for example to confirm before
   * discarding a form only when the reason is `'scrim'`.
   */
  onClose?: ((reason: BottomSheetCloseReason) => void) | undefined
  /** Whether a click on the scrim asks to close. Defaults to `true`, as in Compose. */
  closeOnScrimClick?: boolean | undefined
  /**
   * No partial state: opens expanded and closes when dragged down (Compose's
   * `skipPartiallyExpanded`). Defaults to `false`: if the sheet is taller than half the window, it
   * opens partially expanded (half the window) and expands with the handle or by dragging up.
   */
  skipPartiallyExpanded?: boolean | undefined
  /**
   * Controlled state (`partial` or `expanded`). Without `state`, the sheet manages its own. With
   * `state`, the parent is in charge: dragging, the handle and focus only request the change with
   * `onStateChange`, and if the parent does not update `state`, the sheet goes back to the previous
   * one (a veto, like Compose's `confirmValueChange`). `partial` with no partial state available (a
   * sheet no taller than half the window, or `skipPartiallyExpanded`) is shown expanded and reported
   * with `onStateChange('expanded', 'resize')`; if the partial state becomes available again and
   * `state` is still `partial`, it goes back to partial and reports `('partial', 'resize')`.
   */
  state?: BottomSheetState | undefined
  /**
   * The state it opens in, uncontrolled. Defaults to partial if available, otherwise expanded.
   * Applied every time it opens.
   */
  defaultState?: BottomSheetState | undefined
  /**
   * The state settled on another value (or, when controlled, was requested): one call per change,
   * when a drag is released with its target decided or when the handle is used, not on every frame.
   * Changes the parent makes through `state` are not reported. The drag progress is in the CSS
   * variable `--mk-bottom-sheet-progress`.
   */
  onStateChange?: ((state: BottomSheetState, reason: BottomSheetStateChangeReason) => void) | undefined
  /** Ref to the native `<dialog>`. */
  ref?: Ref<HTMLDialogElement> | undefined
}

/**
 * Material 3 bottom sheet. **Modal** (the default): on the native `<dialog>` opened with `showModal()`,
 * like `Dialog` (trapped focus, inert page, scrim, Escape, animated exit, focus returned on close).
 *
 * ```tsx
 * <BottomSheet open={open} onClose={() => setOpen(false)}>
 *   <BottomSheetHandle />
 *   <BottomSheetTitle>Share</BottomSheetTitle>
 *   <BottomSheetContent>…</BottomSheetContent>
 * </BottomSheet>
 * ```
 *
 * - **States:** partially expanded and expanded, like Compose's `SheetState`. It opens partially
 *   expanded if the sheet is taller than half the window (and there is no `skipPartiallyExpanded`);
 *   otherwise, expanded. The current state is in `data-state` (`partial` or `expanded`). When focus
 *   lands on something the partial state leaves outside the window, it expands. Controlled with
 *   `state` and `onStateChange`, or with `defaultState` (like `RadioGroup`'s `value`/`defaultValue`):
 *
 *   ```tsx
 *   const [state, setState] = useState<BottomSheetState>('partial')
 *   <BottomSheet open={open} onClose={close} state={state} onStateChange={(next) => setState(next)}>
 *   ```
 * - **Progress:** `--mk-bottom-sheet-progress` on the `<dialog>`, the visible part of its height
 *   (0 closed, 1 expanded; partial, half the window over the sheet's height), while dragging and
 *   during animations, without re-rendering with React. The content and the `::backdrop` inherit
 *   it (in all three engines): use it to dim the scrim or reveal something on expand.
 * - **Drag:** with mouse, touch or pen from anywhere on the sheet (with a mouse, not from the
 *   content or from fields: there it selects text), following the pointer. On release it decides
 *   by velocity (125 px/s) and distance (56 px), like Compose: next state, back, or close. In
 *   scrollable content, swiping down while scrolled to the top moves the sheet.
 * - **Name:** from `BottomSheetTitle` (`aria-labelledby`); without a title, pass `aria-label` or
 *   `aria-labelledby`. A modal sheet with none of them warns in development (`MK_SURFACE_UNNAMED`)
 *   once it opens. There is no description by default: point `aria-describedby` at a paragraph of
 *   your own if the sheet needs one.
 * - Maximum width 640 px, centered (`BottomSheetDefaults.SheetMaxWidth`). While it is open, the
 *   page does not scroll.
 *
 * **Standard** (`modal={false}`, ADR-0030): the one in Compose's `BottomSheetScaffold`, an `<aside>`
 * without a scrim that lives alongside the content, peeking (the handle and the first line of the
 * title, or 56 px without a title; `--mk-bottom-sheet-peek-height`) or expanded; it goes as a child
 * of a `PaneScaffold`, which pads the bottom of the panes. Same parts, same drag and
 * `state`/`defaultState`/`onStateChange`; `open` (defaults to `true`) and, with `onClose`, it can be
 * hidden by dragging (`onClose('drag')`). See `BottomSheetStandardProps`.
 *
 * Native props and `ref` reach the `<dialog>` (or the `<aside>`); so do `className` and `style`.
 */
export function BottomSheet(props: BottomSheetProps) {
  return props.modal === false ? <StandardBottomSheet {...props} /> : <ModalBottomSheet {...props} />
}

/** Modal or standard (`modal={false}`, ADR-0030). */
export type BottomSheetProps = BottomSheetModalProps | BottomSheetStandardProps

function ModalBottomSheet({
  modal: _modal,
  open = false,
  onClose,
  closeOnScrimClick = true,
  skipPartiallyExpanded = false,
  state: stateProp,
  defaultState,
  onStateChange,
  className,
  children,
  ref,
  onCancel,
  onClick,
  onClickCapture,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onFocus,
  ...props
}: BottomSheetModalProps) {
  // Controlado o no, como RadioGroup (ADR-0012). `requested` es lo pedido; `state`, lo que se
  // muestra: el parcial pedido sin parcial disponible se muestra expandido.
  const controlled = stateProp !== undefined
  const [uncontrolled, setUncontrolled] = useState<BottomSheetState>(defaultState ?? 'partial')
  const requested = controlled ? stateProp : uncontrolled
  const [hasPartial, setHasPartial] = useState(false)
  const state: BottomSheetState = requested === 'partial' && !hasPartial ? 'expanded' : requested
  // Copias para los manejadores nativos y las medidas, que no esperan a un nuevo render.
  const live = useRef({ state, requested, controlled, skipPartiallyExpanded, defaultState, onStateChange })
  live.current = { state, requested, controlled, skipPartiallyExpanded, defaultState, onStateChange }
  const anchors = useRef<{ partial: number | null; hidden: number }>({ partial: null, hidden: 0 })
  const drag = useRef<Drag | null>(null)
  // Después de un arrastre, el clic que sigue (el del asa, o el de un botón donde empezó) no cuenta.
  const swallowClick = useRef(false)
  const progressFrame = useRef(0)

  // Pide otro estado: sin controlar, lo aplica; controlado, solo avisa (si el padre no cambia
  // `state`, el sheet vuelve al que tenía). Una llamada por cambio.
  const requestState = (next: BottomSheetState, reason: BottomSheetStateChangeReason) => {
    const l = live.current
    if (next === l.state) return
    // Controlado, lo que se muestra no cambia hasta que el padre cambie `state`: la copia queda
    // igual, así un pedido vetado se puede repetir.
    if (!l.controlled) {
      setUncontrolled(next)
      l.state = next
    }
    l.onStateChange?.(next, reason)
  }

  // Mide el sheet: si cabe el parcial y dónde queda (`--_partial`).
  const measure = (dialog: HTMLDialogElement, opening: boolean) => {
    const l = live.current
    const height = dialog.offsetHeight
    const half = viewportHeight() / 2
    const available = !l.skipPartiallyExpanded && height > half
    const partial = available ? Math.round(height - half) : null
    anchors.current = { partial, hidden: height }
    if (partial === null) dialog.style.removeProperty('--_partial')
    else dialog.style.setProperty('--_partial', `${partial}px`)
    setHasPartial(available)
    // Al abrir sin controlar, vuelve al estado inicial (el parcial si existe, o defaultState). Se
    // elige en el efecto de apertura: React vuelve a dibujar antes del primer cuadro.
    let wanted = l.requested
    if (opening && !l.controlled) {
      wanted = l.defaultState ?? (available ? 'partial' : 'expanded')
      setUncontrolled(wanted)
    }
    const shown = wanted === 'partial' && !available ? 'expanded' : wanted
    const before = opening ? wanted : l.state
    // La copia se actualiza ya: otra medición (el efecto pasivo, el ResizeObserver) puede correr
    // antes del próximo render y no tiene que volver a avisar.
    l.requested = wanted
    l.state = shown
    if (shown === before) return
    // El parcial apareció o desapareció: se avisa con 'resize'. Sin controlar, el estado queda en
    // el que se muestra (como Compose, que pasa al expandido y se queda ahí).
    if (!l.controlled) setUncontrolled(shown)
    l.onStateChange?.(shown, 'resize')
  }

  // Escribe el progreso a partir de la posición en pantalla.
  const writeProgress = (dialog: HTMLDialogElement, offset?: number) => {
    const height = dialog.offsetHeight
    if (!dialog.open || height === 0) {
      dialog.style.setProperty(PROGRESS, '0')
      return
    }
    const y = offset ?? dialog.getBoundingClientRect().top - (viewportHeight() - height)
    const progress = Math.min(1, Math.max(0, 1 - y / height))
    dialog.style.setProperty(PROGRESS, String(Math.round(progress * 10000) / 10000))
  }

  // Sigue el progreso cuadro a cuadro mientras haya arrastre o animaciones del sheet.
  const trackProgress = (dialog: HTMLDialogElement) => {
    writeProgress(dialog)
    if (progressFrame.current) return
    const tick = () => {
      writeProgress(dialog)
      const moving = drag.current?.active || dialog.getAnimations().some((a) => a.playState === 'running')
      progressFrame.current = moving ? requestAnimationFrame(tick) : 0
    }
    progressFrame.current = requestAnimationFrame(tick)
  }

  const clearDrag = (dialog: HTMLDialogElement) => {
    dialog.removeAttribute('data-dragging')
    dialog.style.removeProperty('--_drag')
  }

  const { dialogRef, setRef, requestClose, dialogProps } = useModalDialog<'drag' | 'handle'>({
    open,
    onRequestClose: onClose,
    closeOnScrimClick,
    ref,
    contentSelector: '.mk-bottom-sheet-content',
    unnamed: {
      component: 'BottomSheet',
      fix: 'add a <BottomSheetTitle>, or pass aria-label (<BottomSheet aria-label="Share">) or aria-labelledby',
    },
    onCancel,
    onClick,
    onKeyDown,
    onPointerDown,
    onOpen: (dialog) => {
      drag.current = null
      clearDrag(dialog)
      measure(dialog, true)
      trackProgress(dialog)
    },
    onClosed: (dialog) => {
      drag.current = null
      clearDrag(dialog)
      writeProgress(dialog)
    },
  })

  // Mientras está abierto, el parcial sigue al alto del sheet y de la ventana.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    const remeasure = () => {
      if (dialog.open) measure(dialog, false)
    }
    const observer = new ResizeObserver(remeasure)
    observer.observe(dialog)
    window.addEventListener('resize', remeasure)
    // Un gesto táctil del que se adueñó el sheet no desplaza el contenido. Tiene que ser un
    // manejador nativo no pasivo: el `onTouchMove` de React es pasivo y no puede cancelar.
    const onTouchMove = (e: TouchEvent) => {
      if (drag.current?.active && e.cancelable) e.preventDefault()
    }
    dialog.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', remeasure)
      dialog.removeEventListener('touchmove', onTouchMove)
    }
    // measure lee todo de refs: no hace falta volver a suscribirse cuando cambia.
  }, [open, dialogRef])

  // El progreso sigue a cada cambio de estado (la transición hacia el nuevo) y a la salida.
  // Después del efecto de useModalDialog, que acaba de poner data-closing.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (dialog?.open) trackProgress(dialog)
  }, [state, open, dialogRef])

  useEffect(
    () => () => {
      cancelAnimationFrame(progressFrame.current)
      progressFrame.current = 0
    },
    [],
  )

  // El padre pide el parcial y no existe: se muestra expandido y se avisa (como al medir).
  // Solo cuando cambia `state` con el sheet abierto: al abrir ya avisa la medición.
  const previousStateProp = useRef(stateProp)
  useLayoutEffect(() => {
    const changed = previousStateProp.current !== stateProp
    previousStateProp.current = stateProp
    const dialog = dialogRef.current
    if (!changed || !dialog?.open || stateProp !== 'partial' || anchors.current.partial !== null) return
    live.current.onStateChange?.('expanded', 'resize')
  }, [stateProp, dialogRef])

  // Cambiar skipPartiallyExpanded con el sheet abierto vuelve a medir.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog?.open) measure(dialog, false)
  }, [skipPartiallyExpanded, dialogRef])

  // Desplazamiento actual del sheet (px hacia abajo desde expandido), medido en pantalla.
  const currentOffset = (dialog: HTMLDialogElement) =>
    dialog.getBoundingClientRect().top - (viewportHeight() - dialog.offsetHeight)

  const handlePointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    dialogProps.onPointerDown(e)
    swallowClick.current = false
    const dialog = e.currentTarget
    if (e.defaultPrevented || !e.isPrimary || e.button !== 0 || drag.current) return
    if (dialog.hasAttribute('data-closing') || onScrim(dialog, e)) return
    const target = e.target as Element
    const mouse = e.pointerType === 'mouse'
    const inContent = !!target.closest('.mk-bottom-sheet-content')
    if (mouse && (inContent || target.closest(FIELD))) return
    const tracker = new VelocityTracker()
    tracker.add(performance.now(), e.clientY)
    const from = currentOffset(dialog)
    drag.current = { id: e.pointerId, mouse, inContent, target, startX: e.clientX, startY: e.clientY, from, offset: from, active: false, tracker }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDialogElement>) => {
    onPointerMove?.(e)
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dialog = e.currentTarget
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.active) {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return
      // Un gesto horizontal no es del sheet (un carrusel adentro, por ejemplo).
      const vertical = Math.abs(dy) > Math.abs(dx)
      // En el contenido, el sheet se queda con el gesto si está parcial (hacia arriba se expande,
      // hacia abajo baja) o si se desliza hacia abajo con el contenido arriba de todo; si no, el
      // gesto desplaza el contenido.
      const ownsGesture = !d.inContent || live.current.state === 'partial' || (dy > 0 && !scrolledBetween(d.target, dialog))
      if (!vertical || !ownsGesture) {
        drag.current = null
        return
      }
      d.active = true
      // Sigue al puntero desde acá, sin el salto del umbral.
      d.startY = e.clientY
      d.from = currentOffset(dialog)
      // Los movimientos fuera del sheet le siguen llegando. Un evento sintético (sin puntero
      // activo detrás) no se puede capturar: el arrastre sigue igual.
      try {
        dialog.setPointerCapture(e.pointerId)
      } catch {
        // NotFoundError: sin puntero activo con ese id.
      }
      dialog.setAttribute('data-dragging', '')
    }
    e.preventDefault()
    d.offset = Math.min(Math.max(d.from + (e.clientY - d.startY), 0), anchors.current.hidden)
    d.tracker.add(performance.now(), e.clientY)
    dialog.style.setProperty('--_drag', `${d.offset}px`)
    writeProgress(dialog, d.offset)
  }

  const release = (dialog: HTMLDialogElement, velocity: number | null) => {
    const d = drag.current
    drag.current = null
    if (!d?.active) return
    // Con mouse, el mismo gesto siempre termina en un clic (con la captura, al menos sobre el
    // <dialog>): ese no cuenta. Táctil y lápiz no generan clic después de moverse; si dejaran la
    // marca, se comería la próxima activación del asa con el teclado.
    swallowClick.current = d.mouse
    const list: Anchor<BottomSheetState | 'hidden'>[] = [['expanded', 0]]
    if (anchors.current.partial !== null) list.push(['partial', anchors.current.partial])
    list.push(['hidden', anchors.current.hidden])
    // Cancelado (pointercancel): vuelve al estado donde estaba, sin cerrar.
    const target = velocity === null ? live.current.state : computeTarget(list, d.offset, velocity)
    if (target !== 'hidden') {
      // Sin data-dragging vuelve la transición: el sheet va del punto donde se soltó a su estado
      // (o al anterior, si el padre controla `state` y no lo cambia).
      clearDrag(dialog)
      requestState(target, 'drag')
      trackProgress(dialog)
      return
    }
    // Cerrar: se pide al padre. Si cierra, la salida parte del punto donde se soltó (data-closing
    // le gana a data-dragging). Si no, el sheet vuelve a su estado en el cuadro siguiente.
    dialog.removeAttribute('data-dragging')
    requestClose('drag')
    requestAnimationFrame(() => {
      if (!dialog.hasAttribute('data-closing')) dialog.style.removeProperty('--_drag')
      trackProgress(dialog)
    })
  }

  const handlePointerUp = (e: PointerEvent<HTMLDialogElement>) => {
    onPointerUp?.(e)
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    release(e.currentTarget, d.active ? d.tracker.velocity(performance.now()) : 0)
  }

  const handlePointerCancel = (e: PointerEvent<HTMLDialogElement>) => {
    onPointerCancel?.(e)
    if (drag.current?.id !== e.pointerId) return
    release(e.currentTarget, null)
  }

  const handleClickCapture = (e: MouseEvent<HTMLDialogElement>) => {
    onClickCapture?.(e)
    if (!swallowClick.current) return
    swallowClick.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  // El foco en algo que el parcial deja fuera de la ventana (con Tab) expande el sheet. El
  // contenido desplazable en sí (que recibe el foco inicial si no tiene enfocables adentro) se ve
  // en parte: no cuenta.
  const handleFocus = (e: FocusEvent<HTMLDialogElement>) => {
    onFocus?.(e)
    const target = e.target
    if (live.current.state !== 'partial' || target === e.currentTarget) return
    if (target.matches('.mk-bottom-sheet-content')) return
    if (target.getBoundingClientRect().bottom > viewportHeight()) requestState('expanded', 'focus')
  }

  const generatedId = useId()
  const [titleId, setTitleId] = useState<string | undefined>(undefined)
  const ctx = useMemo<BottomSheetContextValue>(
    () => ({
      titleId: `${generatedId}title`,
      setTitleId,
      state,
      hasPartial,
      requestState,
      requestClose,
    }),
    // requestState lee todo de refs; requestClose cambia con onClose.
    [generatedId, state, hasPartial, onClose],
  )

  const labelledBy = props['aria-labelledby'] ?? titleId

  return (
    <BottomSheetContext value={ctx}>
      <dialog
        {...props}
        {...dialogProps}
        ref={setRef}
        className={cx('mk-bottom-sheet', className)}
        data-state={state}
        aria-labelledby={labelledBy || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClickCapture={handleClickCapture}
        onFocus={handleFocus}
      >
        {children}
      </dialog>
    </BottomSheetContext>
  )
}

export interface BottomSheetHandleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** The handle's name when it expands the partial sheet. Defaults to "Expand". */
  expandLabel?: string | undefined
  /** The handle's name when it takes the expanded sheet to partial. Defaults to "Collapse". */
  collapseLabel?: string | undefined
  /** The handle's name when it closes the sheet (no partial state). Defaults to "Close". */
  closeLabel?: string | undefined
  'aria-label'?: never
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * Drag handle: the 32 × 4 bar at the top of the sheet, which is also a button for keyboard and
 * screen reader users. Like Compose's handle (which does the same when tapped): with the sheet
 * partially expanded it expands it ("Expand"), expanded it takes it to partial ("Collapse") and,
 * without a partial state, it closes it ("Close"). The name changes with the action.
 *
 * Goes as the first child of `BottomSheet`: it receives focus on open.
 */
export function BottomSheetHandle({
  expandLabel = bottomSheetStrings.expandLabel,
  collapseLabel = bottomSheetStrings.collapseLabel,
  closeLabel = bottomSheetStrings.closeLabel,
  className,
  onClick,
  ...props
}: BottomSheetHandleProps) {
  const ctx = useBottomSheet('BottomSheetHandle')
  const action = !ctx.hasPartial ? 'close' : ctx.state === 'partial' ? 'expand' : 'collapse'
  const label = action === 'close' ? closeLabel : action === 'expand' ? expandLabel : collapseLabel
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      className={cx('mk-bottom-sheet-handle', className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (action === 'close') ctx.requestClose('handle')
        else ctx.requestState(action === 'expand' ? 'expanded' : 'partial', 'handle')
      }}
    >
      <FocusRing />
    </button>
  )
}

export interface BottomSheetTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Ref to the `<h2>`. */
  ref?: Ref<HTMLHeadingElement> | undefined
}

/** The sheet's title (Title Large, `on-surface`), in an `<h2>`. It is the sheet's accessible name. */
export function BottomSheetTitle({ id, className, ...props }: BottomSheetTitleProps) {
  const ctx = useBottomSheet('BottomSheetTitle')
  const ownId = useRegisteredId(id, ctx.titleId, ctx.setTitleId)
  return <h2 {...props} id={ownId} className={cx('mk-bottom-sheet-title', className)} />
}
