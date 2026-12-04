import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { ScrollField, type ScrollFieldProps } from './ScrollField.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const scroller = (c: ParentNode = document) => q<HTMLDivElement>(c, '.mk-scroll-field-scroller')
const items = (c: ParentNode = document) => [...c.querySelectorAll<HTMLElement>('.mk-scroll-field-item')]
const selected = (c: ParentNode = document) => q(c, '.mk-scroll-field-item[data-selected]')?.textContent ?? null
const rect = (el: Element) => el.getBoundingClientRect()
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))
// El número que está en el medio de la rueda (por posición, no por atributos).
const centeredText = (c: ParentNode = document) => {
  const box = rect(scroller(c))
  const mid = box.top + box.height / 2
  return items(c).find((el) => {
    const r = rect(el)
    return r.top <= mid && r.bottom > mid
  })?.textContent
}

function spy() {
  return vi.fn<(value: number, event: { type: string }) => void>()
}

function Field(props: Partial<ScrollFieldProps>) {
  return <ScrollField label="Minute" min={0} max={59} {...(props as object)} />
}

describe('estructura y accesibilidad', () => {
  test('un spinbutton nombrado con rango, valor y una parada de Tab; la lista no se anuncia', async () => {
    const c = await render(<Field defaultValue={7} />)
    const s = scroller(c)
    expect(s.getAttribute('role')).toBe('spinbutton')
    expect(s.getAttribute('aria-label')).toBe('Minute')
    expect([s.getAttribute('aria-valuemin'), s.getAttribute('aria-valuemax'), s.getAttribute('aria-valuenow')]).toEqual(['0', '59', '7'])
    expect(s.hasAttribute('aria-valuetext')).toBe(false)
    expect(s.tabIndex).toBe(0)
    expect(q(c, '.mk-scroll-field-items').getAttribute('aria-hidden')).toBe('true')
    expect(items(c)).toHaveLength(60)
    expect(items(c)[7]!.textContent).toBe('07')
    expect(selected(c)).toBe('07')
    expect(centeredText(c)).toBe('07')
  })

  test('formatValue y formatValueText; aria-labelledby; props nativas y ref al spinbutton, className y style al contenedor', async () => {
    const ref = { current: null as HTMLDivElement | null }
    const c = await render(
      <>
        <span id="lbl">Guests</span>
        <ScrollField
          aria-labelledby="lbl"
          min={1}
          max={12}
          defaultValue={3}
          formatValue={String}
          formatValueText={(n) => `${n} guests`}
          data-x="1"
          ref={ref}
          className="extra"
          style={{ marginTop: 3 }}
        />
      </>,
    )
    const s = scroller(c)
    expect(s.getAttribute('aria-labelledby')).toBe('lbl')
    expect(s.getAttribute('aria-valuetext')).toBe('3 guests')
    expect(items(c)[0]!.textContent).toBe('1')
    expect(s.dataset['x']).toBe('1')
    expect(ref.current).toBe(s)
    const root = q(c, '.mk-scroll-field')
    expect(root.classList.contains('extra')).toBe(true)
    expect(root.style.marginTop).toBe('3px')
  })

  test('sin valor (null): descansa en el primero sin resaltarlo ni aria-valuenow', async () => {
    const c = await render(<Field value={null} />)
    expect(scroller(c).hasAttribute('aria-valuenow')).toBe(false)
    expect(selected(c)).toBeNull()
    expect(centeredText(c)).toBe('00')
    expect(q(c, '.mk-scroll-field').hasAttribute('data-empty')).toBe(true)
  })
})

describe('teclado (spinbutton de APG)', () => {
  test('flechas, Re Pág, Av Pág, Inicio, Fin y dígitos; sin wrap se detiene en los extremos', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={58} onValueChange={onValueChange} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(scroller(c))
    await userEvent.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith(59, expect.objectContaining({ type: 'keydown' }))
    await userEvent.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{PageDown}')
    expect(onValueChange).toHaveBeenLastCalledWith(49, expect.anything())
    await userEvent.keyboard('{Home}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('0')
    await userEvent.keyboard('{ArrowDown}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('0')
    await userEvent.keyboard('{End}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('59')
    await userEvent.keyboard('{PageUp}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('59')
    // Dígitos: "4" y "5" eligen 45; "7" después de 45 (fuera de rango, 457) vuelve a empezar.
    await userEvent.keyboard('45')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('45')
    await userEvent.keyboard('7')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('7')
    // La rueda llega al valor (suave o no, termina en el medio).
    await expect.poll(() => centeredText(c)).toBe('07')
  })

  test('con wrap, las flechas y las páginas dan la vuelta (y la rueda salta sin recorrer la lista)', async () => {
    const c = await render(<Field defaultValue={59} wrap pageStep={15} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('0')
    await expect.poll(() => centeredText(c)).toBe('00')
    await userEvent.keyboard('{ArrowDown}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('59')
    await userEvent.keyboard('{PageUp}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('14')
    await expect.poll(() => centeredText(c)).toBe('14')
  })

  test('teclas seguidas mientras la rueda se mueve: termina en el último valor sin avisos de más', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={10} onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowDown}')
    expect(onValueChange.mock.calls.map((call) => call[0])).toEqual([11, 12, 13, 12])
    await expect.poll(() => centeredText(c)).toBe('12')
    await expect.poll(() => scroller(c).scrollTop % 52).toBeCloseTo(0, 0)
    // Los desplazamientos propios no avisan al terminar.
    await new Promise((r) => setTimeout(r, 400))
    expect(onValueChange).toHaveBeenCalledTimes(4)
    expect(centeredText(c)).toBe('12')
  })

  test('Espacio no desplaza la lista; con Ctrl o Alt las teclas no cambian el valor', async () => {
    const c = await render(<Field defaultValue={10} />)
    await userEvent.tab()
    const top = scroller(c).scrollTop
    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    scroller(c).dispatchEvent(space)
    expect(space.defaultPrevented).toBe(true)
    await userEvent.keyboard('{Control>}{ArrowUp}{/Control}')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe('10')
    // Un desplazamiento mueve al menos un lugar entero (52); el ajuste puede correr unos píxeles después del Tab en el
    // WebKit de Linux del CI (1 px el 2026-11-30, 2 px el 2026-12-04): el umbral es medio lugar, que separa las dos cosas.
    expect(Math.abs(scroller(c).scrollTop - top)).toBeLessThan(26)
  })
})

describe('desplazamiento → valor', () => {
  test('la rueda del mouse termina en un número, que pasa a ser el valor (una vez, con el evento scrollend)', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={10} onValueChange={onValueChange} />)
    await commands.wheel('.mk-scroll-field-scroller', 60)
    await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
    const [value, event] = onValueChange.mock.calls[0]!
    expect(value).toBeGreaterThan(10)
    expect(event.type).toBe('scrollend')
    expect(scroller(c).getAttribute('aria-valuenow')).toBe(String(value))
    // Quieta en un número: el desplazamiento es un múltiplo del alto de un número.
    expect(scroller(c).scrollTop % 52).toBeCloseTo(0, 0)
    expect(centeredText(c)).toBe(String(value).padStart(2, '0'))
    expect(selected(c)).toBe(String(value).padStart(2, '0'))
  })

  test('un desplazamiento que termina entre dos números se ajusta al más cercano (scroll snapping)', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={0} onValueChange={onValueChange} />)
    scroller(c).scrollTop = 3 * 52 + 20
    await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
    expect(onValueChange.mock.calls[0]![0]).toBe(3)
    expect(scroller(c).scrollTop).toBeCloseTo(3 * 52, 0)
  })

  test('clic en un número que no está en el medio lo elige y la rueda lo centra', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={20} onValueChange={onValueChange} />)
    await userEvent.click(items(c)[21]!, { force: true })
    // En Firefox, Playwright desplaza la rueda para mostrar el número entero antes del clic (comprobado el
    // 2026-11-30): el valor llega por ese desplazamiento (scrollend) y el clic ya no cambia nada.
    expect(onValueChange).toHaveBeenCalledWith(21, expect.objectContaining({ type: expect.stringMatching(/^(click|scrollend)$/) }))
    await expect.poll(() => centeredText(c)).toBe('21')
    expect(document.activeElement).toBe(scroller(c))
    // El desplazamiento propio no vuelve a avisar.
    await frame()
    await frame()
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  test('controlado: sigue al valor de la app sin avisar', async () => {
    const onValueChange = spy()
    function Controlled() {
      const [v, setV] = useState(5)
      return (
        <>
          <Field value={v} onValueChange={onValueChange} />
          <button type="button" onClick={() => setV(40)}>
            set
          </button>
        </>
      )
    }
    const c = await render(<Controlled />)
    await userEvent.click(q(c, 'button'))
    await expect.poll(() => centeredText(c)).toBe('40')
    await frame()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('controlado: si la app no acepta lo que el usuario elige, la rueda vuelve a su valor', async () => {
    const onValueChange = spy()
    // Fijo en 12: la app no acepta lo que el usuario elige.
    const d = await render(<ScrollField label="Fixed" min={0} max={59} value={12} onValueChange={onValueChange} />)
    // Se espera el fin del desplazamiento propio del montaje (hasta entonces, la rueda va hacia su valor).
    await frame()
    await frame()
    scroller(d).scrollTop = 20 * 52
    await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
    expect(onValueChange.mock.calls[0]![0]).toBe(20)
    await expect.poll(() => centeredText(d)).toBe('12')
    expect(scroller(d).getAttribute('aria-valuenow')).toBe('12')
  })

  test('sin valor, mover la rueda elige un número; montar no elige nada', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={null} onValueChange={onValueChange} />)
    await frame()
    await frame()
    expect(onValueChange).not.toHaveBeenCalled()
    scroller(c).scrollTop = 2 * 52
    await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
    expect(onValueChange.mock.calls[0]![0]).toBe(2)
    expect(selected(c)).toBe('02')
  })

  test('con movimiento reducido, el teclado lleva la rueda sin animar', async () => {
    await commands.reduceMotion(true)
    try {
      const c = await render(<Field defaultValue={10} />)
      await userEvent.tab()
      await userEvent.keyboard('{ArrowUp}')
      // Sin animación, la posición ya es la final en el cuadro siguiente.
      await frame()
      expect(scroller(c).scrollTop).toBeCloseTo(11 * 52, 0)
    } finally {
      await commands.reduceMotion(false)
    }
  })
})

describe('posición inicial y HTML del servidor', () => {
  test('el HTML del servidor ya muestra el valor en el medio (corrimiento con translate); al hidratar pasa al desplazamiento real sin moverse', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = <Field defaultValue={37} />
    const host = document.createElement('div')
    host.innerHTML = renderToString(ui)
    document.body.append(host)
    try {
      await document.fonts.ready
      expect(scroller(host).hasAttribute('data-ready')).toBe(false)
      expect(centeredText(host)).toBe('37')
      const before = rect(items(host)[37]!).top
      const { root, recoverable } = await hydrate(host, ui)
      expect(recoverable).toEqual([])
      expect(scroller(host).hasAttribute('data-ready')).toBe(true)
      expect(scroller(host).scrollTop).toBeCloseTo(37 * 52, 0)
      expect(rect(items(host)[37]!).top).toBeCloseTo(before, 0)
      expect(errors).not.toHaveBeenCalled()
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })

  test('oculta al montar (display: none, como en un diálogo cerrado): al mostrarse está en el valor', async () => {
    function Hidden() {
      const [shown, setShown] = useState(false)
      return (
        <>
          <div style={{ display: shown ? 'block' : 'none' }}>
            <Field defaultValue={44} />
          </div>
          <button type="button" onClick={() => setShown(true)}>
            show
          </button>
        </>
      )
    }
    const c = await render(<Hidden />)
    expect(scroller(c).hasAttribute('data-ready')).toBe(false)
    await userEvent.click(q(c, 'button'))
    await expect.poll(() => scroller(c).hasAttribute('data-ready')).toBe(true)
    expect(centeredText(c)).toBe('44')
    expect(scroller(c).scrollTop).toBeCloseTo(44 * 52, 0)
  })
})

describe('medidas y colores (Compose)', () => {
  test('100 × 120, forma Large, Surface Container Lowest; números de 52 en Display Medium Outline; el elegido en Display Large Emphasized On Surface', async () => {
    const c = await render(<Field defaultValue={30} />)
    const root = q(c, '.mk-scroll-field')
    expect(rect(root).width).toBeCloseTo(100, 1)
    expect(rect(root).height).toBeCloseTo(120, 1)
    expect(style(root).borderTopLeftRadius).toBe('16px')
    expect(style(root).backgroundColor).toBe(roleColor('surface-container-lowest'))
    const [plain, chosen] = [items(c)[31]!, items(c)[30]!]
    expect(rect(plain).height).toBeCloseTo(52, 1)
    expect(style(plain).fontSize).toBe('45px')
    expect(style(plain).color).toBe(roleColor('outline'))
    expect(style(chosen).fontSize).toBe('57px')
    expect(style(chosen).fontWeight).toBe('500')
    expect(style(chosen).color).toBe(roleColor('on-surface'))
    // El elegido, centrado en la rueda.
    const mid = rect(root).top + 60
    expect((rect(chosen).top + rect(chosen).bottom) / 2).toBeCloseTo(mid, 0)
    // Sin barra de desplazamiento visible.
    expect(scroller(c).offsetWidth - scroller(c).clientWidth).toBe(0)
  })

  test('foco de teclado: anillo visible con la forma de la rueda', async () => {
    const c = await render(<Field defaultValue={1} />)
    const ring = q(c, '.mk-focus-ring')
    expect(style(ring).opacity).toBe('0')
    await userEvent.tab()
    expect(style(ring).opacity).toBe('1')
    expect(style(ring).borderTopLeftRadius).toBe('16px')
  })

  test('deshabilitado: sin foco ni desplazamiento, aria-disabled, contenido al 38 %; un clic no elige', async () => {
    const onValueChange = spy()
    const c = await render(<Field defaultValue={3} disabled onValueChange={onValueChange} />)
    const s = scroller(c)
    expect(s.hasAttribute('tabindex')).toBe(false)
    expect(s.getAttribute('aria-disabled')).toBe('true')
    expect(style(s).overflowY).toBe('hidden')
    expect(style(items(c)[3]!).color).toMatch(/0\.38|color-mix|oklab|rgba/)
    await userEvent.click(items(c)[4]!, { force: true })
    expect(onValueChange).not.toHaveBeenCalled()
  })
})
