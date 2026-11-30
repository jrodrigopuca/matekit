// Etiqueta visible del slider (M24, hallado por mk-mail): SliderLabel y RangeSliderLabel, como
// TextFieldLabel, SelectLabel y TimeInputLabel. El kit no dibuja etiqueta en el slider: la parte es
// de composición de matekit (ADR-0014, actualización del 2026-11-30).
import { createRef } from 'react'
import { describe, expect, test } from 'vitest'
import { page, server, userEvent } from 'vitest/browser'
import { Slider, SliderLabel } from './Slider.tsx'
import { RangeSlider, RangeSliderEnd, RangeSliderLabel, RangeSliderStart } from './RangeSlider.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import type { MatekitError } from '../../internal/diagnostics.ts'

const q = (c: ParentNode, sel: string) => c.querySelector(sel) as HTMLElement
const rect = (el: Element) => el.getBoundingClientRect()

describe('SliderLabel', () => {
  test('un <label> asociado al input nombra el slider, sin label ni aria-label', async () => {
    const c = await render(
      <Slider defaultValue={30}>
        <SliderLabel>Volume</SliderLabel>
      </Slider>,
    )
    const input = page.getByRole('slider', { name: 'Volume' }).element() as HTMLInputElement
    const label = q(c, '.mk-slider-label')
    expect(label.tagName).toBe('LABEL')
    expect((label as HTMLLabelElement).htmlFor).toBe(input.id)
    expect(input.hasAttribute('aria-label')).toBe(false)
  })

  test('respeta el id propio del input', async () => {
    const c = await render(
      <Slider id="vol" defaultValue={30}>
        <SliderLabel>Volume</SliderLabel>
      </Slider>,
    )
    expect((q(c, '.mk-slider-label') as HTMLLabelElement).htmlFor).toBe('vol')
    expect(page.getByRole('slider', { name: 'Volume' }).element().id).toBe('vol')
  })

  test('va arriba del control, alineada al inicio, y className y style van al elemento de afuera', async () => {
    const c = await render(
      <div style={{ width: 300 }}>
        <Slider className="mine" style={{ marginTop: 8 }} defaultValue={30}>
          <SliderLabel>Volume</SliderLabel>
        </Slider>
      </div>,
    )
    const field = q(c, '.mk-slider-field')
    const control = q(c, '.mk-slider')
    expect(field.classList.contains('mine')).toBe(true)
    expect(field.style.marginTop).toBe('8px')
    expect(control.classList.contains('mine')).toBe(false)
    expect(control.parentElement).toBe(field)
    const label = rect(q(c, '.mk-slider-label'))
    expect(label.bottom).toBeLessThanOrEqual(rect(control).top + 0.5)
    expect(label.left).toBeCloseTo(rect(control).left, 1)
    // El control conserva su ancho y su alto de siempre.
    expect(rect(control).width).toBeCloseTo(300, 1)
    expect(rect(control).height).toBeCloseTo(48, 1)
  })

  test('Body Medium en on-surface-variant; deshabilitado, on-surface al 38 %', async () => {
    const c = await render(
      <>
        <Slider className="a" defaultValue={30}>
          <SliderLabel>Volume</SliderLabel>
        </Slider>
        <Slider className="b" disabled defaultValue={30}>
          <SliderLabel>Volume</SliderLabel>
        </Slider>
      </>,
    )
    const label = style(q(c, '.a .mk-slider-label'))
    expect(label.color).toBe(roleColor('on-surface-variant'))
    expect(label.fontSize).toBe('14px')
    expect(label.lineHeight).toBe('20px')
    expect(style(q(c, '.b .mk-slider-label')).opacity).toBe('0.38')
    expect(style(q(c, '.b .mk-slider-label')).color).toBe(roleColor('on-surface'))
  })

  // WebKit no enfoca un range con el clic (ADR-0014), tampoco por su etiqueta (comprobado el 2026-11-30 en el
  // WebKit 27.2 de Playwright en macOS; en Chrome y Firefox sí).
  test.skipIf(server.browser === 'webkit')('el clic en la etiqueta enfoca el input', async () => {
    const c = await render(
      <Slider defaultValue={30}>
        <SliderLabel>Volume</SliderLabel>
      </Slider>,
    )
    await userEvent.click(q(c, '.mk-slider-label'))
    expect(document.activeElement).toBe(q(c, '.mk-slider-input'))
  })

  test('vertical: la etiqueta queda horizontal, arriba del control', async () => {
    const c = await render(
      <Slider orientation="vertical" defaultValue={30}>
        <SliderLabel>Volume</SliderLabel>
      </Slider>,
    )
    const label = q(c, '.mk-slider-label')
    expect(style(label).writingMode).toBe('horizontal-tb')
    expect(rect(label).bottom).toBeLessThanOrEqual(rect(q(c, '.mk-slider')).top + 0.5)
    expect(rect(q(c, '.mk-slider')).height).toBeCloseTo(200, 1)
  })

  test('vertical: el alto del elemento de afuera fija el largo del control', async () => {
    const c = await render(
      <Slider orientation="vertical" style={{ height: 300 }} defaultValue={30}>
        <SliderLabel>Volume</SliderLabel>
      </Slider>,
    )
    const label = rect(q(c, '.mk-slider-label'))
    expect(rect(q(c, '.mk-slider')).height).toBeCloseTo(300 - label.height, 1)
  })

  test('sin SliderLabel, el DOM no cambia (el control es la raíz)', async () => {
    const c = await render(<Slider aria-label="Volume" className="mine" />)
    expect(c.querySelector('.mk-slider-field')).toBeNull()
    expect(q(c, '.mk-slider').classList.contains('mine')).toBe(true)
  })

  test('fuera de un Slider: MK_PART_OUTSIDE_PARENT', async () => {
    let error: MatekitError | undefined
    try {
      await render(<SliderLabel>Volume</SliderLabel>)
    } catch (e) {
      error = e as MatekitError
    }
    expect(error?.code).toBe('MK_PART_OUTSIDE_PARENT')
  })
})

describe('RangeSliderLabel', () => {
  test('nombra el grupo, que pasa al elemento de afuera con className, style y ref', async () => {
    const ref = createRef<HTMLDivElement>()
    const c = await render(
      <RangeSlider ref={ref} className="mine" defaultValue={[20, 80]}>
        <RangeSliderLabel>Price</RangeSliderLabel>
        <RangeSliderStart label="Minimum price" />
        <RangeSliderEnd label="Maximum price" />
      </RangeSlider>,
    )
    const group = page.getByRole('group', { name: 'Price' }).element()
    const field = q(c, '.mk-slider-field')
    expect(group).toBe(field)
    expect(ref.current).toBe(field)
    expect(field.classList.contains('mine')).toBe(true)
    expect(q(c, '.mk-slider').hasAttribute('role')).toBe(false)
    expect(q(c, '.mk-slider-label').tagName).toBe('SPAN')
    // La etiqueta no queda dentro del control (que cubren los inputs).
    expect(q(c, '.mk-slider').contains(q(c, '.mk-slider-label'))).toBe(false)
    expect(page.getByRole('slider', { name: 'Minimum price' }).element()).toBeTruthy()
    expect(rect(q(c, '.mk-slider-label')).bottom).toBeLessThanOrEqual(rect(q(c, '.mk-slider')).top + 0.5)
  })
})
