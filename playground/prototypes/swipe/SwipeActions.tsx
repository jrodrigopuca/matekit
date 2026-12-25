// Prototipo del ADR-0061, no exportado: las acciones que aparecen al deslizar un ListItem.
import { Children, useEffect, useRef, type ReactNode } from 'react'
import { computeTarget, DRAG_SLOP, POSITIONAL_THRESHOLD, VELOCITY_THRESHOLD, VelocityTracker } from '../../../src/internal/anchored-drag.ts'

const CLOSE_OTHERS = 'proto-swipe-close'

export function SwipeActions({ children, fullSwipe = true, onLog }: { children: ReactNode; fullSwipe?: boolean; onLog?: (line: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const count = Children.toArray(children).length
  // El último valor de cada uno, para que el efecto no se rehaga a mitad de un gesto.
  const latest = useRef({ fullSwipe, onLog, count })
  useEffect(() => {
    latest.current = { fullSwipe, onLog, count }
  })

  useEffect(() => {
    const actions = ref.current!
    const row = actions.parentElement!
    const abort = new AbortController()
    const on = { signal: abort.signal }
    const log = (line: string) => latest.current.onLog?.(line)
    const reveal = () => (latest.current.count === 1 ? 54 : latest.current.count * 50)
    // Seguir: la mitad de la fila, y siempre bien después de los botones.
    const full = () => (latest.current.fullSwipe ? Math.max(reveal() + POSITIONAL_THRESHOLD, row.offsetWidth / 2) : Infinity)
    let drag: { id: number; x: number; y: number; base: number; offset: number; active: boolean; edge: number; tracker: VelocityTracker } | null = null
    let open = false
    let swallowClick = false
    let committing = false

    const settle = (next: boolean) => {
      open = next
      actions.inert = !next
      row.removeAttribute('data-swiping')
      row.removeAttribute('data-swipe-armed')
      row.style.setProperty('--_swipe', `${next ? reveal() : 0}px`)
    }
    const commit = () => {
      committing = true
      row.removeAttribute('data-swiping')
      row.style.setProperty('--_swipe', `${row.offsetWidth}px`)
      setTimeout(() => {
        if (abort.signal.aborted) return
        actions.inert = false
        ;(actions.lastElementChild as HTMLElement | null)?.click()
        committing = false
        // Si la app no sacó la fila (por ejemplo, "marcar como leído"), vuelve a su lugar.
        requestAnimationFrame(() => row.isConnected && settle(false))
      }, 220)
    }

    row.addEventListener('pointerdown', (e) => {
      swallowClick = false
      if (!e.isPrimary || e.pointerType === 'mouse' || committing || actions.contains(e.target as Node)) return
      const tracker = new VelocityTracker()
      tracker.add(performance.now(), 0)
      const rtl = getComputedStyle(row).direction === 'rtl'
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, base: open ? reveal() : 0, offset: 0, active: false, edge: Math.round(rtl ? e.clientX : innerWidth - e.clientX), tracker }
    }, on)
    row.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return
      const sign = getComputedStyle(row).direction === 'rtl' ? 1 : -1
      const dx = (e.clientX - drag.x) * sign
      if (!drag.active) {
        const dy = Math.abs(e.clientY - drag.y)
        if (Math.max(Math.abs(dx), dy) < DRAG_SLOP) return
        if (dy >= Math.abs(dx) || (dx < 0 && !open)) {
          drag = null
          return
        }
        drag.active = true
        row.setPointerCapture(e.pointerId)
        row.setAttribute('data-swiping', '')
        document.dispatchEvent(new CustomEvent(CLOSE_OTHERS, { detail: row }))
      }
      drag.offset = Math.min(row.offsetWidth, Math.max(0, drag.base + dx))
      drag.tracker.add(performance.now(), drag.offset)
      row.style.setProperty('--_swipe', `${drag.offset}px`)
      row.toggleAttribute('data-swipe-armed', drag.offset >= full())
    }, on)
    row.addEventListener('pointerup', (e) => {
      const d = drag
      drag = null
      if (!d || d.id !== e.pointerId) return
      if (!d.active) {
        // Un toque en la fila abierta la cierra, sin abrir el enlace.
        if (open) {
          swallowClick = true
          settle(false)
          log('toque en la fila abierta → se cierra')
        }
        return
      }
      swallowClick = true
      const v = d.tracker.velocity(performance.now())
      // Ejecutar depende de dónde se suelta, no de la velocidad: un gesto rápido y corto solo revela.
      const target = d.offset >= full() && v > -VELOCITY_THRESHOLD ? 'acción' : computeTarget([['cerrada', 0], ['abierta', reveal()]], d.offset, v)
      log(`desde ${d.edge} px del borde · ${Math.round(d.offset)} px · ${Math.round(v)} px/s → ${target}`)
      if (target === 'acción') commit()
      else settle(target === 'abierta')
    }, on)
    row.addEventListener('pointercancel', () => {
      if (drag?.active) {
        log(`desde ${drag.edge} px del borde · CANCELADO por el navegador a los ${Math.round(drag.offset)} px`)
        settle(open)
      }
      drag = null
    }, on)
    row.addEventListener('click', (e) => {
      if (actions.contains(e.target as Node)) {
        if (!committing) settle(false)
      } else if (swallowClick && e.detail !== 0) {
        e.preventDefault()
        e.stopPropagation()
      }
      swallowClick = false
    }, { ...on, capture: true })

    const close = () => open && settle(false)
    document.addEventListener(CLOSE_OTHERS, (e) => (e as CustomEvent).detail !== row && close(), on)
    // Tocar otra fila de la lista solo cierra la abierta: el toque no llega a su enlace (prueba en Android del
    // 2026-12-25). Fuera de la lista, el toque hace lo suyo.
    let swallowOutside = false
    document.addEventListener('pointerdown', (e) => {
      swallowOutside = open && !row.contains(e.target as Node) && row.parentElement!.contains(e.target as Node)
      if (!row.contains(e.target as Node)) close()
    }, { ...on, capture: true })
    document.addEventListener('click', (e) => {
      // `detail` 0 es Enter o un click() por código: nunca se descarta.
      if (swallowOutside && e.detail !== 0) {
        e.preventDefault()
        e.stopPropagation()
      }
      swallowOutside = false
    }, { ...on, capture: true })
    document.addEventListener('scroll', close, { ...on, capture: true, passive: true })
    document.addEventListener('keydown', (e) => e.key === 'Escape' && close(), on)
    return () => abort.abort()
  }, [])

  return (
    <div className="swipe-actions" ref={ref} inert>
      {children}
    </div>
  )
}
