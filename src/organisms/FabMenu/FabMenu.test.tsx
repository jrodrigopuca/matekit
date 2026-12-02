import { createRef } from 'react'
import { describe, expect, test, vi } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { AddIcon, EditIcon, ShareIcon, StarIcon } from '../../icons/icons.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import type { FabSize } from '../../molecules/Fab/Fab.tsx'
import {
  FabMenu,
  FabMenuContent,
  FabMenuItem,
  FabMenuTrigger,
  fabMenuStagger,
  type FabMenuColor,
} from './FabMenu.tsx'
import {
  NavigationRail,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
} from '../NavigationRail/NavigationRail.tsx'
import {
  NavigationSuite,
  NavigationSuiteHeader,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
} from '../NavigationSuite/NavigationSuite.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => {
  const el = c.querySelector<T>(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el
}
const rect = (el: Element) => el.getBoundingClientRect()
const px = (v: string) => Number.parseFloat(v)
const trigger = (c: ParentNode) => q<HTMLButtonElement>(c, '.mk-fab-menu-trigger')
const menu = (c: ParentNode) => q(c, '[role="menu"]')
const items = (c: ParentNode) => [...menu(c).querySelectorAll<HTMLButtonElement>('.mk-fab-menu-item')]
const isOpen = (c: ParentNode) => menu(c).matches(':popover-open')
const icon = (c: ParentNode, which: 'open' | 'closed') => q(trigger(c), `.mk-fab-menu-trigger-icon[data-icon="${which}"]`)

/** Un FAB menu en la esquina inferior final de un marco, como lo ubica una app. */
function Corner({
  color,
  size,
  dir,
  onNote,
  onShare,
  disabledShare,
  label,
}: {
  color?: FabMenuColor
  size?: FabSize
  dir?: 'rtl'
  onNote?: () => void
  onShare?: () => void
  disabledShare?: boolean
  label?: string
}) {
  return (
    <div dir={dir} style={{ position: 'relative', width: 360, height: 400 }}>
      <button id="before">Antes</button>
      <FabMenu color={color}>
        <FabMenuTrigger label={label} size={size} style={{ position: 'absolute', insetInlineEnd: 16, bottom: 16 }}>
          <AddIcon />
        </FabMenuTrigger>
        <FabMenuContent>
          <FabMenuItem onSelect={onNote}><EditIcon />Nota</FabMenuItem>
          <FabMenuItem disabled={disabledShare} onSelect={onShare}><ShareIcon />Compartir</FabMenuItem>
          <FabMenuItem><StarIcon />Favorito con un nombre largo</FabMenuItem>
        </FabMenuContent>
      </FabMenu>
      <button id="after">Después</button>
    </div>
  )
}

async function openWithClick(c: HTMLElement) {
  await userEvent.click(trigger(c))
  await expect.poll(() => isOpen(c)).toBe(true)
}

describe('estructura y accesibilidad', () => {
  test('FAB menu button de APG con nombre por defecto; columna role="menu" con su nombre y menuitems', async () => {
    const c = await render(<Corner />)
    const t = trigger(c)
    expect(t.tagName).toBe('BUTTON')
    expect(t.type).toBe('button')
    expect(t.classList.contains('mk-fab')).toBe(true)
    expect(t.getAttribute('aria-label')).toBe('More actions')
    expect(t.getAttribute('aria-haspopup')).toBe('menu')
    expect(t.getAttribute('aria-expanded')).toBe('false')
    expect(t.getAttribute('aria-controls')).toBe(menu(c).id)
    expect(t.dataset.color).toBe('primary-container')
    expect(menu(c).getAttribute('aria-labelledby')).toBe(t.id)
    expect(menu(c).getAttribute('popover')).toBe('manual')
    expect(items(c)).toHaveLength(3)
    for (const item of items(c)) {
      expect(item.getAttribute('role')).toBe('menuitem')
      expect(item.tabIndex).toBe(-1)
      expect(item.dataset.color).toBe('primary-container')
    }
    expect(items(c)[0]?.textContent).toBe('Nota')
    // Los dos iconos del FAB son decorativos (el nombre es aria-label).
    expect(t.querySelectorAll('.mk-fab-menu-trigger-icon')).toHaveLength(2)
  })

  test('label cambia el nombre, que no cambia al abrir (el estado lo da aria-expanded)', async () => {
    const c = await render(<Corner label="Crear" />)
    expect(trigger(c).getAttribute('aria-label')).toBe('Crear')
    await openWithClick(c)
    expect(trigger(c).getAttribute('aria-label')).toBe('Crear')
    expect(trigger(c).getAttribute('aria-expanded')).toBe('true')
  })

  test('props nativas, clase y ref llegan al FAB, a la columna y a cada elemento', async () => {
    const t = createRef<HTMLButtonElement>()
    const m = createRef<HTMLDivElement>()
    const i = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const c = await render(
      <FabMenu>
        <FabMenuTrigger ref={t} className="t" data-x="1" onClick={onClick}><AddIcon /></FabMenuTrigger>
        <FabMenuContent ref={m} className="m" data-y="2" aria-label="Crear">
          <FabMenuItem ref={i} className="i" data-z="3" style={{ marginInlineEnd: 2 }}><EditIcon />Nota</FabMenuItem>
        </FabMenuContent>
      </FabMenu>,
    )
    expect(t.current).toBe(trigger(c))
    expect(t.current?.classList.contains('t')).toBe(true)
    expect(t.current?.dataset.x).toBe('1')
    expect(m.current).toBe(menu(c))
    expect(m.current?.classList.contains('m')).toBe(true)
    expect(m.current?.dataset.y).toBe('2')
    expect(m.current?.getAttribute('aria-label')).toBe('Crear')
    expect(i.current).toBe(items(c)[0])
    expect(i.current?.classList.contains('i')).toBe(true)
    expect(i.current?.dataset.z).toBe('3')
    // El estilo propio se combina con las demoras del escalonado.
    expect(i.current?.style.marginInlineEnd).toBe('2px')
    expect(i.current?.style.getPropertyValue('--_enter-delay')).toBe('0ms')
    await userEvent.click(trigger(c))
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('las partes fuera de un FabMenu lanzan MK_PART_OUTSIDE_PARENT con su nombre', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const [ui, part] of [
      [<FabMenuTrigger key="t" />, 'FabMenuTrigger'],
      [<FabMenuContent key="c" />, 'FabMenuContent'],
      [<FabMenuItem key="i">A</FabMenuItem>, 'FabMenuItem'],
    ] as const) {
      await expect(render(ui)).rejects.toMatchObject({
        code: 'MK_PART_OUTSIDE_PARENT',
        message: expect.stringMatching(new RegExp(`${part}.*<FabMenu>`)),
      })
    }
    error.mockRestore()
  })
})

describe('abrir y cerrar', () => {
  test('clic abre y enfoca el primero; elegir llama a onSelect, cierra y devuelve el foco al FAB', async () => {
    const onNote = vi.fn()
    const c = await render(<Corner onNote={onNote} />)
    await openWithClick(c)
    expect(trigger(c).getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(items(c)[0])
    await userEvent.click(q(c, '.mk-fab-menu-item'))
    expect(onNote).toHaveBeenCalledOnce()
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(trigger(c).getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger(c))
  })

  test('clic en el FAB abierto (el botón de cerrar) cierra', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    await userEvent.click(trigger(c))
    await expect.poll(() => isOpen(c)).toBe(false)
  })

  test('clic afuera cierra sin mover el foco al FAB', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    await userEvent.click(q(c, '#after'))
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).not.toBe(trigger(c))
  })

  test('controlado: open y onOpenChange', async () => {
    const onOpenChange = vi.fn()
    const c = await render(
      <FabMenu open onOpenChange={onOpenChange}>
        <FabMenuTrigger><AddIcon /></FabMenuTrigger>
        <FabMenuContent><FabMenuItem><EditIcon />Nota</FabMenuItem></FabMenuContent>
      </FabMenu>,
    )
    await expect.poll(() => isOpen(c)).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false, 'escape')
    expect(isOpen(c)).toBe(true)
  })
})

describe('teclado', () => {
  test('Tab llega al FAB; Enter abre en el de arriba, flechas recorren con vuelta, Escape cierra y vuelve', async () => {
    const c = await render(<Corner />)
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(trigger(c))
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(document.activeElement).toBe(items(c)[0])
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(items(c)[1])
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    expect(document.activeElement).toBe(items(c)[2])
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).toBe(trigger(c))
  })

  test('flecha arriba en el FAB abre en el más cercano al FAB (el último); letra enfoca por nombre', async () => {
    const c = await render(<Corner />)
    trigger(c).focus()
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => isOpen(c)).toBe(true)
    expect(document.activeElement).toBe(items(c)[2])
    await userEvent.keyboard('c')
    expect(document.activeElement).toBe(items(c)[1])
  })

  test('Tab adentro cierra y sigue al próximo enfocable después del FAB', async () => {
    const c = await render(<Corner />)
    trigger(c).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => isOpen(c)).toBe(true)
    await userEvent.tab()
    await expect.poll(() => isOpen(c)).toBe(false)
    expect(document.activeElement).toBe(q(c, '#after'))
  })
})

describe('medidas del kit', () => {
  test('elementos de 56, redondos, relleno 24, icono 24 y 8 hasta la etiqueta; 4 entre ellos y 8 hasta el FAB', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    const list = items(c)
    for (const item of list) {
      const s = style(item)
      expect(rect(item).height).toBeCloseTo(56, 2)
      expect(px(s.borderTopLeftRadius)).toBe(28)
      expect(px(s.borderBottomRightRadius)).toBe(28)
      expect(px(s.paddingInlineStart)).toBe(24)
      expect(px(s.paddingInlineEnd)).toBe(24)
      expect(px(s.columnGap)).toBe(8)
      expect(s.boxShadow).toBe('none')
      const svg = q(item, 'svg')
      expect(rect(svg).width).toBeCloseTo(24, 2)
      expect(rect(svg).height).toBeCloseTo(24, 2)
      // Title Medium: 16/24, 500.
      expect(s.fontSize).toBe('16px')
      expect(s.fontWeight).toBe('500')
    }
    for (let i = 1; i < list.length; i++) {
      expect(rect(list[i]!).top - rect(list[i - 1]!).bottom).toBeCloseTo(4, 2)
    }
    expect(rect(trigger(c)).top - rect(list.at(-1)!).bottom).toBeCloseTo(8, 2)
    // La columna no tiene superficie propia.
    expect(style(menu(c)).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style(menu(c)).boxShadow).toBe('none')
  })

  test('alineados al borde final del FAB, cada uno de su ancho', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    const right = rect(trigger(c)).right
    for (const item of items(c)) expect(rect(item).right).toBeCloseTo(right, 2)
    const widths = items(c).map((i) => rect(i).width)
    expect(new Set(widths).size).toBe(3)
  })

  test('RTL: alineados al borde izquierdo del FAB', async () => {
    const c = await render(<Corner dir="rtl" />)
    await openWithClick(c)
    const left = rect(trigger(c)).left
    expect(rect(trigger(c)).left).toBeCloseTo(rect(q(c, 'div[dir="rtl"]')).left + 16, 2)
    for (const item of items(c)) expect(rect(item).left).toBeCloseTo(left, 2)
    expect(rect(trigger(c)).top - rect(items(c).at(-1)!).bottom).toBeCloseTo(8, 2)
  })
})

describe('FAB: de FAB a botón de cerrar', () => {
  const CLOSED: Record<FabSize, { size: number; radius: number; icon: number }> = {
    sm: { size: 56, radius: 16, icon: 24 },
    md: { size: 80, radius: 20, icon: 28 },
    lg: { size: 96, radius: 28, icon: 36 },
  }
  for (const size of ['sm', 'md', 'lg'] as const) {
    test(`${size}: cerrado ${CLOSED[size].size} con radio ${CLOSED[size].radius}; abierto 56 redondo en la esquina superior final, icono de cerrar de 20`, async () => {
      const c = await render(<Corner size={size} />)
      const t = trigger(c)
      const spec = CLOSED[size]
      const before = rect(t)
      expect(before.width).toBeCloseTo(spec.size, 2)
      expect(before.height).toBeCloseTo(spec.size, 2)
      expect(px(style(t).borderTopLeftRadius)).toBe(spec.radius)
      expect(rect(icon(c, 'closed')).width).toBeCloseTo(spec.icon, 2)
      expect(style(icon(c, 'closed')).opacity).toBe('1')
      expect(style(icon(c, 'open')).opacity).toBe('0')
      await openWithClick(c)
      const after = rect(t)
      expect(after.width).toBeCloseTo(56, 2)
      expect(after.height).toBeCloseTo(56, 2)
      expect(px(style(t).borderTopLeftRadius)).toBe(28)
      // El lugar del FAB no cambia: el de cerrar queda arriba y al final (TopEnd de Compose).
      expect(after.top).toBeCloseTo(before.top, 2)
      expect(after.right).toBeCloseTo(before.right, 2)
      expect(rect(icon(c, 'open')).width).toBeCloseTo(20, 2)
      expect(style(icon(c, 'open')).opacity).toBe('1')
      expect(style(icon(c, 'closed')).opacity).toBe('0')
      expect(style(t).boxShadow).not.toBe('none')
    })
  }

  test('en el flujo de la página (sin posición) también queda arriba al final, sin mover lo que sigue', async () => {
    const c = await render(
      <div style={{ paddingBlockStart: 200 }}>
        <FabMenu>
          <FabMenuTrigger size="lg"><AddIcon /></FabMenuTrigger>
          <FabMenuContent><FabMenuItem><EditIcon />Nota</FabMenuItem></FabMenuContent>
        </FabMenu>
        <span id="next">siguiente</span>
      </div>,
    )
    const before = rect(trigger(c))
    const next = rect(q(c, '#next'))
    await openWithClick(c)
    const after = rect(trigger(c))
    expect(after.width).toBeCloseTo(56, 2)
    expect(after.top).toBeCloseTo(before.top, 2)
    expect(after.right).toBeCloseTo(before.right, 2)
    expect(rect(q(c, '#next')).left).toBeCloseTo(next.left, 2)
    expect(rect(q(c, '#next')).top).toBeCloseTo(next.top, 2)
  })

  test('forma, tamaño e icono se animan con el resorte espacial; con movimiento reducido, sin duración', async () => {
    const c = await render(<Corner />)
    const t = trigger(c)
    const read = () =>
      withMotion(() => {
        const s = style(t)
        const props = s.transitionProperty.split(', ')
        const durations = s.transitionDuration.split(', ')
        return {
          props,
          radius: durations[props.indexOf('border-radius')],
          color: durations[props.indexOf('background-color')],
          iconWidth: style(icon(c, 'open')).transitionDuration.split(', ')[0],
        }
      })
    expect(read().props).toEqual(expect.arrayContaining(['width', 'height', 'margin', 'border-radius', 'background-color']))
    expect(read().radius).not.toBe('0s')
    expect(read().iconWidth).not.toBe('0s')
    await commands.reduceMotion(true)
    try {
      await expect.poll(() => read().radius).toBe('0s')
      expect(read().iconWidth).toBe('0s')
      // El color (effects) se mantiene.
      expect(read().color).not.toBe('0s')
    } finally {
      await commands.reduceMotion(false)
    }
  })
})

describe('colores (`color`, con los valores del Fab)', () => {
  for (const variant of ['primary', 'secondary', 'tertiary'] as const) {
    test(`${variant}: FAB en ${variant}-container y abierto en ${variant}; elementos en ${variant}-container`, async () => {
      const c = await render(<Corner color={`${variant}-container`} />)
      const t = trigger(c)
      expect(t.dataset.color).toBe(`${variant}-container`)
      expect(style(t).backgroundColor).toBe(roleColor(`${variant}-container`))
      expect(style(t).color).toBe(roleColor(`on-${variant}-container`))
      await openWithClick(c)
      expect(style(t).backgroundColor).toBe(roleColor(variant))
      expect(style(t).color).toBe(roleColor(`on-${variant}`))
      for (const item of items(c)) {
        expect(item.dataset.color).toBe(`${variant}-container`)
        expect(style(item).backgroundColor).toBe(roleColor(`${variant}-container`))
        expect(style(item).color).toBe(roleColor(`on-${variant}-container`))
      }
    })
  }
})

describe('escalonado (Compose: entero animado con SlowEffects)', () => {
  test('demoras: al abrir desde el FAB hacia arriba (los dos de arriba juntos), al cerrar desde arriba', () => {
    const three = fabMenuStagger(3)
    expect(three.map((d) => d.enter)).toEqual([81, 81, 42])
    expect(three.map((d) => d.exit)).toEqual([0, 42, 81])
    expect(fabMenuStagger(1)).toEqual([{ enter: 0, exit: 0 }])
    const six = fabMenuStagger(6)
    // Al abrir, cada uno no antes que el de abajo; al cerrar, cada uno no antes que el de arriba.
    for (let i = 1; i < six.length; i++) {
      expect(six[i - 1]!.enter).toBeGreaterThanOrEqual(six[i]!.enter)
      expect(six[i]!.exit).toBeGreaterThan(six[i - 1]!.exit)
    }
    // El más cercano al FAB entra cuando el entero llega a 1; el de arriba sale enseguida.
    expect(six.at(-1)!.enter).toBe(Math.min(...six.map((d) => d.enter)))
    expect(six[0]!.exit).toBe(0)
  })

  test('cada elemento lleva sus demoras; entra recortado desde el borde final y con opacidad, con las demoras', async () => {
    const c = await render(<Corner />)
    const delays = items(c).map((i) => [i.style.getPropertyValue('--_enter-delay'), i.style.getPropertyValue('--_exit-delay')])
    expect(delays).toEqual([['81ms', '0ms'], ['81ms', '42ms'], ['42ms', '81ms']])
    await openWithClick(c)
    const last = items(c)[2]!
    const s = withMotion(() => {
      const st = style(last)
      return { props: st.transitionProperty, delays: st.transitionDelay, clip: st.clipPath }
    })
    // La sombra por estado no se escalona (sin demora).
    expect(s.props).toBe('clip-path, opacity, box-shadow')
    expect(s.delays).toBe('0.042s, 0.042s, 0s')
    expect(s.clip).toContain('inset(-24px')
  })

  test('entrada con @starting-style en los elementos; la salida espera sus transiciones (data-settle-subtree)', async () => {
    const c = await render(<Corner />)
    const sheet = document.getElementById('mk-test-no-motion') as HTMLStyleElement
    sheet.media = 'not all'
    try {
      await userEvent.click(trigger(c))
      // Los elementos (no el contenedor) animan recorte y opacidad al aparecer.
      const props = () =>
        menu(c)
          .getAnimations({ subtree: true })
          .map((a) => (a as CSSTransition).transitionProperty)
      expect(props()).toEqual(expect.arrayContaining(['clip-path', 'opacity']))
      expect(menu(c).getAnimations()).toHaveLength(0)
      await expect.poll(() => props().length, { timeout: 3000 }).toBe(0)
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => menu(c).hasAttribute('data-closing')).toBe(true)
      expect(isOpen(c)).toBe(true)
      expect(menu(c).getAnimations({ subtree: true }).length).toBeGreaterThan(0)
      await expect.poll(() => isOpen(c), { timeout: 3000 }).toBe(false)
      expect(menu(c).hasAttribute('data-closing')).toBe(false)
    } finally {
      sheet.media = ''
    }
  })

  test('movimiento reducido: sin recorte (solo el fundido escalonado)', async () => {
    const c = await render(<Corner />)
    await commands.reduceMotion(true)
    try {
      const item = items(c)[0]!
      await expect.poll(() => style(item).getPropertyValue('--_hidden')).toBe(style(item).getPropertyValue('--_shown'))
    } finally {
      await commands.reduceMotion(false)
    }
  })
})

describe('sombra por estado (tokens de Compose, decidido con el autor el 2026-11-28)', () => {
  /** La sombra calculada de un nivel de elevación, para comparar sin escribir el valor a mano. */
  function level(n: number) {
    const probe = document.createElement('div')
    probe.style.boxShadow = `var(--md-sys-elevation-level${n})`
    document.body.append(probe)
    const value = getComputedStyle(probe).boxShadow
    probe.remove()
    return value
  }

  test('en reposo sin sombra; con hover nivel 4; el recorte deja lugar a la sombra', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    const [, , last] = items(c)
    expect(style(last!).boxShadow).toBe('none')
    await userEvent.hover(last!)
    await expect.poll(() => style(last!).boxShadow).toBe(level(4))
    // El recorte visible baja 24 debajo de la píldora: la sombra de nivel 4 baja 20 (6 + 10 + 4).
    expect(style(last!).clipPath).toBe('inset(-24px round 52px)')
  })

  test('foco de teclado: nivel 3', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    const [, , last] = items(c)
    last!.focus({ focusVisible: true } as FocusOptions)
    await expect.poll(() => last!.matches(':focus-visible')).toBe(true)
    expect(style(last!).boxShadow).toBe(level(3))
  })

  test('presionado: nivel 3', async () => {
    const c = await render(<Corner />)
    await openWithClick(c)
    const [, , last] = items(c)
    last!.dataset['probe'] = ''
    await commands.pressDown('.mk-fab-menu-item[data-probe]')
    try {
      await expect.poll(() => style(last!).boxShadow).toBe(level(3))
    } finally {
      await commands.pressUp()
    }
  })

  test('deshabilitado: sin sombra con hover', async () => {
    const c = await render(<Corner disabledShare />)
    await openWithClick(c)
    const share = items(c)[1]!
    await userEvent.hover(share)
    expect(style(share).boxShadow).toBe('none')
  })
})

describe('deshabilitado', () => {
  test('se anuncia y se enfoca con las flechas, pero no se elige ni cierra; atenuado', async () => {
    const onShare = vi.fn()
    const c = await render(<Corner disabledShare onShare={onShare} />)
    await openWithClick(c)
    const share = items(c)[1]!
    expect(share.getAttribute('aria-disabled')).toBe('true')
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(share)
    await userEvent.keyboard('{Enter}')
    expect(onShare).not.toHaveBeenCalled()
    expect(isOpen(c)).toBe(true)
    expect(style(share).backgroundColor).not.toBe(roleColor('primary-container'))
    expect(style(share).color).not.toBe(roleColor('on-primary-container'))
  })
})

// M40 (hallado por mk-mail): en el encabezado del rail el FAB está arriba de todo y la columna, alineada
// al borde final y escalonada desde abajo, se abría hacia abajo sobresaliendo hacia el inicio, encima
// del rail y del contenido. Compose (FloatingActionButtonMenu) alinea los elementos al borde del FAB con
// `horizontalAlignment` (End, Center o Start en su demo) y la columna siempre queda del lado donde hay
// lugar, que en un encabezado arriba es abajo: abre hacia abajo, alineada al inicio del FAB, y el
// escalonado sale desde el FAB (el de arriba primero).
describe('en el encabezado de un rail (M40)', () => {
  function InRail({ dir, suite = false }: { dir?: 'rtl'; suite?: boolean }) {
    const menuEl = (
      <FabMenu>
        <FabMenuTrigger label="Crear"><AddIcon /></FabMenuTrigger>
        <FabMenuContent>
          <FabMenuItem><EditIcon />Nota</FabMenuItem>
          <FabMenuItem><ShareIcon />Compartir</FabMenuItem>
          <FabMenuItem><StarIcon />Favorito con un nombre largo</FabMenuItem>
        </FabMenuContent>
      </FabMenu>
    )
    return (
      <div dir={dir} style={{ height: 600 }}>
        {suite ? (
          <NavigationSuite aria-label="Principal" layout="rail">
            <NavigationSuiteHeader>{menuEl}</NavigationSuiteHeader>
            <NavigationSuiteItem href="#a" current>
              <NavigationSuiteItemIcon><StarIcon filled /></NavigationSuiteItemIcon>
              <NavigationSuiteItemLabel>Inicio</NavigationSuiteItemLabel>
            </NavigationSuiteItem>
          </NavigationSuite>
        ) : (
          <NavigationRail aria-label="Principal">
            <NavigationRailHeader>{menuEl}</NavigationRailHeader>
            <NavigationRailItem href="#a" current>
              <NavigationRailItemIcon><StarIcon filled /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Inicio</NavigationRailItemLabel>
            </NavigationRailItem>
          </NavigationRail>
        )}
      </div>
    )
  }

  for (const suite of [false, true]) {
    test(`${suite ? 'NavigationSuiteHeader' : 'NavigationRailHeader'}: abre debajo del FAB, alineada a su borde inicial`, async () => {
      const c = await render(<InRail suite={suite} />)
      await openWithClick(c)
      const t = rect(trigger(c))
      const list = items(c)
      expect(rect(list[0]!).top - t.bottom).toBeCloseTo(8, 1)
      for (const item of list) expect(rect(item).left).toBeCloseTo(t.left, 1)
      // En el orden del DOM, de arriba hacia abajo: el primero es el más cercano al FAB.
      for (let i = 1; i < list.length; i++) expect(rect(list[i]!).top).toBeGreaterThan(rect(list[i - 1]!).top)
    })
  }

  test('RTL: alineada al borde derecho del FAB', async () => {
    const c = await render(<InRail dir="rtl" />)
    await openWithClick(c)
    const right = rect(trigger(c)).right
    for (const item of items(c)) expect(rect(item).right).toBeCloseTo(right, 1)
  })

  test('escalonado desde el FAB hacia abajo y recorte desde el borde inicial', async () => {
    const c = await render(<InRail />)
    await openWithClick(c)
    const [first, , last] = items(c)
    const read = (el: HTMLElement) =>
      withMotion(() => ({ delays: style(el).transitionDelay, hidden: style(el).getPropertyValue('--_hidden').trim() }))
    // El de arriba (junto al FAB) entra primero: las demoras de Compose, al revés.
    expect(read(first!).delays.startsWith('0.042s')).toBe(true)
    expect(read(last!).delays.startsWith('0.081s')).toBe(true)
    expect(read(first!).hidden).toMatch(/^inset\(0(px)? 100% 0(px)? 0(px)?/)
  })

  test('abierto en md, el botón de cerrar queda arriba al inicio (TopStart de Compose)', async () => {
    const c = await render(
      <NavigationRail aria-label="Principal">
        <NavigationRailHeader>
          <FabMenu>
            <FabMenuTrigger label="Crear" size="md"><AddIcon /></FabMenuTrigger>
            <FabMenuContent><FabMenuItem><EditIcon />Nota</FabMenuItem></FabMenuContent>
          </FabMenu>
        </NavigationRailHeader>
      </NavigationRail>,
    )
    const before = rect(trigger(c))
    await openWithClick(c)
    const after = rect(trigger(c))
    expect(after.top).toBeCloseTo(before.top, 1)
    expect(after.left).toBeCloseTo(before.left, 1)
  })
})
