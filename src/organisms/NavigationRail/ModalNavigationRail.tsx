'use client'
// Organismo interactivo (ADR-0003, ADR-0029): un <dialog> abierto con showModal() (efecto), con la
// base modal común de Dialog y los sheets (src/internal/modal-dialog.ts, ADR-0025): foco atrapado,
// página inerte, Escape y scrim que piden cerrar con su motivo, Tab que da la vuelta, salida animada con
// settleAnimations y foco devuelto. Lo propio del rail: el <nav> del rail expandido adentro (las
// mismas partes y el mismo CSS que NavigationRail), el foco inicial en el destino actual y el cierre
// al elegir un destino. ModalNavigationRailClose lee el cierre por contexto, por eso es cliente.
//
// Arrastrar para cerrar (como ModalWideNavigationRail con hideOnCollapse, que lo habilita con
// anchoredDraggable): eventos de puntero sobre el <dialog>; el gesto pasa al rail solo si, al pasar
// los 8 px, es horizontal y hacia el borde de inicio (así no le quita al contenido el desplazamiento
// vertical ni, con mouse, la selección de texto); al soltar decide con computeTarget
// (src/internal/anchored-drag.ts, compartido con el BottomSheet) y los umbrales de Compose para el
// rail: la mitad del ancho o 125 px/s. Cerrar se pide a onClose('drag'); si el padre no cierra, vuelve. El
// táctil no necesita un `touchmove` no pasivo: `touch-action: pan-y pinch-zoom` deja el gesto
// horizontal a los eventos de puntero (modal-navigation-rail.css).
//
// Es un componente aparte y no una prop `modal` de NavigationRail: el rail sigue universal (sin
// 'use client'), y el modal comparte con él solo las partes (NavigationRailHeader,
// NavigationRailItem…), que son universales.
//
// Compose: ModalWideNavigationRail con hideOnCollapse (entra desde fuera de la pantalla), en
// compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt
// (commit de12189a63, 2026-11-11). Ver modal-navigation-rail.css y 07-jetpack-compose.md.

import {
  createContext,
  use,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type DialogHTMLAttributes,
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
  type Ref,
} from 'react'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { MenuOpenIcon } from '../../icons/icons.tsx'
import { useModalDialog, onScrim } from '../../internal/modal-dialog.ts'
import { computeTarget, DRAG_SLOP, VELOCITY_THRESHOLD, VelocityTracker } from '../../internal/anchored-drag.ts'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import type { NavigationRailAlign } from './NavigationRail.tsx'
import { modalNavigationRailStrings } from './strings.ts'

interface ModalNavigationRailContextValue {
  requestClose: (reason: ModalNavigationRailCloseReason) => void
}

/**
 * Why a modal navigation rail asks to close (`onClose(reason)`):
 * - `select`: a destination was chosen (with `closeOnSelect`);
 * - `close-button`: `ModalNavigationRailClose`;
 * - `drag`: a drag towards the edge was released past half its width, or fast;
 * - `escape`, `scrim`, `native`: Escape or the platform's close request, a click on the scrim, or
 *   the `<dialog>` closing itself (`close()`), as in `Dialog`.
 */
export type ModalNavigationRailCloseReason = 'select' | 'close-button' | 'drag' | 'escape' | 'scrim' | 'native'

const ModalNavigationRailContext = createContext<ModalNavigationRailContextValue | null>(null)

const ITEM = '.mk-navigation-rail-item'
const CURRENT = `${ITEM}[aria-current]:not([aria-current='false'])`

// Campos donde un arrastre con mouse selecciona texto: no arrastran el rail.
const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

// Umbral de distancia del rail en Compose: la mitad del recorrido (ModalWideNavigationRailContent,
// `positionalThreshold = { distance -> distance * 0.5f }`). El de velocidad es el de
// AnchoredDraggable, 125 px/s, igual que el del BottomSheet.
const POSITIONAL_FRACTION = 0.5

interface Drag {
  id: number
  mouse: boolean
  startX: number
  startY: number
  // -1 si el borde de inicio está a la izquierda (LTR), 1 si a la derecha (RTL).
  dir: number
  width: number
  // Distancia arrastrada hacia el borde, de 0 (abierto) al ancho (escondido).
  offset: number
  active: boolean
  tracker: VelocityTracker
}

// Clic que el navegador manda a otra pestaña o ventana: no cierra el rail.
const opensElsewhere = (e: MouseEvent) => e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey

export interface ModalNavigationRailProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'onClose'> {
  /**
   * Open or closed, controlled by the app (usually with its menu button: the rail has no trigger of
   * its own). Defaults to closed.
   */
  open?: boolean | undefined
  /**
   * A **close request**, with the reason (`ModalNavigationRailCloseReason`): Escape, the scrim,
   * `ModalNavigationRailClose`, a drag towards the edge (past half its width, or fast), a native
   * close or, with `closeOnSelect`, choosing a destination. The rail does not close by itself: the
   * app decides by passing `open={false}`, or refuses by keeping `open` (the rail goes back and stays
   * modal).
   */
  onClose?: ((reason: ModalNavigationRailCloseReason) => void) | undefined
  /**
   * Whether choosing a destination (`NavigationRailItem`) asks to close (`'select'`). Defaults to
   * `true`: on navigating, the rail reveals the new page. A click that opens another tab (with Ctrl,
   * Cmd, Shift or Alt, or with the middle button) does not count, nor does a destination with
   * `aria-disabled`. With `false`, the app closes whenever it wants (as in Compose, where the
   * destination's `onClick` requests the close).
   */
  closeOnSelect?: boolean | undefined
  /** Whether a click on the scrim asks to close. Defaults to `true`. */
  closeOnScrimClick?: boolean | undefined
  /**
   * Accessible name of the dialog (its `aria-label`). Defaults to "Navigation rail". With
   * `aria-labelledby`, that one wins. An empty label leaves the rail unnamed and warns in
   * development (`MK_SURFACE_UNNAMED`).
   */
  label?: string | undefined
  'aria-label'?: never
  /** Alignment of the destinations, as in `NavigationRail`. Defaults to `top`. */
  align?: NavigationRailAlign | undefined
  /** Ref to the native `<dialog>`. */
  ref?: Ref<HTMLDialogElement> | undefined
}

/**
 * Modal variant of the NavigationRail: the expanded rail over the content, from the start edge (in
 * RTL, the right one), full height, with a scrim and trapped focus. It is Compose's
 * `ModalWideNavigationRail` coming in from off screen, the Expressive replacement for the navigation
 * drawer: for small screens with more destinations than fit in a bar, or to expand a collapsed rail
 * without shifting the content.
 *
 * ```tsx
 * const [open, setOpen] = useState(false)
 *
 * <IconButton label="Open navigation" aria-haspopup="dialog" onClick={() => setOpen(true)}>
 *   <MenuIcon />
 * </IconButton>
 * <ModalNavigationRail open={open} onClose={() => setOpen(false)}>
 *   <NavigationRailHeader>
 *     <ModalNavigationRailClose />
 *   </NavigationRailHeader>
 *   <NavigationRailItem href="/" current>
 *     <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
 *     <NavigationRailItemLabel>Home</NavigationRailItemLabel>
 *   </NavigationRailItem>
 *   …
 * </ModalNavigationRail>
 * ```
 *
 * - **Content:** the parts of the expanded `NavigationRail` (`NavigationRailHeader`,
 *   `NavigationRailItem`, `NavigationRailItemIcon`, `NavigationRailItemLabel`, `Badge`), inside a
 *   `<nav>`. Also any other content (a title, a filter, group headings).
 * - **Focus:** on open, the current destination (`current`); if there is none, the element with
 *   `data-autofocus` or the first focusable. Tab wraps around inside. On close, it returns to
 *   whoever had it (the menu button).
 * - **Closing:** Escape, the scrim, `ModalNavigationRailClose`, dragging towards the edge (it
 *   follows the pointer; on release it closes if it went past half the width or was fast, and goes
 *   back if the parent does not close it) and, with `closeOnSelect` (the default), choosing a
 *   destination: all of them ask to close with `onClose(reason)`, each with its reason.
 * - **Destinations:** no limit: if they do not fit in height, the rail scrolls vertically (it never
 *   warns). It is where the destinations that do not fit in a `NavigationBar` or a collapsed rail go.
 * - **Measurements:** the expanded rail's width (220, `--mk-navigation-rail-expanded-width` up to
 *   360), no wider than the window minus 48 (to tap the scrim and close); `surface-container` with
 *   radius 16 on the content side (0 against the edge). It adds the safe areas at the top, the
 *   bottom and the edge side.
 *
 * Native props, `className`, `style` and `ref` reach the `<dialog>`.
 */
export function ModalNavigationRail({
  open = false,
  onClose,
  closeOnSelect = true,
  closeOnScrimClick = true,
  label = modalNavigationRailStrings.label,
  align = 'top',
  className,
  children,
  ref,
  onCancel,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  onDragStart,
  ...props
}: ModalNavigationRailProps) {
  const drag = useRef<Drag | null>(null)
  // El clic que el navegador manda al terminar un arrastre con mouse no elige el destino de abajo.
  const swallowClick = useRef(false)

  const clearDrag = (dialog: HTMLDialogElement) => {
    dialog.removeAttribute('data-dragging')
    dialog.removeAttribute('data-released')
    dialog.style.removeProperty('--_drag')
  }

  const modal = useModalDialog<'select' | 'close-button' | 'drag'>({
    open,
    onRequestClose: onClose,
    closeOnScrimClick,
    ref,
    contentSelector: '.mk-navigation-rail',
    // Tiene nombre por defecto ("Navigation rail"): avisa solo con `label=""` o un aria-labelledby
    // que no apunta a nada con texto.
    unnamed: {
      component: 'ModalNavigationRail',
      fix: 'keep the default label or pass a non-empty one (<ModalNavigationRail label="Main menu">), or point aria-labelledby at an element with text',
    },
    // El foco inicial va al destino actual (como el menú de páginas de una app); data-autofocus,
    // que el hook enfoca después, le gana.
    onOpen: (dialog) => {
      drag.current = null
      clearDrag(dialog)
      dialog.querySelector<HTMLElement>(CURRENT)?.focus()
    },
    onClosed: (dialog) => {
      drag.current = null
      clearDrag(dialog)
    },
    onCancel,
    onKeyDown,
    onPointerDown: (e) => {
      onPointerDown?.(e)
      swallowClick.current = false
      const dialog = e.currentTarget
      if (e.defaultPrevented || !e.isPrimary || e.button !== 0 || drag.current) return
      if (dialog.hasAttribute('data-closing') || onScrim(dialog, e)) return
      const mouse = e.pointerType === 'mouse'
      if (mouse && (e.target as Element).closest(FIELD)) return
      const dir = getComputedStyle(dialog).direction === 'rtl' ? 1 : -1
      const tracker = new VelocityTracker()
      tracker.add(performance.now(), dir * e.clientX)
      drag.current = {
        id: e.pointerId,
        mouse,
        startX: e.clientX,
        startY: e.clientY,
        dir,
        width: dialog.getBoundingClientRect().width,
        offset: 0,
        active: false,
        tracker,
      }
    },
    onClick: (e) => {
      onClick?.(e)
      if (!closeOnSelect || opensElsewhere(e) || !(e.target instanceof Element)) return
      const item = e.target.closest(ITEM)
      if (!item || !e.currentTarget.contains(item) || item.matches("[aria-disabled='true'], :disabled")) return
      modal.requestClose('select')
    },
  })
  const handlePointerMove = (e: PointerEvent<HTMLDialogElement>) => {
    onPointerMove?.(e)
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dialog = e.currentTarget
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.active) {
      if (Math.hypot(dx, dy) < DRAG_SLOP) return
      // Solo un gesto horizontal hacia el borde es del rail: uno vertical desplaza los destinos y,
      // con mouse, uno hacia el contenido sigue seleccionando texto.
      if (Math.abs(dx) <= Math.abs(dy) || Math.sign(dx) !== d.dir) {
        drag.current = null
        return
      }
      d.active = true
      // Sigue al puntero desde acá, sin el salto del umbral.
      d.startX = e.clientX
      try {
        dialog.setPointerCapture(e.pointerId)
      } catch {
        // NotFoundError: un evento sintético, sin puntero activo detrás.
      }
      // Con mouse, el gesto pudo empezar una selección de texto: ya no es una selección.
      if (d.mouse) dialog.ownerDocument.getSelection()?.removeAllRanges()
      dialog.setAttribute('data-dragging', '')
    }
    e.preventDefault()
    d.offset = Math.min(Math.max(d.dir * (e.clientX - d.startX), 0), d.width)
    d.tracker.add(performance.now(), d.dir * e.clientX)
    dialog.style.setProperty('--_drag', `${d.offset}px`)
  }

  const release = (dialog: HTMLDialogElement, velocity: number | null) => {
    const d = drag.current
    drag.current = null
    if (!d?.active) return
    // Con mouse, el gesto termina en un clic sobre el <dialog> (por la captura): ese no cuenta.
    swallowClick.current = d.mouse
    const target =
      velocity === null
        ? 'open'
        : computeTarget(
            [
              ['open', 0],
              ['closed', d.width],
            ],
            d.offset,
            velocity,
            d.width * POSITIONAL_FRACTION,
            VELOCITY_THRESHOLD,
            'ModalNavigationRail',
          )
    dialog.removeAttribute('data-dragging')
    if (target === 'open') {
      // Sin data-dragging vuelve la transición: del punto donde se soltó a su lugar.
      dialog.style.removeProperty('--_drag')
      return
    }
    // Cerrar se pide al padre. Si cierra, la salida parte del punto donde se soltó; si no, el rail
    // vuelve en el cuadro siguiente.
    // data-released: con movimiento reducido, la salida se funde en ese punto en vez de saltar.
    dialog.setAttribute('data-released', '')
    modal.requestClose('drag')
    requestAnimationFrame(() => {
      if (!dialog.hasAttribute('data-closing')) clearDrag(dialog)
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

  // Un destino es un enlace: con mouse, el navegador empezaría a arrastrar el enlace (y cancelaría
  // los eventos de puntero) antes de que el gesto se decida.
  const handleDragStart = (e: DragEvent<HTMLDialogElement>) => {
    onDragStart?.(e)
    if (drag.current) e.preventDefault()
  }

  const ctx = useMemo<ModalNavigationRailContextValue>(
    () => ({ requestClose: modal.requestClose }),
    // requestClose cambia con onClose.
    [onClose],
  )
  return (
    <ModalNavigationRailContext value={ctx}>
      <dialog
        {...props}
        {...modal.dialogProps}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClickCapture={handleClickCapture}
        onDragStart={handleDragStart}
        ref={modal.setRef}
        className={cx('mk-navigation-rail-modal', className)}
        aria-label={props['aria-labelledby'] ? undefined : label}
      >
        <nav className="mk-navigation-rail" data-expanded="true" data-variant="docked" data-align={align}>
          {children}
        </nav>
      </dialog>
    </ModalNavigationRailContext>
  )
}

export interface ModalNavigationRailCloseProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** The button's accessible name (its `aria-label`). Defaults to "Close rail". */
  label?: string | undefined
  'aria-label'?: never
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * Menu button of the open rail, inside `NavigationRailHeader`: the kit's 56 px square icon button
 * with `menu_open` (mirrored in RTL, like Compose's `AutoMirrored`). It asks the
 * `ModalNavigationRail` to close (`onClose('close-button')`), unless your own `onClick` calls
 * `preventDefault()`.
 */
export function ModalNavigationRailClose({
  label = modalNavigationRailStrings.closeLabel,
  className,
  onClick,
  ...props
}: ModalNavigationRailCloseProps) {
  const ctx = use(ModalNavigationRailContext)
  if (!ctx) throw partOutsideParent('ModalNavigationRailClose', 'ModalNavigationRail')
  return (
    <IconButton
      {...props}
      label={label}
      size="md"
      shape="square"
      className={cx('mk-navigation-rail-modal-close', className)}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.requestClose('close-button')
      }}
    >
      <MenuOpenIcon />
    </IconButton>
  )
}
