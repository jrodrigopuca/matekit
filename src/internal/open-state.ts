// Módulo interno (no se exporta desde src/index.ts): un hook, así que solo lo usan componentes
// cliente.
//
// Estado abierto controlado o no, con el motivo de cada cambio (ADR-0034): la forma de los componentes
// que se abren solos porque tienen un disparador propio, `open`/`defaultOpen`/`onOpenChange(open,
// reason)`: Menu, Tooltip, RichTooltip, Select, y con el Menu el SplitButton y el FabMenu. Las superficies que
// abre la app (Dialog, los sheets, ModalNavigationRail) no lo usan: piden cerrar con `onClose(reason)`.
// Era el useOpenState del Tooltip (ADR-0021); el Menu tenía una copia sin el motivo.

import { useCallback, useRef, useState } from 'react'

export interface OpenStateOptions<R extends string> {
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean, reason: R) => void) | undefined
}

/**
 * `isOpen` es lo que se muestra. `setOpen(next, reason)` es estable: sin controlar, aplica el cambio;
 * controlado, solo avisa (si el padre no cambia `open`, nada cambia). No avisa si `next` es el estado
 * actual, y lo anota enseguida: dos pedidos seguidos en el mismo evento no avisan dos veces.
 */
export function useOpenState<R extends string>({ open, defaultOpen = false, onOpenChange }: OpenStateOptions<R>) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  const controlled = open !== undefined
  const isOpen = controlled ? open : uncontrolled
  const latest = useRef({ isOpen, controlled, onOpenChange })
  latest.current = { isOpen, controlled, onOpenChange }
  const setOpen = useCallback((next: boolean, reason: R) => {
    const { isOpen: current, controlled: isControlled, onOpenChange: notify } = latest.current
    if (next === current) return
    if (!isControlled) setUncontrolled(next)
    const pending = { ...latest.current, isOpen: next }
    latest.current = pending
    // Controlado, el padre puede vetar el cambio sin volver a dibujar: al terminar la tarea, si
    // ningún render reemplazó la copia, vuelve al valor de `open`, así el pedido se puede repetir
    // (un Escape vetado en un Menu avisa también el segundo).
    if (isControlled) {
      queueMicrotask(() => {
        if (latest.current === pending) latest.current = { ...pending, isOpen: current }
      })
    }
    notify?.(next, reason)
  }, [])
  const isOpenNow = useCallback(() => latest.current.isOpen, [])
  return { isOpen, setOpen, isOpenNow }
}
