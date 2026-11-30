import { createRef, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { AddIcon, EditIcon, HomeIcon, StarIcon } from '../../icons/icons.tsx'
import { Button } from '../../molecules/Button/Button.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { render, style } from '../../test/render.tsx'
import {
  NavigationSuite,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  type NavigationSuiteLayout,
} from '../NavigationSuite/NavigationSuite.tsx'
import { Toolbar, type ToolbarProps } from './Toolbar.tsx'
import { ToolbarDock } from './ToolbarDock.tsx'

// M17 (hallado por mk-mail): (1) lugar para lo que va encima de la toolbar docked (respuestas sugeridas,
// "New messages") con ToolbarDock, el contenedor sticky de la docked; (2) la docked (y la floating) no
// suma la zona segura de abajo cuando la barra de una NavigationSuite ya la toma, como Compose
// (NavigationSuiteScaffold consume el inset de abajo de la barra para el contenido), ni la del inicio
// junto al rail.

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => {
  const el = c.querySelector<T>(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el
}
const rect = (el: Element) => el.getBoundingClientRect()
const frames = (n = 3) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => (left ? requestAnimationFrame(() => step(left - 1)) : resolve())
    step(n)
  })

function Docked(props: Partial<ToolbarProps>) {
  return (
    <Toolbar label="Composer" variant="docked" {...(props as object)}>
      <IconButton label="Attach"><AddIcon /></IconButton>
      <IconButton label="Edit"><EditIcon /></IconButton>
    </Toolbar>
  )
}

/** Contenedor de 360 × 300 que se desplaza, con 2000 de contenido y lo que se pase al final. */
async function renderScrolling(end: ReactNode) {
  const c = await render(
    <div className="scroller" style={{ width: 360, height: 300, overflow: 'auto' }}>
      <div style={{ height: 2000 }}>content</div>
      {end}
    </div>,
  )
  return { c, scroller: q(c, '.scroller') }
}

describe('ToolbarDock: lo que va encima de la docked', () => {
  test('es un <div> sin rol; lo de encima y la barra quedan abajo del contenedor mientras se desplaza', async () => {
    const { c, scroller } = await renderScrolling(
      <ToolbarDock className="dock">
        <p className="above" style={{ margin: 0, blockSize: 40 }}>Suggested replies</p>
        <Docked />
      </ToolbarDock>,
    )
    const dock = q(c, '.dock')
    expect(dock.tagName).toBe('DIV')
    expect(dock.hasAttribute('role')).toBe(false)
    const bar = q(c, '.mk-toolbar')
    const above = q(c, '.above')
    for (const top of [0, 600, 1200]) {
      scroller.scrollTop = top
      await frames()
      expect(rect(scroller).bottom - rect(bar).bottom).toBeCloseTo(0, 1)
      expect(rect(bar).top - rect(above).bottom).toBeCloseTo(0, 1)
      expect(rect(above).left).toBeCloseTo(rect(scroller).left, 1)
      expect(rect(bar).width).toBeCloseTo(360, 1)
    }
    // Encima del contenido que pasa por debajo, como la barra sola.
    expect(style(dock).zIndex).toBe('1')
    // La barra adentro no tiene sticky propio que pelee con el del contenedor.
    expect(style(bar).position).not.toBe('sticky')
  })

  test('exit-always: se esconde el conjunto (lo de encima con la barra) y vuelve al subir', async () => {
    const { c, scroller } = await renderScrolling(
      <ToolbarDock className="dock">
        <p className="above" style={{ margin: 0, blockSize: 40 }}>New messages</p>
        <Docked scrollBehavior="exit-always" />
      </ToolbarDock>,
    )
    const dock = q(c, '.dock')
    scroller.scrollTop += 30
    await frames()
    scroller.scrollTop += 200
    await frames()
    await expect.poll(() => rect(q(c, '.above')).top).toBeGreaterThanOrEqual(rect(scroller).bottom - 0.5)
    expect(dock.dataset['hidden']).toBe('')
    expect(q(c, '.mk-toolbar').dataset['hidden']).toBeUndefined()
    scroller.scrollTop -= 200
    await frames()
    await expect.poll(() => rect(scroller).bottom - rect(q(c, '.mk-toolbar')).bottom).toBeCloseTo(0, 0)
    expect(dock.dataset['hidden']).toBeUndefined()
  })

  test('props nativas, className, style y ref llegan al <div>; universal (HTML del servidor)', async () => {
    const ref = createRef<HTMLDivElement>()
    const c = await render(
      <ToolbarDock ref={ref} id="d" className="mine" style={{ color: 'red' }} data-x="1">
        <Docked />
      </ToolbarDock>,
    )
    const dock = q(c, '#d')
    expect(ref.current).toBe(dock)
    expect(dock.className).toBe('mk-toolbar-dock mine')
    expect(dock.dataset['x']).toBe('1')
    expect(style(dock).color).toBe('rgb(255, 0, 0)')
    expect(renderToString(<ToolbarDock><Button>Send</Button></ToolbarDock>)).toContain('class="mk-toolbar-dock"')
  })
})

// Zonas seguras emuladas con el protocolo de DevTools: solo Chromium (Firefox y WebKit no tienen cómo
// emularlas desde Playwright; ahí env() vale 0 y la prueba no diría nada).
describe.skipIf(server.browser !== 'chromium')('zona segura con la NavigationSuite (Compose consume la de la barra)', () => {
  afterEach(() => commands.safeArea(null))

  function Suite({ layout }: { layout: NavigationSuiteLayout }) {
    return (
      <NavigationSuite aria-label="Main" layout={layout} style={{ position: 'fixed', insetBlockEnd: 0, insetInlineStart: 0 }}>
        <NavigationSuiteItem href="#a" current>
          <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
        <NavigationSuiteItem href="#b">
          <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
      </NavigationSuite>
    )
  }

  async function docked(suite: NavigationSuiteLayout | null, dir: 'ltr' | 'rtl' = 'ltr') {
    const c = await render(
      <div dir={dir}>
        {suite && <Suite layout={suite} />}
        <div className="scroller" style={{ width: 360, height: 300, overflow: 'auto' }}>
          <div style={{ height: 600 }}>content</div>
          <Docked />
          <Toolbar label="Floating" className="floating">
            <IconButton label="Edit"><EditIcon /></IconButton>
          </Toolbar>
        </div>
      </div>,
    )
    return { bar: q(c, '.mk-toolbar[data-variant="docked"]'), floating: q(c, '.floating') }
  }

  test('sin suite, la docked suma la zona segura de abajo (34 de un iPhone) y la floating queda a 16 + 34', async () => {
    await commands.safeArea({ bottom: 34 })
    const { bar, floating } = await docked(null)
    expect(style(bar).paddingBottom).toBe('46px')
    expect(rect(bar).height).toBeCloseTo(98, 1)
    expect(style(floating).marginBottom).toBe('50px')
  })

  test('sobre la barra de la suite, no la suma: la barra ya la toma', async () => {
    await commands.safeArea({ bottom: 34 })
    const { bar, floating } = await docked('bar')
    expect(getComputedStyle(document.documentElement).getPropertyValue('--mk-navigation-suite-layout').trim()).toBe('bar')
    expect(style(bar).paddingBottom).toBe('12px')
    expect(rect(bar).height).toBeCloseTo(64, 1)
    expect(style(floating).marginBottom).toBe('16px')
  })

  test('con el rail o la suite oculta, la de abajo sigue siendo de la barra', async () => {
    await commands.safeArea({ bottom: 34 })
    for (const layout of ['rail', 'none'] as const) {
      const { bar } = await docked(layout)
      expect(style(bar).paddingBottom, layout).toBe('46px')
      bar.closest('[dir]')!.parentElement!.remove()
    }
  })

  test('junto al rail, no suma la zona segura del inicio (la toma el rail); la del final, sí', async () => {
    await commands.safeArea({ left: 47, right: 20 })
    let { bar } = await docked('rail')
    expect(style(bar).paddingLeft).toBe('16px')
    expect(style(bar).paddingRight).toBe('36px')
    bar.closest('[dir]')!.parentElement!.remove()
    ;({ bar } = await docked('rail', 'rtl'))
    expect(style(bar).paddingLeft).toBe('63px')
    expect(style(bar).paddingRight).toBe('16px')
    bar.closest('[dir]')!.parentElement!.remove()
    ;({ bar } = await docked(null))
    expect(style(bar).paddingLeft).toBe('63px')
    expect(style(bar).paddingRight).toBe('36px')
  })

  test('dentro de un <dialog> modal (capa superior, sobre la barra), la suma igual', async () => {
    await commands.safeArea({ bottom: 34 })
    const c = await render(
      <>
        <Suite layout="bar" />
        <dialog className="d">
          <Docked />
        </dialog>
      </>,
    )
    q<HTMLDialogElement>(c, '.d').showModal()
    expect(style(q(c, '.d .mk-toolbar')).paddingBottom).toBe('46px')
    q<HTMLDialogElement>(c, '.d').close()
  })
})

// Sin poder emular env() fuera de Chromium, al menos que la regla no rompa la docked de siempre.
test('en todo motor: sobre la barra de la suite, la docked mide 64 y queda abajo de su contenedor', async () => {
  const { c, scroller } = await renderScrolling(
    <>
      <NavigationSuite aria-label="Main" layout="bar" style={{ position: 'fixed', insetBlockEnd: 0 }}>
        <NavigationSuiteItem href="#a" current>
          <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
      </NavigationSuite>
      <Docked />
    </>,
  )
  const bar = q(c, '.mk-toolbar')
  expect(rect(bar).height).toBeCloseTo(64, 1)
  expect(rect(scroller).bottom - rect(bar).bottom).toBeCloseTo(0, 1)
  await expect.element(page.getByRole('toolbar', { name: 'Composer' })).toBeInTheDocument()
})
