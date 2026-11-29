'use client'
// Parte de Toolbar (ADR-0027) que ubica una Toolbar floating con su FAB acompañante, como las
// variantes con `floatingActionButton` de `HorizontalFloatingToolbar` y `VerticalFloatingToolbar` de
// Compose (FloatingToolbar.kt): las dos piezas en fila (o en columna, con la vertical) a 8 de
// distancia (`FloatingToolbarFabTokens.BetweenSpace`), centradas en el otro eje, con la posición, el
// margen y las zonas seguras que la barra tendría sola. El FAB va donde se lo escriba: después de la
// barra, al final (lo que Compose hace por defecto), o antes, al principio.
//
// Es cliente (excepción al ADR-0003) por el estado `expanded` (controlado o no, como el resto de la
// librería): contraída, la barra se encoge hacia el FAB y el FAB crece de 56 a 80 (`FabSizeRange`),
// con FastSpatial (`FloatingToolbarDefaults.animationSpec`). La barra lee el estado por contexto y
// queda inerte mientras está contraída (sin paradas de Tab ni lectura); el FAB sigue accesible.
//
// El FAB no es parte de la barra: es su propia parada de Tab, como en Compose, que lo deja fuera de
// la fila. Con `scrollBehavior="exit-always"` en la Toolbar se esconde el conjunto (lo que Compose
// recomienda para la barra centrada); con `"collapse"`, se contrae al bajar y se expande al subir (lo
// que recomienda para la barra a un costado).
//
// Docked con FAB: no existe. Ni el kit (configuraciones Docked y Floating, sin FAB en la docked) ni
// `FlexibleBottomAppBar` de Compose (AppBar.kt, sin parámetro de FAB; el `BottomAppBar` con
// `floatingActionButton` es el Bottom app bar que la docked reemplaza) lo definen. Para una barra con
// FAB, usar la floating dentro de ToolbarLayout; si hace falta la docked, el FAB va suelto, encima de
// ella, como sobre una NavigationBar.

import { createContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'

/**
 * Why the layout asked to expand or collapse (`onExpandedChange(expanded, reason)`): `scroll`
 * (`scrollBehavior="collapse"` on the Toolbar) or `focus` (keyboard focus reaching the FAB while
 * collapsed; the same `focus` as `BottomSheetStateChangeReason` and `TooltipOpenChangeReason`).
 */
export type ToolbarLayoutExpandedChangeReason = 'scroll' | 'focus'

export interface ToolbarLayoutContextValue {
  expanded: boolean
  requestExpanded: (expanded: boolean, reason: ToolbarLayoutExpandedChangeReason) => void
}

// Estado del ToolbarLayout para la Toolbar de adentro (no se exporta desde el índice).
export const ToolbarLayoutContext = createContext<ToolbarLayoutContextValue | null>(null)

export interface ToolbarLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** A floating `Toolbar` and a `Fab` (size `sm`, 56, as in Compose with the toolbar expanded). */
  children?: ReactNode
  /** Toolbar expanded (controlled). When collapsed, only the FAB shows. */
  expanded?: boolean | undefined
  /** Toolbar initially expanded (uncontrolled). Defaults to `true`. */
  defaultExpanded?: boolean | undefined
  /**
   * Called when scrolling (`scrollBehavior="collapse"` on the Toolbar) or keyboard focus reaching
   * the FAB while the toolbar is collapsed requests the other state.
   */
  onExpandedChange?: ((expanded: boolean, reason: ToolbarLayoutExpandedChangeReason) => void) | undefined
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A floating Toolbar with a FAB next to it. It goes where the toolbar alone would go: the last child
 * of the scrolling container (horizontal) or the first (vertical).
 *
 * ```tsx
 * <ToolbarLayout>
 *   <Toolbar label="Editing" scrollBehavior="collapse">…</Toolbar>
 *   <Fab label="New" color="secondary-container"><AddIcon /></Fab>
 * </ToolbarLayout>
 * ```
 *
 * With the toolbar collapsed, keyboard focus reaching the FAB expands it again (so the toolbar's
 * buttons are one Shift+Tab away). When controlled (`expanded`), that is a request:
 * `onExpandedChange(true, 'focus')`. If the app doesn't accept it, the toolbar stays collapsed and
 * inert and its buttons are out of keyboard reach; development builds warn in the console
 * (`MK_TOOLBAR_EXPAND_IGNORED`, once per ToolbarLayout; docs/diagnostics.md).
 */
export function ToolbarLayout(props: ToolbarLayoutProps) {
  const { className, children, expanded: expandedProp, defaultExpanded = true, onExpandedChange, onFocus, ...rest } = props
  const [uncontrolled, setUncontrolled] = useState(defaultExpanded)
  const controlled = expandedProp !== undefined
  const expanded = controlled ? expandedProp : uncontrolled

  const requestExpanded = useCallback(
    (next: boolean, reason: ToolbarLayoutExpandedChangeReason) => {
      if (next === expanded) return
      if (!controlled) setUncontrolled(next)
      onExpandedChange?.(next, reason)
    },
    [expanded, controlled, onExpandedChange],
  )
  const context = useMemo(() => ({ expanded, requestExpanded }), [expanded, requestExpanded])

  // Aviso en desarrollo: el pedido de expandir por el foco quedó sin respuesta (controlado). Se mira
  // después de que React aplique lo que la app haga en onExpandedChange (un turno después del evento).
  const latestExpanded = useRef(expanded)
  useLayoutEffect(() => {
    latestExpanded.current = expanded
  })
  // Clave de la deduplicación de mkWarn: una vez por ToolbarLayout montado.
  const instance = useRef({}).current
  const warnTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(warnTimer.current), [])

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    if (!expanded && event.target.matches(':focus-visible')) {
      requestExpanded(true, 'focus')
      if (controlled && isDevelopment()) {
        clearTimeout(warnTimer.current)
        warnTimer.current = setTimeout(() => {
          if (latestExpanded.current) return
          mkWarn(
            'MK_TOOLBAR_EXPAND_IGNORED',
            {
              component: 'ToolbarLayout',
              problem:
                "keyboard focus reached the FAB and requested expanding the toolbar (onExpandedChange(true, 'focus')), but `expanded` is still false: the collapsed toolbar is inert and its buttons cannot be reached with the keyboard",
              fix: "accept the request by updating `expanded` in onExpandedChange (onExpandedChange={(next) => setExpanded(next)}), at least for reason 'focus'",
            },
            { expanded: false, reason: 'focus' },
            { once: instance },
          )
        }, 0)
      }
    }
  }

  return (
    <ToolbarLayoutContext value={context}>
      <div
        {...rest}
        data-collapsed={expanded ? undefined : ''}
        className={cx('mk-toolbar-layout', className)}
        onFocus={handleFocus}
      >
        {children}
      </div>
    </ToolbarLayoutContext>
  )
}
