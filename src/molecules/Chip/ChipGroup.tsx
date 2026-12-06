'use client'
// Molécula interactiva (excepción al ADR-0003 registrada en el ADR-0019, como el RadioGroup del
// ADR-0012): el grupo necesita estado, efectos, contexto y eventos.
// - Teclado: una sola parada de Tab y flechas (foco itinerante, "roving tabindex"), el patrón
//   APG "Toolbar" y lo que hace el chip-set de @material/web (role="toolbar", izquierda y derecha
//   con vuelta en los extremos, Inicio y Fin, RTL, sin pasar por los deshabilitados). Los chips
//   suelen venir de a muchos (filtros, destinatarios): con Tab por chip, cruzar una fila de 12
//   filtros costaría 12 pulsaciones.
// - Selección (opcional): el valor de los FilterChip con `value`, simple o múltiple, repartido por
//   contexto como en el RadioGroup, con `onValueChange` y `useChipGroup()`.
// Sin JavaScript (antes de hidratar), cada chip es una parada de Tab: el grupo sigue usable.
//
// El foco itinerante se maneja sobre el DOM (`tabIndex` de las paradas, marcadas con
// `data-chip-stop`), no con estado de React, como @material/web: así cuenta los chips que se
// agregan, quitan o deshabilitan sin que cada chip se registre, también los de `render`. Vive en
// src/internal/roving-focus.ts, compartido con Tabs (ADR-0023).

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { Stack } from '../../atoms/Stack/Stack.tsx'
import { cx } from '../../internal/interactive.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useRovingFocus } from '../../internal/roving-focus.ts'

export type ChipGroupSelectionMode = 'none' | 'single' | 'multiple'
export type ChipGroupLayout = 'wrap' | 'scroll'

/** What `useChipGroup()` exposes about the group. */
export interface ChipGroupState {
  /** `none` if the group doesn't manage selection. */
  selectionMode: ChipGroupSelectionMode
  /** Selected values (in `single`, zero or one). */
  value: readonly string[]
}

interface ChipGroupContextValue extends ChipGroupState {
  toggle: (value: string, event: MouseEvent<HTMLButtonElement>) => void
}

const ChipGroupContext = createContext<ChipGroupContextValue | null>(null)

// Contexto completo, para FilterChip (no se exporta desde el índice).
export const useChipGroupContext = (): ChipGroupContextValue | null => use(ChipGroupContext)

/**
 * State of the `ChipGroup` that contains the component, or `null` outside a group. Use it to
 * compose your own chips that are marked according to the group's selection.
 */
export function useChipGroup(): ChipGroupState | null {
  const ctx = use(ChipGroupContext)
  const mode = ctx?.selectionMode
  const value = ctx?.value
  return useMemo(() => (mode === undefined || value === undefined ? null : { selectionMode: mode, value }), [mode, value])
}

interface ChipGroupBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'defaultValue' | 'aria-label' | 'aria-labelledby'> {
  /** The chips. */
  children?: ReactNode
  /**
   * `wrap`: several rows, with 8 px between chips and 16 between rows. `scroll`: a single row that
   * scrolls horizontally (the thin scrollbar sits in the bottom padding and doesn't cover the
   * chips; the focused chip is scrolled into view). Defaults to `wrap`.
   */
  layout?: ChipGroupLayout | undefined
  /** Ref to the `<div role="toolbar">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/** Required accessible name, as @material/web asks for the chip set. */
type ChipGroupNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string | undefined }
  | { 'aria-label'?: string | undefined; 'aria-labelledby': string }

interface NoSelection {
  selectionMode?: 'none' | undefined
  value?: undefined
  defaultValue?: undefined
  onValueChange?: undefined
}
interface SingleSelection<T extends string> {
  /** One FilterChip selected at a time (or none: tapping it again deselects it). */
  selectionMode: 'single'
  /** Selected value (controlled); `null`, none. Its type sets `T`. */
  value?: T | null | undefined
  /** Initially selected value (uncontrolled). It does not set `T`: it has to be one of its values. */
  defaultValue?: NoInfer<T> | null | undefined
  /** Called on selecting or deselecting, with the new value (`null` when deselected) and the chip's event. */
  onValueChange?: ((value: T | null, event: MouseEvent<HTMLButtonElement>) => void) | undefined
}
interface MultipleSelection<T extends string> {
  /** Any number of FilterChips selected. */
  selectionMode: 'multiple'
  /** Selected values (controlled). Their type sets `T`. */
  value?: readonly T[] | undefined
  /** Initially selected values (uncontrolled). They do not set `T`: they have to be among its values. */
  defaultValue?: readonly NoInfer<T>[] | undefined
  /** Called on selecting or deselecting, with the new list (in click order) and the event. */
  onValueChange?: ((value: T[], event: MouseEvent<HTMLButtonElement>) => void) | undefined
}

/**
 * Props of `ChipGroup`. `T` is the type of the value: a union of strings of the app, or `string`. See
 * `ChipGroup`.
 */
export type ChipGroupProps<T extends string = string> = ChipGroupBaseProps &
  ChipGroupNameProps &
  (NoSelection | SingleSelection<T> | MultipleSelection<T>)

// Lo que el componente llama por dentro: el contexto trabaja con texto (el tipo es de la API pública).
type SingleChange = (value: string | null, event: MouseEvent<HTMLButtonElement>) => void
type MultipleChange = (value: string[], event: MouseEvent<HTMLButtonElement>) => void

// Paradas: las acciones de los chips (también el botón de quitar del input chip), sin las de un
// grupo anidado. El foco itinerante es el de src/internal/roving-focus.ts, compartido con Tabs.
const ROVING = { stop: '[data-chip-stop]', scope: '.mk-chip-group' } as const

const toArray = (v: string | null | readonly string[] | undefined): readonly string[] =>
  v == null ? [] : typeof v === 'string' ? [v] : v

/**
 * Chip group: a named `<div role="toolbar">` (`aria-label` or `aria-labelledby`) with a single
 * Tab stop and Left and Right arrows between chips (also between an input chip's action and its
 * remove button), Home and End. It lays out the chips with `Stack`.
 *
 * With `selectionMode`, it manages the selection of the `FilterChip`s that have a `value`:
 *
 * ```tsx
 * <ChipGroup aria-label="Diet" selectionMode="multiple" value={diet} onValueChange={setDiet}>
 *   <FilterChip value="vegan">Vegan</FilterChip>
 *   <FilterChip value="gluten-free">Gluten-free</FilterChip>
 * </ChipGroup>
 * ```
 *
 * Filters stay toggle buttons (`aria-pressed`) in both modes, as in @material/web: in `single`,
 * selecting one deselects the previous one. For a required form choice, use `RadioGroup`.
 *
 * Typed value: the group is generic in `T`, the type of the value, which comes from `value` (or from
 * an annotated `onValueChange`); without them it is `string`. `onValueChange` receives `T | null` in
 * single selection and `T[]` in multiple selection. The `value` of each `FilterChip` stays a `string`
 * and has to be one of the values of `T`:
 *
 * ```tsx
 * type Topic = 'design' | 'engineering' | 'research'
 * const [topics, setTopics] = useState<Topic[]>([])
 *
 * <ChipGroup aria-label="Topics" selectionMode="multiple" value={topics} onValueChange={setTopics}>
 *   <FilterChip value="design">Design</FilterChip>
 *   <FilterChip value="engineering">Engineering</FilterChip>
 *   <FilterChip value="research">Research</FilterChip>
 * </ChipGroup>
 * ```
 *
 * @typeParam T - The type of the value: a union of strings of your app (`'light' | 'dark'`), inferred from
 *   `value` or from an annotated `onValueChange` (never from `defaultValue`).
 */
export function ChipGroup<T extends string = string>(props: ChipGroupProps<T>) {
  const {
    children,
    className,
    layout = 'wrap',
    selectionMode = 'none',
    value: valueProp,
    defaultValue,
    onValueChange,
    onKeyDown,
    onFocus,
    ref,
    ...rest
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, rootRef), [ref])

  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(() => toArray(defaultValue))
  const controlled = valueProp !== undefined
  const value = controlled ? toArray(valueProp) : uncontrolled

  const toggle = useCallback(
    (chip: string, event: MouseEvent<HTMLButtonElement>) => {
      if (selectionMode === 'none') return
      const on = value.includes(chip)
      if (selectionMode === 'single') {
        const next = on ? null : chip
        if (!controlled) setUncontrolled(toArray(next))
        ;(onValueChange as SingleChange | undefined)?.(next, event)
      } else {
        const next = on ? value.filter((v) => v !== chip) : [...value, chip]
        if (!controlled) setUncontrolled(next)
        ;(onValueChange as MultipleChange | undefined)?.(next, event)
      }
    },
    [selectionMode, value, controlled, onValueChange],
  )
  const context = useMemo<ChipGroupContextValue>(() => ({ selectionMode, value, toggle }), [selectionMode, value, toggle])

  const roving = useRovingFocus(rootRef, ROVING)

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    roving.onFocus(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    roving.onKeyDown(event)
  }

  return (
    <ChipGroupContext value={context}>
      <Stack
        {...rest}
        ref={mergedRef as Ref<HTMLElement>}
        direction="row"
        wrap={layout === 'wrap'}
        gap={100}
        align="center"
        role="toolbar"
        aria-orientation="horizontal"
        data-layout={layout}
        className={cx('mk-chip-group', className)}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
      >
        {children}
      </Stack>
    </ChipGroupContext>
  )
}
