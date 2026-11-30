import { createRef, type CSSProperties } from 'react'
import { describe, expect, test } from 'vitest'
import { commands, page } from 'vitest/browser'
import { render, roleColor, style } from '../../test/render.tsx'
import { LoadingIndicator } from './LoadingIndicator.tsx'
import { MORPH_MS, TRANSITIONS } from './loading-indicator-data.ts'

const root = (c: HTMLElement) => c.querySelector('.mk-loading-indicator') as HTMLElement
const svg = (c: HTMLElement) => c.querySelector('svg') as SVGSVGElement
const rect = (el: Element) => el.getBoundingClientRect()
const shapes = (c: HTMLElement) => [...c.querySelectorAll<SVGPathElement>('.mk-loading-indicator-shape')]

/** Ángulo (grados, de 0 a 360) del transform animado de un grupo. */
function animatedAngle(g: SVGGElement): number {
  const list = g.transform.animVal
  let angle = 0
  for (let i = 0; i < list.numberOfItems; i++) angle += list.getItem(i).angle
  return ((angle % 360) + 360) % 360
}

/** Detiene el reloj de SMIL del indicador en `ms`. */
function freeze(c: HTMLElement, ms: number) {
  svg(c).pauseAnimations()
  svg(c).setCurrentTime(ms / 1000)
}

/** Índice del único contorno visible (falla si hay más de uno o ninguno). */
function visibleShape(c: HTMLElement): number {
  const visible = shapes(c).flatMap((p, i) => (style(p).visibility === 'visible' ? [i] : []))
  if (visible.length !== 1) throw new Error(`contornos visibles: ${visible.join(', ') || 'ninguno'}`)
  return visible[0]!
}

describe('LoadingIndicator', () => {
  test('indeterminado: progressbar con nombre y sin aria-valuenow', async () => {
    const c = await render(<LoadingIndicator label="Cargando mensajes" />)
    const bar = page.getByRole('progressbar')
    await expect.element(bar).toHaveAccessibleName('Cargando mensajes')
    const el = root(c)
    // WAI-ARIA, rol progressbar: si el valor es indeterminado, se omite aria-valuenow.
    expect(el.hasAttribute('aria-valuenow')).toBe(false)
    expect(el.hasAttribute('aria-valuemin')).toBe(false)
    expect(el.hasAttribute('aria-valuemax')).toBe(false)
    // El SVG es decoración.
    expect(svg(c).getAttribute('aria-hidden')).toBe('true')
  })

  test('nombre accesible por aria-labelledby (etiqueta visible) o por aria-label', async () => {
    const c = await render(
      <div>
        <span id="etiqueta-visible">Subiendo foto.jpg</span>
        <LoadingIndicator aria-labelledby="etiqueta-visible" value={0.5} />
        <LoadingIndicator aria-label="Directo" />
      </div>,
    )
    await expect.element(page.getByRole('progressbar', { name: 'Subiendo foto.jpg' })).toBeInTheDocument()
    await expect.element(page.getByRole('progressbar', { name: 'Directo' })).toBeInTheDocument()
    const [linked, direct] = [...c.querySelectorAll<HTMLElement>('.mk-loading-indicator')]
    // Con aria-labelledby no se inventa un aria-label vacío; aria-label directo llega tal cual.
    expect(linked!.hasAttribute('aria-label')).toBe(false)
    expect(direct!.getAttribute('aria-label')).toBe('Directo')
  })

  test('TypeScript exige un nombre accesible', () => {
    // @ts-expect-error: sin label, aria-labelledby ni aria-label
    void (<LoadingIndicator value={0.5} />)
    // @ts-expect-error: label y aria-label irían al mismo atributo
    void (<LoadingIndicator label="a" aria-label="b" />)
    void (<LoadingIndicator label="a" aria-labelledby="b" />)
  })

  test('determinado: aria-valuenow de 0 a 100, acotado', async () => {
    const c = await render(
      <div>
        <LoadingIndicator label="a" value={0.4} />
        <LoadingIndicator label="b" value={1.7} />
        <LoadingIndicator label="c" value={-1} />
        <LoadingIndicator label="d" value={Number.NaN} />
      </div>,
    )
    const bars = [...c.querySelectorAll('[role="progressbar"]')]
    expect(bars.map((b) => b.getAttribute('aria-valuenow'))).toEqual(['40', '100', '0', '0'])
    expect(bars[0]!.getAttribute('aria-valuemin')).toBe('0')
    expect(bars[0]!.getAttribute('aria-valuemax')).toBe('100')
    await expect.element(page.getByRole('progressbar', { name: 'a' })).toHaveAttribute('aria-valuenow', '40')
  })

  test('48 × 48; sin contenedor, la forma en primary sin fondo', async () => {
    const c = await render(<LoadingIndicator label="x" />)
    expect([rect(root(c)).width, rect(root(c)).height]).toEqual([48, 48])
    expect([rect(svg(c)).width, rect(svg(c)).height]).toEqual([48, 48])
    expect(style(root(c)).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style(shapes(c)[0]!).fill).toBe(roleColor('primary'))
  })

  test('con contenedor: círculo primary-container y la forma en on-primary-container', async () => {
    const c = await render(<LoadingIndicator label="x" contained />)
    const el = root(c)
    expect([rect(el).width, rect(el).height]).toEqual([48, 48])
    expect(style(el).backgroundColor).toBe(roleColor('primary-container'))
    expect(style(el).borderRadius).toBe('9999px')
    expect(style(shapes(c)[0]!).fill).toBe(roleColor('on-primary-container'))
  })

  test('la forma ocupa el área de 38 del kit (entre 28 y 34 de ancho)', async () => {
    const c = await render(<LoadingIndicator label="x" />)
    freeze(c, 0)
    await expect.poll(() => visibleShape(c)).toBe(0)
    const box = rect(shapes(c)[0]!)
    expect(box.width).toBeGreaterThanOrEqual(28)
    expect(box.width).toBeLessThanOrEqual(34)
    // Centrada en el contenedor.
    const r = rect(root(c))
    expect(box.left + box.width / 2 - (r.left + r.width / 2)).toBeCloseTo(0, 0)
  })

  test('otro tamaño con width y height: la forma se escala', async () => {
    const c = await render(<LoadingIndicator label="x" style={{ width: 96, height: 96 }} />)
    freeze(c, 0)
    await expect.poll(() => visibleShape(c)).toBe(0)
    expect(rect(svg(c)).width).toBe(96)
    expect(rect(shapes(c)[0]!).width).toBeGreaterThan(56)
  })

  // M19: Compose no tiene tamaños con nombre; LoadingIndicator(Modifier.size(…)) achica el
  // contenedor (el size del uso va antes que el de 48 de LoadingIndicatorImpl) y la forma conserva
  // la escala 38/48 (ActiveIndicatorScale). matekit: prop size y variable pública heredada.
  test('size: el contenedor mide eso y la forma conserva la proporción 38/48 (M19)', async () => {
    const c = await render(
      <div>
        <LoadingIndicator label="a" size={32} className="a" />
        <LoadingIndicator label="b" size="1.5rem" contained className="b" />
      </div>,
    )
    freeze(c, 0)
    const a = c.querySelector('.a') as HTMLElement
    const b = c.querySelector('.b') as HTMLElement
    expect(rect(a).width).toBe(32)
    expect(rect(a).height).toBe(32)
    expect(rect(b).width).toBe(24)
    expect(style(b).getPropertyValue('--mk-loading-indicator-size')).toBe('1.5rem')
    // La forma de 48 mide entre 28 y 34 (la prueba del área de 38); a 32, dos tercios.
    await expect.poll(() => visibleShape(a)).toBe(0)
    const shape = rect(shapes(a)[0]!)
    expect(shape.width).toBeGreaterThanOrEqual((28 * 32) / 48)
    expect(shape.width).toBeLessThanOrEqual((34 * 32) / 48)
  })

  test('--mk-loading-indicator-size se hereda de un contenedor (sin prop)', async () => {
    const c = await render(
      <div style={{ '--mk-loading-indicator-size': '32px' } as CSSProperties}>
        <LoadingIndicator label="x" />
      </div>,
    )
    expect(rect(root(c)).width).toBe(32)
    expect(rect(svg(c)).width).toBe(32)
  })

  test('la animación está declarada: dos giros y, por transición, contorno y visibilidad', async () => {
    const c = await render(<LoadingIndicator label="x" />)
    const turns = [...c.querySelectorAll('animateTransform')]
    expect(turns.map((t) => t.getAttribute('repeatCount'))).toEqual(['indefinite', 'indefinite'])
    expect(turns[1]!.getAttribute('accumulate')).toBe('sum')
    expect(shapes(c)).toHaveLength(TRANSITIONS.length)
    for (const p of shapes(c)) {
      const [d, visibility] = [...p.querySelectorAll('animate')]
      expect(d!.getAttribute('attributeName')).toBe('d')
      expect(d!.getAttribute('calcMode')).toBe('spline')
      expect(visibility!.getAttribute('attributeName')).toBe('visibility')
    }
  })

  test('la animación avanza: cambia el contorno, se turnan las transiciones y gira', async () => {
    const c = await render(<LoadingIndicator label="x" />)
    const [outer, inner] = [...c.querySelectorAll<SVGGElement>('.mk-loading-indicator-motion, .mk-loading-indicator-motion > g')]

    // Al empezar: la primera transición, sin giro.
    freeze(c, 0)
    await expect.poll(() => svg(c).getCurrentTime()).toBe(0)
    await expect.poll(() => visibleShape(c)).toBe(0)
    const start = shapes(c)[0]!.getBBox()

    // A los 150 ms la forma ya cambió y giró, sin pasar a la transición siguiente.
    freeze(c, 150)
    await expect.poll(() => shapes(c)[0]!.getBBox().width).not.toBeCloseTo(start.width, 1)
    expect(visibleShape(c)).toBe(0)
    expect(animatedAngle(inner!)).toBeGreaterThan(10)

    // Terminado el resorte, se ve la transición siguiente, quieta, y el cambio giró 90°.
    freeze(c, 500)
    await expect.poll(() => visibleShape(c)).toBe(1)
    expect(animatedAngle(inner!)).toBeCloseTo(90, 0)

    // El giro de los cambios se suma (accumulate) y la vuelta continua avanza aparte.
    freeze(c, MORPH_MS * 3 + 500)
    await expect.poll(() => visibleShape(c)).toBe(4)
    expect(animatedAngle(inner!)).toBeCloseTo(0, 0) // 4 × 90° = 360°
    expect(animatedAngle(outer!)).toBeCloseTo((360 * (MORPH_MS * 3 + 500)) / 4666, 0)

    // Pasado el ciclo, vuelve a la primera.
    freeze(c, MORPH_MS * 7 + 500)
    await expect.poll(() => visibleShape(c)).toBe(1)
  })

  test('movimiento reducido: el indeterminado queda quieto en la primera forma, latiendo en opacidad', async () => {
    await commands.reduceMotion(true)
    try {
      const c = await render(<LoadingIndicator label="x" />)
      const motion = c.querySelector('.mk-loading-indicator-motion') as SVGGElement
      const still = c.querySelector('.mk-loading-indicator-still') as SVGPathElement
      await expect.poll(() => style(motion).display).toBe('none')
      expect(style(still).display).not.toBe('none')
      expect(still.getBBox().width).toBeGreaterThan(200)
      expect(style(still).fill).toBe(roleColor('primary'))
      // Señal de actividad: el mismo latido que los indicadores de progreso (no gira ni cambia de forma).
      const [pulse, ...rest] = still.getAnimations() as CSSAnimation[]
      expect([pulse?.animationName, rest.length]).toEqual(['mk-activity-pulse', 0])
      const timing = pulse!.effect!.getComputedTiming()
      expect([timing.duration, timing.iterations, timing.direction]).toEqual([1000, Infinity, 'alternate'])
      pulse!.pause()
      pulse!.currentTime = 1000
      await expect.poll(() => Number(style(still).opacity)).toBeCloseTo(0.4, 5)
    } finally {
      await commands.reduceMotion(false)
    }
  })

  test('movimiento reducido: el determinado sigue quieto, sin latir', async () => {
    await commands.reduceMotion(true)
    try {
      const c = await render(<LoadingIndicator label="x" value={0.5} />)
      await expect.poll(() => matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true)
      expect(c.querySelector('.mk-loading-indicator')!.getAnimations({ subtree: true })).toEqual([])
    } finally {
      await commands.reduceMotion(false)
    }
  })

  test('sin movimiento reducido, la forma quieta no se ve', async () => {
    const c = await render(<LoadingIndicator label="x" />)
    expect(style(c.querySelector('.mk-loading-indicator-still')!).display).toBe('none')
  })

  test('determinado: sin animación; la forma y el giro siguen a value', async () => {
    const c = await render(
      <div>
        <LoadingIndicator label="a" value={0} className="a" />
        <LoadingIndicator label="b" value={1} className="b" />
      </div>,
    )
    expect(c.querySelector('animate, animateTransform')).toBeNull()
    const a = c.querySelector('.a path') as SVGPathElement
    const b = c.querySelector('.b path') as SVGPathElement
    expect(a.getAttribute('transform')).toBe('rotate(0)')
    expect(b.getAttribute('transform')).toBe('rotate(-180)')
    // El círculo y el SoftBurst: contornos distintos, con la misma estructura (mismo Morph).
    expect(a.getAttribute('d')).not.toBe(b.getAttribute('d'))
    expect(a.getAttribute('d')!.match(/-?\d+/g)!.length).toBe(b.getAttribute('d')!.match(/-?\d+/g)!.length)
  })

  test('ref, className, style y props nativas llegan al <span>', async () => {
    const ref = createRef<HTMLSpanElement>()
    const c = await render(
      <LoadingIndicator ref={ref} label="x" className="mia" style={{ marginTop: 2 }} id="li1" aria-describedby="otro" />,
    )
    const el = root(c)
    expect(ref.current).toBe(el)
    expect(el.tagName).toBe('SPAN')
    expect(el.className).toBe('mk-loading-indicator mia')
    expect(el.style.marginTop).toBe('2px')
    expect(el.id).toBe('li1')
    expect(el.getAttribute('aria-describedby')).toBe('otro')
    expect(el.getAttribute('role')).toBe('progressbar')
  })
})
