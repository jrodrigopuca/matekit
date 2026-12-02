'use client'
// Organismo cliente (ADR-0033). El FAB menu de Material 3 Expressive es un "menu button" de WAI-ARIA
// APG sobre el Menu de matekit (ADR-0007): FabMenu es un Menu con el color repartido por contexto,
// FabMenuTrigger es un MenuTrigger con un Fab, FabMenuContent es un MenuContent y FabMenuItem un
// MenuItem. El popover, la posición, el teclado (flechas, Inicio, Fin, letra, Escape, Tab), el clic
// afuera, el foco devuelto y la espera de la salida son del Menu, sin código nuevo. Lo propio:
// - El contexto del color (`color`) para el FAB y los elementos, que viven en ramas distintas (el
//   FAB en la página y los elementos en la capa superior).
// - La demora escalonada de cada elemento (`fabMenuStagger`), la de Compose: un entero animado con
//   el resorte SlowEffects decide cuántos elementos se ven, desde el FAB hacia arriba al abrir y desde
//   arriba hacia el FAB al cerrar. Se calcula en el render y viaja por contexto a cada elemento, que
//   la escribe en una variable CSS: sin efectos ni medidas.
// - La transformación del FAB en el botón de cerrar (tamaño, radio, color e icono) y la aparición de
//   cada elemento son CSS (fab-menu.css), con `aria-expanded` que pone MenuTrigger.

import {
  Children,
  createContext,
  isValidElement,
  use,
  useMemo,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { CloseIcon } from '../../icons/icons.tsx'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import type { ButtonElementProps } from '../../atoms/Interactive/Interactive.tsx'
import { Fab, type FabColor, type FabSize } from '../../molecules/Fab/Fab.tsx'
import { Menu, MenuContent, MenuItem, MenuTrigger, useMenu, type MenuItemProps, type MenuProps } from '../Menu/Menu.tsx'
import { fabMenuStrings } from './strings.ts'

/**
 * The kit's color sets, named like `FabColor` after the color of the closed FAB: the closed FAB
 * and the items in `X-container` with `on-X-container`; open, the close button in `X` with `on-X`.
 */
export type FabMenuColor = Extract<FabColor, 'primary-container' | 'secondary-container' | 'tertiary-container'>

const FabMenuContext = createContext<FabMenuColor | null>(null)

function useFabMenu(part: string): FabMenuColor {
  const color = use(FabMenuContext)
  if (!color) throw partOutsideParent(part, 'FabMenu')
  return color
}

// Demoras de entrada y salida de un elemento, en ms.
export interface FabMenuItemDelay {
  enter: number
  exit: number
}

// Las demoras del elemento, y las del mismo lugar contado desde arriba (`below`): con la columna debajo
// del FAB (en el encabezado de un rail, M40) el más cercano al FAB es el primero.
interface StaggerValue {
  delay: FabMenuItemDelay
  below: FabMenuItemDelay
}
const NO_DELAY: FabMenuItemDelay = { enter: 0, exit: 0 }
const StaggerContext = createContext<StaggerValue>({ delay: NO_DELAY, below: NO_DELAY })

// Resorte SlowEffects (tokens/motion.json, igual en los esquemas expressive y standard): masa 1,
// rigidez 800, amortiguación 1 (crítica). Compose anima con él la cantidad de elementos visibles.
const SLOW_EFFECTS_OMEGA = Math.sqrt(800)

// Primer instante (ms) en que la envolvente del resorte crítico, (1 + ωt)·e^(−ωt), baja a `c` o
// menos (0 < c ≤ 1). Es decreciente, así que alcanza con bisección.
function crossing(c: number): number {
  if (c >= 1) return 0
  const envelope = (u: number) => (1 + u) * Math.exp(-u)
  let lo = 0
  let hi = 50
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (envelope(mid) <= c) hi = mid
    else lo = mid
  }
  return Math.round((hi / SLOW_EFFECTS_OMEGA) * 1000)
}

// Demoras del escalonado de Compose (`FloatingActionButtonMenuItemColumn`, ADR-0033) para `count`
// elementos, en el orden del DOM (el primero es el de arriba, el último el más cercano al FAB).
//
// Compose anima un entero de 0 a N (abrir) o de N a 0 (cerrar) con SlowEffects; el valor se trunca
// (`Int.VectorConverter`) y el elemento de índice i se ve si i ≥ N − valor. Cada uno, al aparecer o
// desaparecer, anima su ancho (FastSpatial) y su opacidad (FastEffects): eso es CSS. El resorte
// termina cuando le falta menos de 1 (`visibilityThreshold = 1`), así que al abrir los dos de arriba
// aparecen juntos; al cerrar, el de arriba se va enseguida.
export function fabMenuStagger(count: number): FabMenuItemDelay[] {
  return Array.from({ length: count }, (_, i) => {
    const needed = Math.min(count - i, count - 1)
    const enter = needed <= 0 ? 0 : crossing(1 - needed / count)
    const exit = i === 0 ? 0 : crossing((count - i) / count)
    return { enter, exit }
  })
}

export interface FabMenuProps extends MenuProps {
  /**
   * Color set of the FAB and the items, named after the closed FAB's color, the same values as
   * `Fab`'s `color` (`FabMenuColor`). Defaults to `primary-container`.
   */
  color?: FabMenuColor | undefined
}

/**
 * Material 3 Expressive FAB menu: a FAB that morphs into the close button and shows a column of
 * actions above it, aligned to its end edge. It is matekit's `Menu` (the WAI-ARIA APG "menu button"
 * pattern) with another presentation: it renders no element, it groups the FAB (`FabMenuTrigger`)
 * and the column (`FabMenuContent`). It takes the `Menu` props (`open`, `defaultOpen`,
 * `onOpenChange(open, reason)` with `MenuOpenChangeReason`).
 *
 * **It does not position itself**, like `Fab`: the app places the `FabMenuTrigger` (for example in
 * the bottom end corner, 16 px from the edges); the column appears in the top layer, 8 px above the
 * FAB.
 *
 * ```tsx
 * <FabMenu color="tertiary-container">
 *   <FabMenuTrigger label="Create"><AddIcon /></FabMenuTrigger>
 *   <FabMenuContent>
 *     <FabMenuItem onSelect={newNote}><EditIcon />Note</FabMenuItem>
 *     <FabMenuItem onSelect={newList}><CheckIcon />List</FabMenuItem>
 *   </FabMenuContent>
 * </FabMenu>
 * ```
 *
 * - **Keyboard** (the Menu's): on the FAB, Enter, Space and Down Arrow open it and focus the first
 *   item (the top one); Up Arrow, the last one (closest to the FAB). Inside, arrows with wrap-around,
 *   Home, End and typeahead; Escape closes and returns focus to the FAB; Tab closes and moves on.
 * - A click on the open FAB, or outside the column, closes it.
 */
export function FabMenu({ color = 'primary-container', children, ...props }: FabMenuProps) {
  return (
    <FabMenuContext value={color}>
      <Menu {...props}>{children}</Menu>
    </FabMenuContext>
  )
}

export interface FabMenuTriggerProps
  extends Omit<ButtonElementProps, 'aria-label' | 'disabled' | 'aria-haspopup' | 'aria-expanded' | 'aria-controls'> {
  /**
   * Accessible name of the FAB (becomes `aria-label`), which also names the menu. Defaults to
   * "More actions"; prefer one that names the actions ("Create"). It does not change on open:
   * `aria-expanded` announces the state.
   */
  label?: string | undefined
  /**
   * Size of the closed FAB: `sm` 56, `md` 80 or `lg` 96 px, the FAB sizes (`FabSize`), which are
   * not the `Button` sizes (`xs`…`xl`, other heights: a FAB `sm` is as tall as a Button `md`). Open,
   * the close button is always 56 and sits at the top-end corner of the FAB's place, which does not
   * change. Defaults to `sm`.
   */
  size?: FabSize | undefined
  /** Lower elevation, as in `Fab` (`lowered`). */
  lowered?: boolean | undefined
  /** The closed FAB's icon (`<AddIcon />`); when open, it crossfades with the close icon. */
  children?: ReactNode
}

/**
 * The FAB that opens and closes the menu, inside a `FabMenu`: a `Fab` `<button>` with
 * `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` and the `MenuTrigger` events. Closed it is
 * a regular FAB in `X-container`; open it morphs (FastSpatial spring) into the kit's close button:
 * 56 × 56, round, in `X` with `on-X` and the 20 px close icon. `size` takes the FAB sizes (`sm`/`md`/
 * `lg` = 56/80/96), not the `Button` ones. Native props, `onClick`, `onKeyDown`, `className`, `style`
 * and `ref` reach the `<button>` (an `onClick` with `preventDefault()` does not open the menu).
 */
export function FabMenuTrigger({
  label = fabMenuStrings.label,
  size = 'sm',
  lowered,
  className,
  children,
  ...props
}: FabMenuTriggerProps) {
  const color = useFabMenu('FabMenuTrigger')
  useMenu('FabMenuTrigger')
  return (
    <MenuTrigger>
      <Fab
        {...props}
        label={label}
        color={color}
        size={size}
        lowered={lowered}
        className={cx('mk-fab-menu-trigger', className)}
      >
        <span className="mk-fab-menu-trigger-icon" data-icon="closed">{children}</span>
        <span className="mk-fab-menu-trigger-icon" data-icon="open"><CloseIcon /></span>
      </Fab>
    </MenuTrigger>
  )
}

export interface FabMenuContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'color'> {
  /** Ref to the container (`role="menu"`, a popover). */
  ref?: Ref<HTMLDivElement> | undefined
  /** The `FabMenuItem`s, from the top down (the last one is next to the FAB; in a rail header, the first). */
  children?: ReactNode
}

/**
 * The column of actions: the Menu's `MenuContent` (`role="menu"`, a popover in the top layer named
 * after the FAB), with no background or shadow, placed above the FAB and aligned to its end edge
 * (CSS anchor positioning), with 4 px between items and 8 to the FAB. Each item appears staggered,
 * from the FAB upwards, growing from the end edge.
 *
 * In the header of a rail (`NavigationRailHeader`, or `NavigationSuiteHeader` while the suite is a
 * rail), where the FAB sits at the top, the column opens below the FAB, aligned to its start edge,
 * and the items grow from the start edge, staggered from the FAB down (Compose's
 * `horizontalAlignment = Start`). The DOM order, top to bottom, stays the arrow-key order.
 *
 * The items must be direct children (the stagger counts the children). Native props, `className`,
 * `style` and `ref` reach the container.
 */
export function FabMenuContent({ className, children, ...props }: FabMenuContentProps) {
  useFabMenu('FabMenuContent')
  const count = Children.toArray(children).filter(isValidElement).length
  const delays = useMemo(() => fabMenuStagger(count), [count])
  let index = 0
  const staggered = Children.map(children, (child) => {
    if (!isValidElement(child)) return child
    const delay = delays[index] ?? NO_DELAY
    const below = delays[count - 1 - index] ?? NO_DELAY
    index++
    return <StaggerContext value={{ delay, below }}>{child}</StaggerContext>
  })
  return (
    <MenuContent {...props} data-settle-subtree="" className={cx('mk-fab-menu-content', className)}>
      {staggered}
    </MenuContent>
  )
}

/** `FabMenuItem` props: those of a regular `MenuItem` (an action, no selection). */
export type FabMenuItemProps = Omit<Extract<MenuItemProps, { type?: 'item' | undefined }>, 'type' | 'selected'>

/**
 * An action of the FAB menu: a `MenuItem` (`role="menuitem"`, out of the Tab order) shaped as a
 * 56 px pill, in `X-container` with `on-X-container`, a 24 px icon and a Title Medium label, written
 * as children (`<EditIcon />Note`). Choosing it calls `onSelect` and closes the menu; `disabled`
 * announces it and keeps it focusable without activating it (APG), dimmed. Native props and `ref`
 * reach the `<button>`.
 */
export function FabMenuItem({ className, style, ...props }: FabMenuItemProps) {
  const color = useFabMenu('FabMenuItem')
  const { delay, below } = use(StaggerContext)
  return (
    <MenuItem
      {...props}
      data-color={color}
      className={cx('mk-fab-menu-item', className)}
      style={
        {
          ...style,
          '--_enter-delay': `${delay.enter}ms`,
          '--_exit-delay': `${delay.exit}ms`,
          '--_enter-delay-below': `${below.enter}ms`,
          '--_exit-delay-below': `${below.exit}ms`,
        } as CSSProperties
      }
    />
  )
}
