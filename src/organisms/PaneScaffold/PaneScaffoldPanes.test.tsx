import { useState, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { page } from 'vitest/browser'
import type { MatekitError } from '../../internal/diagnostics.ts'
import { hydrate } from '../../test/hydrate.tsx'
import { render } from '../../test/render.tsx'
import { NavigationSuite, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel } from '../NavigationSuite/NavigationSuite.tsx'
import { HomeIcon } from '../../icons/icons.tsx'
import { Pane, PaneScaffold, type ListDetailPaneName, type PaneName, type SupportingPaneName } from './PaneScaffold.tsx'
import { usePaneScaffold } from './PaneScaffoldGrid.tsx'

// ADR-0053 (M47, punto 1 de la 0.5.0): el scaffold publica cuántos paneles muestra. Una variable de CSS
// (`--mk-pane-scaffold-panes`, escrita por las mismas container queries que reparten los paneles) y un hook
// (`usePaneScaffold()`, que la lee junto con qué paneles se ven; `null` en el servidor y al hidratar).

const q = (c: ParentNode, sel: string) => {
  const el = c.querySelector(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el as HTMLElement
}
const panesVar = (el: Element) => getComputedStyle(el).getPropertyValue('--mk-pane-scaffold-panes').trim()

const BASE = { width: 414, height: 896 }
afterEach(async () => {
  if (window.innerWidth !== BASE.width || window.innerHeight !== BASE.height) {
    await page.viewport(BASE.width, BASE.height)
    await expect.poll(() => window.innerWidth).toBe(BASE.width)
  }
})
async function viewport(width: number, height: number) {
  await page.viewport(width, height)
  await expect.poll(() => [window.innerWidth, window.innerHeight]).toEqual([width, height])
}

function Nav() {
  return (
    <NavigationSuite aria-label="Main" layout="bar">
      <NavigationSuiteItem href="#a" current>
        <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
    </NavigationSuite>
  )
}

type Name = ListDetailPaneName | SupportingPaneName
function Scaffold({ variant = 'list-detail', names, current, nav = false, children }: {
  variant?: 'list-detail' | 'supporting'
  names: Name[]
  current?: Name
  nav?: boolean
  children?: ReactNode
}) {
  const props = variant === 'supporting' ? { variant, pane: current as SupportingPaneName | undefined } : { pane: current as ListDetailPaneName | undefined }
  return (
    <PaneScaffold {...props} style={{ height: 500 }}>
      {nav && <Nav />}
      {names.map((n) => (
        <Pane key={n} name={n}>
          {n}
          {children}
        </Pane>
      ))}
    </PaneScaffold>
  )
}

/** El valor de la variable en cada hijo directo de la grilla (todos iguales). */
function panesOf(c: ParentNode): string {
  const values = [...q(c, '.mk-pane-scaffold-grid').children].map(panesVar)
  expect(new Set(values).size).toBe(1)
  return values[0]!
}

describe('--mk-pane-scaffold-panes: cuántos paneles se muestran, en los hijos directos', () => {
  const all = ['list', 'detail', 'extra'] as const
  for (const [width, expected] of [[400, '1'], [839, '1'], [840, '2'], [1199, '2'], [1200, '3'], [1300, '3']] as const) {
    test(`${width}: lista, detalle y extra, con la suite → ${expected}`, async () => {
      await viewport(width, 800)
      const c = await render(<Scaffold names={[...all]} nav />)
      expect(panesOf(c)).toBe(expected)
    })
  }

  test('cuenta los que se muestran, no los que caben: sin extra, 2 a 1300; un solo Pane, 1 a cualquier ancho', async () => {
    await viewport(1300, 800)
    expect(panesOf(await render(<Scaffold names={['list', 'detail']} />))).toBe('2')
    for (const width of [400, 900, 1300]) {
      await viewport(width, 800)
      expect(panesOf(await render(<Scaffold names={['list']} />))).toBe('1')
      expect(panesOf(await render(<Scaffold variant="supporting" names={['main']} />))).toBe('1')
    }
  })

  test('supporting y extra: 1, 2 y 3; con el extra actual a 900, 2; detalle y extra sin lista, 2', async () => {
    for (const [width, expected] of [[400, '1'], [900, '2'], [1300, '3']] as const) {
      await viewport(width, 800)
      expect(panesOf(await render(<Scaffold variant="supporting" names={['main', 'supporting', 'extra']} />))).toBe(expected)
    }
    await viewport(900, 800)
    expect(panesOf(await render(<Scaffold names={['list', 'detail', 'extra']} current="extra" />))).toBe('2')
    expect(panesOf(await render(<Scaffold variant="supporting" names={['main', 'supporting', 'extra']} current="extra" />))).toBe('2')
    expect(panesOf(await render(<Scaffold names={['detail', 'extra']} current="detail" />))).toBe('2')
    // Lista y extra sin detalle: una columna (no hay plantilla de dos).
    expect(panesOf(await render(<Scaffold names={['list', 'extra']} />))).toBe('1')
  })

  test('también en el HTML del servidor (CSS, sin JavaScript)', async () => {
    await viewport(900, 800)
    const host = document.createElement('div')
    host.innerHTML = renderToString(<Scaffold names={['list', 'detail']} />)
    document.body.append(host)
    try {
      expect(panesOf(host)).toBe('2')
    } finally {
      host.remove()
    }
  })

  test('una style query de la app la lee (sin repetir el corte de 52.5rem)', async () => {
    const css = document.createElement('style')
    // Las dos formas: mostrar con un panel, y ocultar con más de uno (`not`, la de la documentación).
    css.textContent =
      '.app-back { display: none } @container style(--mk-pane-scaffold-panes: 1) { .app-back { display: block } }' +
      ' @container not style(--mk-pane-scaffold-panes: 1) { .app-forward { display: none } }'
    document.head.append(css)
    try {
      await viewport(400, 800)
      const c = await render(
        <Scaffold names={['list', 'detail']} current="detail">
          <button type="button" className="app-back">Back</button>
          <button type="button" className="app-forward">Forward</button>
        </Scaffold>,
      )
      const back = q(c, ".mk-pane[data-pane='detail'] .app-back")
      const forward = q(c, ".mk-pane[data-pane='detail'] .app-forward")
      expect(getComputedStyle(back).display).toBe('block')
      expect(getComputedStyle(forward).display).toBe('inline-block')
      await viewport(900, 800)
      await expect.poll(() => getComputedStyle(back).display).toBe('none')
      expect(getComputedStyle(forward).display).toBe('none')
    } finally {
      css.remove()
    }
  })

  test('un scaffold anidado publica lo suyo, no hereda el de afuera', async () => {
    await viewport(1300, 800)
    const c = await render(
      <PaneScaffold style={{ height: 500 }}>
        <Pane name="list">list</Pane>
        <Pane name="detail" className="outer-detail">
          <PaneScaffold variant="supporting" style={{ height: 300 }}>
            <Pane name="main" className="inner-main">inner</Pane>
          </PaneScaffold>
        </Pane>
      </PaneScaffold>,
    )
    expect(panesVar(q(c, '.outer-detail'))).toBe('2')
    expect(panesVar(q(c, '.inner-main'))).toBe('1')
  })
})

// --- El hook ---

const NAMES: PaneName[] = ['list', 'detail', 'extra', 'main', 'supporting']

/** Escribe el estado del hook en el DOM: `null`, o el número y los paneles que se ven. */
function Probe() {
  const scaffold = usePaneScaffold()
  const text = scaffold === null ? 'null' : `${scaffold.panes}:${NAMES.filter((n) => scaffold.isShown(n)).join(',')}`
  return <output className="probe">{text}</output>
}
const probe = (c: ParentNode = document.body) => q(c, '.probe').textContent

/** Lista y detalle con el Probe en la lista, y un botón que cambia `pane`. */
function Toggle({ extra = false }: { extra?: boolean }) {
  const [pane, setPane] = useState<ListDetailPaneName>('list')
  return (
    <PaneScaffold pane={pane} style={{ height: 500 }}>
      <Pane name="list">
        <Probe />
        <button type="button" className="to-detail" onClick={() => setPane('detail')}>detail</button>
      </Pane>
      <Pane name="detail">
        <button type="button" className="to-list" onClick={() => setPane('list')}>list</button>
        <button type="button" className="to-extra" onClick={() => setPane('extra')}>extra</button>
      </Pane>
      {extra && <Pane name="extra">extra</Pane>}
    </PaneScaffold>
  )
}

describe('usePaneScaffold: panes e isShown leídos del CSS', () => {
  test('400, 900 y 1300: 1, 2 y 3, con los paneles que se ven', async () => {
    for (const [width, expected] of [[400, '1:list'], [900, '2:list,detail'], [1300, '3:list,detail,extra']] as const) {
      await viewport(width, 800)
      const c = await render(<Toggle extra />)
      await expect.poll(() => probe(c)).toBe(expected)
    }
  })

  test('supporting y un solo Pane', async () => {
    await viewport(900, 800)
    const c = await render(
      <PaneScaffold variant="supporting" style={{ height: 500 }}>
        <Pane name="main"><Probe /></Pane>
        <Pane name="supporting">s</Pane>
      </PaneScaffold>,
    )
    await expect.poll(() => probe(c)).toBe('2:main,supporting')
    const one = await render(
      <PaneScaffold variant="supporting" style={{ height: 500 }}>
        <Pane name="main"><Probe /></Pane>
      </PaneScaffold>,
    )
    await viewport(1300, 800)
    await expect.poll(() => probe(one)).toBe('1:main')
  })

  test('al cambiar pane: en el teléfono el detalle pasa a verse y la lista no', async () => {
    await viewport(400, 800)
    const c = await render(<Toggle extra />)
    await expect.poll(() => probe(c)).toBe('1:list')
    q(c, '.to-detail').click()
    await expect.poll(() => probe(c)).toBe('1:detail')
    // A 900, con el extra actual: detalle y extra (la lista sale).
    await viewport(900, 800)
    await expect.poll(() => probe(c)).toBe('2:list,detail')
    q(c, '.to-extra').click()
    await expect.poll(() => probe(c)).toBe('2:detail,extra')
  })

  test('al cambiar el ancho, sin volver a renderizar', async () => {
    await viewport(400, 800)
    const c = await render(<Toggle extra />)
    await expect.poll(() => probe(c)).toBe('1:list')
    await viewport(900, 800)
    await expect.poll(() => probe(c)).toBe('2:list,detail')
    await viewport(1300, 800)
    await expect.poll(() => probe(c)).toBe('3:list,detail,extra')
    await viewport(400, 800)
    await expect.poll(() => probe(c)).toBe('1:list')
  })

  test('por el ancho del scaffold, no de la ventana', async () => {
    await viewport(1300, 800)
    const c = await render(
      <div style={{ inlineSize: 700 }}>
        <Toggle extra />
      </div>,
    )
    await expect.poll(() => probe(c)).toBe('1:list')
  })

  test('fuera de un PaneScaffold: MK_PART_OUTSIDE_PARENT', async () => {
    let error: MatekitError | undefined
    try {
      await render(<Probe />)
    } catch (e) {
      error = e as MatekitError
    }
    expect(error?.code).toBe('MK_PART_OUTSIDE_PARENT')
    expect(error?.message).toContain('Fix:')
  })
})

describe('usePaneScaffold: null en el servidor y al hidratar, sin advertencias', () => {
  test('el HTML del servidor dice null; hidratado, mide', async () => {
    await viewport(900, 800)
    const errors = vi.spyOn(console, 'error')
    const host = document.createElement('div')
    const ui = <Toggle />
    host.innerHTML = renderToString(ui)
    document.body.append(host)
    try {
      expect(probe(host)).toBe('null')
      const { root, recoverable } = await hydrate(host, ui)
      expect(recoverable).toEqual([])
      await expect.poll(() => probe(host)).toBe('2:list,detail')
      expect(errors).not.toHaveBeenCalled()
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })
})

