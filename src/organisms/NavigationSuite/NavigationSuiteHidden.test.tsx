import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'
import { commands, page, server } from 'vitest/browser'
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

function Suite({ fab = true, ...props }: Pick<NavigationSuiteProps, 'layout' | 'compactLayout'> & { fab?: boolean }) {
  return (
    <NavigationSuite aria-label="Main" {...props}>
      {fab && (
        <NavigationSuiteBarFab>
          <Fab label="Compose" className="bar-fab"><EditIcon /></Fab>
        </NavigationSuiteBarFab>
      )}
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

  // ADR-0053: donde caben dos paneles (840 o más de ancho) no hay pantalla inmersiva. La condición pasa a
  // `(width < 37.5rem), (height < 30rem) and (width < 52.5rem)`, en la suite y en las variables de :root.
  test('390 × 844 (teléfono parado): oculta', async () => {
    await viewport(390, 844)
    const c = await render(<App><Suite compactLayout="none" /></App>)
    await expectHidden(c)
  })

  test('700 × 390 (acostado, menos de 840): sigue oculta', async () => {
    await viewport(700, 390)
    const c = await render(<App><Suite compactLayout="none" /></App>)
    await expectHidden(c)
  })

  test('844 × 390 (teléfono acostado, dos paneles): la barra se ve, con bar y 64 en :root, y los paneles arriba de ella', async () => {
    await viewport(844, 390)
    const c = await render(<App><Suite compactLayout="none" fab={false} /></App>)
    const nav = q(c, '.mk-navigation-suite')
    expect(nav.checkVisibility()).toBe(true)
    expect(style(nav).flexDirection).toBe('row')
    expect(rect(nav).height).toBeCloseTo(64, 1)
    await expect.element(page.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(rootVar('--mk-navigation-suite-layout')).toBe('bar')
    expect(rootLength('--mk-navigation-suite-bottom-inset')).toBe('64px')
    expect(rootLength('--mk-navigation-suite-fab-inset')).toBe('0px')
    // El panel termina donde empieza la barra, sin la zona segura de abajo (es de la barra).
    expect(rect(q(c, '.main')).bottom).toBeCloseTo(rect(nav).top, 1)
    expect(style(q(c, '.main')).paddingBottom).toBe('0px')
  })

  test('844 × 390 con el FAB de la barra: el FAB se ve y los insets lo cuentan', async () => {
    await viewport(844, 390)
    const c = await render(<App><Suite compactLayout="none" /></App>)
    expect(q(c, '.bar-fab').checkVisibility()).toBe(true)
    expect(rootVar('--mk-navigation-suite-layout')).toBe('bar')
    // 64 de la barra, 16 y el FAB de 56; el inset del FAB: 16 + 56 + 16.
    expect(rootLength('--mk-navigation-suite-bottom-inset')).toBe('136px')
    expect(rootLength('--mk-navigation-suite-fab-inset')).toBe('88px')
    expect(style(q(c, '.main')).paddingBottom).toBe('88px')
  })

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

// La zona segura de abajo con compactLayout="none" en el PaneScaffold: de los paneles si la suite está oculta, de la
// barra si se ve (ADR-0053: acostado, desde 840). Emulada por DevTools: solo Chromium (Firefox y WebKit no tienen cómo
// emularla desde Playwright; ahí env() vale 0 y la prueba no diría nada).
describe.skipIf(server.browser !== 'chromium')('compactLayout="none" y la zona segura de abajo en el PaneScaffold', () => {
  afterEach(() => commands.safeArea(null))

  test('700 × 390, oculta: la zona segura vuelve al panel; 844 × 390, con la barra: es de la barra', async () => {
    await commands.safeArea({ bottom: 34 })
    await viewport(700, 390)
    const c = await render(<App><Suite compactLayout="none" fab={false} /></App>)
    expect(style(q(c, '.main')).paddingBottom).toBe('34px')
    await viewport(844, 390)
    await expect.poll(() => style(q(c, '.main')).paddingBottom).toBe('0px')
    expect(style(q(c, '.mk-navigation-suite')).paddingBottom).toBe('34px')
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
