'use client'
// Molécula interactiva (ADR-0003, ADR-0043): la rueda de selección de Material 3 Expressive
// (`ScrollField` de Compose, la pieza de `TimeScroll`). Necesita estado (el valor sin controlar, el
// número centrado mientras se desplaza), efectos (posición inicial, seguir al valor) y eventos, así que
// todo el módulo es cliente.
//
// - Dibujo: una lista de números en un contenedor con scroll snapping de CSS (`scroll-snap-type: y
//   mandatory`, cada número `scroll-snap-align: center`): el desplazamiento con el dedo, la rueda del
//   mouse o el trackpad es el del navegador y siempre termina en un número.
// - Accesibilidad: el contenedor que se desplaza es el `role="spinbutton"` (una sola parada de Tab, con
//   `aria-valuenow`, `aria-valuemin`, `aria-valuemax` y `aria-valuetext`), y la lista va con
//   `aria-hidden`: el lector anuncia un valor, no 60 opciones. Teclado de APG: flechas, Re Pág, Av Pág,
//   Inicio, Fin, y los dígitos eligen el número (como en TimeInput).
// - Valor ↔ posición: el valor cambia cuando el desplazamiento termina (`scrollend`, en los tres motores
//   de Playwright; si falta, 150 ms sin eventos `scroll`), no en cada cuadro. Un
//   desplazamiento propio (el valor cambió por teclado, clic o desde afuera) se marca con su destino y no
//   vuelve a avisar; la rueda, el puntero o el dedo lo cancelan y el usuario manda. Si la app controla
//   el valor y no acepta el cambio, la rueda vuelve a su valor.
// - Posición inicial sin salto y sin JavaScript: hasta que el componente monta (y mientras está oculto,
//   por ejemplo en un diálogo cerrado) la lista no se desplaza: se corre con `translate` por
//   `--_index` (el HTML del servidor ya muestra el valor centrado). Al montar, antes de pintar, se pasa
//   al desplazamiento real en la misma posición (`data-ready` y `scrollTop`). Un ResizeObserver repite
//   el paso cuando la rueda vuelve a tener tamaño.
// - Sin vuelta infinita (de 59 a 00) por ahora: decidido con el autor (plan, ítem 28b). Con `wrap`,
//   solo el teclado da la vuelta, con un salto sin animar.

import {
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
  type UIEvent,
} from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'

/** The event that changed the value: a key, a click on a number, or the end of a scroll (`scrollend`, or the last `scroll`). */
export type ScrollFieldChangeEvent = KeyboardEvent<HTMLDivElement> | MouseEvent<HTMLDivElement> | UIEvent<HTMLDivElement>

interface ScrollFieldOwnProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'defaultValue' | 'onChange' | 'role' | 'children' | 'aria-label' | 'aria-labelledby'> {
  /**
   * The selected number, controlled, or `null` for none: the wheel then rests on `min` without
   * highlighting it and without `aria-valuenow`, and any scroll, key or click picks a number.
   */
  value?: number | null | undefined
  /** The initial number when uncontrolled. Defaults to `min`. */
  defaultValue?: number | null | undefined
  /**
   * A number was picked: when a scroll ends on it, on a key, or on a click on a number. Not called
   * while the wheel is still moving, nor when the value changes from outside.
   */
  onValueChange?: ((value: number, event: ScrollFieldChangeEvent) => void) | undefined
  /** The first number (integer). Defaults to `0`. */
  min?: number | undefined
  /** The last number (integer). */
  max: number
  /** How far Page Up and Page Down move. Defaults to `10`. */
  pageStep?: number | undefined
  /**
   * Arrow and page keys wrap from the last number to the first and back (the wheel jumps there; it
   * does not loop visually). Defaults to `false`.
   */
  wrap?: boolean | undefined
  /** The text of each number on the wheel. Defaults to two digits (`"07"`). */
  formatValue?: ((value: number) => string) | undefined
  /**
   * The text a screen reader announces for a number (`aria-valuetext`), for example `"7 PM"`. Without
   * it, the number itself.
   */
  formatValueText?: ((value: number) => string | undefined) | undefined
  /** Disabled: not focusable, does not scroll, and its numbers are dimmed. */
  disabled?: boolean | undefined
  /** Ref to the `role="spinbutton"` element (the scrolling list). */
  ref?: Ref<HTMLDivElement> | undefined
}

export type ScrollFieldProps = ScrollFieldOwnProps & AccessibleNameProps

const pad2 = (n: number) => String(n).padStart(2, '0')
// Espera sin eventos `scroll` que da por terminado el desplazamiento donde no hay `scrollend`.
const SETTLE_MS = 150
// Quietud que da por abandonado un desplazamiento suave propio que no llegó (ver `settle`).
const RECONCILE_MS = 200
// Dígitos seguidos (búsqueda por número) dentro de este tiempo forman un solo número.
const TYPE_MS = 1000

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Material 3 Expressive scroll field (Compose `ScrollField`): a wheel of numbers that scrolls with a
 * finger, mouse wheel or trackpad and always stops on a number, which becomes the value. The
 * `TimeScroll` wheels are built on it.
 *
 * ```tsx
 * const [guests, setGuests] = useState(2)
 *
 * <ScrollField label="Guests" min={1} max={12} value={guests} onValueChange={setGuests} />
 * ```
 *
 * - **Keyboard:** it is a spin button. Arrow Up and Arrow Down add or take 1, Page Up and Page Down
 *   `pageStep`, Home and End go to `min` and `max`, and typing digits picks that number.
 * - **Pointer:** scrolling picks the number that ends in the middle; clicking a number scrolls to it.
 * - It needs an accessible name: `label`, `aria-labelledby` or `aria-label`. Screen readers announce
 *   the value (or `formatValueText`), not the list.
 * - Native props and `ref` go to the spin button; `className` and `style` to the container.
 */
export function ScrollField({
  value: controlledValue,
  defaultValue,
  onValueChange,
  min = 0,
  max,
  pageStep = 10,
  wrap = false,
  formatValue = pad2,
  formatValueText,
  disabled = false,
  label,
  className,
  style,
  onKeyDown,
  onScroll,
  onScrollEnd,
  onWheel,
  onPointerDown,
  onTouchStart,
  ref,
  ...props
}: ScrollFieldProps) {
  const count = Math.max(1, Math.floor(max) - Math.floor(min) + 1)
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)))

  const [uncontrolledValue, setUncontrolledValue] = useState<number | null>(defaultValue === undefined ? min : defaultValue)
  const controlled = controlledValue !== undefined
  const rawValue = controlled ? controlledValue : uncontrolledValue
  const value = rawValue === null || !Number.isFinite(rawValue) ? null : clamp(rawValue)
  // Índice en la lista donde descansa la rueda: el del valor o, sin valor, el primero.
  const valueIndex = value === null ? 0 : value - min

  // El número que está en el medio ahora (mientras se desplaza cambia antes que el valor) y si el
  // usuario está desplazando la rueda (entonces el número del medio se resalta aunque no haya valor).
  const [centered, setCentered] = useState(valueIndex)
  const [moving, setMoving] = useState(false)

  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const setRef = useMemo(() => mergeRefs<HTMLDivElement>(scrollerRef, ref), [ref])

  // Lo último que vio el render, para los eventos y efectos que corren después.
  const latest = useRef({ value, valueIndex, controlled, onValueChange })
  latest.current = { value, valueIndex, controlled, onValueChange }
  // Destino de un desplazamiento propio en curso (índice), o null.
  const target = useRef<number | null>(null)
  // El usuario está desplazando (rueda, puntero o dedo, o un desplazamiento que no es propio).
  const userMoving = useRef(false)
  // Desplazamiento suave propio en curso: hacia dónde (scrollTop), o null.
  const animating = useRef<{ top: number } | null>(null)
  const reconcileTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const typed = useRef({ text: '', at: 0 })
  const checkAfterRender = useRef(false)
  const [, rerender] = useReducer((n: number) => n + 1, 0)

  const pitch = (el: HTMLElement) => (el.querySelector<HTMLElement>('.mk-scroll-field-item')?.offsetHeight ?? 0)
  const indexAt = (el: HTMLElement) => {
    const p = pitch(el)
    return p ? Math.min(count - 1, Math.max(0, Math.round(el.scrollTop / p))) : 0
  }

  // Lleva la rueda al índice: suave salvo con movimiento reducido o un salto largo (una vuelta del
  // teclado, Inicio o Fin lejos), que se ve mejor sin recorrer toda la lista.
  const scrollToIndex = (index: number, animate: boolean) => {
    const el = scrollerRef.current
    if (!el || !el.hasAttribute('data-ready')) return
    const p = pitch(el)
    const top = index * p
    if (Math.abs(el.scrollTop - top) < 0.5) {
      // Ya está ahí, pero puede quedar uno suave en curso hacia otro número que todavía no se movió (una
      // flecha y enseguida un reset). Cortarlo no sirve: Chrome lo deja a mitad de camino, fuera de un punto
      // de ajuste y sin `scrollend`, y WebKit lo sigue igual (comprobado el 2026-11-30). Se lo deja terminar
      // con este destino: al llegar, `settle` ve que no es el valor y vuelve.
      if (animating.current) {
        target.current = index
        scheduleReconcile()
        return
      }
      target.current = null
      setCentered(index)
      return
    }
    target.current = index
    const far = Math.abs(index - indexAt(el)) > Math.max(3, count / 2)
    const smooth = animate && !far && !prefersReducedMotion()
    animating.current = smooth ? { top } : null
    el.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
  }

  // Al montar (y cada vez que vuelve a tener tamaño): del corrimiento con translate al desplazamiento
  // real, en la misma posición y antes de pintar.
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const activate = () => {
      const p = pitch(el)
      if (!p) {
        // Oculta (display: none): vuelve al corrimiento, que no depende del tamaño.
        el.removeAttribute('data-ready')
        return
      }
      // Ya activa: un cambio de tamaño lo reajusta el scroll snapping del navegador. (La primera
      // observación del ResizeObserver llega un cuadro después y puede traer un valor viejo.)
      if (el.hasAttribute('data-ready')) return
      el.setAttribute('data-ready', '')
      if (indexAt(el) !== latest.current.valueIndex) scrollToIndex(latest.current.valueIndex, false)
    }
    activate()
    const observer = new ResizeObserver(activate)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // El valor cambió (teclado, clic, desde afuera): la rueda va hacia él, salvo que el usuario la esté
  // moviendo (al terminar manda lo que eligió).
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el || userMoving.current) return
    if (!el.hasAttribute('data-ready')) {
      setCentered(valueIndex)
      return
    }
    // También si va hacia otro número (dos flechas y una tercera para atrás, rápido).
    if (indexAt(el) !== valueIndex || (target.current !== null && target.current !== valueIndex)) scrollToIndex(valueIndex, true)
    else setCentered(valueIndex)
  }, [valueIndex])

  useLayoutEffect(
    () => () => {
      clearTimeout(settleTimer.current)
      clearTimeout(reconcileTimer.current)
    },
    [],
  )

  // La rueda quedó quieta fuera del valor después de un desplazamiento propio que no terminó: volver.
  const scheduleReconcile = () => {
    clearTimeout(reconcileTimer.current)
    reconcileTimer.current = setTimeout(() => {
      reconcileTimer.current = undefined
      const el = scrollerRef.current
      if (!el || userMoving.current) return
      animating.current = null
      target.current = null
      if (Math.abs(el.scrollTop - latest.current.valueIndex * pitch(el)) > 0.5) scrollToIndex(latest.current.valueIndex, true)
      else setCentered(latest.current.valueIndex)
    }, RECONCILE_MS)
  }

  const commit = (n: number, event: ScrollFieldChangeEvent) => {
    const { value: current, controlled: isControlled, onValueChange: notify } = latest.current
    if (current === n) return
    if (!isControlled) setUncontrolledValue(n)
    notify?.(n, event)
  }

  // El desplazamiento terminó: el número del medio pasa a ser el valor (si no era un desplazamiento propio).
  const settle = (event: UIEvent<HTMLDivElement>) => {
    clearTimeout(settleTimer.current)
    const el = scrollerRef.current
    if (!el || !el.hasAttribute('data-ready')) return
    const index = indexAt(el)
    const own = target.current
    const wasUser = userMoving.current
    // Uno suave propio que no llegó a su destino: WebKit a veces manda un `scrollend` antes de que arranque
    // (y después sigue), y Firefox lo abandona si la lista se achica en el mismo cuadro (cambio de reloj de
    // 24 a 12 horas; comprobado el 2026-11-30). Se espera: si llegan más `scroll`, su `scrollend` decide; si
    // la rueda queda quieta, `reconcile` la lleva al valor.
    const anim = animating.current
    if (anim && Math.abs(el.scrollTop - anim.top) > 0.5) {
      scheduleReconcile()
      return
    }
    animating.current = null
    target.current = null
    userMoving.current = false
    setCentered(index)
    setMoving(false)
    if (own !== null && !wasUser) {
      // Uno propio que no llegó (otro lo interrumpió): seguir hacia el valor.
      if (index !== latest.current.valueIndex) scrollToIndex(latest.current.valueIndex, true)
      return
    }
    if (disabled) return
    commit(min + index, event)
    // Si la app controla el valor y no lo aceptó, la rueda vuelve a su valor: se mira después del render
    // que junta este cambio con el de la app (no en un requestAnimationFrame, que puede llegar antes de
    // ese render, con el valor viejo, y hacía oscilar la rueda entre los dos números).
    checkAfterRender.current = true
    rerender()
  }

  useLayoutEffect(() => {
    if (!checkAfterRender.current) return
    checkAfterRender.current = false
    const el = scrollerRef.current
    if (el && !userMoving.current && target.current === null && indexAt(el) !== valueIndex) scrollToIndex(valueIndex, true)
  })

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    onScroll?.(e)
    const el = e.currentTarget
    if (!el.hasAttribute('data-ready')) return
    // Todavía se mueve: la vuelta al valor espera a que quede quieta.
    if (reconcileTimer.current !== undefined) scheduleReconcile()
    if (target.current === null) {
      userMoving.current = true
      setMoving(true)
    }
    setCentered(indexAt(el))
    // Respaldo donde no hay `scrollend`: el último `scroll` cierra. Donde lo hay, no se usa: con el dedo
    // quieto a mitad de un arrastre el tiempo se cumpliría antes de soltar.
    if (!('onscrollend' in window)) {
      clearTimeout(settleTimer.current)
      settleTimer.current = setTimeout(() => settle(e), SETTLE_MS)
    }
  }

  const handleScrollEnd = (e: UIEvent<HTMLDivElement>) => {
    onScrollEnd?.(e)
    settle(e)
  }

  // Cualquier entrada del usuario sobre la rueda cancela un desplazamiento propio: manda el usuario.
  const takeOver = () => {
    target.current = null
    animating.current = null
    clearTimeout(reconcileTimer.current)
    reconcileTimer.current = undefined
  }

  const step = (delta: number) => {
    const from = value ?? (delta > 0 ? min - 1 : max + 1)
    let next = from + delta
    if (wrap) next = min + ((((next - min) % count) + count) % count)
    return clamp(next)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || disabled || e.altKey || e.ctrlKey || e.metaKey) return
    let next: number | null = null
    switch (e.key) {
      case 'ArrowUp':
        next = step(1)
        break
      case 'ArrowDown':
        next = step(-1)
        break
      case 'PageUp':
        next = step(pageStep)
        break
      case 'PageDown':
        next = step(-pageStep)
        break
      case 'Home':
        next = min
        break
      case 'End':
        next = max
        break
      case ' ':
        // Espacio desplazaría la lista una página: en un spinbutton no hace nada.
        e.preventDefault()
        return
      default:
        if (/^\d$/.test(e.key)) {
          // Dígitos: "4" y luego "5" eligen 45; un número fuera de rango empieza de nuevo con la tecla
          // nueva (como el segmento de React Aria y TimeInput).
          const now = e.timeStamp
          const text = now - typed.current.at < TYPE_MS ? typed.current.text + e.key : e.key
          let n = Number(text)
          let kept = text
          if (n < min || n > max) {
            n = Number(e.key)
            kept = e.key
          }
          typed.current = { text: kept, at: now }
          if (n >= min && n <= max) next = n
          else {
            e.preventDefault()
            return
          }
        }
    }
    if (next === null) return
    e.preventDefault()
    // Sin takeOver: un desplazamiento propio en curso sigue marcado y el efecto del valor lo redirige.
    userMoving.current = false
    commit(next, e)
  }

  const handleItemClick = (n: number) => (e: MouseEvent<HTMLDivElement>) => {
    if (disabled) return
    userMoving.current = false
    commit(n, e)
  }

  // Resaltado: el número del medio, si hay valor o el usuario está moviendo la rueda.
  const highlighted = value !== null || moving ? centered : -1
  const valueText = value === null ? undefined : formatValueText?.(value)

  const items = []
  for (let i = 0; i < count; i++) {
    const n = min + i
    items.push(
      <div key={n} className="mk-scroll-field-item" data-selected={i === highlighted || undefined} onClick={handleItemClick(n)}>
        {formatValue(n)}
      </div>,
    )
  }

  return (
    <div className={className ? `mk-scroll-field ${className}` : 'mk-scroll-field'} style={style} data-disabled={disabled || undefined} data-empty={value === null || undefined}>
      <div
        aria-label={label}
        {...props}
        ref={setRef}
        className="mk-scroll-field-scroller"
        role="spinbutton"
        tabIndex={disabled ? undefined : 0}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        aria-valuetext={valueText}
        aria-disabled={disabled || undefined}
        style={{ '--_index': valueIndex } as CSSProperties}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        onScrollEnd={handleScrollEnd}
        onWheel={(e) => {
          onWheel?.(e)
          takeOver()
        }}
        onPointerDown={(e) => {
          onPointerDown?.(e)
          takeOver()
        }}
        onTouchStart={(e) => {
          onTouchStart?.(e)
          takeOver()
        }}
      >
        <div className="mk-scroll-field-items" aria-hidden="true">
          {items}
        </div>
      </div>
      <FocusRing />
    </div>
  )
}
