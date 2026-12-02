import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  AddIcon,
  BookmarkIcon,
  Button,
  DeleteIcon,
  DownloadIcon,
  EditIcon,
  Fab,
  FavoriteIcon,
  HomeIcon,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  MoreVertIcon,
  SearchIcon,
  SettingsIcon,
  ShareIcon,
  StarIcon,
  Toolbar,
  ToolbarLayout,
  Tooltip,
  type ToolbarColor,
  type ToolbarScrollBehavior,
  type ToolbarSide,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/toolbar/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/toolbar/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type Kind = 'floating' | 'vertical' | 'docked'

function LongContent() {
  return (
    <div style={{ padding: 'var(--md-sys-space-200)', display: 'grid', gap: 'var(--md-sys-space-200)' }}>
      {Array.from({ length: 24 }, (_, i) => (
        <p key={i} style={{ margin: 0 }}>
          {i + 1}. Sample paragraph to scroll the content. With exit-always, the toolbar leaves when scrolling down and
          comes back as soon as you scroll up, or when focus enters it with Tab.
        </p>
      ))}
    </div>
  )
}

const frame: CSSProperties = {
  height: 480,
  maxWidth: 412,
  overflow: 'auto',
  border: '1px solid var(--md-sys-color-outline-variant)',
  borderRadius: 16,
  background: 'var(--md-sys-color-surface)',
  color: 'var(--md-sys-color-on-surface)',
}

/** Un icon button con su tooltip (el nombre visible para quien usa el puntero). */
function Action({ label, children, ...rest }: { label: string; children: ReactNode; selected?: boolean; onClick?: () => void; 'aria-disabled'?: boolean }) {
  return (
    <Tooltip>
      <IconButton label={label} {...rest}>
        {children}
      </IconButton>
    </Tooltip>
  )
}

/** Menú de más acciones: lo que no entra en la barra. */
function More() {
  return (
    <Menu>
      <MenuTrigger>
        <IconButton label="More actions">
          <MoreVertIcon />
        </IconButton>
      </MenuTrigger>
      <MenuContent>
        <MenuItem>Download</MenuItem>
        <MenuItem>Settings</MenuItem>
      </MenuContent>
    </Menu>
  )
}

function TryIt() {
  const [kind, setKind] = useState<Kind>('floating')
  const [color, setColor] = useState<ToolbarColor>('standard')
  const [behavior, setBehavior] = useState<ToolbarScrollBehavior>('exit-always')
  const [side, setSide] = useState<ToolbarSide>('end')
  const [fab, setFab] = useState(false)
  const [expanded, setExpanded] = useState(true)
  const [disabled, setDisabled] = useState(true)
  const [rtl, setRtl] = useState(false)
  const [favorite, setFavorite] = useState(true)
  const [lastChange, setLastChange] = useState('')

  const shape =
    kind === 'docked'
      ? ({ variant: 'docked' } as const)
      : kind === 'vertical'
        ? ({ variant: 'floating', orientation: 'vertical', side } as const)
        : ({ variant: 'floating', orientation: 'horizontal' } as const)
  const withFab = fab && kind !== 'docked'
  const bar = (
    <Toolbar key={`${kind}-${behavior}-${fab}-${side}`} label="Note actions" color={color} scrollBehavior={behavior} {...shape}>
      <Action label="Edit"><EditIcon /></Action>
      <Action label="Favorite" selected={favorite} onClick={() => setFavorite(!favorite)}><StarIcon filled={favorite} /></Action>
      <Action label="Share"><ShareIcon /></Action>
      <Action label="Delete" aria-disabled={disabled}><DeleteIcon /></Action>
      <More />
    </Toolbar>
  )
  const toolbar = withFab ? (
    <ToolbarLayout
      key={`layout-${kind}-${behavior}-${side}`}
      expanded={expanded}
      onExpandedChange={(next, reason) => {
        setExpanded(next)
        setLastChange(`onExpandedChange(${next}, "${reason}")`)
      }}
    >
      {bar}
      <Fab label="New note" color={color === 'vibrant' ? 'tertiary-container' : 'secondary-container'}>
        <AddIcon />
      </Fab>
    </ToolbarLayout>
  ) : (
    bar
  )

  const props = [
    kind === 'docked' && 'variant="docked"',
    kind === 'vertical' && 'orientation="vertical"',
    kind === 'vertical' && side !== 'end' && `side="${side}"`,
    color !== 'standard' && `color="${color}"`,
    behavior !== 'none' && `scrollBehavior="${behavior}"`,
  ].filter(Boolean)
  const tag = `<Toolbar label="Note actions"${props.length ? ' ' + props.join(' ') : ''}>…</Toolbar>`
  const code = withFab
    ? `<ToolbarLayout expanded={expanded} onExpandedChange={setExpanded}>\n  ${tag}\n  <Fab label="New note"><AddIcon /></Fab>\n</ToolbarLayout>`
    : tag

  return (
    <>
      <Knobs>
        <EnumKnob<Kind> label="Type" value={kind} options={['floating', 'vertical', 'docked']} names={{ floating: 'floating', vertical: 'floating vertical', docked: 'docked' }} onChange={setKind} />
        <EnumKnob label="Color" value={color} options={['standard', 'vibrant'] as const} onChange={setColor} />
        <EnumKnob label="On scroll" value={behavior} options={['none', 'exit-always', 'collapse'] as const} onChange={setBehavior} />
        {kind === 'vertical' && <EnumKnob label="Side" value={side} options={['end', 'start'] as const} onChange={setSide} />}
        {kind !== 'docked' && <BoolKnob label="FAB next to it" value={fab} onChange={setFab} />}
        {withFab && <BoolKnob label="Expanded" value={expanded} onChange={setExpanded} />}
        <BoolKnob label="Delete disabled (aria-disabled)" value={disabled} onChange={setDisabled} />
        <BoolKnob label="Right to left" value={rtl} onChange={setRtl} />
      </Knobs>
      <TryItStage
        code={code}
        log={withFab ? <p className="site-caption" aria-live="polite">Last request: {lastChange || 'none'}</p> : undefined}
      >
        <div style={{ ...frame, width: '100%' }} dir={rtl ? 'rtl' : undefined}>
          {kind === 'vertical' && toolbar}
          <LongContent />
          {kind !== 'vertical' && toolbar}
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés (la página vieja no tenía ids del DOM).
function TestBench() {
  const [view, setView] = useState<'grid' | 'list'>('grid')
  return (
    <>
      <h3>Vertical in a 400 px pane</h3>
      <p className="site-caption">The toolbar is no taller than the visible pane (minus 24 above and below) and scrolls inside.</p>
      <div style={{ ...frame, height: 400 }}>
        <Toolbar label="Pane tools" orientation="vertical" side="start">
          {[HomeIcon, SearchIcon, StarIcon, EditIcon, ShareIcon, BookmarkIcon, DownloadIcon, SettingsIcon, FavoriteIcon, DeleteIcon].map((I, i) => (
            <Action key={i} label={`Tool ${i + 1}`}><I /></Action>
          ))}
        </Toolbar>
        <LongContent />
      </div>

      <h3>Colors and states (not scrolling)</h3>
      <div style={{ display: 'grid', gap: 'var(--md-sys-space-200)', justifyItems: 'start', maxWidth: 600 }}>
        {(['standard', 'vibrant'] as const).map((c) => (
          <Toolbar key={c} label={`Formatting ${c}`} color={c} style={{ position: 'static' }}>
            <Action label="Home"><HomeIcon /></Action>
            <Action label="Favorite" selected><FavoriteIcon filled /></Action>
            <Action label="Save" selected={false}><BookmarkIcon /></Action>
            <Action label="Download" aria-disabled><DownloadIcon /></Action>
            <Button selected={view === 'grid'} onClick={() => setView('grid')}>Grid</Button>
            <Button selected={view === 'list'} onClick={() => setView('list')}>List</Button>
          </Toolbar>
        ))}
        {(['standard', 'vibrant'] as const).map((c) => (
          <Toolbar key={`d-${c}`} label={`Navigation ${c}`} variant="docked" color={c} style={{ position: 'static' }}>
            <Action label="Home"><HomeIcon /></Action>
            <Action label="Search"><SearchIcon /></Action>
            <Action label="Favorites" selected><StarIcon filled /></Action>
            <Action label="Settings"><SettingsIcon /></Action>
            <More />
          </Toolbar>
        ))}
      </div>
    </>
  )
}

export const toolbarDoc: ComponentDoc = {
  components: ['Toolbar', 'ToolbarLayout', 'ToolbarDock'],
  summary: (
    <p>
      A bar of actions for the current screen or selection, with a single Tab stop and arrow keys. Floating (horizontal or
      vertical) or docked at the bottom, and optionally with a FAB.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/toolbars/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Contextual actions for what is on screen, like editing a note or a photo.',
      'A docked bar at the bottom of the screen (it replaces the bottom app bar).',
      'A floating bar with a FAB for the main action, which can collapse into the FAB on scroll.',
    ],
    instead: [
      <><a href="#navigation-bar">NavigationBar</a> to move between the top-level destinations of an app.</>,
      <><a href="#top-app-bar">TopAppBar</a> for the screen title and its few actions at the top.</>,
      <><a href="#button-group">ButtonGroup</a> for a set of related options inside the content.</>,
      <><a href="#menu">Menu</a> for actions that don't need to stay visible.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'ToolbarLayout',
      note: 'only with a FAB',
      children: [
        { name: 'Toolbar', required: true, note: 'IconButton, Button, Menu, Tooltip…' },
        { name: 'Fab', note: 'size sm' },
      ],
    },
    note: (
      <>
        <p>
          The toolbar has no buttons of its own: its children are the components you already use, and it gives them its
          colors. It needs a name: <code>label</code>, <code>aria-label</code> or <code>aria-labelledby</code>.
        </p>
        <p>
          It goes last in the scrolling container (the window or a pane); the vertical one goes first.{' '}
          <code>ToolbarLayout</code> goes in the same place. Only the floating toolbar has a companion FAB and a vertical
          orientation.
        </p>
        <p>
          Content right above a docked toolbar (suggested replies, a "New messages" button) goes with it in{' '}
          <code>ToolbarDock</code>, last in the scrolling container: the dock sticks to the bottom instead of the toolbar,
          and the content above stays out of the toolbar's roving focus.
        </p>
        <p>
          Safe areas (<code>viewport-fit=cover</code>): the docked toolbar adds the device's bottom inset, and the floating
          one keeps 16 px above it. Over the bar of a <a href="#navigation-suite">NavigationSuite</a> neither adds it (the
          bar already does, as in Compose), and beside the rail the start inset belongs to the rail. Inside a{' '}
          <code>&lt;dialog&gt;</code> or a popover they add it again.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'toggles-and-more',
      title: 'Toggles and a menu of more actions',
      description: <p>Selected icon buttons and buttons inside the toolbar stay round. Keep up to five actions and move the rest into a menu.</p>,
      file: ex.TogglesAndMore!,
    },
    {
      id: 'with-a-text-field',
      title: 'With a text field',
      description: (
        <p>
          A text field keeps its own Tab stop and its arrow keys, and splits the toolbar into runs: the buttons on each
          side of it get one Tab stop each, so every run of a composer is reachable with Tab. Disabled buttons are
          skipped. In a horizontal toolbar the field takes the free space of the row, with no styles of your own. A{' '}
          <a href="#split-button/in-a-toolbar">SplitButton</a> is two buttons of one run: Tab reaches Send, and → from
          Send reaches "More send options".
        </p>
      ),
      file: ex.WithATextField!,
      stage: 'start',
    },
    {
      id: 'with-content-above',
      title: 'With content above (ToolbarDock)',
      description: (
        <p>
          <code>ToolbarDock</code> keeps suggested replies, or a "New messages" button, right above a docked toolbar while
          the pane scrolls. With <code>scrollBehavior="exit-always"</code> on the toolbar, the whole dock hides.
        </p>
      ),
      file: ex.WithContentAbove!,
      stage: 'start',
    },
    { id: 'docked-hide-on-scroll', title: 'Docked, hiding on scroll', file: ex.DockedHideOnScroll!, stage: 'start' },
    {
      id: 'with-a-fab',
      title: 'With a FAB',
      description: (
        <p>
          When collapsed, keyboard focus reaching the FAB expands the toolbar again; controlled, that is the request{' '}
          <code>onExpandedChange(true, 'focus')</code>.
        </p>
      ),
      file: ex.WithAFab!,
      stage: 'start',
    },
    { id: 'vertical', title: 'Vertical', file: ex.Vertical!, stage: 'start' },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Enters the toolbar once (on the first button, then on the last one focused); the next Tab leaves it. A text field inside is its own stop and splits the buttons into runs with one stop each. The FAB of a ToolbarLayout is its own stop.'] },
        { keys: ['→', '←'], actions: ['Horizontal: next and previous button, wrapping around (reversed in right to left), skipping text fields. In a text field they move the caret.'] },
        { keys: ['↓', '↑'], actions: ['Vertical: next and previous button, wrapping around.'] },
        { keys: ['Home', 'End'], actions: ['First or last button.'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'WAI-ARIA APG toolbar: a <div role="toolbar"> with aria-orientation and a required name.' },
      { title: 'Disabled buttons', body: <><code>disabled</code> skips a button; <code>aria-disabled</code> keeps it as a stop so it can be discovered (as APG recommends) and its clicks do nothing.</> },
      {
        title: 'Text fields and menus',
        body: 'A text field inside (or a Select, a slider: anything that uses the arrow keys) is not a roving stop: it keeps its own Tab and arrows. It splits the toolbar into runs, and the buttons before and after it get one Tab stop each (APG allows a single such control, last; a chat composer has buttons on both sides). Buttons inside the field, like a clear button in TextFieldTrailing, belong to the field. The items of a menu inside are not stops either; its trigger is.',
      },
      { title: 'Hidden on scroll', body: 'With exit-always, focus entering the toolbar brings it back. A collapsed toolbar in a ToolbarLayout is inert: out of reach and not read.' },
      { title: 'Motion', body: 'Settling after a partial scroll uses the FastSpatial spring; with reduced motion, there is no transition.' },
    ],
  },
  diagnostics: ['MK_TOOLBAR_EXPAND_IGNORED'],
  decisions: [
    { text: 'role="toolbar" with the roving focus shared with ChipGroup and Tabs; the children are regular IconButtons, Buttons and Menus.', adrs: [27, 23] },
    { text: 'The toolbar colors its children through their public CSS variables (--mk-icon-button-*, --mk-button-*).', adrs: [27] },
    { text: <>Sticky in its scrolling container; hiding on scroll moves the sticky inset, so it never makes the content scroll further.</>, adrs: [27, 24] },
    { text: <>A FAB only through <code>ToolbarLayout</code>, and only with the floating toolbar, as in the kit and Compose.</>, adrs: [27] },
    { text: <>Content above a docked toolbar through <code>ToolbarDock</code>, the sticky container (like the content of Compose's <code>bottomBar</code> slot); no bottom safe area over a NavigationSuite bar.</>, adrs: [27, 45] },
  ],
  testBench: TestBench,
}

export function ToolbarPage() {
  return <ComponentPage doc={toolbarDoc} />
}
