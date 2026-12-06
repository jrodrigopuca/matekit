'use client'
// Parte cliente de Carousel (ADR-0051): el carrusel es universal y dibuja esta parte como hija (un
// `<span hidden>`, sin caja ni semántica), así que el JavaScript queda aislado acá. Nada de esto hace
// falta para que el carrusel se vea y se use sin JavaScript (una fila que se desplaza y ajusta):
//
// 1. Máscaras por keylines (multi-browse, hero y hero centrado; uncontained no las lleva): con un
//    ResizeObserver mide el ancho útil de la fila,
//    calcula los keylines con el port de Compose (src/internal/carousel-keylines.ts), pone el ancho
//    del ítem grande (`--_item-size`) y el `scroll-margin-inline-start` de cada ítem (su lugar de
//    ajuste), y anima la superficie de cada ítem con keyframes calculados para él sobre un
//    `ScrollTimeline` de la fila: el motor la anima con el desplazamiento, sin trabajo por cuadro.
//    Sin `ScrollTimeline` queda la fila sin máscaras.
// 2. Foco itinerante: una parada de Tab en el carrusel (las paradas de Tab de los demás ítems van a
//    -1), flechas izquierda y derecha (invertidas en RTL), Inicio y Fin, y el foco de teclado que
//    entra a un ítem lo lleva a su lugar de ajuste (el navegador solo desplaza si la caja asoma por el
//    borde, y un ítem entero en el diseño puede verse chico).
// 3. Arrastre con el mouse (el dedo y el lápiz desplazan solos): captura del puntero pasados 4 px,
//    sin ajuste mientras dura, y al soltar el ítem más cercano o, si se lanzó, el siguiente en esa
//    dirección; cancela el clic que sigue y el arrastre nativo de imágenes y enlaces.
// 4. Avisos en desarrollo: carrusel sin nombre y CarouselItem fuera de la fila.

import { useEffect, useLayoutEffect, useRef } from 'react'
import { VELOCITY_THRESHOLD, VelocityTracker } from '../../internal/anchored-drag.ts'
import { hasAccessibleName } from '../../internal/accessible-name.ts'
import {
  createStrategy,
  heroKeylines,
  itemState,
  keyframeOffsets,
  maxScrollOffset,
  multiBrowseKeylines,
  snapOffset,
  type ItemState,
  type Strategy,
} from '../../internal/carousel-keylines.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import type { CarouselLayout } from './Carousel.tsx'
import {
  ITEM,
  isRtl,
  itemsOf,
  itemTarget,
  maxLogicalScroll,
  nearestItemIndex,
  scrollTrackTo,
  stepTarget,
  trackOf,
} from './carousel-dom.ts'

interface CarouselScrollProps {
  layout: CarouselLayout
  itemSize: number
  minSmallItemSize: number
  maxSmallItemSize: number
  itemCount: number
}

// Distancia del puntero antes de tomar el arrastre (menos que el DRAG_SLOP de los sheets: acá no hay
// otro gesto con el que confundirlo, y un clic con temblor no llega a 4 px).
const DRAG_START_PX = 4
// Si el desplazamiento propio no manda `scrollend` (no debería: existe en los tres motores), se da por
// terminado tras esta espera.
const SETTLE_FALLBACK_MS = 600
// Tolerancia al quitar keyframes que caen sobre la recta de sus vecinos.
const KEYFRAME_TOLERANCE_PX = 0.05

const FOCUSABLE =
  'a[href], area[href], button, input, select, textarea, iframe, summary, [contenteditable=""], [contenteditable="true"], [tabindex]'

// Keyframes que hacen falta: saca los puntos que la interpolación lineal entre sus vecinos ya da.
function simplify(xs: number[], state: (x: number) => ItemState): number[] {
  if (xs.length <= 2) return xs
  const kept = [xs[0]!]
  for (let i = 1; i < xs.length - 1; i++) {
    const a = kept[kept.length - 1]!
    const b = xs[i + 1]!
    const x = xs[i]!
    const sa = state(a), sb = state(b), sx = state(x)
    const t = (x - a) / (b - a)
    const off = (p: keyof ItemState) => Math.abs(sa[p] + (sb[p] - sa[p]) * t - sx[p])
    if (off('translate') > KEYFRAME_TOLERANCE_PX || off('inset') > KEYFRAME_TOLERANCE_PX) kept.push(x)
  }
  kept.push(xs[xs.length - 1]!)
  return kept
}

function frame(s: Strategy, st: ItemState, sign: number, radius: string): Record<string, string> {
  const range = s.itemSize - s.minItemSize
  const focus = range > 0 ? Math.min(1, Math.max(0, (st.size - s.minItemSize) / range)) : 1
  return {
    translate: `${sign * st.translate}px`,
    clipPath: `inset(0 ${st.inset}px round ${radius})`,
    '--mk-carousel-item-focus': String(focus),
    '--_carousel-mask-start': `${st.inset}px`,
  }
}

const STATIC_PROPS = ['translate', 'clip-path', '--mk-carousel-item-focus', '--_carousel-mask-start']

export function CarouselScroll({ layout, itemSize, minSmallItemSize, maxSmallItemSize, itemCount }: CarouselScrollProps) {
  const ref = useRef<HTMLSpanElement>(null)

  // 1. Máscaras: antes de pintar, así el primer cuadro del cliente ya las tiene.
  useLayoutEffect(() => {
    const root = ref.current?.parentElement
    const track = root && trackOf(root)
    if (!root || !track) return
    let animations: Animation[] = []
    let lastWidth = -1

    const clear = () => {
      for (const a of animations) a.cancel()
      animations = []
      for (const item of itemsOf(track)) {
        item.style.removeProperty('scroll-margin-inline-start')
        const surface = item.firstElementChild
        if (surface instanceof HTMLElement) for (const p of STATIC_PROPS) surface.style.removeProperty(p)
      }
      root.style.removeProperty('--_item-size')
      delete root.dataset['masks']
    }

    const apply = () => {
      clear()
      const items = itemsOf(track)
      const n = items.length
      if (layout === 'uncontained' || n === 0) return
      const style = getComputedStyle(track)
      const padStart = Number.parseFloat(style.paddingInlineStart) || 0
      const padEnd = Number.parseFloat(style.paddingInlineEnd) || 0
      const gap = Number.parseFloat(style.columnGap) || 0
      const available = track.clientWidth - padStart - padEnd
      const input = { availableSpace: available, itemSpacing: gap, itemCount: n, preferredItemSize: itemSize, minSmallItemSize, maxSmallItemSize }
      // Hero y hero centrado son el mismo algoritmo (Compose: `heroKeylineList` con `isCentered`); el
      // centrado pasa a alinear al inicio con menos de 3 ítems.
      const keylines =
        layout === 'multi-browse' ? multiBrowseKeylines(input) : heroKeylines({ ...input, centered: layout === 'center-aligned-hero' })
      const s = createStrategy(keylines, available, gap)
      if (!s.valid) return
      root.style.setProperty('--_item-size', `${s.itemSize}px`)
      items.forEach((item, i) => item.style.setProperty('scroll-margin-inline-start', `${snapOffset(s, i, n)}px`))
      if (typeof ScrollTimeline !== 'function') return
      const sign = isRtl(track) ? -1 : 1
      const max = maxScrollOffset(s, n)
      const timeline = max > 0 ? new ScrollTimeline({ source: track, axis: 'inline' }) : null
      items.forEach((item, i) => {
        const surface = item.firstElementChild
        if (!(surface instanceof HTMLElement)) return
        const radius = getComputedStyle(surface).borderTopLeftRadius || '0px'
        const state = (x: number) => itemState(s, i, x, n)
        if (!timeline) {
          // Todo entra: sin recorrido no hay línea de tiempo, el estado es el del principio.
          for (const [p, v] of Object.entries(frame(s, state(0), sign, radius))) surface.style.setProperty(p === 'clipPath' ? 'clip-path' : p, v)
          return
        }
        const xs = simplify(keyframeOffsets(s, i, n), state)
        const keyframes = xs.map((x) => ({ offset: x / max, ...frame(s, state(x), sign, radius) }))
        animations.push(surface.animate(keyframes, { timeline, fill: 'both', easing: 'linear' }))
      })
      root.dataset['masks'] = ''
    }

    apply()
    lastWidth = track.clientWidth
    const resize = new ResizeObserver(() => {
      if (track.clientWidth === lastWidth) return
      lastWidth = track.clientWidth
      apply()
    })
    resize.observe(track)
    // El signo del corrimiento depende de la dirección: si la página la cambia (un selector de idioma,
    // la apariencia del sitio), se recalcula. Un `dir` cambiado en otro ancestor no se ve.
    let rtl = isRtl(track)
    const direction = new MutationObserver(() => {
      if (isRtl(track) === rtl) return
      rtl = isRtl(track)
      apply()
    })
    direction.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
    return () => {
      resize.disconnect()
      direction.disconnect()
      clear()
    }
  }, [layout, itemSize, minSmallItemSize, maxSmallItemSize, itemCount])

  // 1b. Si hay algo que desplazar (M47, actualización del ADR-0051): `data-scrollable` en la raíz cuando la fila tiene
  // recorrido, y `data-measured` (interno) una vez medido, para que el CSS oculte las flechas solo cuando el cliente
  // sabe que todo entra (en el HTML del servidor no se sabe y se ven). Va después de las máscaras, que fijan el ancho de
  // los ítems. Si una flecha con el foco deja de hacer falta, el foco pasa a la parada de Tab de la fila.
  useLayoutEffect(() => {
    const root = ref.current?.parentElement
    const track = root && trackOf(root)
    if (!root || !track) return
    const update = () => {
      // 1 px de tolerancia: un ancho fraccionario deja `scrollWidth` 1 por encima de `clientWidth` sin recorrido real.
      const scrollable = maxLogicalScroll(track) > 1
      const wasScrollable = root.hasAttribute('data-scrollable')
      if (scrollable) root.dataset['scrollable'] = ''
      else delete root.dataset['scrollable']
      root.dataset['measured'] = ''
      const active = document.activeElement
      if (!scrollable && wasScrollable && active instanceof HTMLElement && active.matches('.mk-carousel-button') && root.contains(active)) {
        const stop = [...track.querySelectorAll<HTMLElement>('a[href], button, [tabindex]')].find((el) => el.tabIndex >= 0)
        stop?.focus()
      }
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(track)
    for (const item of itemsOf(track)) resize.observe(item)
    return () => {
      resize.disconnect()
      delete root.dataset['scrollable']
      delete root.dataset['measured']
    }
  }, [layout, itemSize, minSmallItemSize, maxSmallItemSize, itemCount])

  // 2 a 4. Foco, teclado, arrastre y avisos.
  useEffect(() => {
    const root = ref.current?.parentElement
    const track = root && trackOf(root)
    if (!root || !track) return
    const unnamedKey = {}
    const misplacedKey = {}

    if (!hasAccessibleName(root)) {
      mkWarn(
        'MK_REGION_UNNAMED',
        {
          component: 'Carousel',
          problem: 'has no accessible name, so screen readers announce just "carousel" with nothing to tell it apart',
          fix: 'pass aria-labelledby with the id of a visible heading (<h2 id="featured">Featured</h2>), or label="Featured"; leave the word "carousel" out of the name',
        },
        undefined,
        { once: unnamedKey },
      )
    }
    const misplaced = [...root.querySelectorAll(ITEM)].filter((el) => el.parentElement !== track)
    if (misplaced.length > 0) {
      mkWarn(
        'MK_PART_MISPLACED',
        {
          component: 'CarouselItem',
          problem: 'was rendered outside the carousel row (inside another component), so it does not scroll, snap or get a name',
          fix: 'pass the CarouselItem elements as direct children of Carousel (an array from map or a fragment is fine), and put your own component inside each CarouselItem',
        },
        { container: 'Carousel', count: misplaced.length },
        { once: misplacedKey },
      )
    }

    // --- Foco itinerante ---
    const original = new WeakMap<HTMLElement, string | null>()
    const originalTabIndex = (el: HTMLElement) => {
      if (!original.has(el)) original.set(el, el.getAttribute('tabindex'))
      return original.get(el) ?? null
    }
    const tabbables = (item: HTMLElement) =>
      [...item.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => originalTabIndex(el) !== '-1' && !el.matches(':disabled') && !el.closest('[inert]'),
      )
    let current = -1

    const updateStops = () => {
      const items = itemsOf(track)
      const withStops = items.map((item) => tabbables(item).length > 0)
      if (!withStops.some(Boolean)) {
        // Sin acciones en los ítems: la fila es la parada de Tab y las flechas la desplazan (nativo).
        track.tabIndex = 0
        current = -1
        return
      }
      // Con acciones, la fila no es parada: Firefox hace parada de Tab a todo contenedor que se
      // desplaza aunque tenga elementos enfocables adentro (docs/motores.md).
      track.tabIndex = -1
      if (current < 0 || !withStops[current]) {
        const near = nearestItemIndex(track, items)
        current = withStops[near] ? near : withStops.indexOf(true)
      }
      items.forEach((item, i) => {
        for (const el of tabbables(item)) {
          if (i === current) {
            const value = originalTabIndex(el)
            if (value === null) el.removeAttribute('tabindex')
            else el.setAttribute('tabindex', value)
          } else el.tabIndex = -1
        }
      })
    }
    updateStops()
    const mutations = new MutationObserver(updateStops)
    mutations.observe(track, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'href', 'inert'] })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const target = event.target
      if (!(target instanceof HTMLElement) || target.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return
      const items = itemsOf(track)
      const from = items.findIndex((item) => item.contains(target))
      if (from < 0) return
      const rtl = isRtl(track)
      let dir: 1 | -1 | 0 = 0
      let to = from
      if (event.key === 'ArrowRight') dir = rtl ? -1 : 1
      else if (event.key === 'ArrowLeft') dir = rtl ? 1 : -1
      else if (event.key === 'Home') to = -1
      else if (event.key === 'End') to = items.length
      else return
      // El próximo ítem con una parada de Tab en esa dirección (Inicio y Fin: el primero y el último).
      const step = dir !== 0 ? dir : to < 0 ? 1 : -1
      let i = dir !== 0 ? from + dir : to + step
      while (i >= 0 && i < items.length && tabbables(items[i]!).length === 0) i += step
      event.preventDefault()
      if (i < 0 || i >= items.length || i === from) return
      current = i
      updateStops()
      tabbables(items[i]!)[0]?.focus({ preventScroll: true })
      scrollTrackTo(track, itemTarget(track, items[i]!))
    }

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement) || drag?.active) return
      const items = itemsOf(track)
      const i = items.findIndex((item) => item.contains(target))
      if (i < 0) return
      if (i !== current && tabbables(items[i]!).length > 0) {
        current = i
        updateStops()
      }
      // Solo el foco de teclado (o el de un lector): el de un clic no desplaza.
      if (target.matches(':focus-visible')) scrollTrackTo(track, itemTarget(track, items[i]!))
    }

    // Al terminar de desplazar con el foco afuera, la parada de Tab pasa al ítem a la vista.
    const onScrollEnd = () => {
      if (drag?.active || root.contains(document.activeElement)) return
      const previous = current
      current = -1
      updateStops()
      if (current < 0) current = previous
    }

    // --- Arrastre con el mouse ---
    let drag: { id: number; x0: number; s0: number; active: boolean; tracker: VelocityTracker } | null = null
    let settleTimer: ReturnType<typeof setTimeout> | undefined

    const endSettle = () => {
      clearTimeout(settleTimer)
      track.removeEventListener('scrollend', endSettle)
      delete root.dataset['dragging']
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return
      endSettle()
      drag = { id: event.pointerId, x0: event.clientX, s0: track.scrollLeft, active: false, tracker: new VelocityTracker() }
      drag.tracker.add(performance.now(), event.clientX)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const dx = event.clientX - drag.x0
      if (!drag.active) {
        if (Math.abs(dx) < DRAG_START_PX) return
        drag.active = true
        track.setPointerCapture(drag.id)
        root.dataset['dragging'] = ''
      }
      drag.tracker.add(performance.now(), event.clientX)
      track.scrollLeft = drag.s0 - dx
      event.preventDefault()
    }

    const swallowClick = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const { active, tracker } = drag
      drag = null
      if (!active) return
      if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
      if (event.type === 'pointerup') {
        track.addEventListener('click', swallowClick, { capture: true, once: true })
        setTimeout(() => track.removeEventListener('click', swallowClick, { capture: true }), 0)
      }
      // Velocidad del puntero en px/s, positiva hacia la derecha; en sentido lógico, positiva hacia
      // el inicio (el contenido sigue al puntero).
      const velocity = tracker.velocity(performance.now())
      const towardStart = isRtl(track) ? velocity < 0 : velocity > 0
      let target: number | null = null
      if (Math.abs(velocity) >= VELOCITY_THRESHOLD) target = stepTarget(track, towardStart ? -1 : 1)
      if (target === null) {
        const items = itemsOf(track)
        const near = items[nearestItemIndex(track, items)]
        target = near ? itemTarget(track, near) : null
      }
      if (target === null) {
        endSettle()
        return
      }
      // Sin ajuste hasta llegar (el destino es un lugar de ajuste: al volver, no salta).
      track.addEventListener('scrollend', endSettle)
      settleTimer = setTimeout(endSettle, SETTLE_FALLBACK_MS)
      scrollTrackTo(track, target)
    }

    const onDragStart = (event: DragEvent) => event.preventDefault()

    track.addEventListener('keydown', onKeyDown)
    track.addEventListener('focusin', onFocusIn)
    track.addEventListener('scrollend', onScrollEnd)
    track.addEventListener('pointerdown', onPointerDown)
    track.addEventListener('pointermove', onPointerMove)
    track.addEventListener('pointerup', onPointerUp)
    track.addEventListener('pointercancel', onPointerUp)
    track.addEventListener('dragstart', onDragStart)
    return () => {
      mutations.disconnect()
      endSettle()
      track.removeEventListener('keydown', onKeyDown)
      track.removeEventListener('focusin', onFocusIn)
      track.removeEventListener('scrollend', onScrollEnd)
      track.removeEventListener('pointerdown', onPointerDown)
      track.removeEventListener('pointermove', onPointerMove)
      track.removeEventListener('pointerup', onPointerUp)
      track.removeEventListener('pointercancel', onPointerUp)
      track.removeEventListener('dragstart', onDragStart)
    }
  }, [itemCount])

  return <span ref={ref} hidden className="mk-carousel-scroll" />
}
