'use client'
// Organismo cliente (ADR-0033). El FAB menu de Material 3 Expressive es un "menu button" de WAI-ARIA
// APG sobre el Menu de matekit (ADR-0007): FabMenu es un Menu con el color repartido por contexto,
// FabMenuTrigger es un MenuTrigger con un Fab, FabMenuContent es un MenuContent y FabMenuItem un
// MenuItem. El popover, la posición, el teclado (flechas, Inicio, Fin, letra, Escape, Tab), el clic
// afuera, el foco devuelto y la espera de la salida son del Menu, sin código nuevo. Lo propio:
// - El contexto del color (`variant`) para el FAB y los elementos, que viven en ramas distintas (el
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
import { Fab, type FabSize } from '../../molecules/Fab/Fab.tsx'
import { Menu, MenuContent, MenuItem, MenuTrigger, useMenu, type MenuItemProps, type MenuProps } from '../Menu/Menu.tsx'
import { fabMenuStrings } from './strings.ts'

/**
 * Color del kit: elementos en `X-container` con `on-X-container`; el FAB, cerrado en `X-container` y
 * abierto (el botón de cerrar) en `X` con `on-X`.
 */
export type FabMenuVariant = 'primary' | 'secondary' | 'tertiary'

const FabMenuContext = createContext<FabMenuVariant | null>(null)

function useFabMenu(part: string): FabMenuVariant {
  const variant = use(FabMenuContext)
  if (!variant) throw partOutsideParent(part, 'FabMenu')
  return variant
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
  /** Color del FAB y de los elementos. Por defecto `primary`. */
  variant?: FabMenuVariant | undefined
}

/**
 * FAB menu de Material 3 Expressive: un FAB que se transforma en el botón de cerrar y muestra encima
 * una columna de acciones, alineadas a su borde final. Es el `Menu` de matekit (patrón "menu button"
 * de WAI-ARIA APG) con otra presentación: no dibuja ningún elemento, agrupa el FAB
 * (`FabMenuTrigger`) y la columna (`FabMenuContent`). Acepta las props del `Menu` (`open`,
 * `defaultOpen`, `onOpenChange`).
 *
 * **No se posiciona solo**, como `Fab`: la aplicación ubica el `FabMenuTrigger` (por ejemplo en la
 * esquina inferior final, a 16 px de los bordes); la columna aparece en la capa superior, 8 px por
 * encima del FAB.
 *
 * ```tsx
 * <FabMenu variant="tertiary">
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
export function FabMenu({ variant = 'primary', children, ...props }: FabMenuProps) {
  return (
    <FabMenuContext value={variant}>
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
   * Tamaño del FAB cerrado: 56, 80 o 96 px (como `Fab`). Abierto, el botón de cerrar mide siempre
   * 56 y queda en la esquina superior final del lugar del FAB, que no cambia. Por defecto `sm`.
   */
  size?: FabSize | undefined
  /** Elevación más baja, como `Fab` (`lowered`). */
  lowered?: boolean | undefined
  /** El icono del FAB cerrado (`<AddIcon />`); abierto, se cruza con el de cerrar. */
  children?: ReactNode
}

/**
 * El FAB que abre y cierra el menú, dentro de un `FabMenu`: un `Fab` `<button>` con
 * `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` y los eventos de `MenuTrigger`. Cerrado
 * es un FAB común en `X-container`; abierto se transforma (resorte FastSpatial) en el botón de cerrar
 * del kit: 56 × 56, redondo, en `X` con `on-X` y el icono de cerrar de 20. Props nativas, `onClick`,
 * `onKeyDown`, `className`, `style` y `ref` llegan al `<button>` (un `onClick` con
 * `preventDefault()` no abre el menú).
 */
export function FabMenuTrigger({
  label = fabMenuStrings.label,
  size = 'sm',
  lowered,
  className,
  children,
  ...props
}: FabMenuTriggerProps) {
  const variant = useFabMenu('FabMenuTrigger')
  useMenu('FabMenuTrigger')
  return (
    <MenuTrigger>
      <Fab
        {...props}
        label={label}
        variant={`${variant}-container`}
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

export interface FabMenuContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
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
  const variant = useFabMenu('FabMenuItem')
  const delay = use(StaggerContext)
  return (
    <MenuItem
      {...props}
      data-variant={variant}
      className={cx('mk-fab-menu-item', className)}
      style={{ ...style, '--_enter-delay': `${delay.enter}ms`, '--_exit-delay': `${delay.exit}ms` } as CSSProperties}
    />
  )
}
