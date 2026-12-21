import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { Text, type TextVariant } from './Text.tsx'
import { render, style } from '../../test/render.tsx'

const q = (c: ParentNode, sel: string) => c.querySelector(sel) as HTMLElement

const VARIANTS: TextVariant[] = [
  'display-large',
  'display-medium',
  'display-small',
  'headline-large',
  'headline-medium',
  'headline-small',
  'title-large',
  'title-medium',
  'title-small',
  'body-large',
  'body-medium',
  'body-small',
  'label-large',
  'label-medium',
  'label-small',
]

// Lo que resuelve el navegador para los tokens de un estilo: una sonda con las mismas variables.
function tokens(name: string) {
  const probe = document.createElement('span')
  const p = `--md-sys-typescale-${name}`
  probe.style.cssText = `font-family: var(${p}-font); font-size: var(${p}-size); line-height: var(${p}-line-height); letter-spacing: var(${p}-tracking); font-weight: var(${p}-weight)`
  document.body.append(probe)
  const s = getComputedStyle(probe)
  const out = {
    fontFamily: s.fontFamily,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing,
    fontWeight: s.fontWeight,
  }
  probe.style.fontWeight = `var(${p}-weight-emphasized)`
  const emphasized = getComputedStyle(probe).fontWeight
  probe.remove()
  return { ...out, emphasized }
}

function expectStyle(el: HTMLElement, name: string, emphasized = false) {
  const s = style(el)
  const t = tokens(name)
  if (emphasized) t.fontWeight = t.emphasized
  expect(
    { fontFamily: s.fontFamily, fontSize: s.fontSize, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, fontWeight: s.fontWeight },
    name,
  ).toEqual({ fontFamily: t.fontFamily, fontSize: t.fontSize, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, fontWeight: t.fontWeight })
}

// La ventana de las pruebas (render.tsx no la cambia); cada prueba que la cambia la deja así.
const BASE = { width: 414, height: 896 }
afterEach(async () => {
  if (window.innerWidth !== BASE.width) {
    await page.viewport(BASE.width, BASE.height)
    await expect.poll(() => window.innerWidth).toBe(BASE.width)
  }
})

async function viewport(width: number) {
  await page.viewport(width, BASE.height)
  await expect.poll(() => window.innerWidth).toBe(width)
}

describe('Text', () => {
  test('los 15 estilos con los tokens de la escala, y el peso enfatizado', async () => {
    const c = await render(
      <>
        {VARIANTS.map((v) => (
          <Text key={v} variant={v} data-v={v}>
            {v}
          </Text>
        ))}
        {VARIANTS.map((v) => (
          <Text key={v} variant={v} emphasized data-e={v}>
            {v}
          </Text>
        ))}
      </>,
    )
    for (const v of VARIANTS) {
      expectStyle(q(c, `[data-v='${v}']`), v)
      const e = q(c, `[data-e='${v}']`)
      expect(style(e).fontWeight, v).toBe(tokens(v).emphasized)
      expect(style(e).fontSize, v).toBe(tokens(v).fontSize)
    }
  })

  test('el elemento sale del estilo: display h1, headline h2, title h3, body p, label span; body-medium por defecto', async () => {
    const c = await render(
      <>
        <Text variant="display-small">a</Text>
        <Text variant="headline-medium">b</Text>
        <Text variant="title-large">c</Text>
        <Text variant="body-large">d</Text>
        <Text variant="label-small">e</Text>
        <Text>f</Text>
      </>,
    )
    expect([...c.querySelectorAll('.mk-text')].map((el) => `${el.tagName.toLowerCase()}:${el.textContent}`)).toEqual([
      'h1:a',
      'h2:b',
      'h3:c',
      'p:d',
      'span:e',
      'p:f',
    ])
    expectStyle(q(c, 'p:last-child'), 'body-medium')
    expect(q(c, 'p:last-child').dataset.variant).toBe('body-medium')
  })

  test('level: el encabezado de ese nivel con cualquier estilo', async () => {
    await render(
      <>
        <Text variant="title-large" level={2}>
          Recent
        </Text>
        <Text variant="body-large" level={4}>
          Small heading
        </Text>
      </>,
    )
    const h2 = page.getByRole('heading', { level: 2, name: 'Recent' }).element() as HTMLElement
    expectStyle(h2, 'title-large')
    const h4 = page.getByRole('heading', { level: 4, name: 'Small heading' }).element() as HTMLElement
    expectStyle(h4, 'body-large')
  })

  test('render, ref, className, style y props nativas llegan al elemento', async () => {
    const ref = createRef<HTMLElement>()
    const c = await render(
      <Text
        ref={ref}
        variant="title-large"
        className="own"
        style={{ color: 'rgb(255, 0, 0)' }}
        id="t"
        aria-describedby="d"
        render={<p data-own="" />}
      >
        Not a heading
      </Text>,
    )
    const p = q(c, 'p')
    expect(ref.current).toBe(p)
    expect(p.className).toBe('mk-text own')
    expect(p.id).toBe('t')
    expect(p.getAttribute('aria-describedby')).toBe('d')
    expect(p.dataset.own).toBe('')
    expect(style(p).color).toBe('rgb(255, 0, 0)')
    expectStyle(p, 'title-large')
    expect(c.querySelector('h3')).toBeNull()
  })

  test('sin márgenes y con el color del padre', async () => {
    const c = await render(
      <div style={{ color: 'rgb(0, 128, 0)' }}>
        <Text variant="display-small">Home</Text>
        <Text variant="body-large">Text</Text>
      </div>,
    )
    for (const el of c.querySelectorAll<HTMLElement>('.mk-text')) {
      const s = style(el)
      expect([s.marginTop, s.marginBottom, s.marginInlineStart]).toEqual(['0px', '0px', '0px'])
      expect(s.color).toBe('rgb(0, 128, 0)')
    }
  })

  test('adaptive: el contenedor más cercano elige el escalón (display-small, headline-medium, title-large)', async () => {
    const box = (w: number) => ({ containerType: 'inline-size' as const, width: w })
    const c = await render(
      <>
        <div style={box(360)}>
          <Text variant="display-small" adaptive emphasized data-w="360">
            Home
          </Text>
        </div>
        <div style={box(700)}>
          <Text variant="display-small" adaptive emphasized data-w="700">
            Home
          </Text>
        </div>
        <div style={box(900)}>
          <Text variant="display-small" adaptive emphasized data-w="900">
            Home
          </Text>
        </div>
      </>,
    )
    // El enfatizado sigue en cada escalón.
    expectStyle(q(c, "[data-w='360']"), 'title-large', true)
    expectStyle(q(c, "[data-w='700']"), 'headline-medium', true)
    // 900 con la ventana de 414: gana el contenedor.
    expect(window.innerWidth).toBe(414)
    expectStyle(q(c, "[data-w='900']"), 'display-small', true)
  })

  test('adaptive: la escalera de cada estilo display y headline, sin bajar de title-large', async () => {
    const ladder: [TextVariant, string, string][] = [
      ['display-large', 'display-small', 'headline-medium'],
      ['display-medium', 'headline-large', 'headline-small'],
      ['display-small', 'headline-medium', 'title-large'],
      ['headline-large', 'headline-small', 'title-large'],
      ['headline-medium', 'title-large', 'title-large'],
      ['headline-small', 'title-large', 'title-large'],
    ]
    const c = await render(
      <>
        {ladder.map(([v]) => (
          <div key={v}>
            {[1000, 700, 360].map((w) => (
              <div key={w} style={{ containerType: 'inline-size', width: w }}>
                <Text variant={v} adaptive data-k={`${v}@${w}`}>
                  x
                </Text>
              </div>
            ))}
          </div>
        ))}
      </>,
    )
    for (const [v, medium, compact] of ladder) {
      expectStyle(q(c, `[data-k='${v}@1000']`), v)
      expectStyle(q(c, `[data-k='${v}@700']`), medium)
      expectStyle(q(c, `[data-k='${v}@360']`), compact)
    }
  })

  test('adaptive: title, body y label no cambian; sin adaptive, nada cambia', async () => {
    const c = await render(
      <div style={{ containerType: 'inline-size', width: 360 }}>
        <Text variant="title-large" adaptive data-k="title">
          x
        </Text>
        <Text variant="body-large" adaptive data-k="body">
          x
        </Text>
        <Text variant="label-large" adaptive data-k="label">
          x
        </Text>
        <Text variant="display-small" data-k="fixed">
          x
        </Text>
      </div>,
    )
    expectStyle(q(c, "[data-k='title']"), 'title-large')
    expectStyle(q(c, "[data-k='body']"), 'body-large')
    expectStyle(q(c, "[data-k='label']"), 'label-large')
    expectStyle(q(c, "[data-k='fixed']"), 'display-small')
  })

  test('adaptive sin contenedor alrededor: la ventana elige el escalón', async () => {
    const c = await render(
      <Text variant="display-small" adaptive>
        Home
      </Text>,
    )
    const el = q(c, '.mk-text')
    expectStyle(el, 'title-large')
    await viewport(700)
    expectStyle(el, 'headline-medium')
    await viewport(900)
    expectStyle(el, 'display-small')
  })

  // La forma descartada en el ADR-0059 (el texto como su propio contenedor) medía 0 en estos casos.
  test('adaptive donde el ancho sale del contenido: toma el de su texto, no se achica a 0', async () => {
    const c = await render(
      <div style={{ containerType: 'inline-size', width: 900 }}>
        <div style={{ display: 'flex' }}>
          <Text variant="display-small" adaptive data-k="row">
            Home
          </Text>
          <button type="button">Go</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <Text variant="display-small" adaptive data-k="start">
            Welcome back
          </Text>
        </div>
      </div>,
    )
    for (const k of ['row', 'start']) {
      const el = q(c, `[data-k='${k}']`)
      expect(el.getBoundingClientRect().width).toBeGreaterThan(50)
      // Una sola línea: el alto es el interlineado del estilo.
      expect(el.getBoundingClientRect().height).toBeCloseTo(parseFloat(tokens('display-small').lineHeight), 0)
    }
  })

  test('universal: el HTML del servidor trae el elemento, la clase y los atributos del estilo', () => {
    expect(renderToString(<Text variant="display-small" adaptive emphasized>Home</Text>)).toBe(
      '<h1 data-variant="display-small" data-emphasized="" data-adaptive="" class="mk-text">Home</h1>',
    )
    expect(renderToString(<Text level={2}>Recent</Text>)).toBe('<h2 data-variant="body-medium" class="mk-text">Recent</h2>')
  })

  test('render que no es un elemento: error con código', () => {
    expect(() => renderToString(<Text render={'h1' as never}>x</Text>)).toThrow(
      expect.objectContaining({ code: 'MK_RENDER_NOT_ELEMENT' }),
    )
  })
})
