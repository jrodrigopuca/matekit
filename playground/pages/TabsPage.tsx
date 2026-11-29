import { useEffect, useState, type ReactNode } from 'react'
import {
  Badge,
  BookmarkIcon,
  FavoriteIcon,
  HomeIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  Tab,
  TabLink,
  TabList,
  TabNav,
  TabPanel,
  Tabs,
  TextField,
  TextFieldLabel,
  type TabsActivation,
  type TabsLayout,
  type TabsVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/tabs/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/tabs/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type Content = 'label' | 'icon' | 'both'

const ITEMS: { id: string; label: string; icon: string; Icon: (p: { filled?: boolean }) => ReactNode }[] = [
  { id: 'home', label: 'Home', icon: 'HomeIcon', Icon: HomeIcon },
  { id: 'starred', label: 'Starred', icon: 'StarIcon', Icon: StarIcon },
  { id: 'search', label: 'Search', icon: 'SearchIcon', Icon: SearchIcon },
  { id: 'saved', label: 'Saved', icon: 'BookmarkIcon', Icon: BookmarkIcon },
  { id: 'liked', label: 'Liked', icon: 'FavoriteIcon', Icon: FavoriteIcon },
  { id: 'settings', label: 'Settings', icon: 'SettingsIcon', Icon: SettingsIcon },
]

function tabChildren(item: (typeof ITEMS)[number], content: Content, selected: boolean, badge?: ReactNode) {
  return (
    <>
      {content !== 'label' && <item.Icon filled={selected} />}
      {content !== 'icon' && item.label}
      {badge}
    </>
  )
}

const VARIANTS: TabsVariant[] = ['primary', 'secondary']
const LAYOUTS: TabsLayout[] = ['fixed', 'scrollable']
const CONTENTS: Content[] = ['label', 'icon', 'both']
const ACTIVATIONS: TabsActivation[] = ['automatic', 'manual']
const COUNTS = ['2', '3', '4', '5', '6'] as const

function TryIt() {
  const [variant, setVariant] = useState<TabsVariant>('primary')
  const [layout, setLayout] = useState<TabsLayout>('fixed')
  const [content, setContent] = useState<Content>('both')
  const [activation, setActivation] = useState<TabsActivation>('automatic')
  const [count, setCount] = useState<(typeof COUNTS)[number]>('3')
  const [badges, setBadges] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [value, setValue] = useState('home')
  const [last, setLast] = useState('')

  const items = ITEMS.slice(0, Number(count))
  const current = items.some((i) => i.id === value) ? value : 'home'
  const badgeOf = (i: number) => (badges && i === 0 ? <Badge label="New" /> : badges && i === 2 ? <Badge label="3 new">3</Badge> : undefined)
  const badgeCode = (i: number) => (badges && i === 0 ? '<Badge label="New" />' : badges && i === 2 ? '<Badge label="3 new">3</Badge>' : '')

  const props = [variant !== 'primary' && `variant="${variant}"`, layout !== 'fixed' && `layout="${layout}"`].filter(Boolean).join(' ')
  const code = [
    `<Tabs defaultValue="home"${activation === 'manual' ? ' activation="manual"' : ''}>`,
    `  <TabList${props ? ` ${props}` : ''} aria-label="Sections">`,
    ...items.map(
      (item, i) =>
        `    <Tab value="${item.id}"${disabled && i === 1 ? ' disabled' : ''}${content === 'icon' ? ` aria-label="${item.label}"` : ''}>${content !== 'label' ? `<${item.icon} />` : ''}${content !== 'icon' ? item.label : ''}${badgeCode(i)}</Tab>`,
    ),
    '  </TabList>',
    ...items.map((item) => `  <TabPanel value="${item.id}">…</TabPanel>`),
    '</Tabs>',
  ].join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="Layout" value={layout} options={LAYOUTS} onChange={setLayout} />
        <EnumKnob label="Content" value={content} options={CONTENTS} names={{ label: 'label', icon: 'icon', both: 'icon and label' }} onChange={setContent} />
        <EnumKnob label="Activation" value={activation} options={ACTIVATIONS} onChange={setActivation} />
        <EnumKnob label="Tabs" value={count} options={COUNTS} onChange={setCount} />
        <BoolKnob label="Badges" value={badges} onChange={setBadges} />
        <BoolKnob label="Second tab disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {last || 'onValueChange shows up here.'}
          </pre>
        }
      >
        <div style={{ inlineSize: '100%' }}>
          <Tabs
            value={current}
            activation={activation}
            onValueChange={(v, event) => {
              setValue(v)
              setLast(`onValueChange("${v}", ${event.type})`)
            }}
          >
            <TabList variant={variant} layout={layout} aria-label="Sections">
              {items.map((item, i) => (
                <Tab key={item.id} value={item.id} disabled={disabled && i === 1} {...(content === 'icon' ? { 'aria-label': item.label } : {})}>
                  {tabChildren(item, content, item.id === current, badgeOf(i))}
                </Tab>
              ))}
            </TabList>
            {items.map((item) => (
              <TabPanel key={item.id} value={item.id} unmount={item.id === 'search'} style={{ padding: 16 }}>
                <p style={{ marginBlockEnd: 16 }}>
                  {item.label} panel.{' '}
                  {item.id === 'search' ? 'Unmounted when hidden (unmount).' : 'Stays mounted and hidden: what you type is kept.'}
                </p>
                <TextField>
                  <TextFieldLabel>{item.label} note</TextFieldLabel>
                </TextField>
              </TabPanel>
            ))}
          </Tabs>
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés.

/** Un estilo y un contenido, cada uno con su pestaña elegida. */
function Sample({ variant, content, layout = 'fixed', count = 3 }: { variant: TabsVariant; content: Content; layout?: TabsLayout; count?: number }) {
  const [value, setValue] = useState('home')
  return (
    <Tabs value={value} onValueChange={setValue}>
      <TabList variant={variant} layout={layout} aria-label={`${variant}, ${content}`}>
        {ITEMS.slice(0, count).map((item) => (
          <Tab key={item.id} value={item.id} {...(content === 'icon' ? { 'aria-label': item.label } : {})}>
            {tabChildren(item, content, item.id === value)}
          </Tab>
        ))}
      </TabList>
    </Tabs>
  )
}

const MANY = ['Latest', 'Politics', 'Economy', 'Sports', 'Culture', 'Shows', 'Technology', 'Science', 'Health', 'Travel', 'Opinion', 'Weather']

function ManyTabs({ variant }: { variant: TabsVariant }) {
  const [value, setValue] = useState(MANY[0] ?? '')
  return (
    <Tabs value={value} onValueChange={setValue}>
      <TabList variant={variant} layout="scrollable" aria-label={`Newspaper sections (${variant})`}>
        {MANY.map((m) => (
          <Tab key={m} value={m}>
            {m}
          </Tab>
        ))}
      </TabList>
    </Tabs>
  )
}

// `#tabs?seccion=…`: el parámetro y sus valores de siempre (en español), para capturas y notas.
const SECTIONS = [
  { value: 'perfil', label: 'Profile' },
  { value: 'seguridad', label: 'Security' },
  { value: 'pagos', label: 'Payments' },
  { value: 'notificaciones', label: 'Notifications' },
]
const readSection = () => new URLSearchParams(location.hash.split('?')[1] ?? '').get('seccion') ?? 'perfil'

function TestBench() {
  const [section, setSection] = useState(readSection)
  useEffect(() => {
    const onHash = () => setSection(readSection())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  // La sección es una grilla de pista implícita (auto): con minmax(0, 1fr) las barras fijas se achican
  // al ancho y las desplazables se desplazan dentro, sin ensanchar la página.
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--md-sys-space-300)' }}>
      <h3>Navigation tabs (links)</h3>
      <p className="site-caption">
        A <code>&lt;nav&gt;</code> of links with <code>aria-current="page"</code>: Tab goes through every link. They change the
        URL (<code>#tabs?seccion=…</code>).
      </p>
      {(['primary', 'secondary'] as const).map((v) => (
        <div key={v} style={{ marginBlockEnd: 16 }}>
          <TabNav variant={v} aria-label={`Account (${v})`}>
            {SECTIONS.map((s) => (
              <TabLink key={s.value} href={`#tabs?seccion=${s.value}`} current={section === s.value}>
                {s.label}
              </TabLink>
            ))}
          </TabNav>
        </div>
      ))}

      <h3>Variants and content</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24, maxWidth: 480 }}>
        {(['primary', 'secondary'] as const).flatMap((v) =>
          CONTENTS.map((c) => (
            <div key={`${v}-${c}`}>
              <div className="site-caption">
                {v} · {c === 'both' ? 'icon and label' : `${c} only`}
              </div>
              <Sample variant={v} content={c} />
            </div>
          )),
        )}
      </div>

      <h3>Scrollable with many tabs</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        <ManyTabs variant="primary" />
        <ManyTabs variant="secondary" />
      </div>

      <h3>Fixed in a narrow width</h3>
      <p className="site-caption">
        Six fixed tabs in 320 px: a label that does not fit is cut off with an ellipsis (the accessible name stays complete),
        and the console shows <code>MK_TAB_LABEL_TRUNCATED</code> on purpose.
      </p>
      <div style={{ maxWidth: 320 }}>
        <Sample variant="primary" content="label" count={6} />
      </div>
    </div>
  )
}

export const tabsDoc: ComponentDoc = {
  components: ['Tabs', 'TabList', 'Tab', 'TabLabel', 'TabPanel', 'TabNav', 'TabLink'],
  summary: (
    <p>
      Tabs organize related content at the same level: a list of tabs and one panel per tab, with the WAI-ARIA tabs
      pattern. For tabs that change the page, <code>TabNav</code> and <code>TabLink</code> are links with the same look.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/tabs/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Switching between views of the same subject without leaving the page (details, specs, reviews).',
      <>Sections of an area that are separate pages (account settings): <code>TabNav</code> with links.</>,
      'Subdividing content that already sits under a primary bar (the secondary variant).',
    ],
    instead: [
      <><a href="#navigation-bar">NavigationBar</a> or <a href="#navigation-rail">NavigationRail</a> for the app's top-level destinations.</>,
      <><a href="#button-group">ButtonGroup</a> to choose an option or filter that changes data in place.</>,
      <><a href="#chips">Chips</a> (FilterChip) for filters that can combine.</>,
      <><a href="#list">List</a> with expandable items when the sections should be read one after another.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Tabs',
      required: true,
      note: 'shares the selected value',
      children: [
        {
          name: 'TabList',
          required: true,
          children: [{ name: 'Tab', required: true, note: 'icon, label, Badge', children: [{ name: 'TabLabel', note: 'only for a label that is not plain text' }] }],
        },
        { name: 'TabPanel', required: true, note: 'one per Tab, same value' },
      ],
    },
    note: (
      <>
        <p>
          A <code>Tab</code> and its <code>TabPanel</code> are paired by <code>value</code>; the ids and{' '}
          <code>aria-controls</code> are generated. A part outside its <code>Tabs</code> throws{' '}
          <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          <code>TabNav</code> with <code>TabLink</code>s is a separate tree (a <code>&lt;nav&gt;</code> of links), used without{' '}
          <code>Tabs</code>. <code>TabLink</code> takes <code>href</code> or <code>render</code> (your router's link).
        </p>
      </>
    ),
  },
  examples: [
    { id: 'secondary', title: 'Secondary', description: <p>Inside the content, below a primary bar; the indicator spans the tab.</p>, file: ex.Secondary! },
    {
      id: 'scrollable',
      title: 'Scrollable',
      description: (
        <p>
          For more than four tabs or long labels. With <code>fixed</code> (the default) the tabs share the width and a label
          that does not fit is cut off, with a development warning.
        </p>
      ),
      file: ex.Scrollable!,
    },
    { id: 'icons-and-badges', title: 'Icons, badges and a disabled tab', description: <p>The arrow keys skip a disabled tab.</p>, file: ex.IconsAndBadges! },
    {
      id: 'manual-activation',
      title: 'Manual activation and unmounted panels',
      description: (
        <p>
          By default panels stay mounted and hidden, keeping what was typed; <code>unmount</code> drops a heavy panel while it
          is hidden.
        </p>
      ),
      file: ex.ManualActivation!,
    },
    {
      id: 'findable-panels',
      title: 'Findable panels',
      description: (
        <p>
          With <code>findable</code>, a hidden panel uses <code>hidden="until-found"</code>: the browser's find in page searches
          it, and revealing a match selects its tab through <code>onValueChange</code> with the <code>beforematch</code> event.
          The content has to stay mounted, so it cannot be combined with <code>unmount</code>. Before hydration, it is a plain{' '}
          <code>hidden</code>.
        </p>
      ),
      file: ex.FindablePanels!,
    },
    { id: 'navigation', title: 'Navigation tabs', description: <p>Links instead of tabs: Tab goes through each link and there are no panels.</p>, file: ex.Navigation! },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      columns: ['TabList', 'TabNav'],
      rows: [
        { keys: ['Tab'], actions: ['Enters on the selected tab, then moves to its panel', 'Goes through each link'] },
        { keys: ['←', '→'], actions: ['Previous or next tab, wrapping around (reversed in RTL); selects it with automatic activation', '—'] },
        { keys: ['Home', 'End'], actions: ['First or last tab', '—'] },
        { keys: ['Enter', 'Space'], actions: ['Selects the focused tab (manual activation)', 'Follows the link (Enter)'] },
      ],
    },
    notes: [
      {
        title: 'Pattern',
        body: 'WAI-ARIA APG tabs: role="tablist" with role="tab" buttons (aria-selected, aria-controls) and role="tabpanel" panels named by their tab. A single Tab stop on the list (the selected tab).',
      },
      { title: 'Name', body: <>Name the list with <code>aria-label</code> or <code>aria-labelledby</code>. An icon-only tab needs <code>aria-label</code>; without a name, development builds warn (<code>MK_TAB_UNNAMED</code>). A Badge's <code>label</code> is part of the tab's name.</> },
      { title: 'Panels', body: <>A panel is in the Tab order (<code>tabIndex=0</code>, as APG recommends when it does not start with a focusable element). A <code>required</code> field in a hidden, mounted panel blocks form submission without showing itself: validate per tab or unmount it. A hidden <code>findable</code> panel leaves the Tab order and is <code>aria-hidden</code>, like a hidden one.</> },
      { title: 'Truncated labels', body: <>Fixed tabs cut off a label that does not fit with an ellipsis; the accessible name keeps the full text, and development builds warn with <code>MK_TAB_LABEL_TRUNCATED</code> (the Test bench shows it on purpose).</> },
      { title: 'Links', body: <><code>TabNav</code> is a <code>&lt;nav&gt;</code>: name it with <code>aria-label</code> if the page has more than one. <code>current</code> sets <code>aria-current="page"</code>.</> },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT', 'MK_TAB_UNNAMED', 'MK_TAB_LABEL_TRUNCATED', 'MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'Content tabs follow the APG pattern with state shared by context; links between pages are a separate TabNav, not tabs.', adrs: [23] },
    { text: 'Panels stay mounted and hidden by default (unmount is opt-in); the indicator animates per tab.', adrs: [23] },
    { text: <><code>findable</code> panels use <code>hidden="until-found"</code> so find in page reaches them, and select their tab on <code>beforematch</code>.</>, adrs: [23] },
    { text: 'The roving focus (one Tab stop, arrows inside) is shared with ChipGroup and Toolbar.', adrs: [23, 27] },
    { text: <><code>variant</code> is the placement (primary, secondary); <code>current</code> marks the current link; <code>onValueChange</code> receives the event.</>, adrs: [34] },
    { text: <><code>TabLink</code> renders your router's link with <code>render</code>.</>, adrs: [10, 20] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      The navigation tabs read <code>#tabs?seccion=perfil</code> (also <code>seguridad</code>, <code>pagos</code> and{' '}
      <code>notificaciones</code>). The narrow fixed bar warns <code>MK_TAB_LABEL_TRUNCATED</code> in the console on purpose.
    </>
  ),
}

export function TabsPage() {
  return <ComponentPage doc={tabsDoc} />
}
