import { createRef, useState, type CSSProperties, type ReactNode } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemSupporting,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  MENU_SUB_HOVER_DELAY,
  type MenuContentProps,
  type MenuProps,
  type MenuSubProps,
} from './Menu.tsx'
import { MenuDivider, MenuItemLeading, MenuItemTrailing } from './MenuSlots.tsx'
import { fallbackBesidePosition, fallbackPosition, observedPlacement, placeBeside } from '../../internal/anchor-position.ts'
import { Button } from '../../molecules/Button/Button.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { Dialog, DialogHeadline } from '../Dialog/Dialog.tsx'
import { DialogContent } from '../Dialog/DialogSlots.tsx'
import { CheckIcon, DeleteIcon, EditIcon, MoreVertIcon, ShareIcon } from '../../icons/icons.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import { CANCEL_WAYS, cancelExit, entered, withTransitions } from '../../test/exit.ts'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
// El menú está en la capa superior, pero sigue en el contenedor de la prueba (es un popover).
const menu = (c: ParentNode) => q(c, '.mk-menu')
const trigger = (c: ParentNode) => q<HTMLButtonElement>(c, '[aria-haspopup="menu"]')
const items = (c: ParentNode) => [...menu(c).querySelectorAll<HTMLButtonElement>('.mk-menu-item')]
const item = (c: ParentNode, text: string) => {
  const found = items(c).find((i) => i.textContent?.trim().startsWith(text))
  if (!found) throw new Error(`no hay un elemento "${text}"`)
  return found
}
const isOpen = (c: ParentNode) => menu(c).matches(':popover-open')
const focused = () => document.activeElement?.textContent?.trim() ?? document.activeElement?.tagName
const layer = (el: Element) => style(q(el, ':scope > .mk-state-layer')).opacity

/** Color de un rol mezclado con transparente, como lo devuelve getComputedStyle. */
function mixColor(role: string, percent: number): string {
  const probe = document.createElement('span')
  probe.style.color = `color-mix(in srgb, var(--md-sys-color-${role}) ${percent}%, transparent)`
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

/** Valor calculado de una propiedad con un token (sombras, tipografía en rem…). */
function token(property: 'boxShadow' | 'fontSize' | 'lineHeight' | 'fontWeight', value: string): string {
  const probe = document.createElement('span')
  probe.style[property] = value
  document.body.append(probe)
  const computed = getComputedStyle(probe)[property]
  probe.remove()
  return computed
}

type BasicProps = Omit<MenuProps, 'children'> & {
  content?: Omit<MenuContentProps, 'children'>
  onEdit?: () => void
  children?: ReactNode
}

/** Menú con tres acciones (una deshabilitada fuera del medio) y botones antes y después. */
function Basic({ content, onEdit, children, ...props }: BasicProps) {
  return (
    <div style={{ padding: 40 }}>
      <button id="before">Antes</button>
      <Menu {...props}>
        <MenuTrigger>
          <IconButton label="Más opciones"><MoreVertIcon /></IconButton>
        </MenuTrigger>
        <MenuContent {...content}>
          {children ?? (
            <>
              <MenuItem onSelect={onEdit}><MenuItemLeading><EditIcon /></MenuItemLeading>Editar</MenuItem>
              <MenuItem><MenuItemLeading><ShareIcon /></MenuItemLeading>Compartir</MenuItem>
              <MenuDivider />
              <MenuItem><MenuItemLeading><DeleteIcon /></MenuItemLeading>Eliminar</MenuItem>
            </>
          )}
        </MenuContent>
      </Menu>
      <button id="after">Después</button>
      <p id="outside" style={{ position: 'fixed', right: 0, bottom: 0, margin: 0 }}>Afuera</p>
    </div>
  )
}

/** Abre con el teclado desde el disparador (el foco queda visible, :focus-visible). */
async function openWithKeyboard(c: ParentNode, key = '{ArrowDown}') {
  trigger(c).focus()
  await userEvent.keyboard(key)
  await expect.poll(() => isOpen(c)).toBe(true)
}

describe('Menu: estructura y accesibilidad', () => {
  test('el disparador es el botón del usuario, sin elementos de más, con aria-haspopup/expanded/controls', async () => {
    const c = await render(<Basic />)
    const t = trigger(c)
    expect(t.classList.contains('mk-icon-button')).toBe(true)
    expect(t.parentElement?.getAttribute('style')).toBe('padding: 40px;')
    expect(t.getAttribute('aria-haspopup')).toBe('menu')
    expect(t.getAttribute('aria-expanded')).toBe('false')
    expect(t.getAttribute('aria-controls')).toBe(menu(c).id)
    expect(t.id).not.toBe('')
    await userEvent.click(t)
    expect(t.getAttribute('aria-expanded')).toBe('true')
  })

  test('role="menu" con el nombre del disparador; menuitem y separator', async () => {
    const c = await render(<Basic />)
    const m = menu(c)
    expect(m.getAttribute('role')).toBe('menu')
    expect(m.getAttribute('aria-labelledby')).toBe(trigger(c).id)
    expect(m.getAttribute('popover')).toBe('manual')
    expect(items(c).map((i) => i.getAttribute('role'))).toEqual(['menuitem', 'menuitem', 'menuitem'])
    expect(items(c).every((i) => i.tabIndex === -1 && i.type === 'button')).toBe(true)
    expect(q(m, 'hr').getAttribute('role')).toBe('separator')
  })

  test('cerrado, el menú está oculto', async () => {
    const c = await render(<Basic />)
    expect(isOpen(c)).toBe(false)
    expect(style(menu(c)).display).toBe('none')
  })

  test('radio y checkbox: menuitemradio y menuitemcheckbox con aria-checked', async () => {
    const c = await render(
      <Basic>
        <MenuItem type="radio" selected>Nombre</MenuItem>
        <MenuItem type="radio" selected={false}>Fecha</MenuItem>
        <MenuDivider />
        <MenuItem type="checkbox" selected>Mostrar ocultos</MenuItem>
      </Basic>,
    )
    expect(items(c).map((i) => [i.getAttribute('role'), i.getAttribute('aria-checked')])).toEqual([
      ['menuitemradio', 'true'],
      ['menuitemradio', 'false'],
      ['menuitemcheckbox', 'true'],
    ])
  })

  test('el id propio del disparador se respeta y nombra al menú', async () => {
    const c = await render(
      <Menu>
        <MenuTrigger><Button id="mine">Ordenar</Button></MenuTrigger>
        <MenuContent><MenuItem>Uno</MenuItem></MenuContent>
      </Menu>,
    )
    expect(trigger(c).id).toBe('mine')
    expect(menu(c).getAttribute('aria-labelledby')).toBe('mine')
  })

  test('las partes fuera de un <Menu> avisan con un error claro', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<MenuItem>Suelto</MenuItem>)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'MenuItem', parent: 'Menu' } })
    spy.mockRestore()
  })

  test('MenuTrigger con dos hijos falla con el error de matekit, no con el de Children.only', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(
      render(
        <Menu>
          {/* @ts-expect-error los tipos piden un solo hijo; se prueba el error en tiempo de ejecución */}
          <MenuTrigger>
            <IconButton label="Más"><MoreVertIcon /></IconButton>
            <span />
          </MenuTrigger>
        </Menu>,
      ),
    ).rejects.toMatchObject({ code: 'MK_TRIGGER_NOT_ELEMENT', details: { component: 'MenuTrigger', received: 'array' } })
    spy.mockRestore()
  })
})

describe('Menu: teclado en el disparador (APG menu button)', () => {
  for (const [key, label] of [['{Enter}', 'Enter'], [' ', 'Espacio'], ['{ArrowDown}', 'flecha abajo']] as const) {
    test(`${label} abre y enfoca el primer elemento`, async () => {
      const c = await render(<Basic />)
      await openWithKeyboard(c, key)
      expect(focused()).toBe('Editar')
    })
  }

  test('flecha arriba abre y enfoca el último elemento', async () => {
    const c = await render(<Basic />)
    await openWithKeyboard(c, '{ArrowUp}')
    expect(focused()).toBe('Eliminar')
  })

  test('un clic abre y enfoca el primero (sin foco visible); otro clic cierra', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    expect(isOpen(c)).toBe(true)
    expect(focused()).toBe('Editar')
    expect(item(c, 'Editar').matches(':focus-visible')).toBe(false)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(false)
  })
})

describe('Menu: teclado en el menú', () => {
  test('las flechas recorren con vuelta en los dos sentidos', async () => {
    const c = await render(<Basic />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Compartir')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Eliminar')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Editar')
    await userEvent.keyboard('{ArrowUp}')
    expect(focused()).toBe('Eliminar')
  })

  test('Inicio y Fin van a los extremos', async () => {
    const c = await render(<Basic />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{End}')
    expect(focused()).toBe('Eliminar')
    await userEvent.keyboard('{Home}')
    expect(focused()).toBe('Editar')
  })

  test('búsqueda por letra: la siguiente que empieza así, una letra repetida recorre, varias letras buscan el texto', async () => {
    const c = await render(
      <Basic>
        <MenuItem>Copiar</MenuItem>
        <MenuItem>Cortar</MenuItem>
        <MenuItem>Pegar</MenuItem>
        <MenuItem>Compartir</MenuItem>
      </Basic>,
    )
    await openWithKeyboard(c)
    expect(focused()).toBe('Copiar')
    await userEvent.keyboard('p')
    expect(focused()).toBe('Pegar')
    // Una letra repetida recorre los que empiezan con ella, con vuelta.
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('c')
    expect(focused()).toBe('Compartir')
    await userEvent.keyboard('c')
    expect(focused()).toBe('Copiar')
    await userEvent.keyboard('c')
    expect(focused()).toBe('Cortar')
    // Escribir seguido busca el texto completo.
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('com')
    expect(focused()).toBe('Compartir')
    // Sin coincidencia, el foco no se mueve.
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('z')
    expect(focused()).toBe('Compartir')
  })

  test('Escape cierra y devuelve el foco al disparador', async () => {
    const c = await render(<Basic />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).toBe(trigger(c))
    expect(trigger(c).getAttribute('aria-expanded')).toBe('false')
  })

  test('Tab cierra y lleva el foco al próximo enfocable después del disparador; Mayús+Tab, al anterior', async () => {
    const c = await render(<Basic />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{Tab}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement?.id).toBe('after')

    await openWithKeyboard(c)
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement?.id).toBe('before')
  })

  test('dentro de un Dialog, Escape cierra el menú y no el diálogo', async () => {
    const onClose = vi.fn()
    const c = await render(
      <Dialog open onClose={onClose}>
        <DialogHeadline>Título</DialogHeadline>
        <DialogContent>
          <Menu>
            <MenuTrigger><Button>Opciones</Button></MenuTrigger>
            <MenuContent><MenuItem>Uno</MenuItem></MenuContent>
          </Menu>
        </DialogContent>
      </Dialog>,
    )
    await openWithKeyboard(c)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(onClose).not.toHaveBeenCalled()
    expect(q<HTMLDialogElement>(c, 'dialog').open).toBe(true)
  })
})

describe('Menu: elegir, cerrar y deshabilitados', () => {
  test('elegir con un clic llama a onSelect, cierra y devuelve el foco', async () => {
    const onEdit = vi.fn()
    const c = await render(<Basic onEdit={onEdit} />)
    await userEvent.click(trigger(c))
    await userEvent.click(item(c, 'Editar'))
    expect(onEdit).toHaveBeenCalledTimes(1)
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).toBe(trigger(c))
  })

  test('elegir con Enter y con Espacio también', async () => {
    const onEdit = vi.fn()
    const c = await render(<Basic onEdit={onEdit} />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => isOpen(c)).toBe(false)
    await openWithKeyboard(c)
    await userEvent.keyboard(' ')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(onEdit).toHaveBeenCalledTimes(2)
    expect(document.activeElement).toBe(trigger(c))
  })

  test('preventDefault en onSelect deja el menú abierto', async () => {
    function Checkable() {
      const [on, setOn] = useState(false)
      return (
        <Basic>
          <MenuItem type="checkbox" selected={on} onSelect={(e) => { e.preventDefault(); setOn(!on) }}>Ocultos</MenuItem>
        </Basic>
      )
    }
    const c = await render(<Checkable />)
    await userEvent.click(trigger(c))
    await userEvent.click(item(c, 'Ocultos'))
    expect(isOpen(c)).toBe(true)
    expect(item(c, 'Ocultos').getAttribute('aria-checked')).toBe('true')
  })

  test('un clic afuera cierra sin llevar el foco al disparador', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    await userEvent.click(q(c, '#outside'))
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).not.toBe(trigger(c))
  })

  test('un clic adentro que no es en un elemento no cierra', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    await userEvent.click(q(c, '.mk-menu-divider'), { force: true })
    expect(isOpen(c)).toBe(true)
  })

  test('deshabilitado: aria-disabled, se enfoca con las flechas (APG) y no se activa', async () => {
    const onSelect = vi.fn()
    const c = await render(
      <Basic>
        <MenuItem>Uno</MenuItem>
        <MenuItem disabled onSelect={onSelect}>Dos</MenuItem>
        <MenuItem>Tres</MenuItem>
      </Basic>,
    )
    const dos = item(c, 'Dos')
    expect(dos.getAttribute('aria-disabled')).toBe('true')
    expect(dos.disabled).toBe(false)
    await openWithKeyboard(c)
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Dos')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    // Playwright no hace clic en un elemento con aria-disabled sin force.
    await userEvent.click(dos, { force: true })
    expect(onSelect).not.toHaveBeenCalled()
    expect(isOpen(c)).toBe(true)
  })
})

describe('Menu: estado controlado y no controlado', () => {
  test('controlado: onOpenChange avisa y el menú sigue a `open`', async () => {
    const onOpenChange = vi.fn()
    function Controlled({ accept }: { accept: boolean }) {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button id="external" onClick={() => setOpen(true)}>Abrir desde afuera</button>
          <Basic open={open} onOpenChange={(next, reason) => { onOpenChange(next, reason); if (accept || next) setOpen(next) }} />
        </>
      )
    }
    const c = await render(<Controlled accept={false} />)
    await userEvent.click(trigger(c))
    expect(onOpenChange).toHaveBeenLastCalledWith(true, 'trigger')
    expect(isOpen(c)).toBe(true)
    // El padre no acepta cerrar: Escape avisa pero el menú sigue abierto, y un segundo Escape vuelve
    // a avisar (el pedido vetado se puede repetir).
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'escape')
    expect(isOpen(c)).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledTimes(3)

    const c2 = await render(<Controlled accept />)
    await userEvent.click(q(c2, '#external'))
    await expect.poll(() => isOpen(c2)).toBe(true)
    expect(focused()).toBe('Editar')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen(c2)).toBe(false)
  })

  test('no controlado con defaultOpen', async () => {
    const onOpenChange = vi.fn()
    const c = await render(<Basic defaultOpen onOpenChange={onOpenChange} />)
    await expect.poll(() => isOpen(c)).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith(false, 'escape')
  })

  test('onOpenChange dice el motivo: trigger, select, tab, outside', async () => {
    const onOpenChange = vi.fn()
    const c = await render(<Basic onOpenChange={onOpenChange} />)
    const last = () => onOpenChange.mock.calls.at(-1)
    await userEvent.click(trigger(c))
    expect(last()).toEqual([true, 'trigger'])
    await userEvent.click(trigger(c))
    expect(last()).toEqual([false, 'trigger'])
    await expect.poll(() => isOpen(c)).toBe(false)

    await userEvent.click(trigger(c))
    await userEvent.click(item(c, 'Compartir'))
    expect(last()).toEqual([false, 'select'])
    await expect.poll(() => isOpen(c)).toBe(false)

    await userEvent.click(trigger(c))
    await expect.poll(() => focused()).toBe('Editar')
    await userEvent.keyboard('{Tab}')
    expect(last()).toEqual([false, 'tab'])
    await expect.poll(() => isOpen(c)).toBe(false)

    await userEvent.click(trigger(c))
    await userEvent.click(q(c, '#outside'))
    expect(last()).toEqual([false, 'outside'])
    expect(onOpenChange).toHaveBeenCalledTimes(8)
  })
})

describe('Menu: medidas (kit, 05-medidas.md § Menu)', () => {
  test('contenedor: radio 16, surface-container-low, elevación 3 y relleno 2 arriba y abajo', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    const s = style(menu(c))
    expect(s.borderRadius).toBe('16px')
    expect(s.backgroundColor).toBe(roleColor('surface-container-low'))
    expect(s.boxShadow).toBe(token('boxShadow', 'var(--md-sys-elevation-level3)'))
    expect([s.paddingTop, s.paddingBottom]).toEqual(['2px', '2px'])
    expect(s.minWidth).toBe('112px')
    expect(s.maxWidth).toBe('280px')
  })

  test('elementos: filas de 48 (2 + 44 + 2), relleno 4 al costado y 12 adentro, radio 4 (12 afuera en el primero y el último), separación 8, iconos de 20', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    const [a, b] = items(c)
    if (!a || !b) throw new Error('faltan elementos')
    expect(a.getBoundingClientRect().height).toBe(44)
    expect(b.getBoundingClientRect().top - a.getBoundingClientRect().top).toBe(48)
    expect(a.getBoundingClientRect().top - menu(c).getBoundingClientRect().top).toBe(4)
    expect(a.getBoundingClientRect().left - menu(c).getBoundingClientRect().left).toBe(4)
    const s = style(a)
    expect([s.paddingLeft, s.paddingRight, s.columnGap]).toEqual(['12px', '12px', '8px'])
    // Forma por posición (Compose MenuDefaults.itemShape, ADR-0039): el primero Medium arriba, los
    // del medio Extra Small, el último Medium abajo. El divisor no cuenta.
    expect(s.borderRadius).toBe('12px 12px 4px 4px')
    expect(style(b).borderRadius).toBe('4px')
    expect(style(items(c)[2] ?? null).borderRadius).toBe('4px 4px 12px 12px')
    const icon = q(a, '.mk-menu-item-leading svg').getBoundingClientRect()
    expect([icon.width, icon.height]).toEqual([20, 20])
  })

  test('texto en Label Large', async () => {
    const c = await render(<Basic />)
    const s = style(items(c)[0] ?? null)
    expect(s.fontSize).toBe(token('fontSize', 'var(--md-sys-typescale-label-large-size)'))
    expect(s.lineHeight).toBe(token('lineHeight', 'var(--md-sys-typescale-label-large-line-height)'))
    expect(s.fontWeight).toBe(token('fontWeight', 'var(--md-sys-typescale-label-large-weight)'))
  })

  test('el contenido final va pegado a la derecha y el inicial primero aunque se escriba después', async () => {
    const c = await render(
      <Basic>
        <MenuItem>Copiar<MenuItemTrailing>Ctrl+C</MenuItemTrailing><MenuItemLeading><EditIcon /></MenuItemLeading></MenuItem>
      </Basic>,
    )
    await userEvent.click(trigger(c))
    const it = items(c)[0] as HTMLElement
    const r = it.getBoundingClientRect()
    expect(q(it, '.mk-menu-item-trailing').getBoundingClientRect().right).toBe(r.right - 12)
    expect(q(it, '.mk-menu-item-leading').getBoundingClientRect().left).toBe(r.left + 12)
  })

  test('divisor de 1 px en outline-variant', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    const s = style(q(c, '.mk-menu-divider'))
    expect(s.height).toBe('1px')
    expect(s.backgroundColor).toBe(roleColor('outline-variant'))
  })
})

describe('Menu: colores por estado (Standard)', () => {
  test('en reposo: texto on-surface, iconos on-surface-variant, sin fondo', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    const it = item(c, 'Compartir')
    expect(style(it).color).toBe(roleColor('on-surface'))
    expect(style(q(it, '.mk-menu-item-leading')).color).toBe(roleColor('on-surface-variant'))
    expect(style(it).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(layer(it)).toBe('0')
  })

  test('hover 8 %, foco de teclado 10 %, presionado 8 % con onda', async () => {
    const c = await render(<Basic />)
    // Al disparador se llega con Tab, como una persona: Firefox no muestra el foco visible en
    // un elemento enfocado por script si el foco anterior no era de teclado (por ejemplo, tras
    // un clic de una prueba anterior), y el elemento del menú hereda ese criterio.
    await userEvent.tab() // botón "Antes"
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger(c))
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(layer(item(c, 'Editar'))).toBe('0.1')
    await userEvent.hover(item(c, 'Compartir'))
    expect(layer(item(c, 'Compartir'))).toBe('0.08')
    await commands.pressDown('.mk-menu-item:nth-of-type(2)')
    try {
      expect(layer(item(c, 'Compartir'))).toBe('0.08')
      expect(q(item(c, 'Compartir'), '.mk-ripple-wave')).not.toBeNull()
    } finally {
      await commands.pressUp()
    }
  })

  test('seleccionado: tertiary-container, radio 12 y contenido on-tertiary-container', async () => {
    const c = await render(
      <Basic>
        <MenuItem type="radio" selected><MenuItemLeading><CheckIcon /></MenuItemLeading>Nombre</MenuItem>
        <MenuItem type="radio" selected={false}>Fecha</MenuItem>
      </Basic>,
    )
    await userEvent.click(trigger(c))
    const on = item(c, 'Nombre')
    expect(style(on).backgroundColor).toBe(roleColor('tertiary-container'))
    expect(style(on).borderRadius).toBe('12px')
    expect(style(on).color).toBe(roleColor('on-tertiary-container'))
    expect(style(q(on, '.mk-menu-item-leading')).color).toBe(roleColor('on-tertiary-container'))
    // El último sin elegir queda con la forma de su posición (12 abajo).
    expect(style(item(c, 'Fecha')).borderRadius).toBe('4px 4px 12px 12px')
  })

  test('deshabilitado: texto e iconos on-surface al 38 %, sin capa con hover', async () => {
    const c = await render(
      <Basic>
        <MenuItem disabled><MenuItemLeading><EditIcon /></MenuItemLeading>No</MenuItem>
        <MenuItem type="radio" selected disabled>Elegido</MenuItem>
      </Basic>,
    )
    await userEvent.click(trigger(c))
    const no = item(c, 'No')
    expect(style(no).color).toBe(mixColor('on-surface', 38))
    expect(style(q(no, '.mk-menu-item-leading')).color).toBe(mixColor('on-surface', 38))
    await userEvent.hover(no)
    expect(layer(no)).toBe('0')
    const elegido = item(c, 'Elegido')
    expect(style(elegido).backgroundColor).toBe(mixColor('tertiary-container', 38))
    expect(style(elegido).color).toBe(mixColor('on-tertiary-container', 38))
  })
})

describe('Menu: tema Vibrant', () => {
  test('fondo tertiary-container, contenido on-tertiary-container, seleccionado tertiary/on-tertiary', async () => {
    const c = await render(
      <Basic content={{ color: 'vibrant' }}>
        <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Editar</MenuItem>
        <MenuItem type="radio" selected>Elegido</MenuItem>
        <MenuItem disabled>No</MenuItem>
      </Basic>,
    )
    await userEvent.click(trigger(c))
    expect(menu(c).dataset['color']).toBe('vibrant')
    expect(style(menu(c)).backgroundColor).toBe(roleColor('tertiary-container'))
    const edit = item(c, 'Editar')
    expect(style(edit).color).toBe(roleColor('on-tertiary-container'))
    expect(style(q(edit, '.mk-menu-item-leading')).color).toBe(roleColor('on-tertiary-container'))
    expect(style(item(c, 'Elegido')).backgroundColor).toBe(roleColor('tertiary'))
    expect(style(item(c, 'Elegido')).color).toBe(roleColor('on-tertiary'))
    expect(style(item(c, 'No')).color).toBe(mixColor('on-tertiary-container', 38))
    // Con hover, Compose pasa el icono a tertiary (VibrantMenuTokens.ItemHoveredLeadingIconColor);
    // matekit lo deja en on-tertiary-container, que tiene contraste garantizado en todos los
    // niveles (menu.css, ADR-0008).
    await userEvent.hover(edit)
    expect(style(q(edit, '.mk-menu-item-leading')).color).toBe(roleColor('on-tertiary-container'))
  })
})

describe('Menu: posición junto al disparador', () => {
  const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1)

  function Placed({ at }: { at: CSSProperties }) {
    return (
      <div style={{ position: 'fixed', ...at }}>
        <Menu>
          <MenuTrigger><Button>Abrir</Button></MenuTrigger>
          <MenuContent>
            <MenuItem>Primero con texto largo</MenuItem>
            <MenuItem>Segundo</MenuItem>
            <MenuItem>Tercero</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    )
  }

  test('debajo del disparador, alineado a su borde izquierdo', async () => {
    const c = await render(<Placed at={{ top: 40, left: 40 }} />)
    await userEvent.click(trigger(c))
    const t = trigger(c).getBoundingClientRect()
    const m = menu(c).getBoundingClientRect()
    near(m.top, t.bottom)
    near(m.left, t.left)
    expect(menu(c).dataset['side']).toBe('bottom')
  })

  test('cerca del borde inferior se da vuelta: queda arriba del disparador', async () => {
    const c = await render(<Placed at={{ bottom: 8, left: 40 }} />)
    await userEvent.click(trigger(c))
    const t = trigger(c).getBoundingClientRect()
    const m = menu(c).getBoundingClientRect()
    near(m.bottom, t.top)
    expect(m.top).toBeGreaterThanOrEqual(0)
    expect(menu(c).dataset['side']).toBe('top')
  })

  test('cerca del borde derecho se alinea al borde derecho del disparador', async () => {
    const c = await render(<Placed at={{ top: 40, right: 8 }} />)
    await userEvent.click(trigger(c))
    const t = trigger(c).getBoundingClientRect()
    const m = menu(c).getBoundingClientRect()
    near(m.right, t.right)
    near(m.top, t.bottom)
    expect(m.right).toBeLessThanOrEqual(document.documentElement.clientWidth)
    expect(menu(c).dataset['align']).toBe('right')
  })

  test('en la esquina inferior derecha se da vuelta en los dos ejes', async () => {
    const c = await render(<Placed at={{ bottom: 8, right: 8 }} />)
    await userEvent.click(trigger(c))
    const t = trigger(c).getBoundingClientRect()
    const m = menu(c).getBoundingClientRect()
    near(m.bottom, t.top)
    near(m.right, t.right)
  })

  test('sigue al disparador cuando la página se desplaza', async () => {
    const c = await render(
      <div style={{ height: 3000, paddingTop: 100, paddingLeft: 40 }}>
        <Menu>
          <MenuTrigger><Button>Abrir</Button></MenuTrigger>
          <MenuContent><MenuItem>Uno</MenuItem></MenuContent>
        </Menu>
      </div>,
    )
    await userEvent.click(trigger(c))
    window.scrollTo(0, 50)
    await expect.poll(() => Math.round(menu(c).getBoundingClientRect().top)).toBe(Math.round(trigger(c).getBoundingClientRect().bottom))
    window.scrollTo(0, 0)
  })
})

describe('Menu: posición de respaldo sin anchor positioning (src/internal/anchor-position.ts)', () => {
  const viewport = { width: 400, height: 800 }
  const menuSize = { width: 200, height: 150 }
  const box = (top: number, left: number, w = 40, h = 40) => ({ top, left, right: left + w, bottom: top + h })

  test('debajo y a la izquierda cuando entra', () => {
    expect(fallbackPosition(box(100, 40), menuSize, viewport)).toEqual({ top: 140, left: 40, side: 'bottom', align: 'left' })
  })
  test('arriba cerca del borde inferior; a la derecha cerca del borde derecho', () => {
    expect(fallbackPosition(box(740, 350), menuSize, viewport)).toEqual({ top: 590, left: 190, side: 'top', align: 'right' })
  })
  test('si no entra de ningún lado, queda dentro de la ventana', () => {
    const p = fallbackPosition(box(10, 10), { width: 500, height: 900 }, viewport)
    expect([p.top, p.left]).toEqual([0, 0])
  })
  test('observedPlacement reconoce de qué lado quedó', () => {
    expect(observedPlacement(box(100, 100), box(0, 60, 80, 100))).toEqual({ side: 'top', align: 'right' })
    expect(observedPlacement(box(100, 100), box(140, 100, 80, 100))).toEqual({ side: 'bottom', align: 'left' })
  })
})

describe('Menu: movimiento', () => {
  afterEach(() => commands.reduceMotion(false))

  const easing = (name: string) => {
    const probe = document.createElement('span')
    probe.style.transitionTimingFunction = `var(--md-sys-motion-spring-${name}-easing)`
    document.body.append(probe)
    const value = withMotion(() => getComputedStyle(probe).transitionTimingFunction)
    probe.remove()
    return value
  }

  test('entrada y salida con los resortes rápidos (Compose: FastEffects y FastSpatial), escala desde 0,8', async () => {
    const c = await render(<Basic />)
    const m = menu(c)
    const s = withMotion(() => {
      const st = style(m)
      return [st.transitionProperty, st.transitionDuration, st.transitionTimingFunction.split(/, (?=linear)/)]
    })
    expect(s).toEqual(['opacity, scale', '0.15s, 0.36s', [easing('fast-effects'), easing('fast-spatial')]])
    await userEvent.click(trigger(c))
    m.setAttribute('data-closing', '')
    expect(style(m).scale).toBe('0.8')
    expect(style(m).opacity).toBe('0')
    m.removeAttribute('data-closing')
    expect(style(m).transformOrigin.startsWith('0px 0px')).toBe(true)
  })

  test('la salida espera a la transición antes de ocultar el popover', async () => {
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    const m = menu(c)
    // Activa las transiciones solo para esta salida.
    const restore = document.getElementById('mk-test-no-motion') as HTMLStyleElement
    restore.media = 'not all'
    try {
      await userEvent.keyboard('{Escape}')
      expect(m.hasAttribute('data-closing')).toBe(true)
      expect(isOpen(c)).toBe(true)
      await expect.poll(() => isOpen(c), { timeout: 2000 }).toBe(false)
      expect(m.hasAttribute('data-closing')).toBe(false)
    } finally {
      restore.media = ''
    }
  })

  test('con movimiento reducido no hay cambio de escala, solo fundido', async () => {
    await commands.reduceMotion(true)
    const c = await render(<Basic />)
    await userEvent.click(trigger(c))
    const m = menu(c)
    m.setAttribute('data-closing', '')
    expect(style(m).scale).toBe('1')
    expect(withMotion(() => style(m).transitionDuration)).toBe('0.15s, 0s')
    m.removeAttribute('data-closing')
  })
})

describe('Menu: props nativas y ref', () => {
  test('MenuContent: ref, className, style y atributos llegan al contenedor', async () => {
    const ref = createRef<HTMLDivElement>()
    const c = await render(
      <Basic content={{ ref, className: 'extra', style: { minWidth: 200 }, 'data-x': 'y', 'aria-label': 'Acciones' } as MenuContentProps} />,
    )
    const m = menu(c)
    expect(ref.current).toBe(m)
    expect(m.classList.contains('mk-menu')).toBe(true)
    expect(m.classList.contains('extra')).toBe(true)
    expect(m.dataset['x']).toBe('y')
    expect(m.getAttribute('aria-label')).toBe('Acciones')
    expect(m.style.minWidth).toBe('200px')
  })

  test('MenuItem: ref, className y atributos llegan al <button>; onClick también se llama', async () => {
    const ref = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const c = await render(
      <Basic>
        <MenuItem ref={ref} className="mine" data-id="1" aria-keyshortcuts="Control+C" onClick={onClick}>Copiar</MenuItem>
      </Basic>,
    )
    const it = items(c)[0]
    expect(ref.current).toBe(it)
    expect(it?.className).toBe('mk-menu-item mine')
    expect(it?.dataset['id']).toBe('1')
    expect(it?.getAttribute('aria-keyshortcuts')).toBe('Control+C')
    await userEvent.click(trigger(c))
    await userEvent.click(it as HTMLElement)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('el disparador conserva su ref, su onClick y su estilo', async () => {
    const ref = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const c = await render(
      <Menu>
        <MenuTrigger><button ref={ref} onClick={onClick} style={{ marginLeft: 12 }}>Abrir</button></MenuTrigger>
        <MenuContent><MenuItem>Uno</MenuItem></MenuContent>
      </Menu>,
    )
    expect(ref.current).toBe(trigger(c))
    expect(trigger(c).style.marginLeft).toBe('12px')
    await userEvent.click(trigger(c))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(isOpen(c)).toBe(true)
  })

  test('un onClick del disparador con preventDefault no abre el menú', async () => {
    const c = await render(
      <Menu>
        <MenuTrigger><Button onClick={(e) => e.preventDefault()}>Abrir</Button></MenuTrigger>
        <MenuContent><MenuItem>Uno</MenuItem></MenuContent>
      </Menu>,
    )
    await userEvent.click(trigger(c))
    expect(isOpen(c)).toBe(false)
  })
})

// Salida cancelada (2026-11-26): antes se esperaba Promise.all de las transiciones e ignoraba el
// rechazo; con una transición cancelada, el menú quedaba abierto con data-closing. Ahora espera
// src/internal/settle-animations.ts.
describe('salida cancelada', () => {
  let setOpen: (open: boolean) => void = () => {}
  function Controlled() {
    const [open, set] = useState(true)
    setOpen = set
    return (
      <Menu open={open} onOpenChange={set}>
        <MenuTrigger><Button>Opciones</Button></MenuTrigger>
        <MenuContent><MenuItem>Editar</MenuItem></MenuContent>
      </Menu>
    )
  }
  for (const how of CANCEL_WAYS) {
    test(`(${how}) se oculta igual`, async () => {
      const c = await render(<Controlled />)
      const el = c.querySelector('.mk-menu') as HTMLElement
      await withTransitions(async () => {
        await expect.poll(() => el.matches(':popover-open')).toBe(true)
        await entered(el)
        setOpen(false)
        await cancelExit(el, how)
        await expect.poll(() => el.matches(':popover-open'), { timeout: 3000 }).toBe(false)
        expect(el.hasAttribute('data-closing')).toBe(false)
      })
    })
  }
})

// Grupos, etiqueta de sección y texto de apoyo (ADR-0039; Compose Menu.kt 23acf55b06, MenuDefaults.kt
// 63794cfe9e y SegmentedMenuTokens.kt 160825094a; kit 05-medidas.md § Menu, "Etiqueta de sección").
describe('Menu: grupos, etiqueta y texto de apoyo', () => {
  const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 1)
  const groups = (c: ParentNode) => [...menu(c).querySelectorAll<HTMLElement>('.mk-menu-group')]

  /** Tres grupos (el primero con etiqueta, divisor y texto de apoyo) junto a un disparador fijo. */
  function Grouped({ content, at = { top: 40, left: 40 }, dir }: { content?: Omit<MenuContentProps, 'children'>; at?: CSSProperties; dir?: 'rtl' }) {
    return (
      <div dir={dir} style={{ position: 'fixed', ...at }}>
        <Menu>
          <MenuTrigger><Button>Opciones</Button></MenuTrigger>
          <MenuContent {...content}>
            <MenuGroup>
              <MenuGroupLabel>Archivo</MenuGroupLabel>
              <MenuItem>
                <MenuItemLeading><EditIcon /></MenuItemLeading>
                Editar
                <MenuItemSupporting>Cambia el título</MenuItemSupporting>
                <MenuItemTrailing>Ctrl+E</MenuItemTrailing>
              </MenuItem>
              <MenuItem>Pegar<MenuItemSupporting>Sin formato</MenuItemSupporting></MenuItem>
              <MenuDivider />
              <MenuItem>Duplicar</MenuItem>
            </MenuGroup>
            <MenuGroup>
              <MenuItem>Abrir</MenuItem>
              <MenuItem type="radio" selected>Elegido<MenuItemSupporting>Por fecha</MenuItemSupporting></MenuItem>
            </MenuGroup>
            <MenuGroup>
              <MenuItem disabled>Apagado<MenuItemSupporting>No disponible</MenuItemSupporting></MenuItem>
            </MenuGroup>
          </MenuContent>
        </Menu>
      </div>
    )
  }

  test('role="group" con el nombre de su etiqueta (sin etiqueta, sin nombre); la etiqueta no es un elemento ni se enfoca', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    const [first, second] = groups(c)
    if (!first || !second) throw new Error('faltan grupos')
    expect(first.getAttribute('role')).toBe('group')
    const label = q(first, '.mk-menu-group-label')
    expect(first.getAttribute('aria-labelledby')).toBe(label.id)
    expect(label.textContent).toBe('Archivo')
    expect(label.hasAttribute('tabindex')).toBe(false)
    expect(label.getAttribute('role')).toBeNull()
    expect(label.className).toBe('mk-group-label mk-menu-group-label')
    // Sin selección y con la flecha (la base, group-label.css), no la barra de texto.
    expect([style(label).userSelect, style(label).cursor]).toEqual(['none', 'default'])
    expect(second.hasAttribute('aria-labelledby')).toBe(false)
    await expect.element(page.getByRole('group', { name: 'Archivo' })).toBeInTheDocument()
    expect(items(c).map((i) => i.textContent)).toHaveLength(6)
    expect(q(first, 'hr').getAttribute('role')).toBe('separator')
  })

  test('el texto de apoyo es la descripción: el nombre sigue siendo la etiqueta', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    const edit = item(c, 'Editar')
    const supporting = q(edit, '.mk-menu-item-supporting')
    expect(edit.getAttribute('aria-describedby')).toBe(supporting.id)
    expect(supporting.getAttribute('aria-hidden')).toBe('true')
    await expect.element(page.getByRole('menuitem', { name: 'Editar Ctrl+E' })).toHaveAccessibleDescription('Cambia el título')
    await expect.element(page.getByRole('menuitemradio', { name: 'Elegido' })).toHaveAccessibleDescription('Por fecha')
    // Sin texto de apoyo, sin descripción.
    expect(item(c, 'Abrir').hasAttribute('aria-describedby')).toBe(false)
  })

  test('un aria-describedby propio gana; las partes fuera de su padre avisan con MK_PART_OUTSIDE_PARENT', async () => {
    const c = await render(
      <Basic>
        <MenuItem aria-describedby="mine">Editar<MenuItemSupporting>Apoyo</MenuItemSupporting></MenuItem>
      </Basic>,
    )
    expect(item(c, 'Editar').getAttribute('aria-describedby')).toBe('mine')
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<Basic><MenuGroupLabel>Suelta</MenuGroupLabel></Basic>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      details: { component: 'MenuGroupLabel', parent: 'MenuGroup' },
    })
    await expect(render(<Basic><MenuItemSupporting>Suelto</MenuItemSupporting></Basic>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      details: { component: 'MenuItemSupporting', parent: 'MenuItem' },
    })
    await expect(render(<MenuGroup />)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'MenuGroup', parent: 'Menu' } })
    spy.mockRestore()
  })

  test('con grupos, un hijo directo fuera de un grupo avisa MK_MENU_ITEM_OUTSIDE_GROUP una vez; todo en grupos o sin grupos, no', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const c = await render(
        <Basic>
          <MenuGroup><MenuItem>Uno</MenuItem></MenuGroup>
          <MenuDivider />
          <MenuItem>Suelto</MenuItem>
        </Basic>,
      )
      const calls = () => warn.mock.calls.filter((call) => (call[1] as { code?: string } | undefined)?.code === 'MK_MENU_ITEM_OUTSIDE_GROUP')
      // Cerrado ya avisa: el contenido está montado.
      expect(calls()).toHaveLength(1)
      expect(String(calls()[0]?.[0])).toContain('Fix:')
      expect(calls()[0]?.[1]).toMatchObject({ component: 'MenuContent', elements: ['separator', 'menuitem'] })
      // Una vez por menú, aunque vuelva a renderizar.
      await userEvent.click(trigger(c))
      await expect.poll(() => isOpen(c)).toBe(true)
      expect(calls()).toHaveLength(1)
      warn.mockClear()
      await render(<Grouped />)
      await render(<Basic />)
      expect(calls()).toHaveLength(0)
    } finally {
      warn.mockRestore()
    }
  })

  test('las flechas, Inicio y Fin recorren los elementos de todos los grupos como una sola lista', async () => {
    const c = await render(<Grouped />)
    trigger(c).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(focused()).toMatch(/^Editar/)
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(focused()).toBe('Abrir')
    await userEvent.keyboard('{ArrowUp}')
    expect(focused()).toBe('Duplicar')
    await userEvent.keyboard('{End}')
    expect(focused()).toMatch(/^Apagado/)
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toMatch(/^Editar/)
    await userEvent.keyboard('{ArrowUp}')
    expect(focused()).toMatch(/^Apagado/)
    await userEvent.keyboard('{Home}')
    expect(focused()).toMatch(/^Editar/)
  })

  test('la búsqueda por letra salta las etiquetas y no lee el texto de apoyo', async () => {
    const c = await render(<Grouped />)
    trigger(c).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => isOpen(c)).toBe(true)
    // "a": la etiqueta "Archivo" no es un elemento; va a "Abrir" (y después a "Apagado").
    await userEvent.keyboard('a')
    expect(focused()).toBe('Abrir')
    await new Promise((r) => setTimeout(r, 600))
    // "pegars" coincidiría con "Pegar" + "Sin formato" si el apoyo contara.
    await userEvent.keyboard('pegar')
    expect(focused()).toMatch(/^Pegar/)
    await userEvent.keyboard('s')
    expect(focused()).toMatch(/^Pegar/)
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('s')
    expect(focused()).toMatch(/^Pegar/)
  })

  test('con grupos el menú no pinta: cada grupo es la superficie (fondo y sombra del menú, 2 arriba y abajo), separados 2', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    const m = style(menu(c))
    expect(m.backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(m.boxShadow).toBe('none')
    const [a, b, last] = groups(c)
    if (!a || !b || !last) throw new Error('faltan grupos')
    for (const g of [a, b, last]) {
      const s = style(g)
      expect(s.backgroundColor).toBe(roleColor('surface-container-low'))
      expect(s.boxShadow).toBe(token('boxShadow', 'var(--md-sys-elevation-level3)'))
      expect([s.paddingTop, s.paddingBottom]).toEqual(['2px', '2px'])
    }
    near(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom, 2)
    near(last.getBoundingClientRect().top - b.getBoundingClientRect().bottom, 2)
    // Forma por posición (MenuDefaults.groupShape): Large afuera y Small adentro.
    expect(style(a).borderRadius).toBe('16px 16px 8px 8px')
    expect(style(b).borderRadius).toBe('8px')
    expect(style(last).borderRadius).toBe('8px 8px 16px 16px')
    // Los grupos son del mismo ancho, entre 112 y 280.
    expect(a.getBoundingClientRect().width).toBe(b.getBoundingClientRect().width)
    expect(a.getBoundingClientRect().width).toBeGreaterThanOrEqual(112)
    expect(a.getBoundingClientRect().width).toBeLessThanOrEqual(280)
  })

  test('un solo grupo tiene la forma del menú; dentro, el elemento por posición en su grupo', async () => {
    const c = await render(
      <Basic>
        <MenuGroup><MenuItem>Uno</MenuItem><MenuItem>Dos</MenuItem><MenuItem>Tres</MenuItem></MenuGroup>
        <MenuGroup><MenuItem>Solo</MenuItem></MenuGroup>
      </Basic>,
    )
    await userEvent.click(trigger(c))
    const [a] = groups(c)
    expect(style(a ?? null).borderRadius).toBe('16px 16px 8px 8px')
    expect(style(item(c, 'Uno')).borderRadius).toBe('12px 12px 4px 4px')
    expect(style(item(c, 'Dos')).borderRadius).toBe('4px')
    expect(style(item(c, 'Tres')).borderRadius).toBe('4px 4px 12px 12px')
    // Uno solo en su grupo: Extra Small (standaloneItemShape).
    expect(style(item(c, 'Solo')).borderRadius).toBe('4px')
    const one = await render(<Basic><MenuGroup><MenuItem>Único</MenuItem></MenuGroup></Basic>)
    await userEvent.click(trigger(one))
    expect(style(groups(one)[0] ?? null).borderRadius).toBe('16px')
  })

  test('los grupos quedan donde quedaría el menú: debajo y al inicio del disparador, y arriba cerca del borde inferior', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    const t = trigger(c).getBoundingClientRect()
    const first = groups(c)[0]?.getBoundingClientRect()
    if (!first) throw new Error('falta el grupo')
    near(first.top, t.bottom)
    near(first.left, t.left)
    expect(menu(c).dataset['side']).toBe('bottom')

    const low = await render(<Grouped at={{ bottom: 8, left: 40 }} />)
    await userEvent.click(trigger(low))
    const lt = trigger(low).getBoundingClientRect()
    const last = groups(low).at(-1)?.getBoundingClientRect()
    if (!last) throw new Error('falta el grupo')
    near(last.bottom, lt.top)
    near(groups(low)[0]?.getBoundingClientRect().left ?? 0, lt.left)
    expect(menu(low).dataset['side']).toBe('top')
  })

  test('el margen de la sombra y el hueco entre grupos no toman el puntero: un clic ahí es afuera', async () => {
    const onOpenChange = vi.fn()
    const c = await render(<Basic onOpenChange={onOpenChange}><MenuGroup><MenuItem>Uno</MenuItem></MenuGroup><MenuGroup><MenuItem>Dos</MenuItem></MenuGroup></Basic>)
    await userEvent.click(trigger(c))
    const [a, b] = groups(c)
    if (!a || !b) throw new Error('faltan grupos')
    const ra = a.getBoundingClientRect()
    const gapY = (ra.bottom + b.getBoundingClientRect().top) / 2
    const x = ra.left + ra.width / 2
    expect(menu(c).contains(document.elementFromPoint(x, gapY))).toBe(false)
    expect(menu(c).contains(document.elementFromPoint(ra.right + 8, ra.top + 10))).toBe(false)
    expect(a.contains(document.elementFromPoint(x, ra.top + 10))).toBe(true)
  })

  /** Tres grupos de doce elementos: 36 filas de 48 pasan el alto máximo (100dvh - 96) y el menú se desplaza. */
  function Long({ onOpenChange }: { onOpenChange?: MenuProps['onOpenChange'] }) {
    return (
      <Basic onOpenChange={onOpenChange} content={{ className: 'largo' }}>
        {[0, 1, 2].map((g) => (
          <MenuGroup key={g}>
            {Array.from({ length: 12 }, (_, i) => <MenuItem key={i}>{`Elemento ${g}-${i}`}</MenuItem>)}
          </MenuGroup>
        ))}
      </Basic>
    )
  }

  test('largo con la barra del motor: data-classic-scrollbar solo si la barra ocupa ancho, y entonces el contenedor toma el puntero', async () => {
    const c = await render(<Long />)
    await userEvent.click(trigger(c))
    const m = menu(c)
    expect(m.scrollHeight).toBeGreaterThan(m.clientHeight)
    const classic = m.offsetWidth - m.clientWidth > 0
    await expect.poll(() => m.hasAttribute('data-classic-scrollbar')).toBe(classic)
    expect(style(m).pointerEvents).toBe(classic ? 'auto' : 'none')
  })

  // Barra clásica: el navegador de las pruebas no dibuja barras (Playwright lanza Chromium con
  // --hide-scrollbars, y Firefox y WebKit de macOS las superponen), así que se simula su ancho con
  // clientWidth 12 px menor; el arrastre real de la barra se comprobó aparte con Playwright sin
  // --hide-scrollbars (ADR-0039). Los toques son reales: offsetX sale de la posición del puntero.
  test('con una barra clásica, el contenedor toma el puntero: un toque en la barra no cierra; el borde transparente y el hueco entre grupos siguen siendo afuera', async () => {
    const onOpenChange = vi.fn()
    const c = await render(<Long onOpenChange={onOpenChange} />)
    await userEvent.click(trigger(c))
    const m = menu(c)
    Object.defineProperty(m, 'clientWidth', { configurable: true, get: () => m.offsetWidth - 12 })
    // Un cambio de tamaño vuelve a medir (ResizeObserver).
    m.style.maxHeight = '600px'
    await expect.poll(() => m.hasAttribute('data-classic-scrollbar')).toBe(true)
    expect(style(m).pointerEvents).toBe('auto')
    onOpenChange.mockClear()
    // La sombra sigue sin recortarse: el relleno de 16 sigue ahí, y los grupos donde estaban.
    expect(style(m).paddingTop).toBe('16px')
    near(groups(c)[0]?.getBoundingClientRect().top ?? 0, trigger(c).getBoundingClientRect().bottom)
    // En la barra (los últimos 12 px de la caja de relleno, a la derecha): sigue abierto.
    await commands.pressAt('.largo', m.offsetWidth - 6, 100)
    await commands.pressUp()
    expect(isOpen(c)).toBe(true)
    expect(onOpenChange).not.toHaveBeenCalled()
    // En el hueco de 2 entre dos grupos: afuera.
    const [a, b] = groups(c)
    if (!a || !b) throw new Error('faltan grupos')
    const top = m.getBoundingClientRect().top
    await commands.pressAt('.largo', 100, (a.getBoundingClientRect().bottom + b.getBoundingClientRect().top) / 2 - top)
    await commands.pressUp()
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'outside')
    await expect.poll(() => isOpen(c)).toBe(false)
    // En el borde transparente de 16 a la izquierda: afuera.
    onOpenChange.mockClear()
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(true)
    await commands.pressAt('.largo', 6, 100)
    await commands.pressUp()
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'outside')
  })

  test('etiqueta de sección: 32 de alto, relleno 6 arriba y 12 al costado más 4 afuera, Label Large, on-surface-variant', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    const label = q(c, '.mk-menu-group-label')
    const group = groups(c)[0]?.getBoundingClientRect()
    if (!group) throw new Error('falta el grupo')
    const r = label.getBoundingClientRect()
    expect(r.height).toBe(32)
    near(r.top - group.top, 2)
    near(r.left - group.left, 4)
    const s = style(label)
    expect([s.paddingTop, s.paddingLeft, s.paddingRight, s.paddingBottom]).toEqual(['6px', '12px', '12px', '0px'])
    expect(s.fontSize).toBe(token('fontSize', 'var(--md-sys-typescale-label-large-size)'))
    expect(s.lineHeight).toBe(token('lineHeight', 'var(--md-sys-typescale-label-large-line-height)'))
    expect(s.fontWeight).toBe(token('fontWeight', 'var(--md-sys-typescale-label-large-weight)'))
    expect(s.color).toBe(roleColor('on-surface-variant'))
    // El primer elemento, debajo de la etiqueta y su margen de 2.
    near(item(c, 'Editar').getBoundingClientRect().top - r.bottom, 2)
  })

  test('texto de apoyo: Body Medium on-surface-variant debajo de la etiqueta, elemento de 64 (12 arriba y abajo), icono y final centrados', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    const edit = item(c, 'Editar')
    const r = edit.getBoundingClientRect()
    expect(r.height).toBe(64)
    near(item(c, 'Pegar').getBoundingClientRect().top - r.top, 68)
    const sup = q(edit, '.mk-menu-item-supporting')
    const s = style(sup)
    expect(s.fontSize).toBe(token('fontSize', 'var(--md-sys-typescale-body-medium-size)'))
    expect(s.lineHeight).toBe(token('lineHeight', 'var(--md-sys-typescale-body-medium-line-height)'))
    expect(s.color).toBe(roleColor('on-surface-variant'))
    const sr = sup.getBoundingClientRect()
    near(sr.bottom, r.bottom - 12)
    near(sr.top, r.top + 12 + 20)
    const lead = q(edit, '.mk-menu-item-leading').getBoundingClientRect()
    near(lead.left, r.left + 12)
    near(sr.left, lead.right + 8)
    near(lead.top + lead.height / 2, r.top + r.height / 2)
    const trail = q(edit, '.mk-menu-item-trailing').getBoundingClientRect()
    near(trail.right, r.right - 12)
    near(trail.top + trail.height / 2, r.top + r.height / 2)
    // Sin icono, el apoyo se alinea con el texto, contra el relleno de 12.
    const paste = item(c, 'Pegar')
    near(q(paste, '.mk-menu-item-supporting').getBoundingClientRect().left, paste.getBoundingClientRect().left + 12)
    // Sin apoyo, el elemento sigue siendo de 44 y flex.
    expect(item(c, 'Duplicar').getBoundingClientRect().height).toBe(44)
    expect(style(item(c, 'Duplicar')).display).toBe('flex')
  })

  test('RTL: icono al inicio (derecha) y el apoyo alineado con el texto', async () => {
    const c = await render(<Grouped dir="rtl" at={{ top: 40, right: 40 }} />)
    await userEvent.click(trigger(c))
    const edit = item(c, 'Editar')
    const r = edit.getBoundingClientRect()
    const lead = q(edit, '.mk-menu-item-leading').getBoundingClientRect()
    near(lead.right, r.right - 12)
    near(q(edit, '.mk-menu-item-supporting').getBoundingClientRect().right, lead.left - 8)
    near(q(edit, '.mk-menu-item-trailing').getBoundingClientRect().left, r.left + 12)
    const label = q(c, '.mk-menu-group-label').getBoundingClientRect()
    near(label.right, (groups(c)[0]?.getBoundingClientRect().right ?? 0) - 4)
  })

  test('colores Standard: apoyo del seleccionado en on-tertiary-container y del deshabilitado al 38 %', async () => {
    const c = await render(<Grouped />)
    await userEvent.click(trigger(c))
    expect(style(q(item(c, 'Elegido'), '.mk-menu-item-supporting')).color).toBe(roleColor('on-tertiary-container'))
    expect(style(q(item(c, 'Apagado'), '.mk-menu-item-supporting')).color).toBe(mixColor('on-surface', 38))
  })

  test('colores Vibrant: grupos en tertiary-container, etiqueta y apoyo en on-tertiary-container, seleccionado on-tertiary', async () => {
    const c = await render(<Grouped content={{ color: 'vibrant' }} />)
    await userEvent.click(trigger(c))
    for (const g of groups(c)) expect(style(g).backgroundColor).toBe(roleColor('tertiary-container'))
    expect(style(menu(c)).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style(q(c, '.mk-menu-group-label')).color).toBe(roleColor('on-tertiary-container'))
    expect(style(q(item(c, 'Editar'), '.mk-menu-item-supporting')).color).toBe(roleColor('on-tertiary-container'))
    expect(style(q(item(c, 'Elegido'), '.mk-menu-item-supporting')).color).toBe(roleColor('on-tertiary'))
    expect(style(q(item(c, 'Apagado'), '.mk-menu-item-supporting')).color).toBe(mixColor('on-tertiary-container', 38))
  })

  test('elegir dentro de un grupo llama a onSelect y cierra, como siempre', async () => {
    const onSelect = vi.fn()
    const c = await render(<Basic><MenuGroup><MenuGroupLabel>G</MenuGroupLabel><MenuItem onSelect={onSelect}>Uno<MenuItemSupporting>x</MenuItemSupporting></MenuItem></MenuGroup></Basic>)
    await userEvent.click(trigger(c))
    await userEvent.click(item(c, 'Uno'))
    expect(onSelect).toHaveBeenCalledOnce()
    await expect.poll(() => isOpen(c)).toBe(false)
  })
})

// --- Submenús (ADR-0040) ---
describe('Menu: submenús', () => {
  const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 0)
  const root = (c: ParentNode) => q(c, '.mk-menu:not(.mk-menu-sub)')
  const sub = (c: ParentNode, name: string) => q(c, `.sub-${name}`)
  const subTrigger = (c: ParentNode, id: string) => q<HTMLButtonElement>(c, `#${id}`)
  const shown = (el: HTMLElement) => el.matches(':popover-open') && !el.hasAttribute('data-closing')
  const levelItem = (menuEl: HTMLElement, text: string) => {
    const found = [...menuEl.querySelectorAll<HTMLElement>('.mk-menu-item')].find(
      (i) => i.closest('[role="menu"]') === menuEl && i.textContent?.trim().startsWith(text),
    )
    if (!found) throw new Error(`no hay un elemento "${text}"`)
    return found
  }
  // El puntero en un punto de la ventana: #stage la cubre entera, debajo de todo.
  const pointAt = (x: number, y: number) => commands.moveTo('#stage', x, y)
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

  type CascadingProps = {
    dir?: 'rtl'
    at?: CSSProperties
    color?: 'standard' | 'vibrant'
    onRoot?: MenuProps['onOpenChange']
    onAlign?: MenuSubProps['onOpenChange']
    onSpacing?: MenuSubProps['onOpenChange']
    onCustom?: MenuSubProps['onOpenChange']
    onLeft?: () => void
    alignItems?: number
    disabled?: boolean
  }

  /** Formato: un elemento, dos submenús (el segundo con otro adentro) y otro elemento. */
  function Cascading({ dir, at = { top: 40, left: 40 }, color, onRoot, onAlign, onSpacing, onCustom, onLeft, alignItems = 3, disabled }: CascadingProps) {
    const extra = ['Justificar', 'Arriba', 'Abajo', 'Medio', 'Ninguno'].slice(0, Math.max(0, alignItems - 3))
    return (
      <div dir={dir}>
        <div id="stage" style={{ position: 'fixed', inset: 0 }} />
        <div style={{ position: 'fixed', ...at }}>
          <button id="before">Antes</button>
          <Menu onOpenChange={onRoot}>
            <MenuTrigger><Button>Formato</Button></MenuTrigger>
            <MenuContent color={color}>
              <MenuItem id="bold">Negrita</MenuItem>
              <MenuSub onOpenChange={onAlign}>
                <MenuSubTrigger id="align" disabled={disabled}>Alinear</MenuSubTrigger>
                <MenuSubContent className="sub-align">
                  <MenuItem onSelect={onLeft}>Izquierda</MenuItem>
                  <MenuItem>Centro</MenuItem>
                  <MenuItem>Derecha</MenuItem>
                  {extra.map((t) => <MenuItem key={t}>{t}</MenuItem>)}
                </MenuSubContent>
              </MenuSub>
              <MenuSub onOpenChange={onSpacing}>
                <MenuSubTrigger id="spacing">Interlineado</MenuSubTrigger>
                <MenuSubContent className="sub-spacing">
                  <MenuItem>Simple</MenuItem>
                  <MenuItem>Doble</MenuItem>
                  <MenuSub onOpenChange={onCustom}>
                    <MenuSubTrigger id="custom">Personalizado</MenuSubTrigger>
                    <MenuSubContent className="sub-custom">
                      <MenuItem>Uno con quince</MenuItem>
                      <MenuItem>Uno y medio</MenuItem>
                    </MenuSubContent>
                  </MenuSub>
                </MenuSubContent>
              </MenuSub>
              <MenuItem id="clear">Borrar formato</MenuItem>
            </MenuContent>
          </Menu>
          <button id="after">Después</button>
        </div>
      </div>
    )
  }

  /** Abre el menú con el teclado y baja hasta el disparador del submenú. */
  async function toAlign(c: HTMLElement) {
    await openWithKeyboard(c)
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Alinear')
  }

  test('el disparador es un menuitem con aria-haspopup, aria-expanded y aria-controls; el submenú se llama como él y está oculto', async () => {
    const c = await render(<Cascading />)
    const t = subTrigger(c, 'align')
    expect(t.getAttribute('role')).toBe('menuitem')
    expect(t.getAttribute('aria-haspopup')).toBe('menu')
    expect(t.getAttribute('aria-expanded')).toBe('false')
    expect(t.getAttribute('aria-controls')).toBe(sub(c, 'align').id)
    expect(sub(c, 'align').getAttribute('role')).toBe('menu')
    expect(sub(c, 'align').getAttribute('aria-labelledby')).toBe('align')
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)
    await userEvent.click(trigger(c))
    await expect.element(page.getByRole('menuitem', { name: 'Alinear' })).toBeVisible()
    // La flecha es decorativa: el nombre sigue siendo el texto.
    expect(q(t, '.mk-menu-sub-trigger-arrow .mk-icon').getAttribute('aria-hidden')).toBe('true')
  })

  test('flecha derecha abre y enfoca el primero; las flechas, Inicio, Fin y las letras quedan dentro del submenú', async () => {
    const onAlign = vi.fn()
    const c = await render(<Cascading onAlign={onAlign} />)
    await toAlign(c)
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    expect(focused()).toBe('Izquierda')
    expect(onAlign).toHaveBeenLastCalledWith(true, 'trigger')
    expect(subTrigger(c, 'align').getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{ArrowUp}')
    expect(focused()).toBe('Derecha')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Izquierda')
    await userEvent.keyboard('{End}')
    expect(focused()).toBe('Derecha')
    await userEvent.keyboard('{Home}')
    expect(focused()).toBe('Izquierda')
    // "b" es Borrar formato en el menú de arriba: no hay coincidencia en este nivel, el foco no se mueve.
    await userEvent.keyboard('b')
    expect(focused()).toBe('Izquierda')
    await wait(600)
    await userEvent.keyboard('c')
    expect(focused()).toBe('Centro')
    expect(shown(root(c))).toBe(true)
  })

  for (const [key, label] of [['{Enter}', 'Enter'], [' ', 'Espacio']] as const) {
    test(`${label} en el disparador abre y enfoca el primero`, async () => {
      const c = await render(<Cascading />)
      await toAlign(c)
      await userEvent.keyboard(key)
      await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
      expect(focused()).toBe('Izquierda')
    })
  }

  test('flecha izquierda y Escape cierran solo el submenú y devuelven el foco a su disparador', async () => {
    const onRoot = vi.fn()
    const onAlign = vi.fn()
    const c = await render(<Cascading onRoot={onRoot} onAlign={onAlign} />)
    await toAlign(c)
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => focused()).toBe('Izquierda')
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(subTrigger(c, 'align'))
    expect(onAlign).toHaveBeenLastCalledWith(false, 'arrow')
    expect(shown(root(c))).toBe(true)

    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => focused()).toBe('Izquierda')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(subTrigger(c, 'align'))
    expect(onAlign).toHaveBeenLastCalledWith(false, 'escape')
    expect(shown(root(c))).toBe(true)
    // El menú solo avisó al abrirse: cerrar un submenú no lo cierra.
    expect(onRoot.mock.calls).toEqual([[true, 'trigger']])
    // En el menú de arriba, flecha izquierda no hace nada.
    await userEvent.keyboard('{ArrowLeft}')
    expect(shown(root(c))).toBe(true)
  })

  test('elegir en el submenú cierra todo con "select" y devuelve el foco al disparador del Menu', async () => {
    const onRoot = vi.fn()
    const onAlign = vi.fn()
    const onLeft = vi.fn()
    const c = await render(<Cascading onRoot={onRoot} onAlign={onAlign} onLeft={onLeft} />)
    await toAlign(c)
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => focused()).toBe('Izquierda')
    await userEvent.keyboard('{Enter}')
    expect(onLeft).toHaveBeenCalledTimes(1)
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(onRoot).toHaveBeenLastCalledWith(false, 'select')
    expect(onAlign).toHaveBeenLastCalledWith(false, 'select')
    expect(document.activeElement).toBe(trigger(c))
  })

  test('un clic en el disparador abre y enfoca el primero; un clic en un elemento del submenú cierra todo', async () => {
    const onRoot = vi.fn()
    const c = await render(<Cascading onRoot={onRoot} />)
    await userEvent.click(trigger(c))
    await userEvent.click(subTrigger(c, 'align'))
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    expect(focused()).toBe('Izquierda')
    await userEvent.click(levelItem(sub(c, 'align'), 'Centro'))
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(onRoot).toHaveBeenLastCalledWith(false, 'select')
  })

  test('Tab cierra todo, con "tab" en los dos niveles, y sigue al próximo enfocable después del disparador del Menu', async () => {
    const onRoot = vi.fn()
    const onAlign = vi.fn()
    const c = await render(<Cascading onRoot={onRoot} onAlign={onAlign} />)
    await toAlign(c)
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => focused()).toBe('Izquierda')
    await userEvent.keyboard('{Tab}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(onRoot).toHaveBeenLastCalledWith(false, 'tab')
    expect(onAlign).toHaveBeenLastCalledWith(false, 'tab')
    expect(document.activeElement?.id).toBe('after')
  })

  test('el clic afuera cierra todo, con "outside" en los dos niveles', async () => {
    const onRoot = vi.fn()
    const onAlign = vi.fn()
    const c = await render(<Cascading onRoot={onRoot} onAlign={onAlign} />)
    await userEvent.click(trigger(c))
    await userEvent.click(subTrigger(c, 'align'))
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    await userEvent.click(q(c, '#stage'), { position: { x: 300, y: 700 } })
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(onRoot).toHaveBeenLastCalledWith(false, 'outside')
    expect(onAlign).toHaveBeenLastCalledWith(false, 'outside')
  })

  test('dos niveles: Escape cierra solo el de adentro, flecha izquierda el siguiente, y elegir cierra los tres', async () => {
    const onRoot = vi.fn()
    const onSpacing = vi.fn()
    const onCustom = vi.fn()
    const c = await render(<Cascading onRoot={onRoot} onSpacing={onSpacing} onCustom={onCustom} />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
    await expect.poll(() => focused()).toBe('Simple')
    await userEvent.keyboard('{End}{ArrowRight}')
    await expect.poll(() => focused()).toBe('Uno con quince')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => sub(c, 'custom').matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(subTrigger(c, 'custom'))
    expect(shown(sub(c, 'spacing'))).toBe(true)
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => sub(c, 'spacing').matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(subTrigger(c, 'spacing'))

    await userEvent.keyboard('{ArrowRight}{End}{ArrowRight}{ArrowDown}{Enter}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(sub(c, 'spacing').matches(':popover-open')).toBe(false)
    expect(sub(c, 'custom').matches(':popover-open')).toBe(false)
    expect(onRoot).toHaveBeenLastCalledWith(false, 'select')
    expect(onSpacing).toHaveBeenLastCalledWith(false, 'select')
    expect(onCustom).toHaveBeenLastCalledWith(false, 'select')
    expect(document.activeElement).toBe(trigger(c))
  })

  test('un submenú abierto por menú: abrir otro lo reemplaza ("replaced")', async () => {
    const onAlign = vi.fn()
    const c = await render(<Cascading onAlign={onAlign} />)
    await toAlign(c)
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => focused()).toBe('Izquierda')
    // Con el puntero se puede volver al menú de arriba sin cerrar el submenú; ahí se abre el otro.
    subTrigger(c, 'spacing').focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => shown(sub(c, 'spacing'))).toBe(true)
    await expect.poll(() => sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(onAlign).toHaveBeenLastCalledWith(false, 'replaced')
    expect(focused()).toBe('Simple')
  })

  test('puntero: abre después de la demora sin mover el foco, con el estado Active del kit; una pasada rápida no abre', async () => {
    expect(MENU_SUB_HOVER_DELAY).toBe(400)
    const onAlign = vi.fn()
    const c = await render(<Cascading onAlign={onAlign} />)
    await openWithKeyboard(c)
    expect(focused()).toBe('Negrita')
    // Pasada rápida: del disparador a otro elemento antes de la demora.
    await userEvent.hover(subTrigger(c, 'align'))
    await userEvent.hover(q(c, '#clear'))
    await wait(MENU_SUB_HOVER_DELAY + 200)
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)

    await userEvent.hover(subTrigger(c, 'align'))
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    expect(onAlign).toHaveBeenLastCalledWith(true, 'hover')
    expect(focused()).toBe('Negrita')
    // Active (05-medidas.md): la capa al 8 % mientras el submenú está abierto, también sin el puntero.
    await userEvent.hover(levelItem(sub(c, 'align'), 'Centro'))
    expect(layer(subTrigger(c, 'align'))).toBe('0.08')
    expect(layer(levelItem(root(c), 'Interlineado'))).toBe('0')
  })

  test('puntero: ir derecho a otro elemento cierra enseguida; en diagonal hacia el submenú, no', async () => {
    const onAlign = vi.fn()
    const c = await render(<Cascading onAlign={onAlign} />)
    await userEvent.click(trigger(c))
    const a = subTrigger(c, 'align').getBoundingClientRect()
    const s = () => sub(c, 'align').getBoundingClientRect()

    // En diagonal: sale por el borde de abajo cerca del final, cruza Interlineado y llega al submenú.
    await pointAt(a.right - 20, a.top + a.height / 2)
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    await pointAt(a.right - 18, a.bottom + 3)
    await pointAt(a.right - 8, a.bottom + 10)
    await pointAt(a.right - 2, a.bottom + 16)
    expect(shown(sub(c, 'align'))).toBe(true)
    await pointAt(s().left + 30, s().top + 70)
    await wait(MENU_SUB_HOVER_DELAY + 100)
    expect(shown(sub(c, 'align'))).toBe(true)

    // Derecho hacia abajo: fuera del triángulo, cierra sin esperar la demora.
    await pointAt(a.left + 20, a.top + a.height / 2)
    await pointAt(a.left + 20, a.bottom + 3)
    await pointAt(a.left + 20, a.bottom + 30)
    await expect.poll(() => sub(c, 'align').matches(':popover-open'), { timeout: MENU_SUB_HOVER_DELAY - 100 }).toBe(false)
    expect(onAlign).toHaveBeenLastCalledWith(false, 'hover')
    expect(isOpen(c)).toBe(true)
  })

  test('puntero: si sale del disparador y no llega al submenú, se cierra después de la demora', async () => {
    const c = await render(<Cascading />)
    await userEvent.click(trigger(c))
    const a = subTrigger(c, 'align').getBoundingClientRect()
    await pointAt(a.right - 20, a.top + a.height / 2)
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    // Afuera del menú, a la derecha del disparador y debajo del submenú.
    await pointAt(a.right + 4, a.bottom + 400)
    expect(sub(c, 'align').matches(':popover-open')).toBe(true)
    await expect.poll(() => sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(isOpen(c)).toBe(true)
  })

  test('con el dedo no abre por "pasar por encima"; deshabilitado no abre de ninguna forma', async () => {
    const c = await render(<Cascading />)
    await userEvent.click(trigger(c))
    subTrigger(c, 'align').dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }))
    await wait(MENU_SUB_HOVER_DELAY + 200)
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)

    const d = await render(<Cascading disabled />)
    await openWithKeyboard(d)
    await userEvent.keyboard('{ArrowDown}')
    expect(subTrigger(d, 'align').getAttribute('aria-disabled')).toBe('true')
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{Enter}')
    await userEvent.click(subTrigger(d, 'align'), { force: true })
    await wait(MENU_SUB_HOVER_DELAY + 200)
    expect(sub(d, 'align').matches(':popover-open')).toBe(false)
    expect(isOpen(d)).toBe(true)
  })

  test('posición: al final del disparador, contra el borde del menú y con los bordes de arriba alineados', async () => {
    const c = await render(<Cascading />)
    await userEvent.click(trigger(c))
    await userEvent.click(subTrigger(c, 'align'))
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    const m = root(c).getBoundingClientRect()
    const a = subTrigger(c, 'align').getBoundingClientRect()
    const s = sub(c, 'align').getBoundingClientRect()
    near(s.left, m.right)
    near(s.top, a.top)
    expect(sub(c, 'align').dataset['side']).toBe('right')
    expect(sub(c, 'align').dataset['align']).toBe('top')
  })

  test('posición: cerca del borde derecho pasa al otro lado; cerca del de abajo, sube alineado abajo', async () => {
    const c = await render(<Cascading at={{ top: 40, right: 8 }} />)
    await userEvent.click(trigger(c))
    await userEvent.click(subTrigger(c, 'align'))
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    let m = root(c).getBoundingClientRect()
    let s = sub(c, 'align').getBoundingClientRect()
    near(s.right, m.left)
    expect(sub(c, 'align').dataset['side']).toBe('left')

    const d = await render(<Cascading at={{ bottom: 8, left: 40 }} alignItems={8} />)
    await userEvent.click(trigger(d))
    await userEvent.click(subTrigger(d, 'align'))
    await expect.poll(() => shown(sub(d, 'align'))).toBe(true)
    m = root(d).getBoundingClientRect()
    s = sub(d, 'align').getBoundingClientRect()
    const a = subTrigger(d, 'align').getBoundingClientRect()
    near(s.left, m.right)
    near(s.bottom, a.bottom)
    expect(s.top).toBeGreaterThanOrEqual(0)
    expect(sub(d, 'align').dataset['align']).toBe('bottom')
  })

  test('posición: si no entra de ningún lado, queda dentro de la ventana', async () => {
    const c = await render(
      <div style={{ position: 'fixed', top: 40, left: 120 }}>
        <Menu defaultOpen>
          <MenuTrigger><Button>Abrir</Button></MenuTrigger>
          <MenuContent>
            <MenuSub defaultOpen>
              <MenuSubTrigger>Compartir con</MenuSubTrigger>
              <MenuSubContent className="sub-wide" style={{ width: 260, minWidth: 260 }}><MenuItem>Uno</MenuItem></MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
      </div>,
    )
    await expect.poll(() => shown(sub(c, 'wide'))).toBe(true)
    const s = sub(c, 'wide').getBoundingClientRect()
    expect(s.left).toBeGreaterThanOrEqual(0)
    expect(s.right).toBeLessThanOrEqual(document.documentElement.clientWidth)
  })

  // Con la ventana o con un contenedor que se desplaza (como el del sitio de documentación): el navegador
  // corre el menú con su disparador, pero no al submenú anclado adentro (Chrome, 2026-11-29).
  test('posición: sigue a su disparador cuando la página o un contenedor se desplazan', async () => {
    const c = await render(
      <div id="scroller" style={{ height: 500, overflow: 'auto' }}>
      <div style={{ height: 3000, paddingTop: 100, paddingLeft: 40 }}>
        <Menu defaultOpen>
          <MenuTrigger><Button>Abrir</Button></MenuTrigger>
          <MenuContent>
            <MenuSub defaultOpen>
              <MenuSubTrigger id="more">Más</MenuSubTrigger>
              <MenuSubContent className="sub-more"><MenuItem>Uno</MenuItem></MenuSubContent>
            </MenuSub>
          </MenuContent>
        </Menu>
      </div>
      </div>,
    )
    await expect.poll(() => shown(sub(c, 'more'))).toBe(true)
    const aligned = async () => {
      await expect.poll(() => Math.round(sub(c, 'more').getBoundingClientRect().top)).toBe(Math.round(subTrigger(c, 'more').getBoundingClientRect().top))
      near(sub(c, 'more').getBoundingClientRect().left, root(c).getBoundingClientRect().right)
    }
    const before = subTrigger(c, 'more').getBoundingClientRect().top
    q(c, '#scroller').scrollTop = 60
    // El menú sigue a su disparador (lo corre el navegador); después, el submenú al suyo.
    await expect.poll(() => subTrigger(c, 'more').getBoundingClientRect().top).toBeCloseTo(before - 60, 0)
    await aligned()
    window.scrollTo(0, 40)
    try {
      await aligned()
    } finally {
      window.scrollTo(0, 0)
    }
  })

  test('RTL: el submenú a la izquierda, la flecha dada vuelta, flecha izquierda abre y derecha vuelve', async () => {
    const c = await render(<Cascading dir="rtl" at={{ top: 40, right: 40 }} />)
    await openWithKeyboard(c)
    await userEvent.keyboard('{ArrowDown}')
    expect(style(q(subTrigger(c, 'align'), '.mk-menu-sub-trigger-arrow > .mk-icon')).scale).toBe('-1 1')
    // La flecha queda al final de la línea: a la izquierda del texto.
    const arrow = q(subTrigger(c, 'align'), '.mk-menu-sub-trigger-arrow').getBoundingClientRect()
    expect(arrow.left - subTrigger(c, 'align').getBoundingClientRect().left).toBeCloseTo(12, 0)
    await userEvent.keyboard('{ArrowRight}')
    expect(sub(c, 'align').matches(':popover-open')).toBe(false)
    await userEvent.keyboard('{ArrowLeft}')
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    expect(focused()).toBe('Izquierda')
    const m = root(c).getBoundingClientRect()
    const s = sub(c, 'align').getBoundingClientRect()
    near(s.right, m.left)
    near(s.top, subTrigger(c, 'align').getBoundingClientRect().top)
    expect(sub(c, 'align').dataset['side']).toBe('left')
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => sub(c, 'align').matches(':popover-open')).toBe(false)
    expect(document.activeElement).toBe(subTrigger(c, 'align'))
  })

  test('la flecha: icono arrow_right de 20 al final, en on-surface-variant (kit, elemento Active)', async () => {
    const c = await render(<Cascading />)
    await userEvent.click(trigger(c))
    const t = subTrigger(c, 'align')
    const icon = q(t, '.mk-menu-sub-trigger-arrow > .mk-icon')
    const box = icon.getBoundingClientRect()
    expect([box.width, box.height]).toEqual([20, 20])
    expect(t.getBoundingClientRect().right - box.right).toBeCloseTo(12, 0)
    expect(style(icon).color).toBe(roleColor('on-surface-variant'))
    expect(t.getBoundingClientRect().height).toBe(44)
  })

  test('Vibrant: el submenú toma el color del menú; un color propio gana', async () => {
    const c = await render(<Cascading color="vibrant" />)
    expect(sub(c, 'align').dataset['color']).toBe('vibrant')
    await userEvent.click(trigger(c))
    await userEvent.click(subTrigger(c, 'align'))
    await expect.poll(() => shown(sub(c, 'align'))).toBe(true)
    expect(style(sub(c, 'align')).backgroundColor).toBe(roleColor('tertiary-container'))
    expect(style(levelItem(sub(c, 'align'), 'Centro')).color).toBe(roleColor('on-tertiary-container'))
    expect(style(q(subTrigger(c, 'align'), '.mk-menu-sub-trigger-arrow > .mk-icon')).color).toBe(roleColor('on-tertiary-container'))

    const d = await render(
      <Menu defaultOpen>
        <MenuTrigger><Button>Abrir</Button></MenuTrigger>
        <MenuContent color="vibrant">
          <MenuSub defaultOpen>
            <MenuSubTrigger>Más</MenuSubTrigger>
            <MenuSubContent color="standard" className="sub-more"><MenuItem>Uno</MenuItem></MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    )
    await expect.poll(() => shown(sub(d, 'more'))).toBe(true)
    expect(style(sub(d, 'more')).backgroundColor).toBe(roleColor('surface-container-low'))
  })

  test('con grupos: el submenú dentro de un grupo y con sus grupos queda contra el grupo y alineado arriba', async () => {
    const c = await render(
      <div>
        <div id="stage" style={{ position: 'fixed', inset: 0 }} />
        <div style={{ position: 'fixed', top: 40, left: 40 }}>
        <Menu defaultOpen>
          <MenuTrigger><Button>Abrir</Button></MenuTrigger>
          <MenuContent>
            <MenuGroup className="g1">
              <MenuItem>Copiar</MenuItem>
              <MenuSub defaultOpen>
                <MenuSubTrigger id="share">Compartir</MenuSubTrigger>
                <MenuSubContent className="sub-share">
                  <MenuGroup className="sg1"><MenuGroupLabel>Personas</MenuGroupLabel><MenuItem>Ana</MenuItem></MenuGroup>
                  <MenuGroup className="sg2"><MenuItem>Copiar enlace</MenuItem></MenuGroup>
                </MenuSubContent>
              </MenuSub>
            </MenuGroup>
            <MenuGroup><MenuItem>Eliminar</MenuItem></MenuGroup>
          </MenuContent>
        </Menu>
        </div>
      </div>,
    )
    await expect.poll(() => shown(sub(c, 'share'))).toBe(true)
    const g = q(c, '.g1').getBoundingClientRect()
    const sg = q(c, '.sg1').getBoundingClientRect()
    const t = subTrigger(c, 'share').getBoundingClientRect()
    near(sg.left, g.right)
    near(sg.top, t.top)
    // El submenú con grupos no pinta y cada grupo es una superficie, como en el menú.
    expect(style(sub(c, 'share')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style(q(c, '.sg1')).backgroundColor).toBe(roleColor('surface-container-low'))
    // Las flechas recorren los grupos del submenú como una lista, sin salir a los del menú.
    subTrigger(c, 'share').focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => focused()).toBe('Ana')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Copiar enlace')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Ana')
    // Un clic en el hueco entre los grupos del submenú es afuera: el hueco no toma el puntero.
    const sg2 = q(c, '.sg2').getBoundingClientRect()
    await commands.pressAt('#stage', sg.left + 20, (sg.bottom + sg2.top) / 2)
    await commands.pressUp()
    await expect.poll(() => isOpen(c)).toBe(false)
  })

  test('controlado: el submenú sigue a `open`, y solo se ve con el menú abierto', async () => {
    const onOpenChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(true)
      const [menuOpen, setMenuOpen] = useState(true)
      return (
        <>
          <button id="toggle" onClick={() => setMenuOpen((o) => !o)}>Menú</button>
          <Menu open={menuOpen} onOpenChange={setMenuOpen}>
            <MenuTrigger><Button>Abrir</Button></MenuTrigger>
            <MenuContent>
              <MenuSub open={open} onOpenChange={(next, reason) => { onOpenChange(next, reason); if (reason !== 'escape') setOpen(next) }}>
                <MenuSubTrigger>Más</MenuSubTrigger>
                <MenuSubContent className="sub-more"><MenuItem>Uno</MenuItem></MenuSubContent>
              </MenuSub>
            </MenuContent>
          </Menu>
        </>
      )
    }
    const c = await render(<Controlled />)
    await expect.poll(() => shown(sub(c, 'more'))).toBe(true)
    levelItem(sub(c, 'more'), 'Uno').focus()
    // Vetado: Escape avisa y el submenú sigue abierto.
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'escape')
    expect(shown(sub(c, 'more'))).toBe(true)
    // El menú se cierra desde la app: el submenú se oculta y avisa "parent".
    // El menú tapa el botón: el clic va directo al elemento.
    q(c, '#toggle').click()
    await expect.poll(() => sub(c, 'more').matches(':popover-open')).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'parent')
  })

  test('las partes fuera de su padre avisan con MK_PART_OUTSIDE_PARENT', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<Basic><MenuSubContent /></Basic>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      details: { component: 'MenuSubContent', parent: 'MenuSub' },
    })
    await expect(render(<Basic><MenuSubTrigger>Más</MenuSubTrigger></Basic>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      details: { component: 'MenuSubTrigger', parent: 'MenuSub' },
    })
    // Dentro de un submenú, otro disparador necesita su propio MenuSub.
    await expect(
      render(<Basic><MenuSub><MenuSubTrigger>Uno</MenuSubTrigger><MenuSubContent><MenuSubTrigger>Dos</MenuSubTrigger></MenuSubContent></MenuSub></Basic>),
    ).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'MenuSubTrigger', parent: 'MenuSub' } })
    await expect(render(<Menu><MenuSub /></Menu>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      details: { component: 'MenuSub', parent: 'MenuContent' },
    })
    await expect(render(<MenuSub />)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'MenuSub', parent: 'Menu' } })
    spy.mockRestore()
  })

  test('props nativas y ref: el disparador y el contenido', async () => {
    const triggerRef = createRef<HTMLButtonElement>()
    const contentRef = createRef<HTMLDivElement>()
    const onClick = vi.fn()
    const c = await render(
      <Menu defaultOpen>
        <MenuTrigger><Button>Abrir</Button></MenuTrigger>
        <MenuContent>
          <MenuSub>
            <MenuSubTrigger ref={triggerRef} className="mine" data-x="1" onClick={onClick}>Más</MenuSubTrigger>
            <MenuSubContent ref={contentRef} className="sub-more" data-y="2" style={{ minWidth: 200 }}><MenuItem>Uno</MenuItem></MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    )
    expect(triggerRef.current?.classList.contains('mine')).toBe(true)
    expect(triggerRef.current?.dataset['x']).toBe('1')
    expect(contentRef.current).toBe(sub(c, 'more'))
    expect(contentRef.current?.dataset['y']).toBe('2')
    await userEvent.click(triggerRef.current!)
    expect(onClick).toHaveBeenCalledTimes(1)
    await expect.poll(() => shown(sub(c, 'more'))).toBe(true)
    expect(sub(c, 'more').getBoundingClientRect().width).toBe(200)
  })
})

describe('Menu: posición calculada del submenú (src/internal/anchor-position.ts)', () => {
  const viewport = { width: 400, height: 800 }
  const size = { width: 150, height: 200 }
  const box = (top: number, left: number, w = 100, h = 44) => ({ top, left, right: left + w, bottom: top + h })
  const m = { start: 4, end: 0, top: 0, bottom: 0 }

  test('al final y alineado arriba cuando entra; en RTL, a la izquierda', () => {
    expect(fallbackBesidePosition(box(100, 40), size, viewport, false, m)).toEqual({ top: 100, left: 144, side: 'right', align: 'top' })
    expect(fallbackBesidePosition(box(100, 200), size, viewport, true, m)).toEqual({ top: 100, left: 46, side: 'left', align: 'top' })
  })
  test('del otro lado si no entra; hacia arriba, alineado abajo, cerca del borde inferior', () => {
    expect(fallbackBesidePosition(box(100, 250), size, viewport, false, m)).toEqual({ top: 100, left: 96, side: 'left', align: 'top' })
    expect(fallbackBesidePosition(box(100, 60), size, viewport, true, m)).toEqual({ top: 100, left: 164, side: 'right', align: 'top' })
    expect(fallbackBesidePosition(box(700, 40), size, viewport, false, m)).toEqual({ top: 544, left: 144, side: 'right', align: 'bottom' })
  })
  test('con los márgenes de los grupos (-16, el de inicio -12), la superficie queda donde quedaría sin grupos', () => {
    const grouped = { start: -12, end: -16, top: -16, bottom: -16 }
    const p = fallbackBesidePosition(box(100, 40), { width: 182, height: 232 }, viewport, false, grouped)
    // Caja de borde 16 más afuera que la superficie: superficie en 144, 100.
    expect([p.left + 16, p.top + 16]).toEqual([144, 100])
  })
  test('placeBeside escribe la posición descontando los márgenes del CSS', async () => {
    const c = await render(
      <div>
        <button id="anchor" style={{ position: 'fixed', top: 100, left: 40, width: 100, height: 44 }}>A</button>
        <div id="popup" style={{ position: 'fixed', inset: 'auto', margin: 0, marginInlineStart: 4, width: 150, height: 200 }} />
      </div>,
    )
    const popup = q(c, '#popup')
    placeBeside(popup, q(c, '#anchor'))
    const r = popup.getBoundingClientRect()
    expect([r.left, r.top]).toEqual([144, 100])
    expect([popup.dataset['side'], popup.dataset['align']]).toEqual(['right', 'top'])
  })
})
