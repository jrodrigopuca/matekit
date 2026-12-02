import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowBackIcon,
  BookmarkIcon,
  DeleteIcon,
  IconButton,
  Menu,
  MenuContent,
  MenuIcon,
  MenuItem,
  MenuTrigger,
  MoreVertIcon,
  SearchIcon,
  ShareIcon,
  Tooltip,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
  type TopAppBarScrollBehavior,
  type TopAppBarSize,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/top-app-bar/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/top-app-bar/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const TITLES = {
  short: 'Inbox',
  long: 'Summary of the notes from the summer trip through Patagonia',
} as const
type TitleLength = keyof typeof TITLES

const ALL_ACTIONS = [
  { label: 'Search', icon: <SearchIcon />, name: 'SearchIcon' },
  { label: 'Save', icon: <BookmarkIcon />, name: 'BookmarkIcon' },
  { label: 'Share', icon: <ShareIcon />, name: 'ShareIcon' },
  { label: 'Delete', icon: <DeleteIcon />, name: 'DeleteIcon' },
]

/** Acciones con tooltip; con `more`, las que no entran van a un menú de más opciones. */
function Actions({ count, more = true }: { count: number; more?: boolean }) {
  const shown = ALL_ACTIONS.slice(0, count)
  const rest = ALL_ACTIONS.slice(count)
  return (
    <TopAppBarActions>
      {shown.map((a) => (
        <Tooltip key={a.label}>
          <IconButton label={a.label}>{a.icon}</IconButton>
        </Tooltip>
      ))}
      {more && (
        <Menu>
          <MenuTrigger>
            <IconButton label="More options">
              <MoreVertIcon />
            </IconButton>
          </MenuTrigger>
          <MenuContent>
            {rest.map((a) => (
              <MenuItem key={a.label}>{a.label}</MenuItem>
            ))}
            <MenuItem>Settings</MenuItem>
          </MenuContent>
        </Menu>
      )}
    </TopAppBarActions>
  )
}

function LongContent() {
  return (
    <div style={{ padding: 'var(--md-sys-space-200)', display: 'grid', gap: 'var(--md-sys-space-200)' }}>
      {Array.from({ length: 24 }, (_, i) => (
        <p key={i} style={{ margin: 0 }}>
          {i + 1}. Sample paragraph to scroll the content under the bar. The bar changes color when there is content under
          it and, depending on the behavior, collapses or hides.
        </p>
      ))}
    </div>
  )
}

// El contenedor que se desplaza: la barra va primera adentro (sticky y la línea de tiempo se atan a él).
const frame: CSSProperties = {
  height: 480,
  inlineSize: 'min(100%, 412px)',
  overflow: 'auto',
  border: '1px solid var(--md-sys-color-outline-variant)',
  borderRadius: 16,
  background: 'var(--md-sys-color-surface)',
  color: 'var(--md-sys-color-on-surface)',
}

const SIZES: TopAppBarSize[] = ['sm', 'md', 'lg']
type Behavior = TopAppBarScrollBehavior | 'default'
const BEHAVIORS: Behavior[] = ['default', 'pinned', 'enter-always', 'exit-until-collapsed', 'none']
const LENGTHS: TitleLength[] = ['short', 'long']
const COUNTS = ['0', '1', '2', '3'] as const

function TryIt() {
  const [size, setSize] = useState<TopAppBarSize>('md')
  const [behavior, setBehavior] = useState<Behavior>('default')
  const [centered, setCentered] = useState(false)
  const [subtitle, setSubtitle] = useState(true)
  const [leading, setLeading] = useState(true)
  const [title, setTitle] = useState<TitleLength>('short')
  const [count, setCount] = useState<(typeof COUNTS)[number]>('2')
  const n = Number(count)

  const attrs = [size !== 'sm' && `size="${size}"`, centered && 'centered', behavior !== 'default' && `scrollBehavior="${behavior}"`].filter(Boolean)
  const code = [
    '<main style={{ overflow: "auto" }}>',
    `  <TopAppBar${attrs.length ? ` ${attrs.join(' ')}` : ''}>`,
    ...(leading ? ['    <TopAppBarLeading><IconButton label="Back"><ArrowBackIcon /></IconButton></TopAppBarLeading>'] : []),
    `    <TopAppBarTitle>${TITLES[title]}</TopAppBarTitle>`,
    ...(subtitle ? ['    <TopAppBarSubtitle>3 unread · updated 5 minutes ago</TopAppBarSubtitle>'] : []),
    '    <TopAppBarActions>',
    ...ALL_ACTIONS.slice(0, n).map((a) => `      <IconButton label="${a.label}"><${a.name} /></IconButton>`),
    '      <Menu>…more options…</Menu>',
    '    </TopAppBarActions>',
    '  </TopAppBar>',
    '  …content…',
    '</main>',
  ].join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="Size" value={size} options={SIZES} onChange={setSize} />
        <EnumKnob label="Scroll behavior" value={behavior} options={BEHAVIORS} names={{ default: 'default for the size' }} onChange={setBehavior} />
        <EnumKnob label="Title" value={title} options={LENGTHS} onChange={setTitle} />
        <EnumKnob label="Visible actions" value={count} options={COUNTS} onChange={setCount} />
        <BoolKnob label="Centered" value={centered} onChange={setCentered} />
        <BoolKnob label="Subtitle" value={subtitle} onChange={setSubtitle} />
        <BoolKnob label="Navigation icon" value={leading} onChange={setLeading} />
      </Knobs>
      <TryItStage code={code}>
        <div style={frame}>
          {/* key: cambiar el tamaño o el comportamiento arma otra barra (la línea de tiempo empieza de cero). */}
          <TopAppBar key={`${size}-${behavior}`} size={size} centered={centered} {...(behavior === 'default' ? {} : { scrollBehavior: behavior })}>
            {leading && (
              <TopAppBarLeading>
                <IconButton label="Back">
                  <ArrowBackIcon />
                </IconButton>
              </TopAppBarLeading>
            )}
            <TopAppBarTitle level={3}>{TITLES[title]}</TopAppBarTitle>
            {subtitle && <TopAppBarSubtitle>3 unread · updated 5 minutes ago</TopAppBarSubtitle>}
            <Actions count={n} />
          </TopAppBar>
          <LongContent />
        </div>
      </TryItStage>
    </>
  )
}

function Matrix({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--md-sys-space-200)', maxWidth: 600 }}>{children}</div>
}

function TestBench() {
  return (
    <>
      <h3>Sizes (not scrolling)</h3>
      <Matrix>
        {(['sm', 'md', 'lg'] as const).flatMap((s) => [
          <TopAppBar key={s} size={s} scrollBehavior="none">
            <TopAppBarLeading>
              <IconButton label="Menu">
                <MenuIcon />
              </IconButton>
            </TopAppBarLeading>
            <TopAppBarTitle level={4}>{s === 'sm' ? 'Small' : s === 'md' ? 'Medium' : 'Large'}</TopAppBarTitle>
            <Actions count={1} />
          </TopAppBar>,
          <TopAppBar key={`${s}-sub`} size={s} scrollBehavior="none" centered>
            <TopAppBarLeading>
              <IconButton label="Back">
                <ArrowBackIcon />
              </IconButton>
            </TopAppBarLeading>
            <TopAppBarTitle level={4}>Centered</TopAppBarTitle>
            <TopAppBarSubtitle>With subtitle</TopAppBarSubtitle>
            <Actions count={1} more={false} />
          </TopAppBar>,
        ])}
        <TopAppBar scrollBehavior="none">
          <TopAppBarLeading>
            <IconButton label="Menu">
              <MenuIcon />
            </IconButton>
          </TopAppBarLeading>
          <TopAppBarTitle level={4}>
            <svg viewBox="0 0 120 40" role="img" aria-label="Sample logo">
              <rect width="120" height="40" rx="20" fill="var(--md-sys-color-primary)" />
              <text x="60" y="26" textAnchor="middle" fontSize="16" fill="var(--md-sys-color-on-primary)">
                matekit
              </text>
            </svg>
          </TopAppBarTitle>
          <Actions count={1} more={false} />
        </TopAppBar>
      </Matrix>
      <p className="site-caption">
        The last one is the small bar with an image: the 40-high logo inside the title. The title's place also takes other
        children (a SearchBar, see <a href="#search">Search</a>).
      </p>

      <h3>Long titles while scrolling</h3>
      <p className="site-caption">
        In the small one the long title is cut off with an ellipsis; in the medium and large ones it wraps and the bar grows.
        Switch the global direction to RTL in Appearance to check the mirrored layout.
      </p>
      <div style={{ display: 'grid', gap: 'var(--md-sys-space-300)', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))' }}>
        {(['sm', 'md', 'lg'] as const).map((s) => (
          <div key={s} style={{ ...frame, height: 320 }}>
            <TopAppBar size={s}>
              <TopAppBarLeading>
                <IconButton label="Back">
                  <ArrowBackIcon />
                </IconButton>
              </TopAppBarLeading>
              <TopAppBarTitle level={4}>{TITLES.long}</TopAppBarTitle>
              <TopAppBarSubtitle>3 unread · updated 5 minutes ago</TopAppBarSubtitle>
              <Actions count={2} />
            </TopAppBar>
            <LongContent />
          </div>
        ))}
      </div>
    </>
  )
}

export const topAppBarDoc: ComponentDoc = {
  components: ['TopAppBar', 'TopAppBarLeading', 'TopAppBarTitle', 'TopAppBarSubtitle', 'TopAppBarActions'],
  summary: (
    <p>
      The bar at the top of a screen: title, optional subtitle, navigation icon and actions. It sticks to the top of the
      element that scrolls and changes color, collapses or hides as the content scrolls, with no wiring.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/app-bars/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'The title of a screen or pane, with back or menu navigation at the start.',
      'The two or three most used actions of the screen, with the rest in a more-options menu.',
      <>A search field in the title's place (<a href="#search">Search</a> as a direct child).</>,
    ],
    instead: [
      <><a href="#toolbar">Toolbar</a> for actions at the bottom or floating over the content.</>,
      <><a href="#tabs">Tabs</a> below the bar to switch views of the same content.</>,
      <><a href="#navigation-bar">NavigationBar</a> or <a href="#navigation-rail">NavigationRail</a> for the app's destinations.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'TopAppBar',
      required: true,
      note: 'first child of the scroller',
      children: [
        { name: 'TopAppBarLeading', note: 'back or menu IconButton' },
        { name: 'TopAppBarTitle', required: true, note: 'text or an image' },
        { name: 'TopAppBarSubtitle' },
        { name: 'TopAppBarActions', note: 'IconButtons, a Menu' },
      ],
    },
    note: (
      <>
        <p>
          The bar goes as the <strong>first child of the element that scrolls</strong>: the window (in the{' '}
          <code>&lt;body&gt;</code> or a <code>&lt;main&gt;</code> that doesn't scroll) or an element with{' '}
          <code>overflow: auto</code>, such as a pane. No element with an <code>overflow</code> other than{' '}
          <code>visible</code> can sit between the bar and that container: <code>position: sticky</code> and the scroll
          timeline would attach to that one. That is why every example here has its own scrolling box.
        </p>
        <p>
          In the medium and large bars, the title and subtitle are repeated in a copy for the collapsed bar, hidden from
          accessibility: don't put an <code>id</code> in their children. <code>render</code> replaces the{' '}
          <code>&lt;header&gt;</code>; something that is not a single element throws <code>MK_RENDER_NOT_ELEMENT</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'medium-collapses', title: 'Medium with subtitle', description: <p>136 high with a subtitle; scroll to see it collapse to the small height.</p>, file: ex.MediumCollapses! },
    { id: 'enter-always', title: 'Enter always', description: <p>Needs JavaScript for the scroll direction (a small client part); the rest is CSS.</p>, file: ex.LargeEnterAlways! },
    { id: 'centered', title: 'Centered, not scrolling', file: ex.Centered! },
    { id: 'actions-and-menu', title: 'Actions and a more-options menu', file: ex.ActionsAndMenu! },
    {
      id: 'content-under-the-bar',
      title: 'Content under the bar',
      description: (
        <p>
          The bar publishes <code>--mk-top-app-bar-collapsed-height</code> on its parent: what it keeps covering once the
          content scrolls (64 px for a small pinned bar and for a medium or large one that collapses, 0 px for one that
          leaves). A sibling after the bar with <code>position: sticky</code> at that inset stays right under it, like this
          reading progress.
        </p>
      ),
      file: ex.ContentUnderTheBar!,
    },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'Region', body: <>It is a <code>&lt;header&gt;</code>: directly in the <code>&lt;body&gt;</code> it is the page's banner landmark; inside <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code> or a section, it is just that part's header.</> },
      { title: 'Title', body: <><code>TopAppBarTitle</code> is a heading, level 1 by default (the bar usually carries the page title); set <code>level</code> to fit the outline. The small bar cuts a long title off with an ellipsis, and the heading keeps the full text. The collapsed copy is <code>aria-hidden</code> and <code>inert</code>, so the title is read once.</> },
      { title: 'Actions', body: <>Icon buttons need <code>label</code>; add a <code>Tooltip</code> so pointer users see the name. Focus order follows the DOM: navigation, title, actions.</> },
      { title: 'Hidden bar', body: <>With <code>enter-always</code>, focus moving into the hidden bar (Tab) brings it back.</> },
      { title: 'Motion', body: 'Color and collapse are tied to the scroll position, not timed animations, so they follow the user’s scrolling.' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'Universal: position: sticky in its scrolling container, with color and collapse as scroll-driven animations on scroll(nearest), and a small isolated client part for the real height, the fallback and enter-always.', adrs: [24] },
    { text: 'The medium and large titles cross-fade with a hidden copy, as in Compose.', adrs: [24] },
    { text: <>What the collapsed bar covers is published on its parent (<code>--mk-top-app-bar-collapsed-height</code>), where its siblings inherit it, not on <code>:root</code>.</>, adrs: [24] },
    { text: <>The root is a <code>&lt;header&gt;</code> or your element through <code>render</code>, like Stack and Group.</>, adrs: [17] },
    { text: 'Built from parts with flat names.', adrs: [2] },
  ],
  testBench: TestBench,
}

export function TopAppBarPage() {
  return <ComponentPage doc={topAppBarDoc} />
}
