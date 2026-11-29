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
 * The kit's colour sets, named like `FabColor` after the colour of the closed FAB: the closed FAB
 * and the items in `X-container` with `on-X-container`; open, the close button in `X` with `on-X`.
 */
export type FabMenuColor = Extract<FabColor, 'primary-container' | 'secondary-container' | 'tertiary-container'>

const FabMenuContext = createContext<FabMenuColor | null>(null)

function useFabMenu(part: string): FabMenuColor {
  const color = use(FabMenuContext)
  if (!color) throw partOutsideParent(part, 'FabMenu')
  return color
}

/** Demoras de entrada y salida de un elemento, en ms. */
export interface FabMenuItemDelay {
  enter: number
  exit: number
}

const StaggerContext = createContext<FabMenuItemDelay>({ enter: 0, exit: 0 })

// Resorte SlowEffects (tokens/motion.json, igual en los esquemas expressive y standard): masa 1,
// rigidez 800, amortiguación 1 (crítica). Compose anima con él la cantidad de elementos visibles.
const SLOW_EFFECTS_OMEGA = Math.sqrt(800)

/**
 * Primer instante (ms) en que la envolvente del resorte crítico, (1 + ωt)·e^(−ωt), baja a `c` o
 * menos (0 < c ≤ 1). Es decreciente, así que alcanza con bisección.
 */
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

/**
 * Demoras del escalonado de Compose (`FloatingActionButtonMenuItemColumn`, ADR-0033) para `count`
 * elementos, en el orden del DOM (el primero es el de arriba, el último el más cercano al FAB).
 *
 * Compose anima un entero de 0 a N (abrir) o de N a 0 (cerrar) con SlowEffects; el valor se trunca
 * (`Int.VectorConverter`) y el elemento de índice i se ve si i ≥ N − valor. Cada uno, al aparecer o
 * desaparecer, anima su ancho (FastSpatial) y su opacidad (FastEffects): eso es CSS. El resorte
 * termina cuando le falta menos de 1 (`visibilityThreshold = 1`), así que al abrir los dos de arriba
 * aparecen juntos; al cerrar, el de arriba se va enseguida.
 */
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
   * Colour set of the FAB and the items, named after the closed FAB's colour, the same values as
   * `Fab`'s `color` (`FabMenuColor`). Defaults to `primary-container`.
   */
  color?: FabMenuColor | undefined
}

/**
 * FAB menu de Material 3 Expressive: un FAB que se transforma en el botón de cerrar y muestra encima
 * una columna de acciones, alineadas a su borde final. Es el `Menu` de matekit (patrón "menu button"
 * de WAI-ARIA APG) con otra presentación: no dibuja ningún elemento, agrupa el FAB
 * (`FabMenuTrigger`) y la columna (`FabMenuContent`). Acepta las props del `Menu` (`open`,
 * `defaultOpen`, `onOpenChange(open, reason)` with `MenuOpenChangeReason`).
 *
 * **No se posiciona solo**, como `Fab`: la aplicación ubica el `FabMenuTrigger` (por ejemplo en la
 * esquina inferior final, a 16 px de los bordes); la columna aparece en la capa superior, 8 px por
 * encima del FAB.
 *
 * ```tsx
 * <FabMenu color="tertiary-container">
 *   <FabMenuTrigger label="Crear"><AddIcon /></FabMenuTrigger>
 *   <FabMenuContent>
 *     <FabMenuItem onSelect={newNote}><EditIcon />Nota</FabMenuItem>
 *     <FabMenuItem onSelect={newList}><CheckIcon />Lista</FabMenuItem>
 *   </FabMenuContent>
 * </FabMenu>
 * ```
 *
 * - **Teclado** (el del Menu): en el FAB, Enter, Espacio y flecha abajo abren y enfocan el primer
 *   elemento (el de arriba); flecha arriba, el último (el más cercano al FAB). Adentro, flechas con
 *   vuelta, Inicio, Fin y letra; Escape cierra y devuelve el foco al FAB; Tab cierra y sigue.
 * - Un clic en el FAB abierto, o fuera de la columna, la cierra.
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
   * Nombre accesible del FAB (se vuelve `aria-label`), que también nombra al menú. Por defecto
   * `"More actions"`; conviene uno que nombre las acciones ("Crear"). No cambia al abrir: el estado
   * lo anuncia `aria-expanded`.
   */
  label?: string | undefined
  /**
   * Size of the closed FAB: `sm` 56, `md` 80 or `lg` 96 px, the FAB sizes (`FabSize`), which are
   * not the `Button` sizes (`xs`…`xl`, other heights: a FAB `sm` is as tall as a Button `md`). Open,
   * the close button is always 56 and sits at the top-end corner of the FAB's place, which does not
   * change. Defaults to `sm`.
   */
  size?: FabSize | undefined
  /** Elevación más baja, como `Fab` (`lowered`). */
  lowered?: boolean | undefined
  /** El icono del FAB cerrado (`<AddIcon />`); abierto, se cruza con el de cerrar. */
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
  /** Referencia al contenedor (`role="menu"`, un popover). */
  ref?: Ref<HTMLDivElement> | undefined
  /** Los `FabMenuItem`, de arriba hacia el FAB. */
  children?: ReactNode
}

/**
 * La columna de acciones: el `MenuContent` del Menu (`role="menu"`, un popover en la capa superior
 * con el nombre del FAB), sin fondo ni sombra, ubicado encima del FAB y alineado a su borde final
 * (CSS anchor positioning), con 4 px entre elementos y 8 hasta el FAB. Cada elemento aparece
 * escalonado, desde el FAB hacia arriba, creciendo desde el borde final.
 *
 * Los elementos tienen que ser hijos directos (el escalonado cuenta los hijos). Props nativas,
 * `className`, `style` y `ref` llegan al contenedor.
 */
export function FabMenuContent({ className, children, ...props }: FabMenuContentProps) {
  useFabMenu('FabMenuContent')
  const count = Children.toArray(children).filter(isValidElement).length
  const delays = useMemo(() => fabMenuStagger(count), [count])
  let index = 0
  const staggered = Children.map(children, (child) => {
    if (!isValidElement(child)) return child
    const delay = delays[index++] ?? { enter: 0, exit: 0 }
    return <StaggerContext value={delay}>{child}</StaggerContext>
  })
  return (
    <MenuContent {...props} data-settle-subtree="" className={cx('mk-fab-menu-content', className)}>
      {staggered}
    </MenuContent>
  )
}

/** Props de `FabMenuItem`: las de un `MenuItem` común (una acción, sin selección). */
export type FabMenuItemProps = Omit<Extract<MenuItemProps, { type?: 'item' | undefined }>, 'type' | 'selected'>

/**
 * Una acción del FAB menu: un `MenuItem` (`role="menuitem"`, fuera del orden de Tab) con forma de
 * píldora de 56 px, en `X-container` con `on-X-container`, icono de 24 y etiqueta en Title Medium,
 * escritos como hijos (`<EditIcon />Nota`). Elegirlo llama a `onSelect` y cierra el menú;
 * `disabled` lo anuncia y lo deja enfocable sin activarlo (APG), atenuado. Props nativas y `ref`
 * llegan al `<button>`.
 */
export function FabMenuItem({ className, style, ...props }: FabMenuItemProps) {
  const color = useFabMenu('FabMenuItem')
  const delay = use(StaggerContext)
  return (
    <MenuItem
      {...props}
      data-color={color}
      className={cx('mk-fab-menu-item', className)}
      style={{ ...style, '--_enter-delay': `${delay.enter}ms`, '--_exit-delay': `${delay.exit}ms` } as CSSProperties}
    />
  )
}
