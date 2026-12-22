import { createRef, useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { BookmarkIcon, EditIcon, ShareIcon, StarIcon } from '../../icons/icons.tsx'
import { Group } from '../../atoms/Group/Group.tsx'
import { Button, type ButtonSize } from '../../molecules/Button/Button.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import { Toolbar } from '../Toolbar/Toolbar.tsx'
import { Tooltip } from '../Tooltip/Tooltip.tsx'
import { ButtonGroup } from './ButtonGroup.tsx'
import { ButtonGroupIconItem, ButtonGroupItem } from './ButtonGroupItem.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => {
  const el = c.querySelector<T>(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el
}
const all = (c: ParentNode, sel: string) => [...c.querySelectorAll<HTMLElement>(sel)]
const rect = (el: Element) => el.getBoundingClientRect()
const px = (v: string) => Number.parseFloat(v)
/** Radios lógicos [inicio-inicio, inicio-fin, fin-inicio, fin-fin] en px. */
const corners = (el: Element) => {
  const s = style(el)
  return [s.borderStartStartRadius, s.borderStartEndRadius, s.borderEndStartRadius, s.borderEndEndRadius].map(px)
}

const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
// Kit (05-medidas.md § Button groups): alto, interior en reposo, interior al presionar (tokens).
const CONNECTED: Record<ButtonSize, { height: number; inner: number; pressed: number }> = {
  xs: { height: 32, inner: 4, pressed: 4 },
  sm: { height: 40, inner: 8, pressed: 4 },
  md: { height: 56, inner: 8, pressed: 4 },
  lg: { height: 96, inner: 16, pressed: 12 },
  xl: { height: 136, inner: 20, pressed: 16 },
}

function Connected({ size = 'sm', shape, dir }: { size?: ButtonSize; shape?: 'square'; dir?: 'rtl' }) {
  return (
    // Ancho propio: en la ventana de las pruebas (414) los tamaños grandes pasarían a otra fila.
    <div dir={dir} style={{ width: 800 }}>
      <ButtonGroup variant="connected" label="Vista" selectionMode="single" defaultValue={null}>
        <ButtonGroupItem className="s0" value="d" size={size} shape={shape}>D</ButtonGroupItem>
        <ButtonGroupItem className="s1" value="s" size={size} shape={shape}>S</ButtonGroupItem>
        <ButtonGroupItem className="s2" value="m" size={size} shape={shape}>M</ButtonGroupItem>
      </ButtonGroup>
    </div>
  )
}

describe('estructura y accesibilidad', () => {
  test('es un role="toolbar" con nombre, orientación y la variante', async () => {
    const c = await render(<Connected />)
    const g = q(c, '[role="toolbar"]')
    expect(g.getAttribute('aria-label')).toBe('Vista')
    expect(g.getAttribute('aria-orientation')).toBe('horizontal')
    expect(g.dataset.variant).toBe('connected')
    expect(g.classList.contains('mk-group')).toBe(true)
  })

  test('el nombre también por aria-labelledby', async () => {
    const c = await render(
      <>
        <span id="t">Formato</span>
        <ButtonGroup aria-labelledby="t"><Button>A</Button><Button>B</Button></ButtonGroup>
      </>,
    )
    expect(q(c, '[role="toolbar"]').getAttribute('aria-labelledby')).toBe('t')
  })

  test('con selección, los ítems son toggles con aria-pressed y el value nativo', async () => {
    const c = await render(
      <ButtonGroup label="V" selectionMode="single" defaultValue="b">
        <ButtonGroupItem value="a">A</ButtonGroupItem>
        <ButtonGroupItem value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    const [a, b] = all(c, 'button')
    expect(a?.getAttribute('aria-pressed')).toBe('false')
    expect(b?.getAttribute('aria-pressed')).toBe('true')
    expect(b?.getAttribute('value')).toBe('b')
  })

  test('sin selección, los ítems son botones comunes (sin aria-pressed)', async () => {
    const c = await render(
      <ButtonGroup label="V"><ButtonGroupItem value="a">A</ButtonGroupItem></ButtonGroup>,
    )
    expect(q(c, 'button').hasAttribute('aria-pressed')).toBe(false)
  })

  test('el ítem de icono lleva el nombre de label', async () => {
    const c = await render(
      <ButtonGroup label="V" selectionMode="multiple">
        <ButtonGroupIconItem value="e" label="Editar"><EditIcon /></ButtonGroupIconItem>
      </ButtonGroup>,
    )
    const b = q(c, 'button')
    expect(b.getAttribute('aria-label')).toBe('Editar')
    expect(b.getAttribute('aria-pressed')).toBe('false')
  })

  test('props nativas, clase y ref llegan al <div role="toolbar">', async () => {
    const ref = createRef<HTMLDivElement>()
    const onKeyDown = vi.fn()
    const c = await render(
      <ButtonGroup label="V" ref={ref} id="g" className="propia" data-x="1" onKeyDown={onKeyDown}>
        <Button>A</Button>
      </ButtonGroup>,
    )
    const g = q(c, '#g')
    expect(ref.current).toBe(g)
    expect(g.className).toBe('mk-button-group propia')
    expect(g.dataset.x).toBe('1')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    expect(onKeyDown).toHaveBeenCalled()
  })

  test('un ítem fuera de un ButtonGroup lanza MK_PART_OUTSIDE_PARENT', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<ButtonGroupItem value="a">A</ButtonGroupItem>)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT' })
    error.mockRestore()
  })

  test('un hijo que no es un botón en el connected avisa MK_BUTTON_GROUP_FOREIGN_CHILD', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <ButtonGroup variant="connected" label="V">
        <span><Button>A</Button></span>
        <Button>B</Button>
      </ButtonGroup>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Fix:'), expect.objectContaining({ code: 'MK_BUTTON_GROUP_FOREIGN_CHILD', tags: ['span'] }))
    warn.mockRestore()
  })

  test('con Button, IconButton y un Tooltip alrededor no avisa', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <ButtonGroup variant="connected" label="V">
        <Button>A</Button>
        <Tooltip><IconButton label="Compartir"><ShareIcon /></IconButton></Tooltip>
      </ButtonGroup>,
    )
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('selección', () => {
  test('single no controlado: elegir uno desmarca el anterior; volver a tocarlo lo desmarca', async () => {
    const onValueChange = vi.fn()
    const c = await render(
      <ButtonGroup label="V" selectionMode="single" defaultValue="a" onValueChange={onValueChange}>
        <ButtonGroupItem value="a">A</ButtonGroupItem>
        <ButtonGroupItem value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    const [a, b] = all(c, 'button') as [HTMLElement, HTMLElement]
    await userEvent.click(b)
    expect(onValueChange).toHaveBeenLastCalledWith('b', expect.anything())
    expect(a.getAttribute('aria-pressed')).toBe('false')
    expect(b.getAttribute('aria-pressed')).toBe('true')
    await userEvent.click(b)
    expect(onValueChange).toHaveBeenLastCalledWith(null, expect.anything())
    expect(b.getAttribute('aria-pressed')).toBe('false')
  })

  test('single con required: tocar el elegido no lo desmarca', async () => {
    const onValueChange = vi.fn()
    const c = await render(
      <ButtonGroup label="V" selectionMode="single" required defaultValue="a" onValueChange={onValueChange}>
        <ButtonGroupItem value="a">A</ButtonGroupItem>
        <ButtonGroupItem value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    const a = q(c, 'button')
    await userEvent.click(a)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(a.getAttribute('aria-pressed')).toBe('true')
  })

  test('multiple: marca y desmarca en el orden de los clics', async () => {
    const onValueChange = vi.fn()
    const c = await render(
      <ButtonGroup label="V" selectionMode="multiple" onValueChange={onValueChange}>
        <ButtonGroupItem value="a">A</ButtonGroupItem>
        <ButtonGroupItem value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    const [a, b] = all(c, 'button') as [HTMLElement, HTMLElement]
    await userEvent.click(b)
    await userEvent.click(a)
    expect(onValueChange).toHaveBeenLastCalledWith(['b', 'a'], expect.anything())
    await userEvent.click(b)
    expect(onValueChange).toHaveBeenLastCalledWith(['a'], expect.anything())
    expect(a.getAttribute('aria-pressed')).toBe('true')
    expect(b.getAttribute('aria-pressed')).toBe('false')
  })

  test('controlado: sin actualizar value no cambia; con estado sí', async () => {
    function Controlled() {
      const [v, setV] = useState<string | null>('a')
      return (
        <ButtonGroup label="V" selectionMode="single" value={v} onValueChange={setV}>
          <ButtonGroupItem value="a">A</ButtonGroupItem>
          <ButtonGroupItem value="b">B</ButtonGroupItem>
        </ButtonGroup>
      )
    }
    const fixed = await render(
      <ButtonGroup label="V" selectionMode="single" value="a">
        <ButtonGroupItem value="a">A</ButtonGroupItem>
        <ButtonGroupItem value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    await userEvent.click(all(fixed, 'button')[1] as HTMLElement)
    expect(all(fixed, 'button')[1]?.getAttribute('aria-pressed')).toBe('false')
    const c = await render(<Controlled />)
    await userEvent.click(all(c, 'button')[1] as HTMLElement)
    expect(all(c, 'button')[1]?.getAttribute('aria-pressed')).toBe('true')
  })

  test('el onClick propio corre antes y preventDefault evita el cambio', async () => {
    const onValueChange = vi.fn()
    const c = await render(
      <ButtonGroup label="V" selectionMode="multiple" onValueChange={onValueChange}>
        <ButtonGroupItem value="a" onClick={(e) => e.preventDefault()}>A</ButtonGroupItem>
      </ButtonGroup>,
    )
    await userEvent.click(q(c, 'button'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('useButtonGroup no hace falta para el valor: el grupo lo reparte (Enter y Espacio activan)', async () => {
    const c = await render(
      <ButtonGroup label="V" selectionMode="multiple">
        <ButtonGroupItem value="a">A</ButtonGroupItem>
        <ButtonGroupItem value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard(' ')
    expect(all(c, 'button').map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true'])
  })
})

describe('teclado (foco itinerante)', () => {
  test('una sola parada de Tab; flechas con vuelta, Inicio y Fin; saltea deshabilitados', async () => {
    const c = await render(
      <>
        <ButtonGroup label="V">
          <Button className="b0">A</Button>
          <Button className="b1" disabled>B</Button>
          <Button className="b2">C</Button>
          <Button className="b3">D</Button>
        </ButtonGroup>
        <button type="button" className="after">después</button>
      </>,
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(q(c, '.b0'))
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(q(c, '.b2'))
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(q(c, '.b3'))
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(q(c, '.b0'))
    await userEvent.keyboard('{Home}{ArrowLeft}')
    expect(document.activeElement).toBe(q(c, '.b3'))
    await userEvent.tab()
    expect(document.activeElement).toBe(q(c, '.after'))
  })

  test('en RTL la flecha izquierda avanza', async () => {
    const c = await render(
      <div dir="rtl">
        <ButtonGroup label="V"><Button className="b0">A</Button><Button className="b1">B</Button></ButtonGroup>
      </div>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(q(c, '.b1'))
  })

  test('en vertical, arriba y abajo', async () => {
    const c = await render(
      <ButtonGroup label="V" variant="connected" orientation="vertical">
        <Button className="b0">A</Button><Button className="b1">B</Button>
      </ButtonGroup>,
    )
    expect(q(c, '[role="toolbar"]').getAttribute('aria-orientation')).toBe('vertical')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(q(c, '.b1'))
  })
})

describe('connected: forma por posición', () => {
  for (const size of SIZES) {
    test(`${size}: exteriores la mitad del alto, interiores ${CONNECTED[size].inner}, separación 2`, async () => {
      const { height, inner } = CONNECTED[size]
      const c = await render(<Connected size={size} />)
      const [s0, s1, s2] = [q(c, '.s0'), q(c, '.s1'), q(c, '.s2')]
      const r = height / 2
      expect(rect(s0).height).toBeCloseTo(height, 2)
      expect(corners(s0)).toEqual([r, inner, r, inner])
      expect(corners(s1)).toEqual([inner, inner, inner, inner])
      expect(corners(s2)).toEqual([inner, r, inner, r])
      expect(rect(s1).left - rect(s0).right).toBeCloseTo(2, 2)
      expect(rect(s2).left - rect(s1).right).toBeCloseTo(2, 2)
    })
  }

  test('square: las exteriores como las interiores', async () => {
    const c = await render(<Connected size="md" shape="square" />)
    expect(corners(q(c, '.s0'))).toEqual([8, 8, 8, 8])
    expect(corners(q(c, '.s2'))).toEqual([8, 8, 8, 8])
  })

  test('RTL: el primero queda a la derecha con las esquinas redondas de ese lado', async () => {
    const c = await render(<Connected dir="rtl" />)
    const s0 = q(c, '.s0')
    expect(rect(s0).left).toBeGreaterThan(rect(q(c, '.s2')).left)
    expect(px(style(s0).borderTopRightRadius)).toBe(20)
    expect(px(style(s0).borderTopLeftRadius)).toBe(8)
  })

  test('vertical: las de arriba del primero y las de abajo del último', async () => {
    const c = await render(
      <ButtonGroup variant="connected" orientation="vertical" label="V">
        <Button className="s0">A</Button><Button className="s1">B</Button>
      </ButtonGroup>,
    )
    expect(corners(q(c, '.s0'))).toEqual([20, 20, 8, 8])
    expect(corners(q(c, '.s1'))).toEqual([8, 8, 20, 20])
    // Todos del ancho del grupo.
    expect(rect(q(c, '.s0')).width).toBeCloseTo(rect(q(c, '[role="toolbar"]')).width, 2)
    expect(rect(q(c, '.s1')).top - rect(q(c, '.s0')).bottom).toBeCloseTo(2, 2)
  })

  test('seleccionado: redondo entero en cualquier posición', async () => {
    const c = await render(<Connected size="lg" />)
    await userEvent.click(q(c, '.s1'))
    expect(corners(q(c, '.s1'))).toEqual([48, 48, 48, 48])
    await userEvent.click(q(c, '.s0'))
    expect(corners(q(c, '.s0'))).toEqual([48, 48, 48, 48])
  })

  test('presionado: se achican solo las interiores (sm 8 → 4)', async () => {
    const c = await render(<Connected />)
    await commands.pressDown('.s0')
    await expect.poll(() => corners(q(c, '.s0'))).toEqual([20, 4, 20, 4])
    await commands.pressUp()
    // Al soltar, el clic lo elige: redondo entero.
    await expect.poll(() => corners(q(c, '.s0'))).toEqual([20, 20, 20, 20])
  })

  test('presionado del seleccionado: interiores presionadas, exteriores redondas (lg)', async () => {
    const c = await render(
      <ButtonGroup variant="connected" label="V" selectionMode="single" defaultValue="b">
        <ButtonGroupItem className="s0" value="a" size="lg">A</ButtonGroupItem>
        <ButtonGroupItem className="s1" value="b" size="lg">B</ButtonGroupItem>
        <ButtonGroupItem className="s2" value="c" size="lg">C</ButtonGroupItem>
      </ButtonGroup>,
    )
    await commands.pressDown('.s1')
    await expect.poll(() => corners(q(c, '.s1'))).toEqual([12, 12, 12, 12])
    await commands.pressUp()
  })

  test('hover y foco no cambian la forma (decisión del conflicto con el kit)', async () => {
    const c = await render(<Connected />)
    const s1 = q(c, '.s1')
    await userEvent.hover(s1)
    expect(corners(s1)).toEqual([8, 8, 8, 8])
    await userEvent.tab()
    expect(corners(q(c, '.s0'))).toEqual([20, 8, 20, 8])
  })

  test('IconButton angosto: exterior la mitad del lado más corto', async () => {
    const c = await render(
      <ButtonGroup variant="connected" label="V">
        <IconButton className="s0" label="A" width="narrow" size="md"><StarIcon /></IconButton>
        <IconButton className="s1" label="B" size="md"><StarIcon /></IconButton>
      </ButtonGroup>,
    )
    expect(rect(q(c, '.s0')).width).toBeCloseTo(48, 2)
    expect(corners(q(c, '.s0'))).toEqual([24, 8, 24, 8])
  })

  test('un Tooltip entre los hijos no corre las esquinas del último', async () => {
    const c = await render(
      <ButtonGroup variant="connected" label="V">
        <Tooltip><IconButton className="s0" label="A"><EditIcon /></IconButton></Tooltip>
        <Tooltip><IconButton className="s1" label="B"><BookmarkIcon /></IconButton></Tooltip>
      </ButtonGroup>,
    )
    expect(corners(q(c, '.s1'))).toEqual([8, 20, 8, 20])
  })

  test('el radio se anima con el resorte FastSpatial', () => {
    return render(<Connected />).then((c) => {
      const t = withMotion(() => style(q(c, '.s1')).transitionProperty)
      expect(t).toContain('border-radius')
    })
  })
})

// Como el FlowRow de las muestras connected de Compose (ADR-0031, actualización de 2026-12-21).
describe('connected: lo que no entra pasa a otra fila', () => {
  const LABELS = ['System', 'Standard', 'Medium', 'High']
  function Narrow({ width = 288, size = 'sm', orientation, dir }: {
    width?: number | string
    size?: ButtonSize
    orientation?: 'vertical' | undefined
    dir?: 'rtl'
  }) {
    return (
      <div dir={dir} style={{ width }}>
        <ButtonGroup
          variant="connected"
          label="Contrast"
          selectionMode="single"
          defaultValue="Standard"
          orientation={orientation}
          style={{ maxHeight: orientation ? 100 : undefined }}
        >
          {LABELS.map((l) => <ButtonGroupItem key={l} value={l} size={size}>{l}</ButtonGroupItem>)}
        </ButtonGroup>
      </div>
    )
  }
  const rows = (c: ParentNode) => {
    const tops = new Map<number, string[]>()
    for (const b of all(c, 'button')) {
      const top = Math.round(rect(b).top)
      tops.set(top, [...(tops.get(top) ?? []), b.textContent])
    }
    return [...tops.values()]
  }

  test('a 288 (una ventana de 320) usa dos filas a 2, sin desbordar ni achicar los botones', async () => {
    const c = await render(<Narrow width={600} />)
    const widths = all(c, 'button').map((b) => rect(b).width)
    expect(rows(c)).toEqual([LABELS])
    const n = await render(<Narrow />)
    expect(rows(n)).toEqual([['System', 'Standard', 'Medium'], ['High']])
    const g = q(n, '[role="toolbar"]')
    expect(g.scrollWidth).toBeLessThanOrEqual(g.clientWidth)
    all(n, 'button').forEach((b, i) => expect(rect(b).width).toBeCloseTo(widths[i]!, 1))
    const buttons = all(n, 'button')
    expect(rect(buttons[3]!).top - rect(buttons[0]!).bottom).toBeCloseTo(2, 1)
  })

  test('exteriores: el inicio del primero y el final del último, como en una fila', async () => {
    const c = await render(<Narrow />)
    const [first, , third, last] = all(c, 'button')
    expect(corners(first!)).toEqual([20, 8, 20, 8])
    expect(corners(third!)).toEqual([8, 8, 8, 8])
    expect(corners(last!)).toEqual([8, 20, 8, 20])
  })

  test('RTL: las filas empiezan a la derecha', async () => {
    const c = await render(<Narrow dir="rtl" />)
    const [first, , , last] = all(c, 'button')
    expect(rows(c)).toHaveLength(2)
    expect(rect(last!).right).toBeCloseTo(rect(first!).right, 1)
  })

  test('las flechas siguen el orden de lectura entre filas', async () => {
    const c = await render(<Narrow />)
    const buttons = all(c, 'button')
    buttons[2]!.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(buttons[3])
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(buttons[0])
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(buttons[3])
  })

  test('dentro de una Toolbar horizontal sigue en una fila: la barra tiene alto fijo y se desplaza', async () => {
    const c = await render(
      <div style={{ width: 288 }}>
        <Toolbar variant="docked" label="Tools">
          <ButtonGroup variant="connected" label="Contrast">
            {LABELS.map((l) => <Button key={l} variant="tonal">{l}</Button>)}
          </ButtonGroup>
        </Toolbar>
      </div>,
    )
    expect(rows(c)).toEqual([LABELS])
  })

  test('en columna no se parte en varias, aunque el alto no alcance', async () => {
    const c = await render(<Narrow orientation="vertical" />)
    expect(rows(c)).toHaveLength(4)
  })

  test.each([
    ['xs', undefined],
    ['sm', undefined],
    ['xs', 'vertical'],
    ['sm', 'vertical'],
  ] as const)('%s %s: el área táctil no pisa lo visible de la fila de arriba, y sigue por debajo de la última', async (size, orientation) => {
    const c = await render(<Narrow size={size} orientation={orientation} width={size === 'xs' && !orientation ? 220 : 288} />)
    const buttons = all(c, 'button')
    const last = buttons[3]!
    const x = rect(last).left + rect(last).width / 2
    const at = (y: number) => document.elementFromPoint(x, y)?.closest('button')?.textContent
    // El de la fila de arriba que está justo sobre el último.
    const over = buttons.findLast((b) => rect(b).bottom <= rect(last).top && rect(b).left <= x && rect(b).right >= x)!
    expect(at(rect(over).bottom - 1)).toBe(over.textContent)
    expect(at(rect(last).top + 1)).toBe('High')
    expect(at(rect(last).bottom + (size === 'xs' ? 7 : 3))).toBe('High')
  })
})

describe('colores (tonal de toggle del kit)', () => {
  test('sin seleccionar Secondary Container, seleccionado Secondary', async () => {
    const c = await render(<Connected />)
    const s0 = q(c, '.s0')
    expect(style(s0).backgroundColor).toBe(roleColor('secondary-container'))
    expect(style(s0).color).toBe(roleColor('on-secondary-container'))
    await userEvent.click(s0)
    expect(style(s0).backgroundColor).toBe(roleColor('secondary'))
    expect(style(s0).color).toBe(roleColor('on-secondary'))
  })

  test('deshabilitado: On Surface al 10 % y sin parada de Tab', async () => {
    const c = await render(
      <ButtonGroup variant="connected" label="V" selectionMode="single">
        <ButtonGroupItem className="s0" value="a" disabled>A</ButtonGroupItem>
        <ButtonGroupItem className="s1" value="b">B</ButtonGroupItem>
      </ButtonGroup>,
    )
    const s0 = q<HTMLButtonElement>(c, '.s0')
    expect(s0.disabled).toBe(true)
    expect(style(s0).backgroundColor).not.toBe(roleColor('secondary-container'))
    await userEvent.tab()
    expect(document.activeElement).toBe(q(c, '.s1'))
  })

  test('en el standard el ítem usa el estilo por defecto del Button (filled)', async () => {
    const c = await render(
      <ButtonGroup label="V" selectionMode="single" defaultValue="a">
        <ButtonGroupItem className="s0" value="a">A</ButtonGroupItem>
      </ButtonGroup>,
    )
    expect(q(c, '.s0').dataset.variant).toBe('filled')
  })
})

describe('standard', () => {
  const GAPS: Record<ButtonSize, number> = { xs: 18, sm: 12, md: 8, lg: 8, xl: 8 }
  for (const size of SIZES) {
    test(`${size}: separación ${GAPS[size]} y cada botón conserva su forma`, async () => {
      const c = await render(
        <ButtonGroup label="V">
          <IconButton className="b0" label="A" size={size}><EditIcon /></IconButton>
          <IconButton className="b1" label="B" size={size}><ShareIcon /></IconButton>
        </ButtonGroup>,
      )
      const [b0, b1] = [q(c, '.b0'), q(c, '.b1')]
      expect(rect(b1).left - rect(b0).right).toBeCloseTo(GAPS[size], 2)
      const r = CONNECTED[size].height / 2
      expect(corners(b0)).toEqual([r, r, r, r])
    })
  }

  test('presionar el del medio lo ensancha 15 % (la mitad de cada lado) y achica a los vecinos', async () => {
    const c = await render(
      <ButtonGroup label="V" className="g">
        <Button className="b0">Uno</Button>
        <Button className="b1">Dos dos</Button>
        <Button className="b2">Tres</Button>
      </ButtonGroup>,
    )
    const [b0, b1, b2] = [q(c, '.b0'), q(c, '.b1'), q(c, '.b2')]
    const before = [b0, b1, b2].map((el) => rect(el))
    const grow = Math.round(Math.min((0.15 * before[1]!.width) / 2, 16))
    await commands.pressDown('.b1')
    await expect.poll(() => rect(b1).width).toBeCloseTo(before[1]!.width + 2 * grow, 1)
    expect(rect(b0).width).toBeCloseTo(before[0]!.width - grow, 1)
    expect(rect(b2).width).toBeCloseTo(before[2]!.width - grow, 1)
    // Nada más se corre: los bordes de afuera y la separación quedan.
    expect(rect(b0).left).toBeCloseTo(before[0]!.left, 1)
    expect(rect(b2).right).toBeCloseTo(before[2]!.right, 1)
    expect(rect(b1).left - rect(b0).right).toBeCloseTo(12, 1)
    await commands.pressUp()
    await expect.poll(() => rect(b1).width).toBeCloseTo(before[1]!.width, 1)
  })

  test('presionar el primero toma todo del siguiente, hasta su relleno', async () => {
    const c = await render(
      <ButtonGroup label="V">
        <Button className="b0">Primero largo</Button>
        <Button className="b1">Dos</Button>
      </ButtonGroup>,
    )
    const [b0, b1] = [q(c, '.b0'), q(c, '.b1')]
    const w0 = rect(b0).width
    const w1 = rect(b1).width
    const grow = Math.round(Math.min(0.15 * w0, 16))
    await commands.pressDown('.b0')
    await expect.poll(() => rect(b0).width).toBeCloseTo(w0 + grow, 1)
    expect(rect(b1).width).toBeCloseTo(w1 - grow, 1)
    await commands.pressUp()
  })

  test('un IconButton vecino cede ancho hasta su espacio lateral (8 en sm)', async () => {
    const c = await render(
      <ButtonGroup label="V">
        <IconButton className="b0" label="A"><EditIcon /></IconButton>
        <Button className="b1">Un botón bastante largo</Button>
      </ButtonGroup>,
    )
    await commands.pressDown('.b1')
    await expect.poll(() => rect(q(c, '.b0')).width).toBeCloseTo(32, 1)
    await commands.pressUp()
  })

  test('un deshabilitado no se ensancha', async () => {
    const c = await render(
      <ButtonGroup label="V">
        <Button className="b0" disabled>Uno</Button>
        <Button className="b1">Dos</Button>
      </ButtonGroup>,
    )
    const w = rect(q(c, '.b1')).width
    await commands.pressDown('.b0')
    expect(rect(q(c, '.b1')).width).toBeCloseTo(w, 1)
    await commands.pressUp()
  })

  test('el connected no se ensancha', async () => {
    const c = await render(<Connected />)
    const w = rect(q(c, '.s0')).width
    await commands.pressDown('.s1')
    await expect.poll(() => corners(q(c, '.s1'))[0]).toBe(4)
    expect(rect(q(c, '.s0')).width).toBeCloseTo(w, 1)
    await commands.pressUp()
  })

  // Espacio presiona en los tres motores; el ensanche se mide igual que con el puntero.
  test('con Espacio también se ensancha, y se suelta al soltar la tecla', async () => {
    const c = await render(
      <ButtonGroup label="V">
        <Button className="b0">Uno</Button>
        <Button className="b1">Dos</Button>
      </ButtonGroup>,
    )
    const w = rect(q(c, '.b0')).width
    await userEvent.tab()
    await userEvent.keyboard('[Space>]')
    await expect.poll(() => rect(q(c, '.b0')).width).toBeGreaterThan(w + 1)
    await userEvent.keyboard('[/Space]')
    await expect.poll(() => rect(q(c, '.b0')).width).toBeCloseTo(w, 1)
  })

  test('el ensanche se anima con FastSpatial; con movimiento reducido, sin duración', async () => {
    const c = await render(
      <ButtonGroup label="V"><Button className="b0">Uno</Button><Button>Dos</Button></ButtonGroup>,
    )
    const b0 = q(c, '.b0')
    const read = () => withMotion(() => ({ p: style(b0).transitionProperty, d: style(b0).transitionDuration }))
    expect(read().p).toContain('padding')
    expect(read().d.split(', ')[1]).not.toBe('0s')
    await commands.reduceMotion(true)
    try {
      await expect.poll(() => read().d.split(', ')[1]).toBe('0s')
    } finally {
      await commands.reduceMotion(false)
    }
  })
})

describe('Button e IconButton dentro de Group (ADR-0017)', () => {
  test('leen las esquinas del grupo con su radio como respaldo', async () => {
    const c = await render(
      <>
        <Group><Button className="g0">A</Button><Button className="g1">B</Button></Group>
        <Button className="solo">C</Button>
      </>,
    )
    expect(corners(q(c, '.g0'))).toEqual([16, 4, 16, 4])
    expect(corners(q(c, '.solo'))).toEqual([20, 20, 20, 20])
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

