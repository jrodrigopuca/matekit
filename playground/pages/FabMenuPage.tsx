import { useState } from 'react'
import {
  AddIcon,
  BookmarkIcon,
  DeleteIcon,
  EditIcon,
  FabMenu,
  FabMenuContent,
  FabMenuItem,
  FabMenuTrigger,
  ShareIcon,
  StarIcon,
  type FabMenuColor,
  type FabSize,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/fab-menu/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/fab-menu/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const COLORS: FabMenuColor[] = ['primary-container', 'secondary-container', 'tertiary-container']
const SIZES: FabSize[] = ['sm', 'md', 'lg']
const MAILS = ['Ana: Monday meeting', 'Bruno: Trip photos', 'Carla: October invoice', 'Diego: Lunch?', 'Eva: Report draft', 'Facu: Tickets', 'Gabi: Birthday']

function TryIt() {
  const [color, setColor] = useState<FabMenuColor>('primary-container')
  const [size, setSize] = useState<FabSize>('sm')
  const [label, setLabel] = useState('Create')
  const [disabled, setDisabled] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 4))

  const code = [
    color === 'primary-container' ? '<FabMenu>' : `<FabMenu color="${color}">`,
    `  <FabMenuTrigger label="${label}"${size !== 'sm' ? ` size="${size}"` : ''}><AddIcon /></FabMenuTrigger>`,
    '  <FabMenuContent>',
    '    <FabMenuItem><EditIcon />Note</FabMenuItem>',
    '    <FabMenuItem><StarIcon />Favorite</FabMenuItem>',
    `    <FabMenuItem${disabled ? ' disabled' : ''}><ShareIcon />Share</FabMenuItem>`,
    '  </FabMenuContent>',
    '</FabMenu>',
  ].join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="Color" value={color} options={COLORS} onChange={setColor} />
        <EnumKnob label="FAB size" value={size} options={SIZES} onChange={setSize} />
        <TextKnob label="Label" value={label} onChange={setLabel} />
        <BoolKnob label="Disabled item" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {log.join('\n') || 'Events show up here.'}
          </pre>
        }
      >
        <FabMenu color={color} onOpenChange={(open, reason) => note(`onOpenChange(${open}, "${reason}")`)}>
          <FabMenuTrigger label={label} size={size}>
            <AddIcon />
          </FabMenuTrigger>
          <FabMenuContent>
            <FabMenuItem onSelect={() => note('onSelect: Note')}><EditIcon />Note</FabMenuItem>
            <FabMenuItem onSelect={() => note('onSelect: Favorite')}><StarIcon />Favorite</FabMenuItem>
            <FabMenuItem disabled={disabled} onSelect={() => note('onSelect: Share')}><ShareIcon />Share</FabMenuItem>
          </FabMenuContent>
        </FabMenu>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: el FAB en la esquina de un marco (con RTL) y uno por color con un elemento
// deshabilitado; la página vieja no tenía ids del DOM.
function TestBench() {
  const [rtl, setRtl] = useState(false)
  const [last, setLast] = useState('none')
  return (
    <>
      <h3>In the corner of a screen</h3>
      <div className="site-knobs">
        <BoolKnob label="Right to left" value={rtl} onChange={setRtl} />
      </div>
      <p className="site-caption">Last action: {last}</p>
      <div dir={rtl ? 'rtl' : undefined}>
        <figure className="pg-phone pg-fab-phone">
          <div className="pg-phone-screen pg-fab-screen">
            <ul className="pg-fab-list">
              {MAILS.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <FabMenu>
              <FabMenuTrigger label="Create" className="pg-fab-menu-corner">
                <AddIcon />
              </FabMenuTrigger>
              <FabMenuContent>
                <FabMenuItem onSelect={() => setLast('Note')}><EditIcon />Note</FabMenuItem>
                <FabMenuItem onSelect={() => setLast('Favorite')}><StarIcon />Favorite</FabMenuItem>
                <FabMenuItem disabled><ShareIcon />Share</FabMenuItem>
                <FabMenuItem onSelect={() => setLast('Bookmark')}><BookmarkIcon />Bookmark</FabMenuItem>
              </FabMenuContent>
            </FabMenu>
          </div>
        </figure>
      </div>

      <h3>Colors</h3>
      <p className="site-caption">One per color, with a disabled item, and the default name ("More actions").</p>
      <div className="pg-grid" style={{ justifyItems: 'end' }}>
        {COLORS.map((v) => (
          <FabMenu key={v} color={v}>
            <FabMenuTrigger>
              <AddIcon />
            </FabMenuTrigger>
            <FabMenuContent>
              <FabMenuItem><EditIcon />Edit</FabMenuItem>
              <FabMenuItem disabled><DeleteIcon />Delete</FabMenuItem>
            </FabMenuContent>
          </FabMenu>
        ))}
      </div>
    </>
  )
}

export const fabMenuDoc: ComponentDoc = {
  components: ['FabMenu', 'FabMenuTrigger', 'FabMenuContent', 'FabMenuItem'],
  summary: (
    <p>
      A FAB that opens a column of related actions above it. It is the <a href="#menu">Menu</a> with another
      presentation: the FAB morphs into the close button.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/fab-menu/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A primary action with a few variants, like creating a note, a list or an event (up to six: the column does not scroll).',
      'A screen that already has a FAB, when one action is not enough.',
    ],
    instead: [
      <><a href="#fab">FAB</a> when there is a single primary action.</>,
      <><a href="#menu">Menu</a> for a list of actions attached to a button in the content or an app bar.</>,
      <><a href="#split-button">SplitButton</a> for a main action with a menu of alternatives, inline.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'FabMenu',
      required: true,
      note: 'renders no element',
      children: [
        { name: 'FabMenuTrigger', required: true, note: 'the FAB' },
        { name: 'FabMenuContent', required: true, note: 'the column', children: [{ name: 'FabMenuItem', required: true }] },
      ],
    },
    note: (
      <>
        <p>
          <code>FabMenu</code> groups the FAB and the column, and gives both its color. A part outside a{' '}
          <code>FabMenu</code> throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          Items are direct children of <code>FabMenuContent</code>, from the top down to the FAB: the stagger counts
          them. Like <code>Fab</code>, it does not position itself; the app places the <code>FabMenuTrigger</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'colors', title: 'Colors', description: <p>Three color sets, named like the closed FAB.</p>, file: ex.Colors! },
    { id: 'sizes', title: 'Sizes', description: <p>The closed FAB takes the FAB sizes; open, the close button is 56 px at the top end corner of the FAB's place.</p>, file: ex.Sizes! },
    { id: 'controlled', title: 'Controlled', description: <p>The same open state and reasons as <code>Menu</code> (<code>MenuOpenChangeReason</code>).</p>, file: ex.Controlled! },
    {
      id: 'in-a-rail',
      title: 'In a navigation rail',
      description: (
        <p>
          In <code>NavigationRailHeader</code> (or <code>NavigationSuiteHeader</code> while the suite is a rail) the FAB is at
          the top, so the column opens below it, aligned to its start edge, staggered from the FAB down. With the suite's bar,
          put the menu in <code>NavigationSuiteBarFab</code>, at the bottom end corner, where it opens upwards.
        </p>
      ),
      file: ex.InARail!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  strings: ['fabMenu'],
  accessibility: {
    keyboard: {
      columns: ['On the FAB', 'In the menu'],
      rows: [
        { keys: ['Enter', 'Space', '↓'], actions: ['Opens and focuses the first item (the top one)', 'Enter and Space choose the item and close'] },
        { keys: ['↑'], actions: ['Opens and focuses the last item (closest to the FAB)', 'Moves to the previous item, wrapping around'] },
        { keys: ['↓'], actions: ['—', 'Moves to the next item, wrapping around'] },
        { keys: ['Home', 'End'], actions: ['—', 'Jumps to the first or last item'] },
        { keys: ['A–Z'], actions: ['—', 'Focuses the next item starting with the letter'] },
        { keys: ['Escape'], actions: ['—', 'Closes and returns focus to the FAB'] },
        { keys: ['Tab'], actions: ['Moves on', 'Closes and moves on'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'WAI-ARIA APG menu button: the FAB has aria-haspopup="menu", aria-expanded and aria-controls; the column is role="menu" with menuitem items.' },
      { title: 'Name', body: <>The FAB's <code>label</code> names the FAB and the menu. It defaults to "More actions"; prefer one that names the actions ("Create"). It does not change on open: <code>aria-expanded</code> announces the state.</> },
      { title: 'Disabled items', body: 'Announced and focusable with the arrows, but they do not activate (APG), and dimmed.' },
      { title: 'Pointer', body: 'A click on the open FAB, or outside the column, closes it; a click outside keeps focus where it lands.' },
      { title: 'Motion', body: 'The FAB morphs with the spatial spring and the items appear staggered; with reduced motion, there is no clip, only the staggered fade.' },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: <>Built on matekit's <code>Menu</code>: popover, positioning, keyboard and returning focus come from there.</>, adrs: [33, 7] },
    { text: 'The item stagger is the one from Compose, computed during render from the SlowEffects spring; the rest of the motion is CSS.', adrs: [33] },
    { text: <><code>color</code> uses the same values as the <code>Fab</code>, and opening uses <code>open</code>/<code>onOpenChange(open, reason)</code>.</>, adrs: [34] },
    { text: <>In a rail header the column opens below the FAB, aligned to its start edge (Compose's <code>horizontalAlignment = Start</code>).</>, adrs: [33] },
  ],
  testBench: TestBench,
}

export function FabMenuPage() {
  return <ComponentPage doc={fabMenuDoc} />
}
