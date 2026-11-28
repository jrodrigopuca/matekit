'use client'
// Organismo interactivo (excepción al ADR-0003, ADR-0031, como el ChipGroup del ADR-0019 y la
// Toolbar del ADR-0027): el foco itinerante, la selección por contexto y el ensanche al presionar
// necesitan estado, efectos, contexto y eventos. Los hijos (Button, IconButton, Tooltip) siguen
// siendo lo que son y pueden venir de un Server Component; solo ButtonGroupItem y
// ButtonGroupIconItem, que leen la selección, son cliente.
//
// - Teclado: patrón APG "Toolbar", como el ChipGroup, la Toolbar y el button group de
//   @material/web (labs/gb/components/buttongroup: `role="toolbar"` y `focusgroup="toolbar wrap
//   inline"`): una sola parada de Tab y flechas en el eje, con vuelta, Inicio y Fin, RTL
//   (src/internal/roving-focus.ts).
// - Selección (opcional): `selectionMode` `single` o `multiple`, con `value`/`defaultValue`/
//   `onValueChange`, repartida por contexto a los ButtonGroupItem. Toggles con `aria-pressed` en los
//   dos modos, como el ChipGroup y @material/web (normalizeSelection, `required`).
// - Forma: la del connected la resuelve CSS sobre Group (ADR-0017); ver button-group.css.
// - Ensanche al presionar (standard horizontal, ButtonGroup.kt de Compose y @material/web): al
//   apretar, se mide el botón y sus vecinos y se dejan los corrimientos en variables del propio
//   elemento; el CSS los anima con el resorte FastSpatial (ver pressWiden abajo).

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { Group } from '../../atoms/Group/Group.tsx'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { cx } from '../../internal/interactive.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useRovingFocus } from '../../internal/roving-focus.ts'

/** `standard`: botones separados que conservan su forma. `connected`: segmentos unidos (el reemplazo de los segmented buttons). */
export type ButtonGroupVariant = 'standard' | 'connected'
export type ButtonGroupOrientation = 'horizontal' | 'vertical'
export type ButtonGroupSelectionMode = 'none' | 'single' | 'multiple'

/** Lo que `useButtonGroup()` expone del grupo. */
export interface ButtonGroupState {
  variant: ButtonGroupVariant
  /** `none` si el grupo no maneja selección. */
  selectionMode: ButtonGroupSelectionMode
  /** Valores elegidos (en `single`, cero o uno). */
  value: readonly string[]
}

interface ButtonGroupContextValue extends ButtonGroupState {
  toggle: (value: string, event: MouseEvent<HTMLButtonElement>) => void
}

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)

/** Contexto completo, para ButtonGroupItem (no se exporta desde el índice). */
export const useButtonGroupContext = (): ButtonGroupContextValue | null => use(ButtonGroupContext)

/**
 * Estado del `ButtonGroup` que contiene al componente, o `null` fuera de un grupo. Sirve para
 * componer segmentos propios, o para el icono relleno del elegido en un grupo no controlado.
 */
export function useButtonGroup(): ButtonGroupState | null {
  const ctx = use(ButtonGroupContext)
  const variant = ctx?.variant
  const mode = ctx?.selectionMode
  const value = ctx?.value
  return useMemo(
    () => (variant === undefined || mode === undefined || value === undefined ? null : { variant, selectionMode: mode, value }),
    [variant, mode, value],
  )
}

interface ButtonGroupBaseProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'defaultValue' | 'aria-label' | 'aria-labelledby' | 'aria-orientation'> {
  /** Por defecto `standard`. */
  variant?: ButtonGroupVariant | undefined
  /** Botones en fila (por defecto) o en columna. En columna, las flechas son arriba y abajo. */
  orientation?: ButtonGroupOrientation | undefined
  /**
   * Button, IconButton (también envueltos en un Tooltip), ButtonGroupItem o ButtonGroupIconItem,
   * todos del mismo tamaño. Deben ser los hijos directos: la forma del connected sale de la posición.
   */
  children?: ReactNode
  /** Referencia al `<div role="toolbar">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

interface NoSelection {
  selectionMode?: 'none' | undefined
  value?: undefined
  defaultValue?: undefined
  onValueChange?: undefined
  required?: undefined
}
interface SingleSelection {
  /** Un ButtonGroupItem elegido a la vez. */
  selectionMode: 'single'
  /** Valor elegido (controlado); `null`, ninguno. */
  value?: string | null | undefined
  /** Valor elegido al principio (no controlado). */
  defaultValue?: string | null | undefined
  /** Se llama al elegir o desmarcar, con el valor nuevo y el evento del botón. */
  onValueChange?: ((value: string | null, event: MouseEvent<HTMLButtonElement>) => void) | undefined
  /**
   * Siempre uno elegido: volver a tocar el elegido no lo desmarca (`required` de @material/web, y
   * los ejemplos de selección simple de Compose). Por defecto `false`.
   */
  required?: boolean | undefined
}
interface MultipleSelection {
  /** Cualquier cantidad de ButtonGroupItem elegidos. */
  selectionMode: 'multiple'
  /** Valores elegidos (controlado). */
  value?: readonly string[] | undefined
  /** Valores elegidos al principio (no controlado). */
  defaultValue?: readonly string[] | undefined
  /** Se llama al marcar o desmarcar, con la lista nueva (en el orden de los clics) y el evento. */
  onValueChange?: ((value: string[], event: MouseEvent<HTMLButtonElement>) => void) | undefined
  required?: undefined
}

export type ButtonGroupProps = ButtonGroupBaseProps & AccessibleNameProps & (NoSelection | SingleSelection | MultipleSelection)

// Paradas: botones y enlaces del grupo, sin los de un menú, tooltip, diálogo u otro grupo anidado.
const ROVING_STOP = ':is(button, a[href])'
const ROVING_SCOPE = '.mk-button-group, [role="toolbar"], [role="menu"], [popover], dialog'

const toArray = (v: string | null | readonly string[] | undefined): readonly string[] =>
  v == null ? [] : typeof v === 'string' ? [v] : v

/** Los bloques del grupo: sus hijos directos, sin el popover que un Tooltip deja como hermano. */
const blocks = (root: HTMLElement): HTMLElement[] =>
  [...root.children].filter((el): el is HTMLElement => el instanceof HTMLElement && !el.matches('[popover]'))

// --- Ensanche al presionar (standard) ---
// Portado de ButtonGroup.kt de Compose (ButtonGroupMeasurePolicy, commit 76990c62ac del 2026-11-24):
// el presionado crece `PRESSED_RATIO` de su ancho a costa de sus vecinos, cada uno cede como mucho
// su relleno lateral (`compressionLimit`, el relleno final del botón). El del medio toma la mitad de
// cada lado; el primero, todo del siguiente; el último, todo del anterior.
// StandardButtonGroup*Tokens.PressedItemWidthMultiplierPercent = 15 (y @material/web, 15 %).
const PRESSED_RATIO = 0.15
const GROW_START = '--_bg-grow-start'
const GROW_END = '--_bg-grow-end'

/** Cuánto puede ceder un bloque: su relleno lateral (Button) o su espacio lateral (IconButton). */
function compressionLimit(el: HTMLElement): number {
  const cs = getComputedStyle(el)
  const raw = el.classList.contains('mk-icon-button') ? cs.getPropertyValue('--_space') : el.classList.contains('mk-button') ? cs.getPropertyValue('--_padding') : ''
  const value = Number.parseFloat(raw)
  return Number.isFinite(value) ? value : 0
}

function clearWiden(root: HTMLElement) {
  for (const el of blocks(root)) {
    el.style.removeProperty(GROW_START)
    el.style.removeProperty(GROW_END)
  }
}

/** Ensancha `pressed` y achica sus vecinos (en orden del documento: inicio y final lógicos). */
function pressWiden(root: HTMLElement, pressed: HTMLElement) {
  clearWiden(root)
  const items = blocks(root)
  const index = items.indexOf(pressed)
  if (index === -1 || items.length < 2) return
  const width = pressed.getBoundingClientRect().width
  const prev = items[index - 1]
  const next = items[index + 1]
  let start = 0
  let end = 0
  if (prev && next) {
    const growth = Math.min((PRESSED_RATIO * width) / 2, compressionLimit(prev), compressionLimit(next))
    start = Math.min(growth, prev.getBoundingClientRect().width)
    end = Math.min(growth, next.getBoundingClientRect().width)
  } else if (next) {
    end = Math.min(PRESSED_RATIO * width, compressionLimit(next), next.getBoundingClientRect().width)
  } else if (prev) {
    start = Math.min(PRESSED_RATIO * width, compressionLimit(prev), prev.getBoundingClientRect().width)
  }
  // Valores en px enteros, como Compose (roundToInt): evita medio píxel de corrimiento.
  start = Math.round(start)
  end = Math.round(end)
  if (start > 0 && prev) {
    pressed.style.setProperty(GROW_START, `${start}px`)
    prev.style.setProperty(GROW_END, `${-start}px`)
  }
  if (end > 0 && next) {
    pressed.style.setProperty(GROW_END, `${end}px`)
    next.style.setProperty(GROW_START, `${-end}px`)
  }
}

/**
 * Grupo de botones de Material 3 Expressive: un `<div role="toolbar">` con nombre accesible
 * obligatorio (`label`, `aria-label` o `aria-labelledby`), una sola parada de Tab y flechas.
 *
 * - `standard`: botones separados (18, 12 u 8 px según el tamaño) que conservan su forma; el que se
 *   presiona se ensancha y achica a sus vecinos.
 * - `connected`: segmentos a 2 px con las esquinas exteriores redondas (o cuadradas con
 *   `shape="square"` en los botones) y las interiores chicas, que se achican al presionar; el
 *   elegido queda redondo entero. Reemplaza a los segmented buttons.
 *
 * Con `selectionMode`, maneja la selección de los `ButtonGroupItem` y `ButtonGroupIconItem`:
 *
 * ```tsx
 * <ButtonGroup variant="connected" label="Vista" selectionMode="single" required value={view} onValueChange={setView}>
 *   <ButtonGroupItem value="day">Día</ButtonGroupItem>
 *   <ButtonGroupItem value="week">Semana</ButtonGroupItem>
 *   <ButtonGroupItem value="month">Mes</ButtonGroupItem>
 * </ButtonGroup>
 *
 * <ButtonGroup label="Edición">
 *   <Button variant="tonal">Copiar</Button>
 *   <Button variant="tonal">Pegar</Button>
 * </ButtonGroup>
 * ```
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const {
    variant = 'standard',
    orientation = 'horizontal',
    selectionMode = 'none',
    value: valueProp,
    defaultValue,
    onValueChange,
    required = false,
    label,
    'aria-label': ariaLabel,
    className,
    children,
    onKeyDown,
    onKeyUp,
    onFocus,
    onBlur,
    onPointerDown,
    ref,
    ...rest
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, rootRef), [ref])

  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(() => toArray(defaultValue))
  const controlled = valueProp !== undefined
  const value = controlled ? toArray(valueProp) : uncontrolled

  const toggle = useCallback(
    (item: string, event: MouseEvent<HTMLButtonElement>) => {
      if (selectionMode === 'none') return
      const on = value.includes(item)
      if (selectionMode === 'single') {
        if (on && required) return
        const next = on ? null : item
        if (!controlled) setUncontrolled(toArray(next))
        ;(onValueChange as SingleSelection['onValueChange'])?.(next, event)
      } else {
        const next = on ? value.filter((v) => v !== item) : [...value, item]
        if (!controlled) setUncontrolled(next)
        ;(onValueChange as MultipleSelection['onValueChange'])?.(next, event)
      }
    },
    [selectionMode, value, controlled, required, onValueChange],
  )
  const context = useMemo<ButtonGroupContextValue>(
    () => ({ variant, selectionMode, value, toggle }),
    [variant, selectionMode, value, toggle],
  )

  const roving = useRovingFocus(rootRef, { stop: ROVING_STOP, scope: ROVING_SCOPE, orientation })

  // Hijos que no son botones de matekit en el connected: la forma por posición caería en el
  // envoltorio (un <span>, un <div>) y no en el botón. Se revisa sobre el DOM, como el foco
  // itinerante, para ver también lo que dibuja otro componente.
  const warned = useRef({})
  useEffect(() => {
    const root = rootRef.current
    if (!root || variant !== 'connected' || !isDevelopment()) return
    const foreign = blocks(root).filter((el) => !el.matches('.mk-button, .mk-icon-button'))
    if (foreign.length === 0) return
    mkWarn(
      'MK_BUTTON_GROUP_FOREIGN_CHILD',
      {
        component: 'ButtonGroup',
        problem: 'a connected group has a child that is not a Button or IconButton, so its position shape is applied to that element instead of a button',
        fix: 'render Button, IconButton, ButtonGroupItem or ButtonGroupIconItem as direct children (a Tooltip around them is fine); move wrappers outside the group',
      },
      { tags: foreign.map((el) => el.tagName.toLowerCase()) },
      { once: warned.current },
    )
  })

  // Ensanche al presionar: solo el standard en fila. Se suelta con el puntero en cualquier lugar.
  const widens = variant === 'standard' && orientation === 'horizontal'
  const pressable = (target: EventTarget | null): HTMLElement | undefined => {
    const root = rootRef.current
    if (!root || !(target instanceof Element)) return undefined
    const block = blocks(root).find((el) => el.contains(target))
    if (!block || !block.matches(ROVING_STOP) || block.matches(':disabled, [aria-disabled="true"]')) return undefined
    return block
  }
  useEffect(() => {
    const root = rootRef.current
    if (!root || !widens) return
    const release = () => clearWiden(root)
    document.addEventListener('pointerup', release)
    document.addEventListener('pointercancel', release)
    return () => {
      document.removeEventListener('pointerup', release)
      document.removeEventListener('pointercancel', release)
      clearWiden(root)
    }
  }, [widens])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    if (!widens || event.button !== 0) return
    const block = pressable(event.target)
    if (block) pressWiden(event.currentTarget, block)
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    roving.onKeyDown(event)
    if (widens && !event.repeat && (event.key === ' ' || event.key === 'Enter')) {
      const block = pressable(event.target)
      if (block) pressWiden(event.currentTarget, block)
    }
  }
  const handleKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyUp?.(event)
    if (widens && (event.key === ' ' || event.key === 'Enter')) clearWiden(event.currentTarget)
  }
  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    roving.onFocus(event)
  }
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    if (widens) clearWiden(event.currentTarget)
  }

  const shared = {
    ...rest,
    role: 'toolbar',
    'aria-label': label ?? ariaLabel,
    'aria-orientation': orientation,
    'data-variant': variant,
    onKeyDown: handleKeyDown,
    onKeyUp: handleKeyUp,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onPointerDown: handlePointerDown,
  }

  return (
    <ButtonGroupContext value={context}>
      {variant === 'connected' ? (
        <Group {...shared} ref={mergedRef as Ref<HTMLElement>} orientation={orientation} className={cx('mk-button-group', className)}>
          {children}
        </Group>
      ) : (
        <div {...shared} ref={mergedRef} data-orientation={orientation} className={cx('mk-button-group', className)}>
          {children}
        </div>
      )}
    </ButtonGroupContext>
  )
}
