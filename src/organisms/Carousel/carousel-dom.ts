// Ayudas de DOM del carrusel, sin React, para CarouselScroll y los botones (ADR-0051). No se
// exporta desde el paquete.
//
// La fila (`.mk-carousel-track`) se desplaza en horizontal; cada ítem (`.mk-carousel-item`) es un
// elemento quieto (las máscaras y el corrimiento van en su superficie, nunca en el ítem: un elemento
// con `scroll-snap-align` transformado ajusta distinto en cada motor, docs/motores.md). Así la caja
// del ítem es su lugar de diseño y el destino de cada ítem sale de medirla.

export const TRACK = '.mk-carousel-track'
export const ITEM = '.mk-carousel-item'

export function trackOf(root: Element): HTMLElement | null {
  return root.querySelector<HTMLElement>(`:scope > ${TRACK}`)
}

export function itemsOf(track: HTMLElement): HTMLElement[] {
  return [...track.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el.matches(ITEM))
}

export const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl'

// Desplazamiento desde el inicio, siempre positivo (en RTL `scrollLeft` es negativo).
export const logicalScroll = (track: HTMLElement) => Math.abs(track.scrollLeft)

export function maxLogicalScroll(track: HTMLElement): number {
  return Math.max(0, track.scrollWidth - track.clientWidth)
}

// El desplazamiento (desde el inicio, positivo) que deja al ítem en su lugar de ajuste: su borde
// de inicio contra el `scroll-padding` de la fila, menos su `scroll-margin-inline-start` (lo que
// pone CarouselScroll para cada ítem, de Compose). Acotado al recorrido.
export function itemTarget(track: HTMLElement, item: HTMLElement): number {
  const rtl = isRtl(track)
  const trackRect = track.getBoundingClientRect()
  const itemRect = item.getBoundingClientRect()
  const trackStyle = getComputedStyle(track)
  const padding = Number.parseFloat(trackStyle.scrollPaddingInlineStart) || 0
  const border = Number.parseFloat(rtl ? trackStyle.borderRightWidth : trackStyle.borderLeftWidth) || 0
  const margin = Number.parseFloat(getComputedStyle(item).scrollMarginInlineStart) || 0
  const fromStart = rtl ? trackRect.right - border - itemRect.right : itemRect.left - trackRect.left - border
  return Math.min(maxLogicalScroll(track), Math.max(0, logicalScroll(track) + fromStart - padding - margin))
}

// El ítem cuyo lugar de ajuste está más cerca del desplazamiento actual.
export function nearestItemIndex(track: HTMLElement, items = itemsOf(track)): number {
  const now = logicalScroll(track)
  let best = 0
  let distance = Infinity
  items.forEach((item, i) => {
    const d = Math.abs(itemTarget(track, item) - now)
    if (d < distance - 0.5) {
      distance = d
      best = i
    }
  })
  return best
}

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Lleva la fila al desplazamiento `logical` (desde el inicio); suave salvo con movimiento reducido.
export function scrollTrackTo(track: HTMLElement, logical: number, smooth = true) {
  const left = isRtl(track) ? -logical : logical
  track.scrollTo({ left, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'instant' })
}

// Al principio y al final del recorrido (con medio píxel de tolerancia, por los subpíxeles).
export function atEdges(track: HTMLElement): { start: boolean; end: boolean } {
  const now = logicalScroll(track)
  return { start: now <= 0.5, end: now >= maxLogicalScroll(track) - 0.5 }
}

// El ítem al que lleva "siguiente" (`dir` 1) o "anterior" (-1): el vecino del más cercano; si la fila
// está entre dos ajustes (uncontained, o a mitad de un desplazamiento), el primero en esa dirección.
export function stepTarget(track: HTMLElement, dir: 1 | -1): number | null {
  const items = itemsOf(track)
  if (items.length === 0) return null
  const now = logicalScroll(track)
  const targets = items.map((item) => itemTarget(track, item))
  if (dir > 0) {
    const next = targets.find((t) => t > now + 1)
    return next ?? null
  }
  const prev = targets.findLast((t) => t < now - 1)
  return prev ?? null
}
