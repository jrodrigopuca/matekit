import { createRef, type CSSProperties, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { EditIcon, HomeIcon, MenuIcon, StarIcon } from '../../icons/icons.tsx'
import { ExtendedFab, Fab, type FabSize } from '../../molecules/Fab/Fab.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { render, style } from '../../test/render.tsx'
import { createSnackbarQueue, type SnackbarQueue } from '../Snackbar/snackbar-queue.ts'
import { SnackbarHost } from '../Snackbar/SnackbarHost.tsx'
import { PaneScaffold, Pane } from '../PaneScaffold/PaneScaffold.tsx'
import {
  NavigationSuite,
  NavigationSuiteBarFab,
  NavigationSuiteHeader,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  type NavigationSuiteLayout,
} from './NavigationSuite.tsx'

// Lo que flota coordinado con la suite (M6 y M14, hallados por mk-mail): la forma resuelta de la
// suite en :root (--mk-navigation-suite-layout), el lugar que ocupa abajo
// (--mk-navigation-suite-bottom-inset), el FAB de la barra (NavigationSuiteBarFab, el
// primaryActionContent de Compose sobre una navegación horizontal) y el snackbar por encima de los
// dos (Scaffold.kt de Compose: snackbarOffsetFromBottom = alto del snackbar + fabOffsetFromBottom).

const q = (c: ParentNode, sel: string) => {
  const el = c.querySelector(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el as HTMLElement
}
const rect = (el: Element) => el.getBoundingClientRect()
const rootVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
// El largo resuelto (la variable no está registrada: su valor calculado es el texto, `calc(…)`).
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

function Suite({ layout, fab, extended = false, size }: { layout?: NavigationSuiteLayout | undefined; fab?: boolean; extended?: boolean; size?: FabSize }) {
  return (
    <NavigationSuite aria-label="Main" layout={layout}>
      <NavigationSuiteHeader>
        <IconButton label="Menu" size="md" shape="square"><MenuIcon /></IconButton>
        <Fab label="Compose" className="rail-fab"><EditIcon /></Fab>
      </NavigationSuiteHeader>
      {fab && (
        <NavigationSuiteBarFab className="slot">
          {extended ? (
            <ExtendedFab size={size} className="bar-fab"><EditIcon />Compose</ExtendedFab>
          ) : (
            <Fab label="Compose" size={size} className="bar-fab"><EditIcon /></Fab>
          )}
        </NavigationSuiteBarFab>
      )}
      <NavigationSuiteItem href="#a" current>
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

/** Como una app: la suite dentro de un PaneScaffold a pantalla completa. */
function App({ children, height = '100vh' }: { children: ReactNode; height?: string }) {
  return (
    <div style={{ position: 'fixed', inset: 0, height }}>
      <PaneScaffold variant="supporting" pane="main">
        {children}
        <Pane name="main"><p>Content</p></Pane>
      </PaneScaffold>
    </div>
  )
}

describe('NavigationSuite publica su forma en :root (M6)', () => {
  test('sin suite en la página, las variables no existen', async () => {
    await render(<p>nothing</p>)
    expect(rootVar('--mk-navigation-suite-layout')).toBe('')
    expect(rootVar('--mk-navigation-suite-bottom-inset')).toBe('')
  })

  const CASES = [
    { width: 400, height: 800, layout: undefined, expected: 'bar', inset: '64px' },
    { width: 800, height: 400, layout: undefined, expected: 'bar', inset: '64px' },
    { width: 900, height: 800, layout: undefined, expected: 'rail', inset: '0px' },
    { width: 900, height: 800, layout: 'bar', expected: 'bar', inset: '64px' },
    { width: 400, height: 800, layout: 'rail', expected: 'rail', inset: '0px' },
  ] as const
  for (const { width, height, layout, expected, inset } of CASES) {
    test(`${width} × ${height}, layout ${layout ?? 'auto'}: ${expected}, ${inset} abajo`, async () => {
      await viewport(width, height)
      await render(<App><Suite layout={layout} /></App>)
      expect(rootVar('--mk-navigation-suite-layout')).toBe(expected)
      expect(rootLength('--mk-navigation-suite-bottom-inset')).toBe(inset)
    })
  }

  test('sigue a la ventana sin JavaScript: una regla de la app con una style query cambia con el corte', async () => {
    const css = document.createElement('style')
    css.textContent = `.only-with-bar { display: none } @container style(--mk-navigation-suite-layout: bar) { .only-with-bar { display: block } }`
    document.head.append(css)
    try {
      await viewport(400, 800)
      const c = await render(<App><Suite /><div className="only-with-bar">FAB</div></App>)
      const el = q(c, '.only-with-bar')
      expect(style(el).display).toBe('block')
      await viewport(900, 800)
      await expect.poll(() => style(el).display).toBe('none')
      await viewport(800, 400)
      await expect.poll(() => style(el).display).toBe('block')
    } finally {
      css.remove()
    }
  })
})

describe('NavigationSuiteBarFab: el FAB de la barra (M6)', () => {
  test('con la barra: abajo al final, 16 sobre la barra y 16 del borde; el del rail no se ve', async () => {
    await viewport(400, 800)
    const c = await render(<App><Suite fab extended /></App>)
    const nav = q(c, '.mk-navigation-suite')
    const fab = q(c, '.bar-fab')
    expect(style(q(c, '.slot')).display).not.toBe('none')
    expect(rect(nav).top - rect(fab).bottom).toBeCloseTo(16, 1)
    expect(rect(nav).right - rect(fab).right).toBeCloseTo(16, 1)
    expect(style(q(c, '.mk-navigation-suite-header')).display).toBe('none')
    // Se puede usar: nada lo tapa.
    const r = rect(fab)
    expect(fab.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))).toBe(true)
  })

  test('en RTL, al final es a la izquierda', async () => {
    await viewport(400, 800)
    const c = await render(<div dir="rtl"><App><Suite fab /></App></div>)
    expect(rect(q(c, '.bar-fab')).left - rect(q(c, '.mk-navigation-suite')).left).toBeCloseTo(16, 1)
  })

  test('con el rail no se ve (el FAB del rail va en NavigationSuiteHeader)', async () => {
    await viewport(900, 800)
    const c = await render(<App><Suite fab /></App>)
    expect(style(q(c, '.slot')).display).toBe('none')
    expect(style(q(c, '.rail-fab')).display).not.toBe('none')
  })

  test('layout="bar" en una ventana ancha también lo muestra (la copia de bar de los juegos)', async () => {
    await viewport(900, 800)
    const c = await render(<App><Suite layout="bar" fab /></App>)
    expect(style(q(c, '.slot')).display).not.toBe('none')
  })

  test('universal: un <div> en el HTML del servidor; ref y props nativas llegan', async () => {
    expect(renderToString(<NavigationSuiteBarFab id="x" />)).toBe('<div id="x" class="mk-navigation-suite-bar-fab"></div>')
    const ref = createRef<HTMLDivElement>()
    const c = await render(<NavigationSuiteBarFab ref={ref} data-x="1" />)
    expect(ref.current).toBe(q(c, '.mk-navigation-suite-bar-fab'))
    expect(ref.current?.dataset.x).toBe('1')
  })

  const SIZES: [FabSize, number][] = [['sm', 56], ['md', 80], ['lg', 96]]
  for (const [size, height] of SIZES) {
    test(`--mk-navigation-suite-bottom-inset suma el FAB ${size} (${height}) y los 16 de separación`, async () => {
      await viewport(400, 800)
      await render(<App><Suite fab size={size} /></App>)
      expect(rootLength('--mk-navigation-suite-bottom-inset')).toBe(`${64 + 16 + height}px`)
    })
  }

  test('con el rail, el FAB de la barra no suma', async () => {
    await viewport(900, 800)
    await render(<App><Suite fab /></App>)
    expect(rootLength('--mk-navigation-suite-bottom-inset')).toBe('0px')
  })
})

// M39 (hallado por mk-mail): el final del contenido quedaba debajo del FAB de la barra (390 × 844: el
// último botón terminaba en 724 y el FAB empieza en 708); la app restaba a mano los 64 de la barra.
describe('el lugar del FAB de la barra (M39)', () => {
  const SIZES: [FabSize, number][] = [['sm', 56], ['md', 80], ['lg', 96]]
  for (const [size, height] of SIZES) {
    test(`--mk-navigation-suite-fab-inset: el FAB ${size} con 16 abajo y 16 arriba (${32 + height})`, async () => {
      await viewport(400, 800)
      await render(<App><Suite fab size={size} /></App>)
      expect(rootLength('--mk-navigation-suite-fab-inset')).toBe(`${32 + height}px`)
    })
  }

  const ZERO = [
    { name: 'barra sin FAB', width: 400, layout: undefined, fab: false },
    { name: 'rail con el FAB de la barra', width: 900, layout: undefined, fab: true },
    { name: 'suite oculta', width: 400, layout: 'none', fab: true },
  ] as const
  for (const { name, width, layout, fab } of ZERO) {
    test(`--mk-navigation-suite-fab-inset vale 0px: ${name}`, async () => {
      await viewport(width, 800)
      await render(<App><Suite layout={layout} fab={fab} /></App>)
      expect(rootLength('--mk-navigation-suite-fab-inset')).toBe('0px')
    })
  }

  function Long({ fab, layout }: { fab: boolean; layout?: NavigationSuiteLayout }) {
    return (
      <div style={{ position: 'fixed', inset: 0 }}>
        <PaneScaffold variant="supporting" pane="main">
          <Suite fab={fab} layout={layout} />
          <Pane name="main">
            <div style={{ blockSize: 1200 }}>Content</div>
            <button className="last" style={{ display: 'block', marginInlineStart: 'auto' }}>Join</button>
          </Pane>
        </PaneScaffold>
      </div>
    )
  }
  async function scrollToEnd(c: HTMLElement) {
    const pane = q(c, '.mk-pane')
    pane.scrollTop = pane.scrollHeight
    await expect.poll(() => pane.scrollTop).toBeGreaterThan(0)
  }

  test('el PaneScaffold lo reserva: desplazado al final, lo último termina 16 sobre el FAB (390 × 844)', async () => {
    await viewport(390, 844)
    const c = await render(<Long fab />)
    await scrollToEnd(c)
    expect(rect(q(c, '.bar-fab')).top - rect(q(c, '.last')).bottom).toBeCloseTo(16, 1)
  })

  test('sin el FAB de la barra (o como rail) no reserva nada más que la barra', async () => {
    await viewport(390, 844)
    const c = await render(<Long fab={false} />)
    await scrollToEnd(c)
    expect(rect(q(c, '.mk-navigation-suite')).top - rect(q(c, '.last')).bottom).toBeCloseTo(0, 1)
    await viewport(900, 800)
    const pane = q(c, '.mk-pane')
    pane.scrollTop = pane.scrollHeight
    await expect.poll(() => window.innerHeight - rect(q(c, '.last')).bottom).toBeCloseTo(0, 1)
  })
})

describe('Snackbar por encima de la barra y su FAB (M14)', () => {
  async function open(ui: ReactNode, queue: SnackbarQueue, props: { style?: CSSProperties } = {}) {
    const c = await render(<SnackbarHost queue={queue} {...props}>{ui}</SnackbarHost>)
    void queue.show({ message: 'Draft saved', duration: 'indefinite' })
    const el = q(c, '.mk-snackbar[popover]')
    await expect.poll(() => el.matches(':popover-open')).toBe(true)
    return { c, el }
  }

  test('con la barra: 12 por encima de la barra', async () => {
    await viewport(400, 800)
    const { c, el } = await open(<App><Suite /></App>, createSnackbarQueue())
    expect(rect(q(c, '.mk-navigation-suite')).top - rect(el).bottom).toBeCloseTo(12, 1)
  })

  test('con el FAB de la barra: 12 por encima del FAB, que no se mueve', async () => {
    await viewport(400, 800)
    const queue = createSnackbarQueue()
    const { c, el } = await open(<App><Suite fab extended /></App>, queue)
    const fab = q(c, '.bar-fab')
    expect(rect(fab).top - rect(el).bottom).toBeCloseTo(12, 1)
    // El snackbar no tapa el FAB.
    expect(rect(el).bottom).toBeLessThan(rect(fab).top)
    expect(rect(q(c, '.mk-navigation-suite')).top - rect(fab).bottom).toBeCloseTo(16, 1)
  })

  test('con el rail: abajo a 12 de la ventana, como sin suite', async () => {
    await viewport(900, 800)
    const { el } = await open(<App><Suite fab /></App>, createSnackbarQueue())
    expect(window.innerHeight - rect(el).bottom).toBeCloseTo(12, 1)
  })

  test('--mk-snackbar-offset de la app sigue mandando', async () => {
    await viewport(400, 800)
    const { el } = await open(<App><Suite fab /></App>, createSnackbarQueue(), {
      style: { '--mk-snackbar-offset': '200px' } as CSSProperties,
    })
    expect(window.innerHeight - rect(el).bottom).toBeCloseTo(212, 1)
  })

  test('sin suite, nada cambia: 12 de la ventana', async () => {
    const { el } = await open(<p>no suite</p>, createSnackbarQueue())
    expect(window.innerHeight - rect(el).bottom).toBeCloseTo(12, 1)
  })
})
