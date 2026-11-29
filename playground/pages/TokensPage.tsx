// Guía de tokens: todo se lee de las fuentes reales (tokens/*.json, los mismos que genera pnpm tokens) y
// las muestras pintan con las variables CSS, así la página no puede quedar vieja ni desfasada del tema.
//
// Cada grupo es un panel de unas Tabs (2026-11-29) con `findable`: Ctrl+F encuentra un token de otra
// pestaña y la elige. Enlaces profundos: `#tokens/<grupo>` abre con esa pestaña elegida y el foco en su
// encabezado (el armazón lo hace al navegar; la página también, porque cambiar de pestaña reemplaza la
// URL sin avisar al armazón y su ruta puede quedar vieja). Cambiar de pestaña usa `replaceState`, no
// una entrada nueva: Atrás sale de la página en lugar de recorrer pestañas, y no mueve el foco (las
// flechas de la barra siguen eligiendo). Sin índice "On this page": la barra de pestañas es el índice;
// `tokensToc` queda para la búsqueda del sitio.
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { SPACE, Tab, TabList, TabPanel, Tabs, WINDOW_HEIGHT, WINDOW_WIDTH } from '@matekit/react'
import breakpoints from '../../tokens/breakpoints.json' with { type: 'json' }
import colorTokens from '../../tokens/color.json' with { type: 'json' }
import elevation from '../../tokens/elevation.json' with { type: 'json' }
import motion from '../../tokens/motion.json' with { type: 'json' }
import shape from '../../tokens/shape.json' with { type: 'json' }
import state from '../../tokens/state.json' with { type: 'json' }
import typescale from '../../tokens/typescale.json' with { type: 'json' }
import { GuidePage } from '../site/GuidePage.tsx'
import { usePage } from '../site/page-context.ts'
import { parseHash } from '../site/router.ts'
import { SectionHeading } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'

// `id` es el de la URL (`#tokens/motion`, no cambiarlo); `tab`, la etiqueta corta de la pestaña.
const GROUPS = [
  { id: 'color', title: 'Color roles', tab: 'Color' },
  { id: 'typography', title: 'Type scale', tab: 'Type' },
  { id: 'shape', title: 'Shape', tab: 'Shape' },
  { id: 'elevation', title: 'Elevation', tab: 'Elevation' },
  { id: 'state', title: 'State', tab: 'State' },
  { id: 'motion', title: 'Motion', tab: 'Motion' },
  { id: 'spacing', title: 'Spacing', tab: 'Spacing' },
  { id: 'breakpoints', title: 'Window breakpoints', tab: 'Breakpoints' },
] as const
type GroupId = (typeof GROUPS)[number]['id']

/** Para la búsqueda del sitio: cada grupo lleva a `#tokens/<id>`, que elige su pestaña. */
export const tokensToc: TocEntry[] = GROUPS.map(({ id, title }) => ({ id, title, level: 2 }))

const isGroup = (id: string | null): id is GroupId => GROUPS.some((g) => g.id === id)

/** El grupo que pide la URL, si es de esta página. */
function groupOfHash(page: string): GroupId | null {
  const route = parseHash(location.hash)
  return route.page === page && isGroup(route.section) ? route.section : null
}

/**
 * La pestaña elegida, atada a la URL: la lee al montar y en cada `hashchange` (un enlace, la búsqueda,
 * Atrás), y la escribe con `replaceState` al elegir otra. Una navegación lleva el foco al encabezado del
 * grupo, como el armazón con una sección.
 */
function useGroupTab(page: string) {
  const [tab, setTab] = useState<GroupId>(() => groupOfHash(page) ?? 'color')
  const [focusRequest, setFocusRequest] = useState<{ id: GroupId } | null>(null)
  useEffect(() => {
    const onHash = () => {
      const id = groupOfHash(page)
      if (!id) return
      setTab(id)
      setFocusRequest({ id })
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [page])
  // Después del commit que muestra el panel (los efectos de layout de los hijos ya corrieron).
  useLayoutEffect(() => {
    if (!focusRequest) return
    const heading = document.getElementById(focusRequest.id)
    heading?.scrollIntoView({ block: 'start' })
    heading?.focus({ preventScroll: true })
  }, [focusRequest])
  const choose = (value: string) => {
    if (!isGroup(value)) return
    setTab(value)
    history.replaceState(history.state, '', `#${page}/${value}`)
  }
  return [tab, choose] as const
}

const ROLES = Object.keys(colorTokens.light)
// Familias para leer la lista: los roles "fixed" aparte (no cambian entre claro y oscuro).
const FAMILIES = ['Primary', 'Secondary', 'Tertiary', 'Error', 'Surface', 'Outline', 'Inverse', 'Fixed', 'Other'] as const
function familyOf(role: string): (typeof FAMILIES)[number] {
  if (role.includes('fixed')) return 'Fixed'
  if (role.startsWith('inverse-')) return 'Inverse'
  const base = role.replace(/^on-/, '')
  if (base.startsWith('primary')) return 'Primary'
  if (base.startsWith('secondary')) return 'Secondary'
  if (base.startsWith('tertiary')) return 'Tertiary'
  if (base.startsWith('error')) return 'Error'
  if (base.startsWith('surface') || base.startsWith('background')) return 'Surface'
  if (base.startsWith('outline')) return 'Outline'
  return 'Other'
}

const TYPE_STYLES = Object.entries(typescale.styles)
const SPRINGS = Object.keys(motion.springs.expressive) as (keyof typeof motion.springs.expressive)[]
const STATE = Object.entries(state).filter(([k]) => !k.startsWith('$')) as [string, number][]
const SPACE_STEPS = Object.entries(SPACE) as [string, number][]

/** Clase de ancho de ventana actual, con matchMedia sobre los cortes en rem. */
function useWindowClass(): string {
  const read = () =>
    (['extraLarge', 'large', 'expanded', 'medium'] as const).find((c) => matchMedia(`(min-width: ${WINDOW_WIDTH[c] / 16}rem)`).matches) ?? 'compact'
  const [cls, setCls] = useState<string>(read)
  useEffect(() => {
    const lists = Object.values(WINDOW_WIDTH).map((px) => matchMedia(`(min-width: ${px / 16}rem)`))
    const on = () => setCls(read())
    for (const l of lists) l.addEventListener('change', on)
    return () => {
      for (const l of lists) l.removeEventListener('change', on)
    }
  }, [])
  return cls
}

/** El valor calculado de una variable en <html>: cambia con data-motion y el movimiento reducido. */
function useCssVar(name: string): string {
  const [value, setValue] = useState('')
  useEffect(() => {
    const read = () => setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim())
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
    return () => observer.disconnect()
  }, [name])
  return value
}

function SpringRow({ name }: { name: (typeof SPRINGS)[number] }) {
  const duration = useCssVar(`--md-sys-motion-spring-${name}-duration`)
  const e = motion.springs.expressive[name]
  const s = motion.springs.standard[name]
  return (
    <tr>
      <th scope="row">
        <code>{name}</code>
      </th>
      <td data-label="Expressive">
        {e.damping} / {e.stiffness}
      </td>
      <td data-label="Standard">
        {s.damping} / {s.stiffness}
      </td>
      <td data-label="Duration now">{duration}</td>
      <td data-label="Preview">
        <span className="site-motion-track" tabIndex={0} aria-label={`Preview of ${name}`}>
          <span
            className="site-motion-dot"
            style={{
              transitionDuration: `var(--md-sys-motion-spring-${name}-duration)`,
              transitionTimingFunction: `var(--md-sys-motion-spring-${name}-easing)`,
            }}
          />
        </span>
      </td>
    </tr>
  )
}

// Un grupo: panel de las Tabs con el encabezado de la sección (id de la URL, foco al navegar, enlace "#").
function GroupPanel({ id, children }: { id: GroupId; children: ReactNode }) {
  const group = GROUPS.find((g) => g.id === id)!
  return (
    // La grilla va en un hijo: un `display` en el propio panel le ganaría al `display: none` de `hidden`
    // (el respaldo sin `beforematch`).
    <TabPanel value={id} findable className="site-token-panel">
      <div className="site-section">
        <SectionHeading level={2} id={id}>
          {group.title}
        </SectionHeading>
        {children}
      </div>
    </TabPanel>
  )
}

export function TokensPage() {
  const windowClass = useWindowClass()
  const page = usePage()
  const [tab, setTab] = useGroupTab(page.id)
  return (
    <GuidePage
      summary={
        <p>
          Design tokens are CSS custom properties, <code>--md-sys-*</code>, that every component reads for color, type,
          shape, elevation, state, motion and spacing. The values below are read from matekit’s token sources, and the samples
          paint with the variables, so they follow the theme you pick in Appearance. Each group is a tab, and find in page
          (Ctrl+F) also searches the tabs you are not looking at.
        </p>
      }
      toc={[]}
    >
      <Tabs value={tab} onValueChange={setTab} className="site-token-tabs">
        <TabList variant="secondary" layout="scrollable" aria-label="Token groups">
          {GROUPS.map((g) => (
            <Tab key={g.id} value={g.id}>
              {g.tab}
            </Tab>
          ))}
        </TabList>

        <GroupPanel id="color">
          <div className="site-prose">
            <p>
              {ROLES.length} roles from the Material 3 kit, each one <code>--md-sys-color-&lt;role&gt;</code> with its light and
              dark value in <code>light-dark()</code>. Combine <code>on-X</code> over <code>X</code>, and content colors (
              <code>on-surface</code>, <code>on-surface-variant</code>, <code>primary</code>, <code>outline</code>) over the
              surfaces: those pairs keep their contrast in every palette and contrast level (see{' '}
              <a href="#theming">Theming</a>).
            </p>
          </div>
          {FAMILIES.map((family) => {
            const roles = ROLES.filter((r) => familyOf(r) === family)
            if (!roles.length) return null
            return (
              <div key={family} className="site-token-group">
                <h3>{family}</h3>
                <div className="site-swatches">
                  {roles.map((role) => (
                    <div key={role} className="site-swatch">
                      <span className="site-swatch-color" style={{ background: `var(--md-sys-color-${role})` }} />
                      <code>{role}</code>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </GroupPanel>

        <GroupPanel id="typography">
          <div className="site-prose">
            <p>
              Fifteen styles, each one <code>--md-sys-typescale-&lt;style&gt;-</code> <code>font</code>, <code>size</code>,{' '}
              <code>line-height</code>, <code>weight</code>, <code>weight-emphasized</code> and <code>tracking</code>, in rem.
              Display, headline and title large use <code>--md-ref-typeface-brand</code>; the rest,{' '}
              <code>--md-ref-typeface-plain</code>. Both are Roboto Flex, which <code>styles.css</code> loads from the package
              (<a href="#introduction/typography">Typography</a>); to use another family, see{' '}
              <a href="#theming/typeface">Theming</a>.
            </p>
          </div>
          <table className="site-props site-props-inline">
            <thead>
              <tr>
                <th scope="col">Style</th>
                <th scope="col">Size / line</th>
                <th scope="col">Weight</th>
                <th scope="col">Typeface</th>
              </tr>
            </thead>
            <tbody>
              {TYPE_STYLES.map(([name, s]) => (
                <tr key={name}>
                  <th scope="row">
                    <span
                      className="site-type-sample"
                      style={{
                        fontFamily: `var(--md-sys-typescale-${name}-font)`,
                        fontSize: `var(--md-sys-typescale-${name}-size)`,
                        lineHeight: `var(--md-sys-typescale-${name}-line-height)`,
                        fontWeight: `var(--md-sys-typescale-${name}-weight)`,
                        letterSpacing: `var(--md-sys-typescale-${name}-tracking)`,
                      }}
                    >
                      {name}
                    </span>
                  </th>
                  <td data-label="Size / line">
                    {s.size} / {s.lineHeight} px
                  </td>
                  <td data-label="Weight">
                    {s.weight} (emphasized {s.weightEmphasized})
                  </td>
                  <td data-label="Typeface">{s.typeface}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GroupPanel>

        <GroupPanel id="shape">
          <div className="site-prose">
            <p>
              Corner radii, <code>--md-sys-shape-corner-&lt;name&gt;</code>. A radius that animates (a shape change on press)
              should not use <code>full</code>: it is 9999px and the interpolation only shows at the end. For the 35 decorative
              shapes, see <a href="#shapes">Shapes</a>.
            </p>
          </div>
          <div className="site-tiles">
            {Object.entries(shape.corner).map(([name, px]) => (
              <div key={name} className="site-tile" style={{ borderRadius: `var(--md-sys-shape-corner-${name})` }}>
                <code>{name}</code>
                <span>{px === 9999 ? '9999px' : `${px} px`}</span>
              </div>
            ))}
          </div>
        </GroupPanel>

        <GroupPanel id="elevation">
          <div className="site-prose">
            <p>
              Shadows, <code>--md-sys-elevation-level0</code> to <code>level5</code>, the same in light and dark (from the kit).
            </p>
          </div>
          <div className="site-tiles">
            {Object.keys(elevation)
              .filter((k) => !k.startsWith('$'))
              .map((name) => (
                <div key={name} className="site-tile" style={{ boxShadow: `var(--md-sys-elevation-${name})` }}>
                  <code>{name}</code>
                </div>
              ))}
          </div>
        </GroupPanel>

        <GroupPanel id="state">
          <div className="site-prose">
            <p>
              Opacities of the state layer and of disabled parts, <code>--md-sys-state-&lt;name&gt;</code>. The{' '}
              <a href="#interactive">StateLayer and FocusRing atoms</a> use them for you.
            </p>
          </div>
          <table className="site-props">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {STATE.map(([name, value]) => (
                <tr key={name}>
                  <th scope="row">
                    <code>--md-sys-state-{name}</code>
                  </th>
                  <td data-label="Value">{name.endsWith('thickness') ? `${value} px` : value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GroupPanel>

        <GroupPanel id="motion">
          <div className="site-prose">
            <p>
              Material 3 Expressive moves with springs. CSS has none, so each spring (damping / stiffness, from Compose) is
              simulated at build time into a <code>linear()</code> curve and a duration:{' '}
              <code>--md-sys-motion-spring-&lt;speed&gt;-&lt;kind&gt;-duration</code> and <code>-easing</code>. Spatial springs
              move and reshape; effects springs change color and opacity.
            </p>
            <p>
              The expressive scheme is the default; <code>data-motion="standard"</code> on any element switches to the standard
              one (try it in Appearance). With <code>prefers-reduced-motion: reduce</code>, spatial springs take 0 ms and effects
              stay. Hover or focus a track to preview it.
            </p>
          </div>
          <table className="site-props site-props-inline">
            <thead>
              <tr>
                <th scope="col">Spring</th>
                <th scope="col">Expressive</th>
                <th scope="col">Standard</th>
                <th scope="col">Duration now</th>
                <th scope="col">Preview</th>
              </tr>
            </thead>
            <tbody>
              {SPRINGS.map((name) => (
                <SpringRow key={name} name={name} />
              ))}
            </tbody>
          </table>
        </GroupPanel>

        <GroupPanel id="spacing">
          <div className="site-prose">
            <p>
              {SPACE_STEPS.length} steps, <code>--md-sys-space-&lt;step&gt;</code>, from Compose. The step is hundredths of 8,
              not px: <code>200</code> is 16 px. <code>Stack</code> takes the step as <code>gap</code> (
              <a href="#layout">Layout</a>), and TypeScript reads the scale as <code>SPACE</code>.
            </p>
          </div>
          <div className="site-space-scale">
            {SPACE_STEPS.map(([step, px]) => (
              <div key={step} className="site-space-row">
                <code>{step}</code>
                <span className="site-space-bar" style={{ width: `var(--md-sys-space-${step})` }} />
                <span>{px} px</span>
              </div>
            ))}
          </div>
        </GroupPanel>

        <GroupPanel id="breakpoints">
          <div className="site-prose">
            <p>
              The Material 3 window size classes, as the lower bound of each class: <code>WINDOW_WIDTH</code> and{' '}
              <code>WINDOW_HEIGHT</code> in TypeScript. Media queries do not accept <code>var()</code>, so in CSS they are
              written as literals in rem. They are for page layout only (how many panes, bar or rail): components adapt to their
              container instead.
            </p>
            <p>
              This window is <strong>{windowClass}</strong>.
            </p>
          </div>
          <table className="site-props">
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">From</th>
                <th scope="col">In CSS</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(breakpoints.width).map(([name, px]) => (
                <tr key={`w${name}`}>
                  <th scope="row">
                    Width <code>{name}</code>
                  </th>
                  <td data-label="From">{px} px</td>
                  <td data-label="In CSS">
                    <code>(min-width: {px / 16}rem)</code>
                  </td>
                </tr>
              ))}
              {Object.entries(breakpoints.height).map(([name, px]) => (
                <tr key={`h${name}`}>
                  <th scope="row">
                    Height <code>{name}</code>
                  </th>
                  <td data-label="From">{px} px</td>
                  <td data-label="In CSS">
                    <code>(min-height: {px / 16}rem)</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="site-caption">
            Compact is what is below: under {WINDOW_WIDTH.medium} px wide, or under {WINDOW_HEIGHT.medium} px tall for
            the height classes.
          </p>
        </GroupPanel>
      </Tabs>
    </GuidePage>
  )
}
