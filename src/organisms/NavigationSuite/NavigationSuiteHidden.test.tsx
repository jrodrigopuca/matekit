import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { EditIcon, HomeIcon, StarIcon } from '../../icons/icons.tsx'
import { Fab } from '../../molecules/Fab/Fab.tsx'
import { render, style } from '../../test/render.tsx'
import { createSnackbarQueue } from '../Snackbar/snackbar-queue.ts'
import { SnackbarHost } from '../Snackbar/SnackbarHost.tsx'
import { Pane, PaneScaffold } from '../PaneScaffold/PaneScaffold.tsx'
import {
  NavigationSuite,
  NavigationSuiteBarFab,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  type NavigationSuiteProps,
} from './NavigationSuite.tsx'

// Ocultar la suite (M16, hallado por mk-mail): `layout="none"` (NavigationSuiteType.None de Compose)
// en toda ventana y `compactLayout="none"` solo donde `auto` elegiría la barra (un chat en el teléfono,
// con el teclado abierto). Oculta: fuera del árbol de accesibilidad y del Tab, :root con `none` y 0px,
// y los paneles del PaneScaffold como sin suite (la zona segura de abajo vuelve a ellos).

const q = (c: ParentNode, sel: string) => {
  const el = c.querySelector(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el as HTMLElement
}
const rect = (el: Element) => el.getBoundingClientRect()
const rootVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
function rootLength(name: string) {
  const probe = document.createElement('div')
  probe.style.blockSize = `var(${name}, 12345px)`
  document.body.append(probe)
  const h = getComputedStyle(probe).blockSize
  probe.remove()
  return h
}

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

function Suite(props: Pick<NavigationSuiteProps, 'layout' | 'compactLayout'>) {
  return (
    <NavigationSuite aria-label="Main" {...props}>
      <NavigationSuiteBarFab>
        <Fab label="Compose" className="bar-fab"><EditIcon /></Fab>
      </NavigationSuiteBarFab>
      <NavigationSuiteItem href="#a" current className="first">
        <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
      <NavigationSuiteItem href="#b">
        <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
      <NavigationSuiteItem href="#c">
        <NavigationSuiteItemIcon><HomeIcon /></NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Home</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
    </NavigationSuite>
  )
}

function App({ children }: { children?: ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <PaneScaffold variant="supporting" pane="main">
        {children}
        <Pane name="main" className="main"><p>Content</p></Pane>
      </PaneScaffold>
    </div>
  )
}

/** El rectángulo del panel principal sin suite, para comparar. */
async function paneWithoutSuite() {
  const c = await render(<App />)
  const r = rect(q(c, '.main')).toJSON() as DOMRect
  c.remove()
  return r
}

async function expectHidden(c: HTMLElement) {
  const nav = q(c, '.mk-navigation-suite')
  expect(style(nav).display).toBe('none')
  expect(nav.checkVisibility()).toBe(false)
  // Fuera del árbol de accesibilidad: ni el landmark ni sus destinos.
  await expect.element(page.getByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
  expect(page.getByRole('link', { name: 'Inbox' }).elements()).toHaveLength(0)
  expect(rootVar('--mk-navigation-suite-layout')).toBe('none')
  expect(rootLength('--mk-navigation-suite-bottom-inset')).toBe('0px')
}

describe('layout="none": oculta en toda ventana (NavigationSuiteType.None)', () => {
  for (const [width, height] of [[400, 800], [800, 400], [900, 800], [1300, 900]] as const) {
    test(`${width} × ${height}: oculta, :root con none y 0px, y el panel como sin suite`, async () => {
      await viewport(width, height)
      const alone = await paneWithoutSuite()
      const c = await render(<App><Suite layout="none" /></App>)
      await expectHidden(c)
      const main = rect(q(c, '.main'))
      expect(main.left).toBeCloseTo(alone.left, 1)
      expect(main.right).toBeCloseTo(alone.right, 1)
      expect(main.bottom).toBeCloseTo(alone.bottom, 1)
    })
  }

  test('el FAB de la barra se va con ella', async () => {
    await viewport(400, 800)
    const c = await render(<App><Suite layout="none" /></App>)
    expect(q(c, '.bar-fab').checkVisibility()).toBe(false)
  })

  test('el snackbar del host baja a 12 de la ventana', async () => {
    await viewport(400, 800)
    const queue = createSnackbarQueue()
    const c = await render(<SnackbarHost queue={queue}><App><Suite layout="none" /></App></SnackbarHost>)
    void queue.show({ message: 'Draft saved', duration: 'indefinite' })
    const el = q(c, '.mk-snackbar[popover]')
    await expect.poll(() => el.matches(':popover-open')).toBe(true)
    expect(window.innerHeight - rect(el).bottom).toBeCloseTo(12, 1)
  })

  test('universal: data-layout="none" en el HTML del servidor', () => {
    const html = renderToString(<Suite layout="none" />)
    expect(html).toContain('data-layout="none"')
  })
})

describe('compactLayout="none": sin barra en una ventana compacta, rail en las demás', () => {
  for (const [width, height] of [[400, 800], [800, 400]] as const) {
    test(`${width} × ${height} (donde auto sería la barra): oculta y el panel llega abajo`, async () => {
      await viewport(width, height)
      const alone = await paneWithoutSuite()
      const c = await render(<App><Suite compactLayout="none" /></App>)
      await expectHidden(c)
      const main = rect(q(c, '.main'))
      expect(main.bottom).toBeCloseTo(alone.bottom, 1)
      expect(main.left).toBeCloseTo(alone.left, 1)
    })
  }

  test('900 × 800: el rail de siempre, con su forma en :root', async () => {
    await viewport(900, 800)
    const c = await render(<App><Suite compactLayout="none" /></App>)
    const nav = q(c, '.mk-navigation-suite')
    expect(nav.checkVisibility()).toBe(true)
    expect(rect(nav).width).toBe(96)
    await expect.element(page.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(rootVar('--mk-navigation-suite-layout')).toBe('rail')
  })

  test('sigue a la ventana sin JavaScript (la misma página, al cambiar el tamaño)', async () => {
    await viewport(900, 800)
    const c = await render(<App><Suite compactLayout="none" /></App>)
    const nav = q(c, '.mk-navigation-suite')
    expect(nav.checkVisibility()).toBe(true)
    await viewport(400, 800)
    await expect.poll(() => nav.checkVisibility()).toBe(false)
    expect(rootVar('--mk-navigation-suite-layout')).toBe('none')
    await viewport(900, 800)
    await expect.poll(() => nav.checkVisibility()).toBe(true)
    expect(rootVar('--mk-navigation-suite-layout')).toBe('rail')
  })

  test('sin efecto con layout="bar" o "rail" (solo cambia lo que elige auto)', async () => {
    await viewport(400, 800)
    const c = await render(<App><Suite layout="rail" compactLayout="none" /></App>)
    expect(q(c, '.mk-navigation-suite').checkVisibility()).toBe(true)
    expect(rootVar('--mk-navigation-suite-layout')).toBe('rail')
  })

  test('universal: data-compact-layout en el HTML del servidor, solo con auto', () => {
    expect(renderToString(<Suite compactLayout="none" />)).toContain('data-compact-layout="none"')
    expect(renderToString(<Suite layout="bar" compactLayout="none" />)).not.toContain('data-compact-layout')
    expect(renderToString(<Suite />)).not.toContain('data-compact-layout')
  })
})

// El atributo nativo `hidden` (hallado en la tanda 1, extra de la tanda 3): `display: flex` de la base le
// ganaba a `[hidden] { display: none }` del navegador y la suite seguía a la vista, con su forma en :root.
// Ahora oculta como `layout="none"`, con cualquier `layout` y en toda ventana.
describe('atributo hidden: oculta como layout="none"', () => {
  for (const [width, height, layout] of [
    [400, 800, 'auto'],
    [900, 800, 'auto'],
    [400, 800, 'bar'],
    [1300, 900, 'rail'],
  ] as const) {
    test(`${width} × ${height}, layout="${layout}": oculta, :root con none y 0px, y el panel como sin suite`, async () => {
      await viewport(width, height)
      const alone = await paneWithoutSuite()
      const c = await render(
        <App>
          <NavigationSuite aria-label="Main" layout={layout} hidden>
            <NavigationSuiteBarFab>
              <Fab label="Compose" className="bar-fab"><EditIcon /></Fab>
            </NavigationSuiteBarFab>
            <NavigationSuiteItem href="#a" current>
              <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
              <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
            </NavigationSuiteItem>
          </NavigationSuite>
        </App>,
      )
      await expectHidden(c)
      const main = rect(q(c, '.main'))
      expect(main.left).toBeCloseTo(alone.left, 1)
      expect(main.right).toBeCloseTo(alone.right, 1)
      expect(main.bottom).toBeCloseTo(alone.bottom, 1)
    })
  }
})
