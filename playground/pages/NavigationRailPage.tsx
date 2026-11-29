import { useState, type ReactNode } from 'react'
import {
  Badge,
  BookmarkIcon,
  EditIcon,
  ExtendedFab,
  FavoriteIcon,
  HomeIcon,
  IconButton,
  MenuIcon,
  MenuOpenIcon,
  NavigationRail,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  type NavigationRailAlign,
  type NavigationRailVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/navigation-rail/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/navigation-rail/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

/** Destinos de ejemplo. `render` recibe si está activo, para el icono relleno. */
const DESTINATIONS: { id: string; label: string; icon: string; render: (active: boolean) => ReactNode }[] = [
  { id: 'home', label: 'Home', icon: 'HomeIcon', render: (a) => <HomeIcon filled={a} /> },
  { id: 'favorites', label: 'Favorites', icon: 'StarIcon', render: (a) => <StarIcon filled={a} /> },
  { id: 'search', label: 'Search', icon: 'SearchIcon', render: (a) => <SearchIcon filled={a} /> },
  { id: 'saved', label: 'Saved', icon: 'BookmarkIcon', render: (a) => <BookmarkIcon filled={a} /> },
  { id: 'liked', label: 'Liked', icon: 'FavoriteIcon', render: (a) => <FavoriteIcon filled={a} /> },
  { id: 'settings', label: 'Settings', icon: 'SettingsIcon', render: (a) => <SettingsIcon filled={a} /> },
]

type Badges = 'none' | 'small' | 'large' | 'both'
const BADGES: Badges[] = ['none', 'small', 'large', 'both']
const VARIANTS: NavigationRailVariant[] = ['docked', 'floating']
const ALIGNS: NavigationRailAlign[] = ['top', 'middle']
const COUNTS = ['3', '4', '5', '6'] as const

interface RailOptions {
  expanded: boolean
  variant: NavigationRailVariant
  align: NavigationRailAlign
  count: number
  badges: Badges
  labels: boolean
  menu: boolean
  fab: boolean
}

const badgeAt = (badges: Badges, i: number) => ({
  small: (badges === 'small' || badges === 'both') && i === 0,
  large: (badges === 'large' || badges === 'both') && i === 2,
})

function Rail({
  id,
  options: o,
  active,
  onSelect,
  onToggle,
}: {
  id: string
  options: RailOptions
  active: string
  onSelect?: ((id: string) => void) | undefined
  onToggle?: (() => void) | undefined
}) {
  return (
    <NavigationRail
      id={id}
      aria-label="Main"
      expanded={o.expanded}
      variant={o.variant}
      align={o.align}
      collapsedLabels={o.labels ? 'visible' : 'hidden'}
    >
      {(o.menu || o.fab) && (
        <NavigationRailHeader>
          {o.menu && (
            // El botón de menú lo pone la aplicación: alterna el rail y lo anuncia con aria-expanded
            // (etiqueta fija; el estado lo dice aria-expanded).
            <IconButton label="Navigation" aria-expanded={o.expanded} aria-controls={id} size="md" shape="square" onClick={onToggle}>
              {o.expanded ? <MenuOpenIcon /> : <MenuIcon />}
            </IconButton>
          )}
          {/* El mismo booleano que el rail: contraído, queda un FAB de 56. */}
          {o.fab && (
            <ExtendedFab expanded={o.expanded} color="tertiary-container">
              <EditIcon />
              Write
            </ExtendedFab>
          )}
        </NavigationRailHeader>
      )}
      {DESTINATIONS.slice(0, o.count).map((d, i) => {
        const on = d.id === active
        const { small, large } = badgeAt(o.badges, i)
        return (
          <NavigationRailItem key={d.id} current={on} onClick={onSelect && (() => onSelect(d.id))}>
            <NavigationRailItemIcon>{d.render(on)}</NavigationRailItemIcon>
            <NavigationRailItemLabel>{d.label}</NavigationRailItemLabel>
            {small && <Badge label="New" />}
            {large && <Badge label="12 new results">12</Badge>}
          </NavigationRailItem>
        )
      })}
    </NavigationRail>
  )
}

/** Marco con forma de tableta en horizontal: el rail queda a la izquierda, junto al contenido. */
function Tablet({ children, label, height = 560 }: { children: ReactNode; label?: string | undefined; height?: number }) {
  return (
    <figure className="pg-tablet">
      <div className="pg-tablet-screen" style={{ height }}>
        {children}
        <div className="pg-tablet-content">{label}</div>
      </div>
    </figure>
  )
}

const DEFAULTS: RailOptions = {
  expanded: false,
  variant: 'docked',
  align: 'top',
  count: 4,
  badges: 'both',
  labels: true,
  menu: true,
  fab: true,
}

function generatedCode(o: RailOptions, current: string): string {
  const attrs = [
    'aria-label="Main"',
    o.expanded ? 'expanded' : '',
    o.variant !== 'docked' ? `variant="${o.variant}"` : '',
    o.align !== 'top' ? `align="${o.align}"` : '',
    o.labels ? '' : 'collapsedLabels="hidden"',
  ].filter(Boolean)
  const header =
    o.menu || o.fab
      ? [
          '  <NavigationRailHeader>',
          ...(o.menu ? ['    <IconButton label="Navigation" aria-expanded={expanded} aria-controls="rail" size="md" shape="square">…</IconButton>'] : []),
          ...(o.fab ? ['    <ExtendedFab expanded={expanded} color="tertiary-container"><EditIcon />Write</ExtendedFab>'] : []),
          '  </NavigationRailHeader>',
        ]
      : []
  return [
    `<NavigationRail id="rail" ${attrs.join(' ')}>`,
    ...header,
    ...DESTINATIONS.slice(0, o.count).flatMap((d, i) => {
      const on = d.id === current
      const { small, large } = badgeAt(o.badges, i)
      return [
        `  <NavigationRailItem${on ? ' current' : ''} href="/${d.id}">`,
        `    <NavigationRailItemIcon><${d.icon}${on ? ' filled' : ''} /></NavigationRailItemIcon>`,
        `    <NavigationRailItemLabel>${d.label}</NavigationRailItemLabel>`,
        ...(small ? ['    <Badge label="New" />'] : []),
        ...(large ? ['    <Badge label="12 new results">12</Badge>'] : []),
        '  </NavigationRailItem>',
      ]
    }),
    '</NavigationRail>',
  ].join('\n')
}

function TryIt() {
  const [o, setO] = useState<RailOptions>(DEFAULTS)
  const [active, setActive] = useState('home')
  const set = <K extends keyof RailOptions>(k: K, v: RailOptions[K]) => setO((prev) => ({ ...prev, [k]: v }))
  const visible = DESTINATIONS.slice(0, o.count)
  const current = visible.some((d) => d.id === active) ? active : (visible[0]?.id ?? '')
  return (
    <>
      <Knobs>
        <BoolKnob label="Expanded" value={o.expanded} onChange={(v) => set('expanded', v)} />
        <EnumKnob label="Variant" value={o.variant} options={VARIANTS} onChange={(v) => set('variant', v)} />
        <EnumKnob label="Align" value={o.align} options={ALIGNS} onChange={(v) => set('align', v)} />
        <EnumKnob label="Destinations" value={String(o.count) as (typeof COUNTS)[number]} options={COUNTS} onChange={(v) => set('count', Number(v))} />
        <EnumKnob label="Badges" value={o.badges} options={BADGES} onChange={(v) => set('badges', v)} />
        <BoolKnob label="Collapsed labels" value={o.labels} onChange={(v) => set('labels', v)} />
        <BoolKnob label="Menu button" value={o.menu} onChange={(v) => set('menu', v)} />
        <BoolKnob label="FAB" value={o.fab} onChange={(v) => set('fab', v)} />
      </Knobs>
      <TryItStage code={generatedCode(o, current)}>
        <div style={{ inlineSize: '100%' }}>
          <Tablet label={visible.find((d) => d.id === current)?.label}>
            <Rail id="pg-rail" options={o} active={current} onSelect={setActive} onToggle={() => set('expanded', !o.expanded)} />
          </Tablet>
        </div>
      </TryItStage>
    </>
  )
}

const STATES: [string, RailOptions][] = [
  ['Collapsed, docked', { ...DEFAULTS }],
  ['Collapsed, no labels', { ...DEFAULTS, labels: false }],
  ['Collapsed, middle', { ...DEFAULTS, align: 'middle', badges: 'none' }],
  ['Expanded, docked', { ...DEFAULTS, expanded: true }],
  ['Expanded, floating', { ...DEFAULTS, expanded: true, variant: 'floating' }],
  ['Expanded, middle, no menu', { ...DEFAULTS, expanded: true, align: 'middle', menu: false, badges: 'none' }],
]

function TestBench() {
  return (
    <>
      <h3>States</h3>
      <div className="pg-rail-grid">
        {STATES.map(([title, opts], i) => (
          <div key={title} style={{ minWidth: 0 }}>
            <span className="pg-row-head">{title}</span>
            <Tablet height={opts.align === 'middle' ? 640 : 480}>
              <Rail id={`pg-rail-${i}`} options={opts} active="favorites" />
            </Tablet>
          </div>
        ))}
      </div>
    </>
  )
}

export const navigationRailDoc: ComponentDoc = {
  components: [
    'NavigationRail',
    'NavigationRailHeader',
    'NavigationRailItem',
    'NavigationRailItemIcon',
    'NavigationRailItemLabel',
    'ModalNavigationRail',
    'ModalNavigationRailClose',
  ],
  summary: (
    <p>
      A vertical navigation for medium and large windows, collapsed (96 px) or expanded (220 px), and its modal variant
      that slides in over the content. The app decides which one to render and when it is expanded.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/navigation-rail/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'The collapsed rail in a medium window (600 to 839 px wide); collapsed or expanded from 840 px, depending on how much room the app gives it.',
      'Three to seven top-level destinations next to the content, with the screen\'s main action (a FAB) on top.',
      <>The <code>ModalNavigationRail</code> for more destinations than fit in a bar, or to expand a collapsed rail without moving the content. It replaces the navigation drawer.</>,
    ],
    instead: [
      <><a href="#navigation-bar">NavigationBar</a> in a compact window (under 600 px wide).</>,
      <><a href="#navigation-suite">NavigationSuite</a> to get the bar or the collapsed rail depending on the window, from the same destinations.</>,
      <><a href="#tabs">Tabs</a> to switch between views of the same content.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'NavigationRail',
      required: true,
      note: 'or ModalNavigationRail',
      children: [
        {
          name: 'NavigationRailHeader',
          note: 'menu button and FAB',
          children: [{ name: 'ModalNavigationRailClose', note: 'only in the modal' }],
        },
        {
          name: 'NavigationRailItem',
          required: true,
          note: 'collapsed: 3 to 7',
          children: [
            { name: 'NavigationRailItemIcon', note: 'optional when expanded' },
            { name: 'NavigationRailItemLabel', note: 'or aria-label on the item' },
            { name: 'Badge', note: 'direct child' },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          <code>ModalNavigationRail</code> takes the same parts as the expanded rail (it draws a <code>&lt;nav&gt;</code>{' '}
          inside its <code>&lt;dialog&gt;</code>) and any other content, like a title or group headings.{' '}
          <code>ModalNavigationRailClose</code> outside it throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          The header is filled by the app. A menu button that toggles the rail gets <code>aria-expanded</code> and{' '}
          <code>aria-controls</code> with the rail's <code>id</code>, and a fixed label; the <code>ExtendedFab</code> gets
          the same <code>expanded</code> as the rail.
        </p>
        <p>
          The rail takes its container's height and scrolls if the destinations do not fit; the app places it (in a grid
          or flex next to the content, or with <code>position: sticky</code>). The expanded width follows{' '}
          <code>--mk-navigation-rail-expanded-width</code>, from 220 to 360 px.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'floating', title: 'Expanded, floating', file: ex.Floating! },
    { id: 'hidden-labels', title: 'Hidden labels, centered', file: ex.HiddenLabels! },
    {
      id: 'modal',
      title: 'Modal',
      description: (
        <p>
          A modal dialog from the start edge (the right one in RTL). On open, focus goes to the current destination; on
          close, back to the button that opened it. Choosing a destination asks to close (<code>closeOnSelect</code>,
          on by default), except a click that opens another tab.
        </p>
      ),
      file: ex.Modal!,
    },
  ],
  tryIt: TryIt,
  strings: ['modalNavigationRail'],
  accessibility: {
    keyboard: {
      columns: ['NavigationRail', 'ModalNavigationRail'],
      rows: [
        { keys: ['Tab'], actions: ['Moves through the header and the destinations', 'Same, wrapping around inside the rail'] },
        { keys: ['Enter'], actions: ['Follows a link, or activates a button', 'Same, and asks to close'] },
        { keys: ['Space'], actions: ['Activates a button', 'Same, and asks to close'] },
        { keys: ['Escape'], actions: ['—', 'Asks to close; focus returns to the opener'] },
      ],
    },
    notes: [
      { title: 'Landmark', body: <>The rail is a <code>&lt;nav&gt;</code>; with more than one on the page, name it with <code>aria-label</code>.</> },
      {
        title: 'Modal',
        body: (
          <>
            A <code>&lt;dialog&gt;</code> opened with <code>showModal()</code>: the page behind is inert and does not
            scroll. Named "Navigation rail" by default (<code>label</code>); an empty name warns with{' '}
            <code>MK_SURFACE_UNNAMED</code>.
          </>
        ),
      },
      {
        title: 'Current destination and names',
        body: (
          <>
            <code>current</code> sets <code>aria-current="page"</code>. The name is the label and then the badge's{' '}
            <code>label</code>; with hidden collapsed labels, the label is still the name. The icon is decorative.
          </>
        ),
      },
      {
        title: 'Pointer and touch',
        body: 'The modal follows a horizontal drag towards its edge and closes past half its width or on a fast swipe; a vertical gesture scrolls the list. A click on the scrim asks to close (closeOnScrimClick).',
      },
      { title: 'Reduced motion', body: 'The modal fades instead of sliding.' },
    ],
  },
  diagnostics: ['MK_NAVIGATION_TOO_MANY_DESTINATIONS', 'MK_SURFACE_UNNAMED', 'MK_PART_OUTSIDE_PARENT', 'MK_RENDER_NOT_ELEMENT'],
  decisions: [
    {
      text: 'Destinations limit: collapsed, 3 to 7 in any window; expanded and modal, no limit (they scroll). Above it, a development warning, never hidden destinations.',
      adrs: [29],
    },
    {
      text: <><code>ModalNavigationRail</code> is a separate client component on the shared modal base, so <code>NavigationRail</code> stays universal.</>,
      adrs: [29, 25],
    },
    {
      text: <>The modal is controlled with <code>open</code> and asks to close with <code>onClose(reason)</code> (<code>ModalNavigationRailCloseReason</code>); the app decides.</>,
      adrs: [34],
    },
    { text: <>Destinations are links, buttons or your router's link through <code>render</code>.</>, adrs: [10, 20] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      The Try it rail is <code>#pg-rail</code>; the states below are <code>#pg-rail-0</code> to <code>#pg-rail-5</code>.
    </>
  ),
}

export function NavigationRailPage() {
  return <ComponentPage doc={navigationRailDoc} />
}
