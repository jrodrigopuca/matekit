import { createRef } from 'react'
import { describe, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { VisuallyHidden } from './VisuallyHidden.tsx'
import { render, style } from '../../test/render.tsx'
import { renderToString } from 'react-dom/server'

const q = (c: ParentNode, sel: string) => c.querySelector(sel) as HTMLElement

// Oculto a la vista: un recorte de 1 × 1 que no ocupa lugar en el flujo.
function expectHidden(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  expect(r.width).toBeLessThanOrEqual(1)
  expect(r.height).toBeLessThanOrEqual(1)
  const s = style(el)
  expect(s.position).toBe('absolute')
  expect(s.overflow).toBe('hidden')
  expect(s.clipPath).toBe('inset(50%)')
  expect(s.whiteSpace).toBe('nowrap')
}

describe('VisuallyHidden', () => {
  test('un <span> oculto a la vista que sigue en el árbol de accesibilidad', async () => {
    const c = await render(
      <p>
        Before <VisuallyHidden>only for screen readers</VisuallyHidden> after
      </p>,
    )
    const el = q(c, 'span.mk-visually-hidden')
    expectHidden(el)
    // No usa display ni visibility (lo sacarían del árbol) ni aria-hidden.
    expect(style(el).display).not.toBe('none')
    expect(style(el).visibility).toBe('visible')
    expect(el.hasAttribute('aria-hidden')).toBe(false)
    expect(el.textContent).toBe('only for screen readers')
    // No ocupa lugar: el texto de alrededor queda donde estaría sin él.
    const p = q(c, 'p')
    expect(p.getBoundingClientRect().height).toBeLessThan(40)
  })

  test('render: un encabezado que solo lee el lector (mk-mail), con la clase, el id y la ref', async () => {
    const ref = createRef<HTMLElement>()
    const c = await render(
      <section aria-labelledby="inbox-title">
        <VisuallyHidden ref={ref} className="own" render={<h1 id="inbox-title" />}>
          Inbox
        </VisuallyHidden>
      </section>,
    )
    const h1 = q(c, 'h1')
    expect(ref.current).toBe(h1)
    expect(h1.className).toBe('mk-visually-hidden own')
    expectHidden(h1)
    expect(page.getByRole('heading', { level: 1, name: 'Inbox' }).element()).toBe(h1)
    expect(page.getByRole('region', { name: 'Inbox' }).element()).toBe(q(c, 'section'))
  })

  // Recorrido con Tab: en el WebKit de macOS falla (no lleva el foco a los botones con Tab); la
  // referencia es el WebKit de Linux del CI.
  test('no es enfocable: un texto oculto no agrega paradas de Tab', async () => {
    await render(
      <>
        <button type="button">first</button>
        <VisuallyHidden>hidden text</VisuallyHidden>
        <button type="button">second</button>
      </>,
    )
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('first')
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('second')
  })

  test('revealOnFocus: un enlace para saltar se ve al recibir el foco y se vuelve a ocultar', async () => {
    const c = await render(
      <>
        <VisuallyHidden revealOnFocus>
          <a href="#main">Skip to content</a>
        </VisuallyHidden>
        <button type="button">next</button>
      </>,
    )
    const el = q(c, '.mk-visually-hidden')
    expect(el.dataset.revealOnFocus).toBe('')
    expectHidden(el)
    // Con .focus() y no con Tab: WebKit de macOS no lleva el foco a los enlaces con Tab (ver
    // CLAUDE.md); :focus-within no depende de cómo llegó el foco.
    const link = q(c, 'a')
    link.focus()
    expect(document.activeElement).toBe(link)
    const r = el.getBoundingClientRect()
    expect(r.width).toBeGreaterThan(20)
    expect(r.height).toBeGreaterThan(10)
    expect(style(el).clipPath).toBe('none')
    q(c, 'button').focus()
    expectHidden(el)
  })

  test('sin revealOnFocus, el foco adentro no lo muestra (un encabezado con tabindex="-1" que enfoca el enrutador)', async () => {
    const c = await render(
      <VisuallyHidden render={<h1 tabIndex={-1} />}>Inbox</VisuallyHidden>,
    )
    const h1 = q(c, 'h1')
    h1.focus()
    expect(document.activeElement).toBe(h1)
    expectHidden(h1)
  })

  test('universal: el HTML del servidor es el mismo elemento con la clase', () => {
    const html = renderToString(<VisuallyHidden render={<h1 id="t" />}>Inbox</VisuallyHidden>)
    expect(html).toBe('<h1 id="t" class="mk-visually-hidden">Inbox</h1>')
  })

  test('render que no es un elemento: error con código', async () => {
    expect(() => renderToString(<VisuallyHidden render={'h1' as never}>x</VisuallyHidden>)).toThrow(
      expect.objectContaining({ code: 'MK_RENDER_NOT_ELEMENT' }),
    )
  })
})
