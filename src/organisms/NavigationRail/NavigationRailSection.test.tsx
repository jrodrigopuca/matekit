// NavigationRailSection y NavigationRailSectionLabel (ítem 24d, ADR-0029): grupo con título dentro del
// rail expandido y del ModalNavigationRail, con el divisor entre secciones puesto por el CSS.
// Medidas: el Navigation Drawer obsoleto del kit (docs/research/05-medidas.md § Navigation rail ›
// Secciones) llevado al rail (navigation-rail.css): título de 56 con relleno 18 y el texto alineado con
// la etiqueta de los destinos (36 del borde); divisor de 1 en Outline Variant con 36 de sangría y sin
// separación; contraído, título oculto y divisor del ancho de los indicadores con 4 arriba y abajo.

import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { HomeIcon, MenuIcon, StarIcon } from '../../icons/icons.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { hydrate } from '../../test/hydrate.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import { ModalNavigationRail } from './ModalNavigationRail.tsx'
import {
  NavigationRail,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
} from './NavigationRail.tsx'
import { NavigationRailSection, NavigationRailSectionLabel } from './NavigationRailSection.tsx'

const q = (c: ParentNode, sel: string) => {
  const el = c.querySelector(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el as HTMLElement
}
const rect = (el: Element) => el.getBoundingClientRect()
const px = (v: string) => Number.parseFloat(v)
const Empty = () => null
const pseudo = (el: Element, which: '::before' | '::after') => getComputedStyle(el, which)

const item = (id: string, text: string, current = false) => (
  <NavigationRailItem key={id} href={`#${id}`} current={current} className={id}>
    <NavigationRailItemIcon><HomeIcon filled={current} /></NavigationRailItemIcon>
    <NavigationRailItemLabel>{text}</NavigationRailItemLabel>
  </NavigationRailItem>
)

/** Rail con bloque superior, dos secciones con título y un destino suelto al final. */
function Rail({ expanded = true, dir }: { expanded?: boolean; dir?: 'rtl' }) {
  return (
    <div dir={dir} style={{ height: 900, display: 'flex' }}>
      <NavigationRail aria-label="Principal" expanded={expanded}>
        <NavigationRailHeader>
          <IconButton label="Menú" size="md" shape="square" className="menu"><MenuIcon /></IconButton>
        </NavigationRailHeader>
        <NavigationRailSection className="s1">
          <NavigationRailSectionLabel className="l1">Biblioteca</NavigationRailSectionLabel>
          {item('albums', 'Álbumes', true)}
          {item('artists', 'Artistas')}
        </NavigationRailSection>
        <NavigationRailSection className="s2">
          <NavigationRailSectionLabel className="l2">Listas</NavigationRailSectionLabel>
          {item('recent', 'Recientes')}
        </NavigationRailSection>
        {item('settings', 'Ajustes')}
      </NavigationRail>
    </div>
  )
}

describe('NavigationRailSection: estructura y accesibilidad', () => {
  test('un grupo nombrado por su título; el título es un <div> sin foco ni rol; el rail sigue sin listas', async () => {
    const c = await render(<Rail />)
    const group = page.getByRole('group', { name: 'Biblioteca' }).element() as HTMLElement
    expect(group).toBe(q(c, '.s1'))
    expect(group.tagName).toBe('DIV')
    expect(group.className).toBe('mk-navigation-rail-section s1')
    const label = q(c, '.l1')
    expect(label.tagName).toBe('DIV')
    expect(label.className).toBe('mk-group-label mk-navigation-rail-section-label l1')
    expect(group.getAttribute('aria-labelledby')).toBe(label.id)
    expect(label.hasAttribute('tabindex')).toBe(false)
    expect(label.hasAttribute('role')).toBe(false)
    // De la base (group-label.css): sin selección y con la flecha, no la barra de texto.
    expect([style(label).userSelect, style(label).cursor]).toEqual(['none', 'default'])
    expect(page.getByRole('group', { name: 'Listas' }).element()).toBe(q(c, '.s2'))
    // Los destinos siguen siendo enlaces con su nombre y aria-current; ninguna lista alrededor.
    expect(page.getByRole('link', { name: 'Álbumes' }).element().getAttribute('aria-current')).toBe('page')
    expect(c.querySelector('[role="list"], [role="listitem"], ul, ol, li')).toBeNull()
  })

  test('sin título no tiene rol (es solo un grupo visual); un aria-labelledby o aria-label propio gana', async () => {
    const c = await render(
      <NavigationRail aria-label="Principal" expanded>
        <NavigationRailSection className="bare">{item('a', 'A')}</NavigationRailSection>
        <span id="propio">Propio</span>
        <NavigationRailSection className="own" aria-labelledby="propio">
          <NavigationRailSectionLabel>Título</NavigationRailSectionLabel>
          {item('b', 'B')}
        </NavigationRailSection>
        <NavigationRailSection className="aria" aria-label="Con aria-label">{item('c', 'C')}</NavigationRailSection>
      </NavigationRail>,
    )
    expect(q(c, '.bare').hasAttribute('role')).toBe(false)
    expect(q(c, '.bare').hasAttribute('aria-labelledby')).toBe(false)
    expect(page.getByRole('group', { name: 'Propio' }).element()).toBe(q(c, '.own'))
    expect(page.getByRole('group', { name: 'Con aria-label' }).element()).toBe(q(c, '.aria'))
  })

  test('un título dentro de un componente propio también nombra el grupo (registro al montar)', async () => {
    const MyLabel = () => <NavigationRailSectionLabel id="mio">Mío</NavigationRailSectionLabel>
    const c = await render(
      <NavigationRail aria-label="Principal" expanded>
        <NavigationRailSection className="s">
          <MyLabel />
          {item('a', 'A')}
        </NavigationRailSection>
      </NavigationRail>,
    )
    expect(q(c, '.s').getAttribute('aria-labelledby')).toBe('mio')
    expect(page.getByRole('group', { name: 'Mío' }).element()).toBe(q(c, '.s'))
  })

  test('el título fuera de una sección falla con MK_PART_OUTSIDE_PARENT', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<NavigationRailSectionLabel>Suelto</NavigationRailSectionLabel>)).rejects.toMatchObject({
      code: 'MK_PART_OUTSIDE_PARENT',
      details: { component: 'NavigationRailSectionLabel', parent: 'NavigationRailSection' },
    })
  })

  test('className, props nativas y ref llegan a la sección y al título', async () => {
    let section: HTMLDivElement | null = null
    let label: HTMLDivElement | null = null
    const c = await render(
      <NavigationRail expanded>
        <NavigationRailSection ref={(el) => void (section = el)} data-x="1" style={{ paddingBottom: 3 }}>
          <NavigationRailSectionLabel ref={(el) => void (label = el)} data-y="2" title="t">T</NavigationRailSectionLabel>
          {item('a', 'A')}
        </NavigationRailSection>
      </NavigationRail>,
    )
    expect(section).toBe(q(c, '.mk-navigation-rail-section'))
    expect(label).toBe(q(c, '.mk-navigation-rail-section-label'))
    expect(section!.dataset['x']).toBe('1')
    expect(section!.style.paddingBottom).toBe('3px')
    expect(label!.dataset['y']).toBe('2')
    expect(label!.title).toBe('t')
  })
})

describe('NavigationRailSection: teclado', () => {
  test('las secciones no son paradas: Tab va del menú a los destinos en orden; Enter sigue el enlace', async () => {
    const c = await render(<Rail />)
    for (const sel of ['.menu', '.albums', '.artists', '.recent', '.settings']) {
      await userEvent.tab()
      expect(document.activeElement, sel).toBe(q(c, sel))
    }
    await userEvent.keyboard('{Enter}')
    expect(location.hash).toBe('#settings')
    history.replaceState(null, '', location.pathname + location.search)
  })
})

describe('NavigationRailSection: medidas expandido (drawer del kit llevado al rail)', () => {
  test('título de 56, relleno 20, texto a 36 de cada borde, Label Medium Emphasized en tertiary', async () => {
    const c = await render(<Rail />)
    const nav = q(c, 'nav')
    const label = q(c, '.l1')
    const s = style(label)
    expect(rect(label).height).toBe(56)
    expect([s.paddingTop, s.paddingBottom]).toEqual(['20px', '20px'])
    expect(rect(label).left - rect(nav).left).toBe(0)
    expect([s.paddingLeft, s.paddingRight]).toEqual(['36px', '36px'])
    // El texto empieza donde empieza el contenido de los destinos (20 del borde + 16 del indicador): el
    // icono, como en el drawer del kit (título a 16 y el icono del destino a 16 del borde del contenido).
    expect(rect(q(c, '.albums .mk-navigation-rail-item-icon')).left - rect(nav).left).toBe(36)
    expect([s.fontSize, s.lineHeight, s.fontWeight]).toEqual(['12px', '16px', '600'])
    expect(s.color).toBe(roleColor('tertiary'))
    expect(s.opacity).toBe('1')
  })

  test('sin divisor junto al bloque superior; entre secciones, 1 px outline-variant a 36 de cada lado y el título justo debajo', async () => {
    const c = await render(<Rail />)
    const s1 = q(c, '.s1')
    const s2 = q(c, '.s2')
    expect(pseudo(s1, '::before').content).toBe('none')
    const line = pseudo(s2, '::before')
    expect(line.borderTopWidth).toBe('1px')
    expect(line.borderTopStyle).toBe('solid')
    expect(line.borderTopColor).toBe(roleColor('outline-variant'))
    expect([line.marginLeft, line.marginRight, line.marginTop, line.marginBottom]).toEqual(['36px', '36px', '0px', '0px'])
    expect(px(line.width)).toBe(rect(s2).width - 72)
    // Sin separación: la sección anterior termina donde empieza la línea, y el título 1 px más abajo.
    expect(rect(s2).top).toBe(rect(s1).bottom)
    expect(rect(q(c, '.l2')).top - rect(s2).top).toBe(1)
  })

  test('un destino suelto después de una sección también queda separado; la última sección del rail no', async () => {
    const c = await render(<Rail />)
    expect(pseudo(q(c, '.s1'), '::after').content).toBe('none')
    const after = pseudo(q(c, '.s2'), '::after')
    expect(after.borderTopWidth).toBe('1px')
    expect(rect(q(c, '.settings')).top - rect(q(c, '.recent')).bottom).toBe(1)
    const c2 = await render(
      <NavigationRail expanded>
        {item('a', 'A')}
        <NavigationRailSection className="last">{item('b', 'B')}</NavigationRailSection>
      </NavigationRail>,
    )
    expect(pseudo(q(c2, '.last'), '::before').borderTopWidth).toBe('1px')
    expect(pseudo(q(c2, '.last'), '::after').content).toBe('none')
  })

  test('un título largo se recorta con puntos suspensivos y no desborda el rail', async () => {
    const c = await render(
      <NavigationRail expanded>
        <NavigationRailSection>
          <NavigationRailSectionLabel>Un título de sección larguísimo que no entra</NavigationRailSectionLabel>
          {item('a', 'A')}
        </NavigationRailSection>
      </NavigationRail>,
    )
    const label = q(c, '.mk-navigation-rail-section-label')
    expect(style(label).textOverflow).toBe('ellipsis')
    expect(style(label).whiteSpace).toBe('nowrap')
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
    expect(rect(label).right).toBeLessThanOrEqual(rect(q(c, 'nav')).right)
    expect(q(c, 'nav').scrollWidth).toBe(q(c, 'nav').clientWidth)
  })

  test('anima el título con el resorte espacial (alto, relleno y aparición)', async () => {
    const c = await render(<Rail />)
    const label = q(c, '.l1')
    const [props, durations] = withMotion(() => [style(label).transitionProperty, style(label).transitionDuration])
    expect(props.split(', ')).toEqual(['--_progress', 'block-size', 'padding'])
    const spatial = px(style(label).getPropertyValue('--md-sys-motion-spring-default-spatial-duration')) / 1000
    for (const d of durations.split(', ')) expect(px(d)).toBeCloseTo(spatial, 3)
  })
})

describe('NavigationRailSection: rail contraído', () => {
  test('el título no se ve pero sigue nombrando el grupo', async () => {
    const c = await render(<Rail expanded={false} />)
    const label = q(c, '.l1')
    expect(rect(label).height).toBe(0)
    expect(style(label).opacity).toBe('0')
    expect(page.getByRole('group', { name: 'Biblioteca' }).element()).toBe(q(c, '.s1'))
  })

  test('el divisor queda del ancho de los indicadores (20 a cada lado) con 4 arriba y abajo', async () => {
    const c = await render(<Rail expanded={false} />)
    const s2 = q(c, '.s2')
    const line = pseudo(s2, '::before')
    expect([line.marginLeft, line.marginRight, line.marginTop, line.marginBottom]).toEqual(['20px', '20px', '4px', '4px'])
    expect(px(line.width)).toBe(56)
    // Del último destino de la sección anterior al primero de esta: 4 + 1 + 4 (más 0 de título).
    expect(rect(q(c, '.recent')).top - rect(q(c, '.artists')).bottom).toBe(9)
    // Dentro de una sección, los destinos se separan 4 como siempre.
    expect(rect(q(c, '.artists')).top - rect(q(c, '.albums')).bottom).toBe(4)
  })
})

describe('NavigationRailSection: derecha a izquierda', () => {
  test('el título queda a 36 del borde derecho, alineado con el icono de los destinos', async () => {
    const c = await render(<Rail dir="rtl" />)
    const nav = q(c, 'nav')
    const label = q(c, '.l1')
    const text = document.createRange()
    text.selectNodeContents(label)
    expect(rect(nav).right - text.getBoundingClientRect().right).toBeCloseTo(36, 1)
    expect(rect(nav).right - rect(q(c, '.albums .mk-navigation-rail-item-icon')).right).toBe(36)
  })
})

describe('NavigationRailSection: en el ModalNavigationRail', () => {
  afterEach(() => {
    history.replaceState(null, '', location.pathname + location.search)
  })

  test('mismas medidas que el expandido; el foco inicial va al actual dentro de una sección y elegirlo pide cerrar', async () => {
    const onClose = vi.fn()
    const c = await render(
      <ModalNavigationRail open onClose={onClose}>
        <NavigationRailSection className="s1">
          <NavigationRailSectionLabel className="l1">Biblioteca</NavigationRailSectionLabel>
          {item('albums', 'Álbumes')}
        </NavigationRailSection>
        <NavigationRailSection className="s2">
          <NavigationRailSectionLabel>Listas</NavigationRailSectionLabel>
          {item('recent', 'Recientes', true)}
        </NavigationRailSection>
      </ModalNavigationRail>,
    )
    await expect.poll(() => document.activeElement).toBe(q(c, '.recent'))
    expect(rect(q(c, '.l1')).height).toBe(56)
    expect(pseudo(q(c, '.s2'), '::before').marginLeft).toBe('36px')
    expect(page.getByRole('group', { name: 'Listas' }).element()).toBe(q(c, '.s2'))
    await userEvent.click(page.getByRole('link', { name: 'Álbumes' }))
    expect(onClose).toHaveBeenCalledWith('select')
  })
})

describe('NavigationRailSection: HTML del servidor', () => {
  test('sale nombrado desde el servidor (aria-labelledby al título) y la hidratación no cambia nada', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <NavigationRail aria-label="Principal" expanded>
        <NavigationRailSection className="s1">
          <NavigationRailSectionLabel>Biblioteca</NavigationRailSectionLabel>
          {item('a', 'A')}
        </NavigationRailSection>
        <NavigationRailSection className="s2">
          <NavigationRailSectionLabel id="propio">Listas</NavigationRailSectionLabel>
          {item('b', 'B')}
        </NavigationRailSection>
        <NavigationRailSection className="s3">{item('c', 'C')}</NavigationRailSection>
      </NavigationRail>
    )
    const host = document.createElement('div')
    // hydrate() agrega un hermano vacío después de `ui` (avisa cuando termina): el HTML del servidor se arma
    // con la misma forma, porque los ids de useId dependen del lugar en el árbol.
    host.innerHTML = renderToString(<>{ui}<Empty /></>)
    document.body.append(host)
    try {
      const s1 = q(host, '.s1')
      const labelId = s1.getAttribute('aria-labelledby')
      expect(labelId).toBeTruthy()
      expect(s1.getAttribute('role')).toBe('group')
      expect(q(host, '.s1 .mk-navigation-rail-section-label').id).toBe(labelId)
      expect(q(host, '.s2').getAttribute('aria-labelledby')).toBe('propio')
      expect(q(host, '.s3').hasAttribute('role')).toBe(false)
      const { root, recoverable } = await hydrate(host, ui)
      expect(recoverable).toEqual([])
      expect(q(host, '.s1')).toBe(s1)
      expect(s1.getAttribute('aria-labelledby')).toBe(labelId)
      expect(errors).not.toHaveBeenCalled()
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })
})

describe('NavigationRailSection: destino actual', () => {
  test('current sigue funcionando dentro de una sección (indicador visible)', async () => {
    const c = await render(
      <NavigationRail expanded>
        <NavigationRailSection>
          <NavigationRailItem href="#" current className="on">
            <NavigationRailItemIcon><StarIcon filled /></NavigationRailItemIcon>
            <NavigationRailItemLabel>Favoritos</NavigationRailItemLabel>
          </NavigationRailItem>
        </NavigationRailSection>
      </NavigationRail>,
    )
    const ind = q(c, '.on > .mk-navigation-rail-item-indicator')
    expect(style(ind).backgroundColor).toBe(roleColor('secondary-container'))
    expect(rect(ind).width).toBeGreaterThan(0)
  })
})
