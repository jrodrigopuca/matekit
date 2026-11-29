import { createRef } from 'react'
import { describe, expect, test, vi } from 'vitest'
import { commands, server, userEvent } from 'vitest/browser'
import { ShareIcon, StarIcon } from '../../icons/icons.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import { Menu, MenuContent, MenuItem } from '../Menu/Menu.tsx'
import {
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  type SplitButtonSize,
  type SplitButtonVariant,
} from './SplitButton.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => {
  const el = c.querySelector<T>(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el
}
const rect = (el: Element) => el.getBoundingClientRect()
const px = (v: string) => Number.parseFloat(v)
/** Radios lógicos [inicio-inicio, inicio-fin, fin-inicio, fin-fin] en px. */
const corners = (el: Element) => {
  const s = style(el)
  return [s.borderStartStartRadius, s.borderStartEndRadius, s.borderEndStartRadius, s.borderEndEndRadius].map(px)
}
const action = (c: ParentNode) => q<HTMLButtonElement>(c, '.mk-split-button-action')
const trigger = (c: ParentNode) => q<HTMLButtonElement>(c, '.mk-split-button-trigger')
const menu = (c: ParentNode) => q(c, '[role="menu"]')
const isOpen = (c: ParentNode) => menu(c).matches(':popover-open')

const SIZES: SplitButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
// Kit (05-medidas.md § Split button) y Compose (SplitButton*Tokens.kt): alto, interior en reposo y
// con hover o presionado, ancho e icono del trailing, su relleno base, y el relleno de la acción.
const SPEC: Record<
  SplitButtonSize,
  { height: number; inner: number; active: number; width: number; icon: number; space: number; lead: [number, number] }
> = {
  xs: { height: 32, inner: 4, active: 8, width: 48, icon: 22, space: 13, lead: [12, 10] },
  sm: { height: 40, inner: 4, active: 12, width: 48, icon: 22, space: 13, lead: [16, 12] },
  md: { height: 56, inner: 4, active: 12, width: 56, icon: 26, space: 15, lead: [24, 24] },
  lg: { height: 96, inner: 8, active: 20, width: 96, icon: 38, space: 29, lead: [48, 48] },
  xl: { height: 136, inner: 12, active: 20, width: 136, icon: 50, space: 43, lead: [64, 64] },
}
/** Corrimiento del centrado óptico de Compose: 0,11 × (radio del inicio − radio del final). */
const shift = (start: number, end: number) => 0.11 * (start - end)

function Split({
  size,
  variant,
  disabled,
  dir,
  onAction,
  onEdit,
  label,
}: {
  size?: SplitButtonSize
  variant?: SplitButtonVariant
  disabled?: boolean
  dir?: 'rtl'
  onAction?: () => void
  onEdit?: () => void
  label?: string
}) {
  return (
    <div dir={dir}>
      <button id="before">Antes</button>
      <SplitButton size={size} variant={variant} disabled={disabled}>
        <SplitButtonAction onClick={onAction}><ShareIcon />Enviar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label={label} />
          <MenuContent>
            <MenuItem onSelect={onEdit}>Programar</MenuItem>
            <MenuItem>Borrador</MenuItem>
            <MenuItem>Descartar</MenuItem>
          </MenuContent>
        </Menu>
      </SplitButton>
      <button id="after">Después</button>
    </div>
  )
}

describe('estructura y accesibilidad', () => {
  test('dos botones en un Group: la acción con su texto y el del menú con nombre por defecto y ARIA de menu button', async () => {
    const c = await render(<Split />)
    const root = q(c, '.mk-split-button')
    expect(root.classList.contains('mk-group')).toBe(true)
    expect(root.getAttribute('role')).toBeNull()
    expect(root.dataset.variant).toBe('filled')
    expect(root.dataset.size).toBe('sm')
    const a = action(c)
    const t = trigger(c)
    expect(a.tagName).toBe('BUTTON')
    expect(a.type).toBe('button')
    expect(a.textContent).toBe('Enviar')
    expect(a.hasAttribute('aria-haspopup')).toBe(false)
    expect(t.getAttribute('aria-label')).toBe('More options')
    expect(t.getAttribute('aria-haspopup')).toBe('menu')
    expect(t.getAttribute('aria-expanded')).toBe('false')
    expect(t.getAttribute('aria-controls')).toBe(menu(c).id)
    expect(t.querySelector('svg')).not.toBeNull()
    // Las dos partes dibujan el Button con el estilo y el tamaño del split button.
    for (const b of [a, t]) {
      expect(b.classList.contains('mk-button')).toBe(true)
      expect(b.dataset.variant).toBe('filled')
      expect(b.dataset.size).toBe('sm')
    }
    // El menú se llama como el disparador.
    expect(menu(c).getAttribute('aria-labelledby')).toBe(t.id)
  })

  test('label cambia el nombre del botón del menú; children cambia el icono', async () => {
    const c = await render(
      <SplitButton>
        <SplitButtonAction>Enviar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label="Más opciones de envío"><StarIcon className="propio" /></SplitButtonTrigger>
          <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
        </Menu>
      </SplitButton>,
    )
    expect(trigger(c).getAttribute('aria-label')).toBe('Más opciones de envío')
    expect(trigger(c).querySelectorAll('.mk-icon')).toHaveLength(1)
    expect(trigger(c).querySelector('.propio')).not.toBeNull()
  })

  test('props nativas, clase y ref llegan al <div> y a cada <button>', async () => {
    const root = createRef<HTMLDivElement>()
    const a = createRef<HTMLButtonElement>()
    const t = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const c = await render(
      <SplitButton ref={root} id="sb" className="propia" role="group" aria-label="Envío" data-x="1">
        <SplitButtonAction ref={a} className="a" name="send" data-y="2">Enviar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger ref={t} className="t" data-z="3" onClick={onClick} />
          <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
        </Menu>
      </SplitButton>,
    )
    const r = q(c, '#sb')
    expect(root.current).toBe(r)
    expect(r.className).toBe('mk-group mk-split-button propia')
    expect(r.getAttribute('role')).toBe('group')
    expect(r.getAttribute('aria-label')).toBe('Envío')
    expect(r.dataset.x).toBe('1')
    expect(a.current).toBe(action(c))
    expect(a.current?.name).toBe('send')
    expect(a.current?.dataset.y).toBe('2')
    expect(a.current?.classList.contains('a')).toBe(true)
    expect(t.current).toBe(trigger(c))
    expect(t.current?.dataset.z).toBe('3')
    await userEvent.click(trigger(c))
    expect(onClick).toHaveBeenCalledOnce()
    await expect.poll(() => isOpen(c)).toBe(true)
  })

  test('un onClick del disparador con preventDefault no abre el menú', async () => {
    const c = await render(
      <SplitButton>
        <SplitButtonAction>Enviar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger onClick={(e) => e.preventDefault()} />
          <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
        </Menu>
      </SplitButton>,
    )
    await userEvent.click(trigger(c))
    expect(isOpen(c)).toBe(false)
    expect(trigger(c).getAttribute('aria-expanded')).toBe('false')
  })

  test('las partes fuera de un SplitButton, o el disparador fuera de un Menu, lanzan MK_PART_OUTSIDE_PARENT con su nombre', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<SplitButtonAction>A</SplitButtonAction>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      message: expect.stringContaining('SplitButtonAction'),
    })
    await expect(render(<Menu><SplitButtonTrigger /></Menu>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      message: expect.stringContaining('<SplitButton>'),
    })
    await expect(render(<SplitButton><SplitButtonTrigger /></SplitButton>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      message: expect.stringMatching(/SplitButtonTrigger.*<Menu>/),
    })
    error.mockRestore()
  })
})

describe('menú', () => {
  test('clic en el del menú abre, enfoca el primero; elegir cierra y devuelve el foco', async () => {
    const onEdit = vi.fn()
    const c = await render(<Split onEdit={onEdit} />)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(trigger(c).getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement?.textContent).toBe('Programar')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(onEdit).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(trigger(c))
    expect(trigger(c).getAttribute('aria-expanded')).toBe('false')
  })

  test('la acción hace lo suyo y no abre el menú', async () => {
    const onAction = vi.fn()
    const c = await render(<Split onAction={onAction} />)
    await userEvent.click(action(c))
    expect(onAction).toHaveBeenCalledOnce()
    expect(isOpen(c)).toBe(false)
  })

  test('volver a tocar el del menú lo cierra', async () => {
    const c = await render(<Split />)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(true)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).toBe(trigger(c))
  })

  test('el menú queda debajo del split button', async () => {
    const c = await render(<Split />)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(rect(menu(c)).top).toBeGreaterThanOrEqual(rect(trigger(c)).bottom - 1)
  })
})

describe('teclado', () => {
  // Dos paradas de Tab (dos botones). En WebKit de macOS, Tab no llega a un <button> (ajuste del
  // sistema, ver CLAUDE.md): falla en local; la referencia es el WebKit de Linux del CI.
  test('dos paradas de Tab: la acción y el del menú', async () => {
    const c = await render(<Split />)
    q(c, '#before').focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(action(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger(c))
    await userEvent.tab()
    expect(document.activeElement?.id).toBe('after')
  })

  test('flecha abajo en el del menú abre y enfoca el primero; flecha arriba, el último; Escape devuelve el foco', async () => {
    const c = await render(<Split />)
    trigger(c).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(document.activeElement?.textContent).toBe('Programar')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).toBe(trigger(c))
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(document.activeElement?.textContent).toBe('Descartar')
  })

  test('flecha abajo en la acción no abre el menú', async () => {
    const c = await render(<Split />)
    action(c).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(isOpen(c)).toBe(false)
  })

  test('Espacio en el del menú abre', async () => {
    const c = await render(<Split />)
    trigger(c).focus()
    await userEvent.keyboard(' ')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(document.activeElement?.textContent).toBe('Programar')
  })
})

describe('medidas y forma', () => {
  for (const size of SIZES) {
    const s = SPEC[size]
    test(`${size}: alto ${s.height}, separación 2, exteriores redondas, interiores ${s.inner}, trailing ${s.width} con icono ${s.icon}`, async () => {
      const c = await render(<Split size={size} />)
      const [a, t] = [action(c), trigger(c)]
      const r = s.height / 2
      expect(rect(a).height).toBeCloseTo(s.height, 2)
      expect(rect(t).height).toBeCloseTo(s.height, 2)
      // Los rellenos fraccionarios del centrado óptico se redondean a 1/64 px en el diseño.
      expect(rect(t).width).toBeCloseTo(s.width, 1)
      expect(rect(t).left - rect(a).right).toBeCloseTo(2, 2)
      expect(corners(a)).toEqual([r, s.inner, r, s.inner])
      expect(corners(t)).toEqual([s.inner, r, s.inner, r])
      expect(rect(q(t, 'svg')).width).toBeCloseTo(s.icon, 2)
      // Acción: el relleno del Button, con el lado interior de Compose en XS y S.
      expect(px(style(a).paddingInlineStart)).toBeCloseTo(s.lead[0], 1)
      expect(px(style(a).paddingInlineEnd)).toBeCloseTo(s.lead[1], 1)
      // Trailing: centrado óptico, corrido hacia las esquinas chicas.
      const d = shift(s.inner, r)
      expect(px(style(t).paddingInlineStart)).toBeCloseTo(s.space + d, 1)
      expect(px(style(t).paddingInlineEnd)).toBeCloseTo(s.space - d, 1)
      expect(rect(q(t, '.mk-icon')).left - rect(t).left).toBeCloseTo(s.space + d, 1)
    })
  }

  test('RTL: la acción queda a la derecha, con sus esquinas redondas de ese lado, y el relleno se espeja', async () => {
    const c = await render(<Split dir="rtl" />)
    const [a, t] = [action(c), trigger(c)]
    expect(rect(a).left).toBeGreaterThan(rect(t).left)
    expect(rect(a).left - rect(t).right).toBeCloseTo(2, 2)
    expect(px(style(a).borderTopRightRadius)).toBe(20)
    expect(px(style(a).borderTopLeftRadius)).toBe(4)
    expect(px(style(t).borderTopLeftRadius)).toBe(20)
    expect(px(style(t).borderTopRightRadius)).toBe(4)
    // El lado interior (inicio, a la derecha) lleva el relleno chico en los dos.
    expect(px(style(a).paddingRight)).toBeCloseTo(16, 1)
    expect(px(style(a).paddingLeft)).toBeCloseTo(12, 1)
    expect(px(style(t).paddingRight)).toBeCloseTo(13 + shift(4, 20), 1)
    expect(px(style(t).paddingLeft)).toBeCloseTo(13 - shift(4, 20), 1)
  })

  test('hover agranda las interiores solo del botón tocado (Small 4 → 12)', async () => {
    const c = await render(<Split />)
    await userEvent.hover(trigger(c))
    await expect.poll(() => corners(trigger(c))).toEqual([12, 20, 12, 20])
    expect(corners(action(c))).toEqual([20, 4, 20, 4])
    // El centrado óptico sigue a la forma.
    expect(px(style(trigger(c)).paddingInlineStart)).toBeCloseTo(13 + shift(12, 20), 2)
    await userEvent.hover(action(c))
    await expect.poll(() => corners(action(c))).toEqual([20, 12, 20, 12])
    expect(corners(trigger(c))).toEqual([4, 20, 4, 20])
  })

  test('foco de teclado no cambia la forma', async () => {
    const c = await render(<Split />)
    // WebKit de macOS no lleva el foco a un <button> con Tab (CLAUDE.md): ahí, foco visible por script.
    if (server.browser === 'webkit') action(c).focus({ focusVisible: true } as FocusOptions)
    else {
      q(c, '#before').focus()
      await userEvent.tab()
    }
    expect(action(c).matches(':focus-visible')).toBe(true)
    expect(corners(action(c))).toEqual([20, 4, 20, 4])
  })

  test('presionar la acción agranda sus interiores (lg 8 → 20)', async () => {
    const c = await render(<Split size="lg" />)
    await commands.pressDown('.mk-split-button-action')
    await expect.poll(() => corners(action(c))).toEqual([48, 20, 48, 20])
    expect(corners(trigger(c))).toEqual([8, 48, 8, 48])
    await commands.pressUp()
  })

  test('presionar el del menú agranda sus interiores (xs 4 → 8)', async () => {
    const c = await render(<Split size="xs" />)
    await commands.pressDown('.mk-split-button-trigger')
    await expect.poll(() => corners(trigger(c))).toEqual([8, 16, 8, 16])
    await commands.pressUp()
  })

  test('abierto: redondo entero, flecha girada 180°, capa al 10 % y sin corrimiento', async () => {
    const c = await render(<Split size="md" />)
    const t = trigger(c)
    expect(style(q(t, '.mk-icon')).rotate).toBe('none')
    await userEvent.click(t)
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(corners(t)).toEqual([28, 28, 28, 28])
    expect(corners(action(c))).toEqual([28, 4, 28, 4])
    expect(style(q(t, '.mk-icon')).rotate).toBe('180deg')
    expect(px(style(q(t, '.mk-state-layer')).opacity)).toBeCloseTo(0.1, 5)
    expect(px(style(t).paddingInlineStart)).toBeCloseTo(15, 1)
    expect(px(style(t).paddingInlineEnd)).toBeCloseTo(15, 1)
  })

  test('presionar el del menú abierto gana sobre abierto: interiores crecidas, no redondas (Compose)', async () => {
    const c = await render(<Split />)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(true)
    await commands.pressDown('.mk-split-button-trigger')
    await expect.poll(() => corners(trigger(c))).toEqual([12, 20, 12, 20])
    await commands.pressUp()
    await expect.poll(() => isOpen(c)).toBe(false)
  })

  test('forma, relleno y flecha se animan con resortes espaciales; con movimiento reducido, sin duración', async () => {
    const c = await render(<Split />)
    const t = trigger(c)
    const read = () =>
      withMotion(() => ({
        p: style(t).transitionProperty,
        d: style(t).transitionDuration,
        icon: style(q(t, '.mk-icon')).transitionProperty,
        iconD: style(q(t, '.mk-icon')).transitionDuration,
      }))
    expect(read().p).toContain('border-radius')
    expect(read().p).toContain('padding')
    expect(read().icon).toBe('rotate')
    expect(read().iconD).not.toBe('0s')
    await commands.reduceMotion(true)
    try {
      await expect.poll(() => read().iconD).toBe('0s')
      expect(read().d.split(', ')[0]).toBe('0s')
    } finally {
      await commands.reduceMotion(false)
    }
  })
})

describe('colores y deshabilitado', () => {
  const COLORS: Record<SplitButtonVariant, [string, string]> = {
    filled: ['primary', 'on-primary'],
    tonal: ['secondary-container', 'on-secondary-container'],
    elevated: ['surface-container-low', 'primary'],
    outlined: ['', 'on-surface-variant'],
  }
  for (const variant of Object.keys(COLORS) as SplitButtonVariant[]) {
    test(`${variant}: las dos partes con los colores del Button`, async () => {
      const c = await render(<Split variant={variant} />)
      const [container, content] = COLORS[variant]
      for (const b of [action(c), trigger(c)]) {
        expect(b.dataset.variant).toBe(variant)
        expect(style(b).color).toBe(roleColor(content))
        if (container) expect(style(b).backgroundColor).toBe(roleColor(container))
        else expect(style(b).backgroundColor).toBe('rgba(0, 0, 0, 0)')
      }
      if (variant === 'outlined') {
        expect(style(trigger(c)).outlineColor).toBe(roleColor('outline-variant'))
        expect(style(trigger(c)).outlineWidth).toBe('1px')
      }
      if (variant === 'elevated') expect(style(trigger(c)).boxShadow).not.toBe('none')
    })
  }

  test('disabled en el SplitButton deshabilita las dos partes; el del menú no abre', async () => {
    const c = await render(<Split disabled />)
    const [a, t] = [action(c), trigger(c)]
    expect(a.disabled).toBe(true)
    expect(t.disabled).toBe(true)
    for (const b of [a, t]) {
      expect(style(b).backgroundColor).not.toBe(roleColor('primary'))
      expect(style(b).cursor).toBe('default')
    }
    await userEvent.click(t, { force: true })
    expect(isOpen(c)).toBe(false)
  })

  test('disabled en una parte deshabilita solo esa; deshabilitada, el hover no cambia la forma', async () => {
    const c = await render(
      <SplitButton>
        <SplitButtonAction disabled>Enviar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger />
          <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
        </Menu>
      </SplitButton>,
    )
    expect(action(c).disabled).toBe(true)
    expect(trigger(c).disabled).toBe(false)
    await userEvent.hover(action(c), { force: true })
    expect(corners(action(c))).toEqual([20, 4, 20, 4])
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(true)
  })
})
