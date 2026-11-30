import { useState, type ReactNode } from 'react'
import {
  Badge,
  BookmarkIcon,
  HomeIcon,
  NavigationBar,
  NavigationBarItem,
  NavigationBarItemIcon,
  NavigationBarItemLabel,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  type NavigationBarLabels,
  type NavigationBarLayout,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/navigation-bar/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/navigation-bar/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

/** Destinos de ejemplo. `icon` recibe si está activo, para el icono relleno donde existe. */
const DESTINATIONS: { id: string; label: string; icon: string; render: (active: boolean) => ReactNode }[] = [
  { id: 'home', label: 'Home', icon: 'HomeIcon', render: (a) => <HomeIcon filled={a} /> },
  { id: 'favorites', label: 'Favorites', icon: 'StarIcon', render: (a) => <StarIcon filled={a} /> },
  { id: 'search', label: 'Search', icon: 'SearchIcon', render: (a) => <SearchIcon filled={a} /> },
  { id: 'saved', label: 'Saved', icon: 'BookmarkIcon', render: (a) => <BookmarkIcon filled={a} /> },
  { id: 'settings', label: 'Settings', icon: 'SettingsIcon', render: (a) => <SettingsIcon filled={a} /> },
]

type Badges = 'none' | 'small' | 'large' | 'both'
const BADGES: Badges[] = ['none', 'small', 'large', 'both']
const LAYOUTS: NavigationBarLayout[] = ['vertical', 'horizontal']
const LABELS: NavigationBarLabels[] = ['visible', 'hidden']
const COUNTS = ['3', '4', '5'] as const

function Bar({
  layout,
  labels = 'visible',
  count,
  badges,
  active,
  onSelect,
}: {
  layout: NavigationBarLayout
  labels?: NavigationBarLabels
  count: number
  badges: Badges
  active: string
  onSelect?: (id: string) => void
}) {
  return (
    <NavigationBar layout={layout} labels={labels} aria-label="Main">
      {DESTINATIONS.slice(0, count).map((d, i) => {
        const on = d.id === active
        const small = (badges === 'small' || badges === 'both') && i === 0
        const large = (badges === 'large' || badges === 'both') && i === 1
        return (
          <NavigationBarItem key={d.id} current={on} onClick={onSelect && (() => onSelect(d.id))}>
            <NavigationBarItemIcon>{d.render(on)}</NavigationBarItemIcon>
            <NavigationBarItemLabel>{d.label}</NavigationBarItemLabel>
            {small && <Badge label="New" />}
            {large && <Badge label="3 new">3</Badge>}
          </NavigationBarItem>
        )
      })}
    </NavigationBar>
  )
}

/** Marco con forma de teléfono: la barra queda abajo, como en una aplicación. */
function Phone({ children, width = 400, label }: { children: ReactNode; width?: number; label?: string | undefined }) {
  return (
    <figure className="pg-phone" style={{ width: `min(${width}px, 100%)` }}>
      <div className="pg-phone-screen">
        <div className="pg-phone-content">{label}</div>
        {children}
      </div>
    </figure>
  )
}

function TryIt() {
  const [layout, setLayout] = useState<NavigationBarLayout>('vertical')
  const [labels, setLabels] = useState<NavigationBarLabels>('visible')
  const [count, setCount] = useState<(typeof COUNTS)[number]>('4')
  const [badges, setBadges] = useState<Badges>('both')
  const [active, setActive] = useState('home')
  const visible = DESTINATIONS.slice(0, Number(count))
  const current = visible.some((d) => d.id === active) ? active : (visible[0]?.id ?? '')
  const code = [
    `<NavigationBar aria-label="Main"${layout === 'vertical' ? '' : ` layout="${layout}"`}${labels === 'hidden' ? ' labels="hidden"' : ''}>`,
    ...visible.flatMap((d, i) => {
      const on = d.id === current
      const small = (badges === 'small' || badges === 'both') && i === 0
      const large = (badges === 'large' || badges === 'both') && i === 1
      return [
        `  <NavigationBarItem${on ? ' current' : ''} href="/${d.id}">`,
        `    <NavigationBarItemIcon><${d.icon}${on ? ' filled' : ''} /></NavigationBarItemIcon>`,
        `    <NavigationBarItemLabel>${d.label}</NavigationBarItemLabel>`,
        ...(small ? ['    <Badge label="New" />'] : []),
        ...(large ? ['    <Badge label="3 new">3</Badge>'] : []),
        '  </NavigationBarItem>',
      ]
    }),
    '</NavigationBar>',
  ].join('\n')
  return (
    <>
      <Knobs>
        <EnumKnob label="Layout" value={layout} options={LAYOUTS} onChange={setLayout} />
        <EnumKnob label="Labels" value={labels} options={LABELS} onChange={setLabels} />
        <EnumKnob label="Destinations" value={count} options={COUNTS} onChange={setCount} />
        <EnumKnob label="Badges" value={badges} options={BADGES} onChange={setBadges} />
      </Knobs>
      <TryItStage code={code}>
        <Phone width={layout === 'horizontal' ? 640 : 400} label={visible.find((d) => d.id === current)?.label}>
          <Bar layout={layout} labels={labels} count={Number(count)} badges={badges} active={current} onSelect={setActive} />
        </Phone>
      </TryItStage>
    </>
  )
}

function TestBench() {
  return (
    <>
      <h3>States</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'max-content max-content' }}>
        <span className="pg-row-head">Vertical, 3</span>
        <Phone width={360}>
          <Bar layout="vertical" count={3} badges="none" active="favorites" />
        </Phone>
        <span className="pg-row-head">Vertical, 5 with badges</span>
        <Phone width={400}>
          <Bar layout="vertical" count={5} badges="both" active="search" />
        </Phone>
        <span className="pg-row-head">Horizontal, 3 with badges</span>
        <Phone width={640}>
          <Bar layout="horizontal" count={3} badges="both" active="favorites" />
        </Phone>
      </div>
      <p className="site-caption">
        When current, Favorites and Saved switch to their filled icon (<code>filled</code>); Home, Search and Settings
        have no filled version in the icon set.
      </p>
    </>
  )
}

export const navigationBarDoc: ComponentDoc = {
  components: ['NavigationBar', 'NavigationBarItem', 'NavigationBarItemIcon', 'NavigationBarItemLabel'],
  summary: (
    <p>
      The bar at the bottom of a phone screen with the app's 3 to 5 top-level destinations. Each destination is a link
      or a button, and the current one says so with <code>aria-current="page"</code>.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/navigation-bar/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Three to five top-level destinations in a compact window (under 600 px wide).',
      'Destinations of equal importance that the user switches between often.',
    ],
    instead: [
      <><a href="#navigation-suite">NavigationSuite</a> to write the destinations once and get a bar or a rail depending on the window.</>,
      <><a href="#navigation-rail">NavigationRail</a> in medium and expanded windows, and its modal variant for more destinations than fit.</>,
      <><a href="#tabs">Tabs</a> to switch between views of the same content.</>,
      <><a href="#toolbar">Toolbar</a> for actions on the current screen, not destinations.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'NavigationBar',
      required: true,
      children: [
        {
          name: 'NavigationBarItem',
          required: true,
          note: '3 to 5',
          children: [
            { name: 'NavigationBarItemIcon', required: true, note: 'inside the indicator' },
            { name: 'NavigationBarItemLabel', note: 'or aria-label on the item' },
            { name: 'Badge', note: 'direct child' },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          The item is an <code>&lt;a&gt;</code> with <code>href</code>, a <code>&lt;button type="button"&gt;</code> without
          it, or the element you pass to <code>render</code> (a router's <code>Link</code>). The order of the parts does
          not matter: the CSS places each one in its cell.
        </p>
        <p>
          For the filled icon of the current destination, pass it the same boolean as <code>current</code>:{' '}
          <code>{'<StarIcon filled={current} />'}</code>.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'badges',
      title: 'Badges',
      description: <p>A small badge for "something new" and a large one with a count. Both need a <code>label</code>.</p>,
      file: ex.Badges!,
    },
    { id: 'horizontal', title: 'Horizontal layout', file: ex.Horizontal! },
    {
      id: 'icons-only',
      title: 'Icons only',
      description: (
        <p>
          <code>labels="hidden"</code> draws each destination as its 56 × 32 indicator centered in the bar, with
          either layout. The labels stay as the accessible names; hide them only when the icons are unmistakable.
        </p>
      ),
      file: ex.IconsOnly!,
    },
    {
      id: 'links',
      title: 'Links and routers',
      description: (
        <p>
          In an app the destinations are links. With a router, <code>render</code> takes its <code>Link</code>; the bar
          has no <code>'use client'</code>, so it renders in a Server Component.
        </p>
      ),
      file: ex.Links!,
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves through the destinations, one stop each'] },
        { keys: ['Enter'], actions: ['Follows a link, or activates a button'] },
        { keys: ['Space'], actions: ['Activates a button (links do not take Space)'] },
      ],
    },
    notes: [
      { title: 'Landmark', body: <>A <code>&lt;nav&gt;</code>. If the page has more than one, name each with <code>aria-label</code>.</> },
      { title: 'Current destination', body: <><code>current</code> sets <code>aria-current="page"</code>; the app decides which one it is, the bar does not read the URL.</> },
      {
        title: 'Names',
        body: (
          <>
            The label and then the badge's <code>label</code> ("Saved 3 new"). The icon is decorative. A destination
            without a visible label needs <code>aria-label</code>; with <code>labels="hidden"</code> the
            label is still written and stays, out of sight, as the name.
          </>
        ),
      },
      {
        title: 'Size',
        body: 'The destinations share the width. With more than fit, they shrink down to 24 px wide (the WCAG 2.5.8 minimum target) and truncate the label with an ellipsis; the accessible name stays complete.',
      },
    ],
  },
  diagnostics: ['MK_NAVIGATION_TOO_MANY_DESTINATIONS', 'MK_RENDER_NOT_ELEMENT'],
  decisions: [
    {
      text: 'Destinations limit: 3 to 5 in any window. Above it, a development warning, never an error or hidden destinations; move the rest to a ModalNavigationRail or a Menu.',
      adrs: [29],
    },
    { text: <>Destinations are links, buttons or your router's link through <code>render</code>.</>, adrs: [10, 20] },
    { text: 'Icon, label and badge are parts with flat names, not props; the current icon is filled by the app.', adrs: [2, 6] },
    { text: <>Universal: no <code>'use client'</code>, the states and the indicator are CSS.</>, adrs: [3] },
  ],
  testBench: TestBench,
}

export function NavigationBarPage() {
  return <ComponentPage doc={navigationBarDoc} />
}
