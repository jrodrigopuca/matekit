'use client'
// Parte cliente del PaneScaffold (ADR-0053, como TopAppBarScroll en ADR-0024): el scaffold sigue universal
// y dibuja su grilla con este componente, que solo suma el contexto de usePaneScaffold(). Nada de lo que
// se ve depende de esto: la grilla, los paneles y la variable --mk-pane-scaffold-panes son CSS, también
// en el HTML del servidor.
//
// El estado se lee del CSS, sin repetir los cortes de 840 y 1200: el número, de --mk-pane-scaffold-panes
// en la grilla; qué paneles se ven, de la `visibility` calculada de cada `Pane` hijo directo (la que
// deciden las container queries). Se vuelve a leer cuando cambia el ancho del scaffold (ResizeObserver),
// cuando cambian `pane` o `variant` (atributos de la raíz), cuando entra o sale un panel (hijos de la grilla)
// o cuando un panel cambia de nombre. Los observadores existen solo mientras algún componente usa el hook:
// sin él, la parte cliente no mide nada.
//
// El contexto también lleva el panel actual (`pane`, con su valor por defecto) y `mainLandmark`, que lee la
// parte cliente de cada `Pane` (PaneElement) para ponerse `role="main"` (ADR-0057). Son props, no medidas:
// valen igual en el servidor y en el cliente, así que el rol ya sale en el HTML del servidor.

import { createContext, use, useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { mkError } from '../../internal/diagnostics.ts'
import type { PaneName } from './PaneScaffold.tsx'

/** What `usePaneScaffold()` returns once measured: how many panes show, and whether a given one does. */
export interface PaneScaffoldState {
  /** How many panes the scaffold shows: `1`, `2` or `3` (the same as `--mk-pane-scaffold-panes`). */
  panes: 1 | 2 | 3
  /** Whether the pane with this name is on screen. `false` for a pane the scaffold does not have. */
  isShown(name: PaneName): boolean
}

const NAMES: readonly PaneName[] = ['list', 'detail', 'extra', 'main', 'supporting']

// Un almacén por scaffold, para useSyncExternalStore. La instantánea guardada solo cambia de identidad
// cuando cambia lo que dice (el número o los paneles que se ven).
class PaneScaffoldStore {
  grid: HTMLElement | null = null
  private snapshot: PaneScaffoldState | null = null
  private key = ''
  private listeners = new Set<() => void>()
  private stop: (() => void) | undefined

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    if (this.listeners.size === 1) this.start()
    // Mide al suscribirse el primero (o si el anterior todavía no había podido medir).
    this.refresh()
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0) {
        this.stop?.()
        this.stop = undefined
      }
    }
  }

  getSnapshot = () => this.snapshot

  private start() {
    const grid = this.grid
    const root = grid?.parentElement
    if (!grid || !root) return
    const refresh = () => this.refresh()
    const resize = new ResizeObserver(refresh)
    resize.observe(root)
    // `pane` y `variant` son atributos de la raíz; un panel que entra o sale, un hijo de la grilla (sin
    // `subtree`: lo de adentro de los paneles no importa); el nombre de un panel, su `data-pane` (con
    // `subtree` solo para ese atributo; un scaffold anidado puede despertar al de afuera, que vuelve a leer
    // y no cambia).
    const attributes = new MutationObserver(refresh)
    attributes.observe(root, { attributes: true, attributeFilter: ['data-current', 'data-variant'] })
    const children = new MutationObserver(refresh)
    children.observe(grid, { childList: true })
    const names = new MutationObserver(refresh)
    names.observe(grid, { subtree: true, attributes: true, attributeFilter: ['data-pane'] })
    this.stop = () => {
      resize.disconnect()
      attributes.disconnect()
      children.disconnect()
      names.disconnect()
    }
  }

  refresh() {
    const grid = this.grid
    if (!grid?.isConnected) return
    const count = Number.parseInt(getComputedStyle(grid).getPropertyValue('--mk-pane-scaffold-panes'), 10)
    const panes: 1 | 2 | 3 = count === 2 || count === 3 ? count : 1
    const shown = NAMES.filter((name) => {
      const pane = grid.querySelector(`:scope > .mk-pane[data-pane='${name}']`)
      return pane !== null && getComputedStyle(pane).visibility === 'visible'
    })
    const key = `${panes}:${shown.join(',')}`
    if (key === this.key) return
    this.key = key
    this.snapshot = { panes, isShown: (name) => shown.includes(name) }
    for (const listener of this.listeners) listener()
  }
}

interface PaneScaffoldContextValue {
  store: PaneScaffoldStore
  // El panel actual del scaffold (la prop `pane`, ya con su valor por defecto).
  pane: PaneName
  // Si el panel actual se pone role="main" (la prop `mainLandmark` del scaffold).
  mainLandmark: boolean
}

const PaneScaffoldContext = createContext<PaneScaffoldContextValue | null>(null)

// En el servidor y durante la hidratación no se sabe: null, igual en los dos lados.
const serverSnapshot = () => null

/**
 * The state of the `PaneScaffold` that contains the component: `{ panes, isShown(name) }`, read from the
 * scaffold's CSS, or `null` on the server, during hydration and before the first measure. For app logic
 * that depends on what is on screen, like Compose's `PaneAdaptedValue`: whether a list row is `current`
 * (only while its detail shows), whether to show a button. For styles, read `--mk-pane-scaffold-panes`
 * with a style query instead (`@container style(--mk-pane-scaffold-panes: 1) { … }`): it also works in the
 * server HTML.
 *
 * ```tsx
 * function MessageRow({ id, openId }: { id: string; openId: string }) {
 *   const scaffold = usePaneScaffold()
 *   const detailShown = scaffold?.isShown('detail') ?? false
 *   return (
 *     <ListItem>
 *       <ListItemHeadline>
 *         <ListItemAction href={`/inbox/${id}`} current={detailShown && id === openId}>…</ListItemAction>
 *       </ListItemHeadline>
 *     </ListItem>
 *   )
 * }
 * ```
 *
 * It follows the scaffold's own width (it updates when the scaffold resizes) and its `pane`, with the same
 * rules as the layout: the number and the shown panes come from the CSS, not from breakpoints repeated in
 * JavaScript. Use it in any descendant of a `PaneScaffold`; outside one it throws
 * (`MK_PART_OUTSIDE_PARENT`). Inside a nested scaffold, it reads the nearest one.
 */
export function usePaneScaffold(): PaneScaffoldState | null {
  const store = use(PaneScaffoldContext)?.store
  if (!store) {
    throw mkError(
      'MK_PART_OUTSIDE_PARENT',
      {
        component: 'usePaneScaffold',
        problem: 'was called outside a <PaneScaffold>; it reads the scaffold state from context',
        fix: 'call it in a component rendered inside <PaneScaffold>…</PaneScaffold> (any descendant, for example inside a <Pane>)',
      },
      { parent: 'PaneScaffold' },
    )
  }
  return useSyncExternalStore(store.subscribe, store.getSnapshot, serverSnapshot)
}

// Lo que lee la parte cliente de `Pane` (no se exporta desde el índice): el panel actual y `mainLandmark` del
// scaffold más cercano, o null fuera de un scaffold (un `Pane` suelto no se pone rol).
export function usePaneScaffoldLandmark(): { pane: PaneName; mainLandmark: boolean } | null {
  return use(PaneScaffoldContext)
}

// La grilla del PaneScaffold con el contexto (no se exporta desde el índice).
export function PaneScaffoldGrid({ pane, mainLandmark, children }: { pane: PaneName; mainLandmark: boolean; children?: ReactNode }) {
  const [store] = useState(() => new PaneScaffoldStore())
  // Mismo objeto mientras no cambien `pane` ni `mainLandmark`: un render del scaffold por otra causa no
  // vuelve a renderizar a quienes leen el contexto.
  const value = useMemo(() => ({ store, pane, mainLandmark }), [store, pane, mainLandmark])
  // La ref se asigna antes de los efectos, así que el almacén ya tiene la grilla cuando los hijos se suscriben.
  const setGrid = useCallback(
    (el: HTMLDivElement | null) => {
      store.grid = el
    },
    [store],
  )
  return (
    <div ref={setGrid} className="mk-pane-scaffold-grid">
      <PaneScaffoldContext value={value}>{children}</PaneScaffoldContext>
    </div>
  )
}
