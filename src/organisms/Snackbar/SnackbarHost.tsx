'use client'
// Organismo interactivo (ADR-0003): el host lee la cola (useSyncExternalStore), muestra y oculta el
// popover con su salida animada, lleva el tiempo con temporizadores que se detienen con el puntero,
// el foco y la pestaña oculta, anuncia el mensaje en una región viva y maneja Escape, F6 y la
// vuelta del foco. Todo eso necesita estado, efectos y eventos. Las partes visuales (Snackbar.tsx)
// y la cola (snackbar-queue.ts) son universales. Decisiones: ADR-0022.

import {
  createContext,
  use,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { mkError } from '../../internal/diagnostics.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { Snackbar, SnackbarAction, SnackbarClose, SnackbarMessage } from './Snackbar.tsx'
import { createSnackbarQueue, type SnackbarEntry, type SnackbarQueue } from './snackbar-queue.ts'
import { snackbarStrings } from './strings.ts'

const SnackbarContext = createContext<SnackbarQueue | null>(null)

/**
 * The queue of the nearest `SnackbarHost` wrapping the component. With nested hosts (one per pane,
 * one inside a Dialog), the nearest one wins.
 *
 * ```tsx
 * const snackbar = useSnackbar()
 * const onArchive = async () => {
 *   archive()
 *   if ((await snackbar.show({ message: 'Photo archived', action: 'Undo' })) === 'action') restore()
 * }
 * ```
 */
export function useSnackbar(): SnackbarQueue {
  const queue = use(SnackbarContext)
  if (!queue) {
    throw mkError('MK_SNACKBAR_HOST_MISSING', {
      component: 'useSnackbar',
      problem: 'found no <SnackbarHost> wrapping the component',
      fix: 'wrap the app (or the section) in <SnackbarHost>; if the host lives elsewhere in the tree, create the queue with createSnackbarQueue(), pass it to the host with `queue` and use it directly instead of useSnackbar()',
    })
  }
  return queue
}

export type SnackbarAlign = 'center' | 'start'

export interface SnackbarHostProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * The queue it renders. When undefined, the host creates its own. One queue, one host: two hosts
   * with the same queue would show the same snackbar twice.
   */
  queue?: SnackbarQueue | undefined
  /** The content that can call `useSnackbar()`. It can include Server Components. */
  children?: ReactNode
  /** Name of the close button when the snackbar has no `closeLabel`. Defaults to "Close". */
  closeLabel?: string | undefined
  /**
   * Bottom and centered (as in Compose) or bottom at the start, which Material allows in wide
   * windows. Below 600 px it always takes the window width minus the margins. Defaults to
   * `center`.
   */
  align?: SnackbarAlign | undefined
  /** Goes to the visible snackbar (the popover). So do `className`, `style` and the native props. */
  ref?: Ref<HTMLDivElement> | undefined
}

// El snackbar contiene al elemento (o es él).
const holds = (el: HTMLElement | null, node: EventTarget | Node | null) =>
  !!el && node instanceof Node && el.contains(node)

/**
 * Shows the snackbars of a queue, one at a time, in the top layer (Popover), at the bottom of the
 * window. Mount it once (for example in the layout, wrapping the app); the components inside show
 * messages with `useSnackbar().show(…)`, which returns a promise with the result.
 *
 * ```tsx
 * <SnackbarHost>
 *   <App />
 * </SnackbarHost>
 * ```
 *
 * - **Announcement:** a live region (`role="status"`) that always exists in the host receives the
 *   text when the snackbar appears, so it is announced once in every screen reader.
 * - **Focus:** it doesn't move when the snackbar appears. F6 moves focus to the action (or the close
 *   button) and F6 again moves it back; Tab also reaches it, because the snackbar sits in document
 *   order where the host is. When it goes away with focus inside, focus returns to where it was.
 * - **Timer:** pauses with the pointer over it, focus inside it or the tab hidden. Escape dismisses
 *   it when focus is inside.
 * - **Position:** 12 px above the bottom of the window. With a `NavigationSuite` shown as a bar, above
 *   the bar and its `NavigationSuiteBarFab` (it reads `--mk-navigation-suite-bottom-inset`), as in
 *   Compose's `Scaffold`: the FAB does not move. `--mk-snackbar-offset` replaces that offset (for
 *   example, by the height of a `NavigationBar` or a FAB placed by the app).
 */
export function SnackbarHost({
  queue: given,
  children,
  closeLabel = snackbarStrings.closeLabel,
  align = 'center',
  ref,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...rest
}: SnackbarHostProps) {
  const [own] = useState(createSnackbarQueue)
  const queue = given ?? own
  const current = useSyncExternalStore(
    queue.subscribe,
    () => queue.current,
    () => null,
  )

  // El que se dibuja: sigue siendo el anterior mientras sale, aunque la cola ya avanzó.
  const [shown, setShown] = useState<SnackbarEntry | null>(null)
  const [announcement, setAnnouncement] = useState<SnackbarEntry | null>(null)
  const [hovered, setHovered] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [pageHidden, setPageHidden] = useState(false)
  const leaving = shown !== null && current !== shown

  const elRef = useRef<HTMLDivElement | null>(null)
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, elRef), [ref])
  // Dónde estaba el foco antes de entrar al snackbar, para devolverlo.
  const returnTo = useRef<HTMLElement | null>(null)
  const timing = useRef<{ id: number; remaining: number }>({ id: 0, remaining: 0 })

  // Pasar al siguiente: si no hay ninguno dibujado, se dibuja el de la cola.
  useEffect(() => {
    if (shown === null && current !== null) setShown(current)
  }, [shown, current])

  // Mostrar el popover. Al cambiar de snackbar se reinician puntero y foco (el elemento es el mismo).
  useLayoutEffect(() => {
    const el = elRef.current
    if (!el || !shown) return
    el.removeAttribute('data-closing')
    el.inert = false
    if (!el.matches(':popover-open')) el.showPopover()
    setHovered(el.matches(':hover'))
    setFocusWithin(el.matches(':focus-within'))
  }, [shown])

  // Salida: el foco vuelve a donde estaba, la animación (data-closing) y recién ahí se oculta.
  useLayoutEffect(() => {
    const el = elRef.current
    if (!el || !leaving) return
    if (el.contains(document.activeElement)) {
      const target = returnTo.current
      if (target?.isConnected) target.focus({ preventScroll: true })
      else (document.activeElement as HTMLElement | null)?.blur()
    }
    returnTo.current = null
    el.setAttribute('data-closing', '')
    el.inert = true
    let active = true
    void settleAnimations(el, () => active).then(() => {
      if (!active) return
      el.removeAttribute('data-closing')
      if (el.matches(':popover-open')) el.hidePopover()
      setShown(null)
    })
    return () => {
      active = false
    }
  }, [leaving])

  // Región viva: el texto llega un cuadro después de mostrarse, a una región que ya existía. Se
  // vacía al irse, así el mismo mensaje dos veces seguidas también es un cambio que se anuncia.
  useEffect(() => {
    if (!shown) {
      setAnnouncement(null)
      return
    }
    const frame = requestAnimationFrame(() => setAnnouncement(shown))
    return () => cancelAnimationFrame(frame)
  }, [shown])

  // Pestaña oculta: el tiempo no corre mientras nadie puede leerlo.
  useEffect(() => {
    if (!shown) return
    const update = () => setPageHidden(document.visibilityState === 'hidden')
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [shown])

  // Tiempo: corre mientras está visible y nada lo detiene; al detenerse, guarda lo que falta.
  const paused = hovered || focusWithin || pageHidden
  useEffect(() => {
    if (!shown || leaving || shown.duration === Infinity) return
    const t = timing.current
    if (t.id !== shown.id) {
      t.id = shown.id
      t.remaining = shown.duration
    }
    if (paused) return
    const started = Date.now()
    const timer = setTimeout(() => shown.close('timeout'), t.remaining)
    return () => {
      clearTimeout(timer)
      t.remaining = Math.max(0, t.remaining - (Date.now() - started))
    }
  }, [shown, leaving, paused])

  // F6: entra a la acción (o al cerrar) desde cualquier lugar de la página, y sale devolviendo el
  // foco. Con varios hosts, el primero que lo atiende (preventDefault) gana.
  const interactive = !!shown && !leaving && (shown.action !== undefined || shown.dismissible)
  useEffect(() => {
    if (!interactive) return
    const onF6 = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'F6' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const el = elRef.current
      if (!el) return
      e.preventDefault()
      if (el.contains(document.activeElement)) {
        const target = returnTo.current
        if (target?.isConnected) target.focus()
        else (document.activeElement as HTMLElement | null)?.blur()
        return
      }
      const first = el.querySelector<HTMLElement>('button')
      // focusVisible: el anillo de foco también en WebKit, que no lo pone con focus() por script.
      first?.focus({ focusVisible: true } as FocusOptions)
    }
    document.addEventListener('keydown', onF6)
    return () => document.removeEventListener('keydown', onF6)
  }, [interactive])

  const handlers = {
    onPointerEnter: (e: PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(e)
      setHovered(true)
    },
    onPointerLeave: (e: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e)
      setHovered(false)
    },
    onFocus: (e: FocusEvent<HTMLDivElement>) => {
      onFocus?.(e)
      if (!holds(elRef.current, e.relatedTarget)) {
        returnTo.current = e.relatedTarget instanceof HTMLElement ? e.relatedTarget : null
      }
      setFocusWithin(true)
    },
    onBlur: (e: FocusEvent<HTMLDivElement>) => {
      onBlur?.(e)
      if (!holds(elRef.current, e.relatedTarget)) setFocusWithin(false)
    },
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e)
      if (e.key !== 'Escape' || e.defaultPrevented || !shown || leaving) return
      // Solo el snackbar: un Dialog que contiene al host no se cierra con este Escape.
      e.preventDefault()
      e.stopPropagation()
      shown.close('dismiss')
    },
  }

  return (
    <SnackbarContext value={queue}>
      {children}
      <div className="mk-snackbar-announcer" role="status" aria-live="polite" aria-atomic="true">
        {announcement && (
          <>
            <span>{announcement.message}</span>
            {announcement.action !== undefined && <span> {announcement.action}</span>}
          </>
        )}
      </div>
      <Snackbar
        {...rest}
        {...handlers}
        ref={mergedRef}
        popover="manual"
        data-align={align}
        actionOnNewLine={shown?.actionOnNewLine}
      >
        {shown && (
          <>
            <SnackbarMessage>{shown.message}</SnackbarMessage>
            {shown.action !== undefined && (
              <SnackbarAction onClick={() => shown.close('action')}>{shown.action}</SnackbarAction>
            )}
            {shown.dismissible && (
              <SnackbarClose label={shown.closeLabel ?? closeLabel} onClick={() => shown.close('dismiss')} />
            )}
          </>
        )}
      </Snackbar>
    </SnackbarContext>
  )
}
