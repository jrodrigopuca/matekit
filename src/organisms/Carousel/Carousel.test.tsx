import { createRef, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, inject, test, vi } from 'vitest'
import { commands, server, userEvent } from 'vitest/browser'
import { createStrategy, heroKeylines, itemState, maxScrollOffset, multiBrowseKeylines, snapOffset } from '../../internal/carousel-keylines.ts'
import { hydrate } from '../../test/hydrate.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import { Carousel, CarouselItem, CarouselItemText, type CarouselProps } from './Carousel.tsx'
import { CarouselNext, CarouselPrevious } from './CarouselButtons.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => {
  const el = c.querySelector<T>(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el
}
const qa = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => [...c.querySelectorAll<T>(sel)]

// Las animaciones por desplazamiento se actualizan en el cuadro siguiente al desplazamiento.
const frames = (n = 3) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => (left ? requestAnimationFrame(() => step(left - 1)) : resolve())
    step(n)
  })

// 412 de ancho (el teléfono del kit): 380 útiles con el relleno de 16 a cada lado.
const WIDTH = 412
const N = 8

function Demo({ count = N, actions = true, dir, after, ...props }: Partial<CarouselProps> & { count?: number; actions?: boolean; dir?: 'rtl'; after?: ReactNode }) {
  return (
    <div style={{ inlineSize: WIDTH }} dir={dir}>
      <button type="button" id="before">Before</button>
      <Carousel aria-label="Featured" {...(props as object)}>
        {Array.from({ length: count }, (_, i) => (
          <CarouselItem key={i} data-testid={`item-${i}`}>
            {actions ? (
              <a href={`#a${i}`} id={`a${i}`} onClick={(e) => e.preventDefault()}>
                <CarouselItemText>Item {i}</CarouselItemText>
              </a>
            ) : (
              <CarouselItemText>Item {i}</CarouselItemText>
            )}
          </CarouselItem>
        ))}
      </Carousel>
      {after}
      <button type="button" id="after">After</button>
    </div>
  )
}

const trackOf = (c: ParentNode) => q(c, '.mk-carousel-track')
const surfaces = (c: ParentNode) => qa(c, '.mk-carousel-item-surface')

// Lo que recorta la máscara de cada lado: el segundo número de `inset(0 Xpx round …)` (o el único).
function insetOf(el: Element): number {
  const value = style(el).clipPath
  if (value === 'none') return 0
  const nums = value.replace(/round.*/, '').match(/-?[\d.]+(e-?\d+)?/g)?.map(Number) ?? [0]
  return nums.length === 1 ? nums[0]! : nums[1]!
}
const translateOf = (el: Element) => Number.parseFloat(style(el).translate) || 0

const strategy = (count = N) => createStrategy(multiBrowseKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: count, preferredItemSize: 186 }), 380, 8)

type HeroLayout = 'hero' | 'center-aligned-hero'
const heroStrategy = (layout: HeroLayout, count = N) => {
  const centered = layout === 'center-aligned-hero'
  return createStrategy(heroKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: count, preferredItemSize: centered ? 252 : 316, centered }), 380, 8)
}
// Los lugares de ajuste que da el port (el desplazamiento que deja cada ítem en su lugar), sin repetir.
const snapTargets = (s: ReturnType<typeof createStrategy>, count: number) => {
  const max = maxScrollOffset(s, count)
  return [...new Set(Array.from({ length: count }, (_, i) => Math.min(max, Math.max(0, i * (s.itemSize + 8) - snapOffset(s, i, count)))))].sort((a, b) => a - b)
}

async function scrollTo(track: HTMLElement, logical: number, rtl = false) {
  track.scrollLeft = rtl ? -logical : logical
  await frames()
}

afterEach(async () => {
  await commands.reduceMotion(false)
})

describe('Carousel: estructura y nombres', () => {
  test('región con aria-roledescription y nombre; ítems group "slide" con "n of N" o su propio nombre', async () => {
    const ref = createRef<HTMLElement>()
    const c = await render(
      <Carousel aria-labelledby="t" ref={ref} id="car" className="extra">
        <h2 id="t">Featured</h2>
        <CarouselItem>A</CarouselItem>
        <CarouselItem aria-label="Second story">B</CarouselItem>
        <>
          <CarouselItem>C</CarouselItem>
        </>
      </Carousel>,
    )
    const root = q(c, 'section')
    expect(ref.current).toBe(root)
    expect(root.id).toBe('car')
    expect(root.className).toBe('mk-carousel extra')
    expect(root.getAttribute('aria-roledescription')).toBe('carousel')
    expect(root.getAttribute('aria-labelledby')).toBe('t')
    // El encabezado va antes de la fila; los ítems, en la fila.
    expect(root.firstElementChild?.tagName).toBe('H2')
    const items = qa(trackOf(c), ':scope > .mk-carousel-item')
    expect(items.map((i) => i.getAttribute('role'))).toEqual(['group', 'group', 'group'])
    expect(items.map((i) => i.getAttribute('aria-roledescription'))).toEqual(['slide', 'slide', 'slide'])
    expect(items.map((i) => i.getAttribute('aria-label'))).toEqual(['1 of 3', 'Second story', '3 of 3'])
  })

  test('label, textos propios y formatItemLabel', async () => {
    const c = await render(
      <Carousel label="Álbumes" roleDescription="carrusel" itemRoleDescription="diapositiva" formatItemLabel={(p, n) => `${p} de ${n}`}>
        <CarouselItem>A</CarouselItem>
        <CarouselItem>B</CarouselItem>
      </Carousel>,
    )
    const root = q(c, 'section')
    expect(root.getAttribute('aria-label')).toBe('Álbumes')
    expect(root.getAttribute('aria-roledescription')).toBe('carrusel')
    expect(q(c, '.mk-carousel-item').getAttribute('aria-roledescription')).toBe('diapositiva')
    expect(qa(c, '.mk-carousel-item').map((i) => i.getAttribute('aria-label'))).toEqual(['1 de 2', '2 de 2'])
  })

  test('medidas del kit: alto 205, radio 28, Surface Container High, relleno 8 / 16 y separación 8', async () => {
    const c = await render(<Demo />)
    const track = trackOf(c)
    const item = q(c, '.mk-carousel-item')
    const surface = surfaces(c)[0]!
    expect(item.getBoundingClientRect().height).toBe(205)
    expect(style(surface).borderTopLeftRadius).toBe('28px')
    expect(style(surface).backgroundColor).toBe(roleColor('surface-container-high'))
    const t = style(track)
    expect([t.paddingTop, t.paddingBottom, t.paddingLeft, t.paddingRight, t.columnGap]).toEqual(['8px', '8px', '16px', '16px', '8px'])
    expect(track.getBoundingClientRect().height).toBe(221)
    // Lo que se ve termina en el borde del relleno: las anclas de los keylines caen en el relleno.
    expect(style(track).clipPath).toBe('inset(0px 16px)')
    const right = track.getBoundingClientRect().right
    const y = track.getBoundingClientRect().top + 100
    await frames()
    expect(document.elementsFromPoint(right - 8, y).some((el) => el.closest('.mk-carousel-item'))).toBe(false)
  })

  test('aviso MK_REGION_UNNAMED sin nombre y MK_PART_MISPLACED con un CarouselItem dentro de otro componente', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    function Wrapped() {
      return <CarouselItem>B</CarouselItem>
    }
    await render(
      <Carousel {...({} as { label: string })}>
        <CarouselItem>A</CarouselItem>
        <Wrapped />
      </Carousel>,
    )
    const codes = warn.mock.calls.map((call) => (call[1] as { code?: string } | undefined)?.code)
    expect(codes).toContain('MK_REGION_UNNAMED')
    expect(codes).toContain('MK_PART_MISPLACED')
    expect(String(warn.mock.calls[0]?.[0])).toContain('Fix:')
    warn.mockRestore()
  })
})

describe('Carousel: multi-browse', () => {
  test('al principio: ítems de 186 y lo visible 186 / 122 / 56, como el port de Compose', async () => {
    const c = await render(<Demo />)
    await frames()
    expect(q(c, '.mk-carousel-item').getBoundingClientRect().width).toBe(186)
    const visible = surfaces(c).slice(0, 3).map((s) => Math.round(186 - 2 * insetOf(s)))
    expect(visible).toEqual([186, 122, 56])
  })

  for (const dir of ['ltr', 'rtl'] as const) {
    test(`máscara y corrimiento de cada ítem en varias posiciones, igual que el port (${dir})`, async () => {
      const rtl = dir === 'rtl'
      const c = await render(<Demo {...(rtl ? { dir: 'rtl' as const } : {})} />)
      const track = trackOf(c)
      track.style.scrollSnapType = 'none'
      const s = strategy()
      const max = track.scrollWidth - track.clientWidth
      expect(max).toBe(186 * N + 8 * (N - 1) - 380)
      for (const x of [0, 50, 194, 333, 700, max]) {
        await scrollTo(track, x, rtl)
        surfaces(c).forEach((surface, i) => {
          const expected = itemState(s, i, x, N)
          expect(insetOf(surface), `ítem ${i} en ${x}`).toBeCloseTo(expected.inset, 0)
          expect(translateOf(surface), `ítem ${i} en ${x}`).toBeCloseTo((rtl ? -1 : 1) * expected.translate, 0)
        })
      }
    })
  }

  test('si la página cambia de dirección, el corrimiento se espeja', async () => {
    const c = await render(<Demo />)
    await frames()
    const before = translateOf(surfaces(c)[2]!)
    expect(before).toBeLessThan(0)
    document.documentElement.dir = 'rtl'
    try {
      await expect.poll(() => translateOf(surfaces(c)[2]!)).toBeCloseTo(-before, 0)
    } finally {
      document.documentElement.removeAttribute('dir')
    }
  })

  test('ajusta de a un ítem: cada ítem en su lugar queda entero; el último, al final del recorrido', async () => {
    const c = await render(<Demo />)
    const track = trackOf(c)
    track.scrollLeft = 200
    await expect.poll(() => track.scrollLeft).toBe(194)
    track.scrollLeft = 1000
    await expect.poll(() => track.scrollLeft).toBeCloseTo(970, 0)
    await frames()
    expect(186 - 2 * insetOf(surfaces(c)[5]!)).toBeCloseTo(186, 0)
  })

  // Hallazgo 12 de la revisión de UX de mk-mail (0.5.0): con relleno propio y content-box, el texto largo pasaba el
  // tope (calculado para el ancho del borde) y se salía 8 px de la superficie.
  test('un texto largo con relleno propio queda 16 adentro del borde final del ítem grande', async () => {
    const c = await render(
      <div style={{ inlineSize: WIDTH }}>
        <Carousel aria-label="Featured" layout="hero">
          {Array.from({ length: 3 }, (_, i) => (
            <CarouselItem key={i}>
              <CarouselItemText style={{ padding: '8px 12px' }}>A long featured title that does not fit in one line at all</CarouselItemText>
            </CarouselItem>
          ))}
        </Carousel>
      </div>,
    )
    await frames()
    const surface = q(c, '.mk-carousel-item-surface').getBoundingClientRect()
    const text = q(c, '.mk-carousel-item-text').getBoundingClientRect()
    expect(text.left - surface.left).toBeCloseTo(16, 1)
    expect(surface.right - text.right).toBeGreaterThanOrEqual(16 - 0.5)
  })

  test('el texto se ve en el ítem grande y se desvanece en el chico', async () => {
    const c = await render(<Demo />)
    await frames()
    const texts = qa(c, '.mk-carousel-item-text')
    expect(Number(style(texts[0]!).opacity)).toBe(1)
    expect(Number(style(texts[2]!).opacity)).toBe(0)
  })
})

// Hero y hero centrado (entrega B): el mismo port que multi-browse con los keylines de hero.
const HERO_CASES = [
  { layout: 'hero', size: 316, atStart: [316, 56], firstSnap: 324 },
  { layout: 'center-aligned-hero', size: 252, atStart: [252, 56, 56], firstSnap: 196 },
] as const

for (const { layout, size, atStart, firstSnap } of HERO_CASES) {
  describe(`Carousel: ${layout}`, () => {
    test(`al principio: ítems de ${size} y lo visible ${atStart.join(' / ')}`, async () => {
      const c = await render(<Demo layout={layout} />)
      await frames()
      expect(q(c, '.mk-carousel-item').getBoundingClientRect().width).toBe(size)
      expect(surfaces(c).slice(0, atStart.length).map((el) => Math.round(size - 2 * insetOf(el)))).toEqual([...atStart])
    })

    for (const dir of ['ltr', 'rtl'] as const) {
      test(`máscara y corrimiento de cada ítem en varias posiciones, igual que el port (${dir})`, async () => {
        const rtl = dir === 'rtl'
        const c = await render(<Demo layout={layout} {...(rtl ? { dir: 'rtl' as const } : {})} />)
        const track = trackOf(c)
        track.style.scrollSnapType = 'none'
        const s = heroStrategy(layout)
        const max = track.scrollWidth - track.clientWidth
        expect(max).toBe(maxScrollOffset(s, N))
        for (const x of [0, 60, firstSnap, 500, max - 30, max]) {
          await scrollTo(track, x, rtl)
          surfaces(c).forEach((surface, i) => {
            const expected = itemState(s, i, x, N)
            expect(insetOf(surface), `ítem ${i} en ${x}`).toBeCloseTo(expected.inset, 0)
            expect(translateOf(surface), `ítem ${i} en ${x}`).toBeCloseTo((rtl ? -1 : 1) * expected.translate, 0)
          })
        }
      })
    }

    test('ajusta en los lugares del port y cada ítem en su lugar queda entero', async () => {
      const c = await render(<Demo layout={layout} />)
      const track = trackOf(c)
      const targets = snapTargets(heroStrategy(layout), N)
      for (const [i, target] of targets.entries()) {
        track.scrollLeft = target + (i === targets.length - 1 ? -20 : 20)
        await expect.poll(() => track.scrollLeft).toBeCloseTo(target, 0)
      }
      // Cada ítem en su lugar (su borde menos su scroll-margin, que pone la parte cliente) se ve del ancho
      // del grande.
      const items = qa(c, '.mk-carousel-item')
      for (let i = 0; i < N; i++) {
        const margin = Number.parseFloat(style(items[i]!).scrollMarginInlineStart)
        expect(margin, `scroll-margin del ítem ${i}`).toBe(snapOffset(heroStrategy(layout), i, N))
        track.scrollLeft = Math.min(track.scrollWidth - track.clientWidth, i * (size + 8) - margin)
        await frames()
        expect(size - 2 * insetOf(surfaces(c)[i]!), `ítem ${i}`).toBeCloseTo(size, 0)
      }
    })

    test('flecha derecha lleva el siguiente ítem a su lugar; Fin, al último', async () => {
      const c = await render(<Demo layout={layout} />)
      const track = trackOf(c)
      await enter(c)
      await userEvent.keyboard('{ArrowRight}')
      expect(document.activeElement?.id).toBe('a1')
      await expect.poll(() => track.scrollLeft).toBe(firstSnap)
      await userEvent.keyboard('{End}')
      await expect.poll(() => track.scrollLeft).toBeCloseTo(track.scrollWidth - track.clientWidth, 0)
      await frames()
      expect(size - 2 * insetOf(surfaces(c)[N - 1]!)).toBeCloseTo(size, 0)
    })

    test('siguiente recorre los lugares del port y queda con aria-disabled al final', async () => {
      const c = await render(
        <div style={{ inlineSize: WIDTH }}>
          <Carousel label="Featured" layout={layout}>
            <div>
              <CarouselPrevious />
              <CarouselNext />
            </div>
            {Array.from({ length: 5 }, (_, i) => (
              <CarouselItem key={i}>{i}</CarouselItem>
            ))}
          </Carousel>
        </div>,
      )
      const [prev, next] = qa<HTMLButtonElement>(c, '.mk-carousel-button')
      const track = trackOf(c)
      const targets = snapTargets(heroStrategy(layout, 5), 5)
      for (const target of targets.slice(1)) {
        await userEvent.click(next!)
        await expect.poll(() => track.scrollLeft).toBeCloseTo(target, 0)
      }
      await expect.poll(() => next!.getAttribute('aria-disabled')).toBe('true')
      expect(prev!.hasAttribute('aria-disabled')).toBe(false)
    })

    test('HTML del servidor: ítems al ancho pedido sin máscaras; al hidratar, las del layout', async () => {
      const ui = <Demo layout={layout} />
      const html = renderToString(
        <>
          {ui}
          {null}
        </>,
      )
      expect(html).toContain(`data-layout="${layout}"`)
      expect(html).toContain(`--_preferred-size:${size}px`)
      const host = document.createElement('div')
      host.innerHTML = html
      document.body.append(host)
      let root: { unmount: () => void } | undefined
      try {
        expect(q(host, '.mk-carousel-item').getBoundingClientRect().width).toBe(size)
        expect(insetOf(surfaces(host)[1]!)).toBe(0)
        const hydrated = await hydrate(host, ui)
        root = hydrated.root
        await frames()
        expect(hydrated.recoverable).toEqual([])
        expect(Math.round(size - 2 * insetOf(surfaces(host)[1]!))).toBe(56)
      } finally {
        root?.unmount()
        host.remove()
      }
    })
  })
}

test('center-aligned-hero con dos ítems se alinea al inicio, como hero', async () => {
  const c = await render(<Demo layout="center-aligned-hero" count={2} />)
  await frames()
  const first = surfaces(c)[0]!
  // Con dos ítems, Compose no centra: el primero empieza en el borde del relleno.
  expect(first.getBoundingClientRect().left - trackOf(c).getBoundingClientRect().left + insetOf(first)).toBeCloseTo(16, 0)
})

describe('Carousel: uncontained', () => {
  test('ítems de 154 sin máscaras ni ajuste, relleno solo al inicio', async () => {
    const c = await render(<Demo layout="uncontained" />)
    const track = trackOf(c)
    await frames()
    expect(q(c, '.mk-carousel-item').getBoundingClientRect().width).toBe(154)
    expect(style(track).paddingRight).toBe('0px')
    expect(surfaces(c).every((s) => insetOf(s) === 0 && translateOf(s) === 0)).toBe(true)
    track.scrollLeft = 100
    await frames()
    expect(track.scrollLeft).toBe(100)
  })
})

describe('Carousel: HTML del servidor', () => {
  test('sale con la región, los nombres y los ítems al ancho pedido; al hidratar, las máscaras', async () => {
    const ui = <Demo />
    const html = renderToString(
      <>
        {ui}
        {null}
      </>,
    )
    expect(html).toContain('aria-roledescription="carousel"')
    expect(html).toContain('aria-label="1 of 8"')
    expect(html).toContain('--_preferred-size:186px')
    // El host queda fuera del render de las pruebas: se quita siempre, también si algo falla (si no,
    // los comandos que buscan '.mk-carousel-track' en las pruebas siguientes lo encontrarían primero).
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.append(host)
    let root: { unmount: () => void } | undefined
    try {
      // Antes de hidratar: ítems de 186, sin máscaras (el aspecto uncontained).
      expect(q(host, '.mk-carousel-item').getBoundingClientRect().width).toBe(186)
      expect(insetOf(surfaces(host)[1]!)).toBe(0)
      const hydrated = await hydrate(host, ui)
      root = hydrated.root
      await frames()
      expect(hydrated.recoverable).toEqual([])
      expect(Math.round(186 - 2 * insetOf(surfaces(host)[1]!))).toBe(122)
    } finally {
      root?.unmount()
      host.remove()
    }
  })
})

// Entrar al carrusel con el teclado. WebKit de macOS no lleva el foco a los enlaces con Tab (ajuste del
// sistema, CLAUDE.md): ahí las pruebas de flechas entran con focus({ focusVisible: true }) y solo las que
// prueban el recorrido con Tab fallan en local (la referencia es el WebKit de Linux del CI).
async function enter(c: HTMLElement) {
  if (server.browser === 'webkit') {
    const stop = qa(c, '.mk-carousel-item a').find((a) => a.tabIndex === 0)!
    ;(stop.focus as (o: object) => void)({ focusVisible: true })
    return
  }
  q(c, '#before').focus()
  await userEvent.tab()
}

describe('Carousel: teclado', () => {
  test('una parada de Tab: entra al ítem a la vista y Tab sale del carrusel', async () => {
    const c = await render(<Demo />)
    q(c, '#before').focus()
    await userEvent.tab()
    expect(document.activeElement?.id).toBe('a0')
    await userEvent.tab()
    expect(document.activeElement?.id).toBe('after')
    expect(qa(c, '.mk-carousel-item a').map((a) => a.tabIndex)).toEqual([0, -1, -1, -1, -1, -1, -1, -1])
  })

  test('flechas, Inicio y Fin mueven el foco y llevan el ítem a su lugar', async () => {
    const c = await render(<Demo />)
    const track = trackOf(c)
    await enter(c)
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement?.id).toBe('a1')
    await expect.poll(() => track.scrollLeft).toBe(194)
    await userEvent.keyboard('{End}')
    expect(document.activeElement?.id).toBe('a7')
    await expect.poll(() => track.scrollLeft).toBeCloseTo(track.scrollWidth - track.clientWidth, 0)
    await userEvent.keyboard('{Home}')
    expect(document.activeElement?.id).toBe('a0')
    await expect.poll(() => track.scrollLeft).toBe(0)
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement?.id).toBe('a0')
    // La parada de Tab queda en el último que tuvo el foco.
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(qa(c, '.mk-carousel-item a').map((a) => a.tabIndex).indexOf(0)).toBe(2)
  })

  test('en RTL, flecha izquierda va al siguiente', async () => {
    const c = await render(<Demo dir="rtl" />)
    const track = trackOf(c)
    await enter(c)
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement?.id).toBe('a1')
    await expect.poll(() => track.scrollLeft).toBe(-194)
  })

  test('después de desplazar con el foco afuera, Tab entra por el ítem a la vista', async () => {
    const c = await render(<Demo />)
    const track = trackOf(c)
    track.scrollLeft = 388
    await expect.poll(() => qa(c, '.mk-carousel-item a').map((a) => a.tabIndex).indexOf(0)).toBe(2)
    q(c, '#before').focus()
    await userEvent.tab()
    expect(document.activeElement?.id).toBe('a2')
  })

  test('sin acciones en los ítems, la fila es la parada de Tab', async () => {
    const c = await render(<Demo actions={false} />)
    const track = trackOf(c)
    expect(track.tabIndex).toBe(0)
    q(c, '#before').focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(track)
  })

  test('la rueda vertical sobre la fila no la desplaza', async () => {
    const c = await render(<Demo />)
    const track = trackOf(c)
    await commands.wheel('.mk-carousel-track', 120)
    await frames(6)
    expect(track.scrollLeft).toBe(0)
  })
})

describe('CarouselPrevious y CarouselNext', () => {
  function WithButtons(props: { dir?: 'rtl'; layout?: CarouselProps['layout'] }) {
    return (
      <div style={{ inlineSize: WIDTH }} dir={props.dir}>
        <Carousel aria-label="Featured" layout={props.layout}>
          <div>
            <CarouselPrevious />
            <CarouselNext />
          </div>
          {Array.from({ length: 4 }, (_, i) => (
            <CarouselItem key={i}>{i}</CarouselItem>
          ))}
        </Carousel>
      </div>
    )
  }

  test('nombres por defecto, aria-disabled en los extremos y un ítem por clic', async () => {
    const c = await render(<WithButtons />)
    const [prev, next] = qa<HTMLButtonElement>(c, '.mk-carousel-button')
    const track = trackOf(c)
    expect(prev!.getAttribute('aria-label')).toBe('Previous item')
    expect(next!.getAttribute('aria-label')).toBe('Next item')
    expect(prev!.getAttribute('aria-disabled')).toBe('true')
    expect(next!.hasAttribute('aria-disabled')).toBe(false)
    expect(prev!.disabled).toBe(false)
    await userEvent.click(next!)
    await expect.poll(() => track.scrollLeft).toBe(194)
    await expect.poll(() => prev!.hasAttribute('aria-disabled')).toBe(false)
    // Con 4 ítems, los del final ajustan en los pasos del final de Compose (el ítem 2 en 388 - 64).
    await userEvent.click(next!)
    await expect.poll(() => track.scrollLeft).toBe(324)
    await userEvent.click(next!)
    await expect.poll(() => track.scrollLeft).toBe(388)
    await expect.poll(() => next!.getAttribute('aria-disabled')).toBe('true')
    // Deshabilitado no hace nada (Playwright espera a un elemento con aria-disabled: force).
    const at = track.scrollLeft
    await userEvent.click(next!, { force: true })
    await frames(4)
    expect(track.scrollLeft).toBe(at)
    await userEvent.click(prev!)
    await expect.poll(() => track.scrollLeft).toBeLessThan(at)
  })

  test('en RTL la flecha se espeja y siguiente va hacia la izquierda', async () => {
    const c = await render(<WithButtons dir="rtl" />)
    const [, next] = qa<HTMLButtonElement>(c, '.mk-carousel-button')
    expect(style(q(next!, '.mk-icon')).scale).toBe('-1 1')
    await userEvent.click(next!)
    await expect.poll(() => trackOf(c).scrollLeft).toBe(-194)
  })

  // M47, punto 5 (actualización del ADR-0051, 2026-12-06): con todos los ítems a la vista, las flechas se ocultan y la
  // raíz no publica data-scrollable; en una fila que se desplaza siguen, con aria-disabled en los extremos.
  function Fit({ width = WIDTH, count = 2, layout = 'uncontained' as CarouselProps['layout'] }) {
    return (
      <div className="fit-host" style={{ inlineSize: width }}>
        <button type="button" id="before">Before</button>
        <Carousel aria-label="Featured" layout={layout}>
          <div>
            <CarouselPrevious />
            <CarouselNext />
          </div>
          {Array.from({ length: count }, (_, i) => (
            <CarouselItem key={i}>
              <a href={`#f${i}`} onClick={(e) => e.preventDefault()}>{i}</a>
            </CarouselItem>
          ))}
        </Carousel>
      </div>
    )
  }
  const buttonsShown = (c: ParentNode) => qa<HTMLButtonElement>(c, '.mk-carousel-button').map((b) => style(b).display !== 'none')

  test('todo entra: la raíz sin data-scrollable y las flechas ocultas', async () => {
    const c = await render(<Fit />)
    const root = q(c, '.mk-carousel')
    await expect.poll(() => root.hasAttribute('data-measured')).toBe(true)
    expect(root.hasAttribute('data-scrollable')).toBe(false)
    expect(buttonsShown(c)).toEqual([false, false])
  })

  test('una fila que se desplaza publica data-scrollable y las flechas se ven, la anterior con aria-disabled', async () => {
    const c = await render(<Fit count={4} layout="multi-browse" />)
    const root = q(c, '.mk-carousel')
    await expect.poll(() => root.hasAttribute('data-scrollable')).toBe(true)
    expect(buttonsShown(c)).toEqual([true, true])
    expect(qa(c, '.mk-carousel-button')[0]!.getAttribute('aria-disabled')).toBe('true')
  })

  test('al cambiar el ancho, el atributo y las flechas siguen a lo que entra', async () => {
    const c = await render(<Fit count={4} />)
    const root = q(c, '.mk-carousel')
    const host = q(c, '.fit-host')
    await expect.poll(() => root.hasAttribute('data-scrollable')).toBe(true)
    host.style.inlineSize = '1000px'
    await expect.poll(() => root.hasAttribute('data-scrollable')).toBe(false)
    expect(buttonsShown(c)).toEqual([false, false])
    host.style.inlineSize = `${WIDTH}px`
    await expect.poll(() => root.hasAttribute('data-scrollable')).toBe(true)
    expect(buttonsShown(c)).toEqual([true, true])
  })

  test('si la flecha con el foco deja de hacer falta, el foco pasa a la fila', async () => {
    const c = await render(<Fit count={4} />)
    const root = q(c, '.mk-carousel')
    const host = q(c, '.fit-host')
    await expect.poll(() => root.hasAttribute('data-scrollable')).toBe(true)
    const next = qa<HTMLButtonElement>(c, '.mk-carousel-button')[1]!
    next.focus()
    expect(document.activeElement).toBe(next)
    host.style.inlineSize = '1000px'
    await expect.poll(() => root.hasAttribute('data-scrollable')).toBe(false)
    await expect.poll(() => document.activeElement?.closest('.mk-carousel-item') ?? null).not.toBeNull()
  })

  test('en el HTML del servidor no se sabe: las flechas se ven hasta que el cliente mide', async () => {
    const ui = <Fit />
    const html = renderToString(ui)
    expect(html).not.toContain('data-measured')
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.append(host)
    let root: { unmount: () => void } | undefined
    try {
      expect(buttonsShown(host)).toEqual([true, true])
      const hydrated = await hydrate(host, ui)
      root = hydrated.root
      await expect.poll(() => buttonsShown(host)).toEqual([false, false])
      expect(hydrated.recoverable).toEqual([])
    } finally {
      root?.unmount()
      host.remove()
    }
  })

  test('uncontained: siguiente lleva el próximo ítem al inicio', async () => {
    const c = await render(<WithButtons layout="uncontained" />)
    const [, next] = qa<HTMLButtonElement>(c, '.mk-carousel-button')
    await userEvent.click(next!)
    await expect.poll(() => trackOf(c).scrollLeft).toBeCloseTo(162, 0)
  })

  test('con movimiento reducido el desplazamiento es instantáneo', async () => {
    await commands.reduceMotion(true)
    const c = await render(<WithButtons />)
    const [, next] = qa<HTMLButtonElement>(c, '.mk-carousel-button')
    next!.click()
    expect(trackOf(c).scrollLeft).toBe(194)
  })
})

// Arrastre con el mouse. En Firefox, como los del Slider, los arrastres fallan con otros archivos en
// paralelo (docs/motores.md): corren solo con MK_SERIAL=1.
const skipDragInFirefox = server.browser === 'firefox' && !inject('serial')

describe.skipIf(skipDragInFirefox)('Carousel: arrastre con el mouse', () => {
  test('arrastrar un ítem lo lleva al siguiente lugar de ajuste y no hace clic en el enlace', async () => {
    const onClick = vi.fn()
    const c = await render(
      <div style={{ inlineSize: WIDTH }}>
        <Carousel aria-label="Featured">
          {Array.from({ length: N }, (_, i) => (
            <CarouselItem key={i}>
              <a href={`#d${i}`} onClick={(e) => (e.preventDefault(), onClick(i))}>Item {i}</a>
            </CarouselItem>
          ))}
        </Carousel>
      </div>,
    )
    const track = trackOf(c)
    await commands.dragThrough('.mk-carousel-track', [
      [300, 100],
      [280, 100],
      [240, 100],
      [200, 100],
      [170, 100],
    ])
    expect(q(c, '.mk-carousel').hasAttribute('data-dragging')).toBe(true)
    expect(track.scrollLeft).toBeGreaterThan(100)
    await commands.pressUp()
    await expect.poll(() => track.scrollLeft).toBe(194)
    await expect.poll(() => q(c, '.mk-carousel').hasAttribute('data-dragging')).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
  })

  test('un clic sin arrastre sigue siendo un clic', async () => {
    const onClick = vi.fn()
    const c = await render(
      <div style={{ inlineSize: WIDTH }}>
        <Carousel aria-label="Featured">
          <CarouselItem>
            <a href="#x" onClick={(e) => (e.preventDefault(), onClick())}>Item</a>
          </CarouselItem>
          <CarouselItem>B</CarouselItem>
        </Carousel>
      </div>,
    )
    await userEvent.click(q(c, '.mk-carousel-item a'))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(trackOf(c).scrollLeft).toBe(0)
  })
})
