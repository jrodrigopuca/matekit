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

/** `standard`: separate buttons that keep their shape. `connected`: joined segments (the replacement for segmented buttons). */
export type ButtonGroupVariant = 'standard' | 'connected'
export type ButtonGroupOrientation = 'horizontal' | 'vertical'
export type ButtonGroupSelectionMode = 'none' | 'single' | 'multiple'

/** What `useButtonGroup()` exposes about the group. */
export interface ButtonGroupState {
  variant: ButtonGroupVariant
  /** `none` if the group does not handle selection. */
  selectionMode: ButtonGroupSelectionMode
  /** Selected values (in `single`, zero or one). */
  value: readonly string[]
}

interface ButtonGroupContextValue extends ButtonGroupState {
  toggle: (value: string, event: MouseEvent<HTMLButtonElement>) => void
}

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null)

// Contexto completo, para ButtonGroupItem (no se exporta desde el índice).
export const useButtonGroupContext = (): ButtonGroupContextValue | null => use(ButtonGroupContext)

/**
 * State of the `ButtonGroup` that contains the component, or `null` outside a group. Use it to
 * compose your own segments, or for the filled icon of the selected one in an uncontrolled group.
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
  /** Defaults to `standard`. */
  variant?: ButtonGroupVariant | undefined
  /**
   * Buttons in a row or in a column. In a row, the ones that do not fit move to another row, in both variants. In a
   * column, the arrows are up and down. Defaults to `horizontal`.
   */
  orientation?: ButtonGroupOrientation | undefined
  /**
   * Button, IconButton (also wrapped in a Tooltip), ButtonGroupItem or ButtonGroupIconItem, all the
   * same size. They must be the direct children: the connected shape comes from their position.
   */
  children?: ReactNode
  /** Ref to the `<div role="toolbar">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

interface NoSelection {
  selectionMode?: 'none' | undefined
  value?: undefined
  defaultValue?: undefined
  onValueChange?: undefined
  required?: undefined
}
// `required` angosta lo que recibe `onValueChange` con `R` y no con dos ramas (`required: true` y
// `required?: false`): con dos ramas, `required={flag}` (un boolean) deja el handler en línea sin tipo de
// contexto (`implicit any`), y eso hoy compila. Con `R`: `required` -> `true` -> `T`; `required={flag}` ->
// `boolean` -> `T | null`; sin `required` -> el valor por defecto de `R`, `boolean` -> `T | null` (ADR-0055).
interface SingleSelection<T extends string, R extends boolean> {
  /** One ButtonGroupItem selected at a time. */
  selectionMode: 'single'
  /** Selected value (controlled); `null`, none (also with `required`, before the first choice). Its type sets `T`. */
  value?: T | null | undefined
  /** Initially selected value (uncontrolled). It does not set `T`: it has to be one of its values. */
  defaultValue?: NoInfer<T> | null | undefined
  /**
   * Called on selecting or deselecting, with the new value and the button's event. The value is `T`
   * with `required` (the group never becomes empty) and `T | null` without it.
   */
  onValueChange?: ((value: R extends true ? T : T | null, event: MouseEvent<HTMLButtonElement>) => void) | undefined
  /**
   * Always one selected: pressing the selected one again does not deselect it (`required` in
   * @material/web, and Compose's single-selection examples). With `required` (literally `true`),
   * `onValueChange` receives `T` instead of `T | null`. Defaults to `false`.
   */
  required?: R | undefined
}
interface MultipleSelection<T extends string> {
  /** Any number of ButtonGroupItem selected. */
  selectionMode: 'multiple'
  /** Selected values (controlled). Their type sets `T`. */
  value?: readonly T[] | undefined
  /** Initially selected values (uncontrolled). They do not set `T`: they have to be among its values. */
  defaultValue?: readonly NoInfer<T>[] | undefined
  /** Called on selecting or deselecting, with the new list (in click order) and the event. */
  onValueChange?: ((value: T[], event: MouseEvent<HTMLButtonElement>) => void) | undefined
  required?: undefined
}

/**
 * Props of `ButtonGroup`. `T` is the type of the value: a union of strings of the app, or `string`. `R`
 * is the type of `required`, which narrows what single selection's `onValueChange` receives: `true`
 * gives `T`, anything else `T | null`. Both are inferred; to write them, `ButtonGroupProps<View, true>`.
 */
export type ButtonGroupProps<T extends string = string, R extends boolean = boolean> = ButtonGroupBaseProps &
  AccessibleNameProps &
  (NoSelection | SingleSelection<T, R> | MultipleSelection<T>)

// Lo que el componente llama por dentro: el contexto trabaja con texto (el tipo es de la API pública).
type SingleChange = (value: string | null, event: MouseEvent<HTMLButtonElement>) => void
type MultipleChange = (value: string[], event: MouseEvent<HTMLButtonElement>) => void

// Paradas: botones y enlaces del grupo, sin los de un menú, tooltip, diálogo u otro grupo anidado.
const ROVING_STOP = ':is(button, a[href])'
const ROVING_SCOPE = '.mk-button-group, [role="toolbar"], [role="menu"], [popover], dialog'

const toArray = (v: string | null | readonly string[] | undefined): readonly string[] =>
  v == null ? [] : typeof v === 'string' ? [v] : v

// Los bloques del grupo: sus hijos directos, sin el popover que un Tooltip deja como hermano.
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

// Cuánto puede ceder un bloque: su relleno lateral (Button) o su espacio lateral (IconButton).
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

// Ensancha `pressed` y achica sus vecinos (en orden del documento: inicio y final lógicos).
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
 * Material 3 Expressive button group: a `<div role="toolbar">` with a required accessible name
 * (`label`, `aria-label` or `aria-labelledby`), a single Tab stop and arrow keys.
 *
 * - `standard`: separate buttons (18, 12 or 8 px apart depending on the size) that keep their
 *   shape; the pressed one widens and shrinks its neighbors.
 * - `connected`: segments 2 px apart with round outer corners (or square with `shape="square"` on
 *   the buttons) and small inner ones, which shrink when pressed; the selected one becomes fully
 *   round. Replaces segmented buttons.
 *
 * With `selectionMode`, it handles the selection of `ButtonGroupItem` and `ButtonGroupIconItem`:
 *
 * ```tsx
 * <ButtonGroup variant="connected" label="View" selectionMode="single" required value={view} onValueChange={setView}>
 *   <ButtonGroupItem value="day">Day</ButtonGroupItem>
 *   <ButtonGroupItem value="week">Week</ButtonGroupItem>
 *   <ButtonGroupItem value="month">Month</ButtonGroupItem>
 * </ButtonGroup>
 *
 * <ButtonGroup label="Editing">
 *   <Button variant="tonal">Copy</Button>
 *   <Button variant="tonal">Paste</Button>
 * </ButtonGroup>
 * ```
 *
 * Typed value: the group is generic in `T`, the type of the value, which comes from `value` (or from
 * an annotated `onValueChange`); without them it is `string`. `onValueChange` receives `T` in single
 * selection with `required`, `T | null` without `required`, and `T[]` in multiple selection. The
 * `value` of each `ButtonGroupItem` stays a `string` and has to be one of the values of `T`:
 *
 * ```tsx
 * type View = 'day' | 'week' | 'month'
 * const [view, setView] = useState<View>('week')
 *
 * <ButtonGroup variant="connected" label="View" selectionMode="single" required value={view} onValueChange={setView}>
 *   <ButtonGroupItem value="day">Day</ButtonGroupItem>
 *   <ButtonGroupItem value="week">Week</ButtonGroupItem>
 *   <ButtonGroupItem value="month">Month</ButtonGroupItem>
 * </ButtonGroup>
 * ```
 *
 * @typeParam T - The type of the value: a union of strings of your app (`'light' | 'dark'`), inferred from
 *   `value` or from an annotated `onValueChange` (never from `defaultValue`).
 * @typeParam R - The type of `required`, inferred from it: with `required` (`true`), single selection's
 *   `onValueChange` receives `T`; otherwise `T | null`.
 */
export function ButtonGroup<T extends string = string, R extends boolean = boolean>(props: ButtonGroupProps<T, R>) {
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
        ;(onValueChange as SingleChange | undefined)?.(next, event)
      } else {
        const next = on ? value.filter((v) => v !== item) : [...value, item]
        if (!controlled) setUncontrolled(next)
        ;(onValueChange as MultipleChange | undefined)?.(next, event)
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
