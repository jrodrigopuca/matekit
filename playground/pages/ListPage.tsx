import { useState, type ReactNode } from 'react'
import {
  BookmarkIcon,
  Checkbox,
  ChevronRightIcon,
  HomeIcon,
  IconButton,
  InfoIcon,
  List,
  ListItem,
  ListItemAction,
  ListItemDetails,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSummary,
  ListItemSupporting,
  ListItemTrailing,
  MoreVertIcon,
  RadioButton,
  SettingsIcon,
  StarIcon,
  Switch,
  type ListItemAlign,
  type ListVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/list/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/list/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

// Imágenes sin archivos: degradados con los tokens de color, que siguen al tema y a la paleta.
const fill = {
  background:
    'radial-gradient(circle at 70% 30%, var(--md-sys-color-tertiary-container), transparent 50%), ' +
    'linear-gradient(160deg, var(--md-sys-color-primary-container), var(--md-sys-color-secondary))',
} as const
const Picture = () => <div style={{ width: '100%', height: '100%', ...fill }} />

const LONG = 'A much longer headline, with averyveryverylongwordwithoutspacesthathastobreak'
const SUPPORTING = 'Supporting text that can take several lines; it is truncated to two with an ellipsis so the list does not grow without limit.'

/** Un recuadro con fondo de panel y ancho fijo, para ver la lista como vive en una aplicación. */
function Panel({ width, title, children }: { width: number | string; title?: string; children: ReactNode }) {
  return (
    <div style={{ width: typeof width === 'number' ? `min(100%, ${width}px)` : width }}>
      {title && <p className="site-caption" style={{ margin: '0 0 8px' }}>{title}</p>}
      <div style={{ background: 'var(--md-sys-color-surface-container)', borderRadius: 16, padding: 8 }}>{children}</div>
    </div>
  )
}

const VARIANTS: ListVariant[] = ['standard', 'segmented']
const ALIGNS: ListItemAlign[] = ['middle', 'top']
const WIDTHS = ['200', '360', '800'] as const
type Width = (typeof WIDTHS)[number]

function TryIt() {
  const [variant, setVariant] = useState<ListVariant>('standard')
  const [dividers, setDividers] = useState(false)
  const [align, setAlign] = useState<ListItemAlign>('middle')
  const [width, setWidth] = useState<Width>('360')
  const [long, setLong] = useState(false)
  const [current, setCurrent] = useState('inbox')
  // dividers solo existe en la estándar (los tipos lo rechazan en la segmentada).
  const listProps = variant === 'segmented' ? ({ variant: 'segmented' } as const) : ({ variant: 'standard', dividers } as const)
  const attrs = [variant === 'segmented' ? ' variant="segmented"' : '', variant === 'standard' && dividers ? ' dividers' : ''].join('')
  const item = align === 'top' ? '<ListItem align="top">' : '<ListItem>'
  const code = [
    `<List${attrs} aria-label="Folders">`,
    `  ${item}`,
    '    <ListItemLeading><HomeIcon /></ListItemLeading>',
    '    <ListItemHeadline><ListItemAction href="/inbox" current>Inbox</ListItemAction></ListItemHeadline>',
    ...(long ? ['    <ListItemSupporting>…</ListItemSupporting>'] : []),
    '    <ListItemTrailing>24</ListItemTrailing>',
    '  </ListItem>',
    `  ${item}`,
    '    <Switch><ListItemHeadline>Sync</ListItemHeadline></Switch>',
    '  </ListItem>',
    '</List>',
  ].join('\n')
  const folders: [string, string, string, ReactNode][] = [
    ['inbox', 'Inbox', '24', <HomeIcon key="i" filled={current === 'inbox'} />],
    ['starred', 'Starred', '3', <StarIcon key="i" filled={current === 'starred'} />],
    ['saved', long ? LONG : 'Saved', '', <BookmarkIcon key="i" filled={current === 'saved'} />],
  ]
  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="Align" value={align} options={ALIGNS} onChange={setAlign} />
        <EnumKnob label="List width (px)" value={width} options={WIDTHS} onChange={setWidth} />
        <BoolKnob label="dividers (standard only)" value={dividers} onChange={setDividers} />
        <BoolKnob label="Long text" value={long} onChange={setLong} />
      </Knobs>
      <TryItStage code={code}>
        <Panel width={Number(width)}>
          <List {...listProps} aria-label="Folders">
            {folders.map(([id, text, count, icon]) => (
              <ListItem key={id} align={align}>
                <ListItemLeading>{icon}</ListItemLeading>
                <ListItemHeadline>
                  <ListItemAction
                    href="#list"
                    current={current === id}
                    onClick={(e) => {
                      e.preventDefault()
                      setCurrent(id)
                    }}
                  >
                    {text}
                  </ListItemAction>
                </ListItemHeadline>
                {long && <ListItemSupporting>{SUPPORTING}</ListItemSupporting>}
                {count && <ListItemTrailing>{count}</ListItemTrailing>}
              </ListItem>
            ))}
            <ListItem align={align}>
              <ListItemLeading>
                <SettingsIcon />
              </ListItemLeading>
              <Switch defaultChecked>
                <ListItemHeadline>Sync</ListItemHeadline>
                <ListItemSupporting>{long ? SUPPORTING : 'Every 15 minutes'}</ListItemSupporting>
              </Switch>
            </ListItem>
            <ListItem align={align}>
              <ListItemLeading variant="avatar">
                <span aria-hidden="true">AR</span>
              </ListItemLeading>
              <ListItemOverline>Yesterday</ListItemOverline>
              <ListItemHeadline>
                <ListItemAction>Ana Rivas</ListItemAction>
              </ListItemHeadline>
              <ListItemSupporting>{long ? SUPPORTING : 'See you on Thursday?'}</ListItemSupporting>
              <ListItemTrailing>
                <IconButton label="More options for Ana Rivas" size="sm">
                  <MoreVertIcon />
                </IconButton>
              </ListItemTrailing>
            </ListItem>
            <ListItem align={align}>
              <ListItemDetails>
                <ListItemSummary>
                  <ListItemLeading>
                    <InfoIcon />
                  </ListItemLeading>
                  <ListItemHeadline>How does it work?</ListItemHeadline>
                </ListItemSummary>
                <p>Each item is a link, a button, a control or an accordion; never one inside another.</p>
              </ListItemDetails>
            </ListItem>
          </List>
        </Panel>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las partes de inicio y final, las líneas y la alineación, y los anchos del kit.
function TestBench() {
  return (
    <>
      <h3>Leading and trailing parts, lines and alignment</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'start' }}>
        <Panel width={360} title="Leading">
          <List aria-label="Leading" dividers>
            <ListItem><ListItemLeading><StarIcon /></ListItemLeading><ListItemHeadline>20 px icon</ListItemHeadline></ListItem>
            <ListItem><ListItemLeading /><ListItemHeadline>Indent (empty leading)</ListItemHeadline></ListItem>
            <ListItem><ListItemLeading variant="avatar"><span aria-hidden="true">JR</span></ListItemLeading><ListItemHeadline>Avatar with initials</ListItemHeadline></ListItem>
            <ListItem><ListItemLeading variant="avatar"><Picture /></ListItemLeading><ListItemHeadline>Avatar with an image</ListItemHeadline></ListItem>
            <ListItem><ListItemLeading variant="image"><Picture /></ListItemLeading><ListItemHeadline>56 px image</ListItemHeadline><ListItemSupporting>Radius 4 and border</ListItemSupporting></ListItem>
            <ListItem><ListItemLeading variant="video"><Picture /></ListItemLeading><ListItemHeadline>114 × 64 video</ListItemHeadline></ListItem>
          </List>
        </Panel>
        <Panel width={360} title="Trailing">
          <List aria-label="Trailing" dividers>
            <ListItem><ListItemHeadline>Text</ListItemHeadline><ListItemTrailing>100+</ListItemTrailing></ListItem>
            <ListItem><ListItemHeadline>Icon</ListItemHeadline><ListItemTrailing><ChevronRightIcon /></ListItemTrailing></ListItem>
            <ListItem><ListItemHeadline>Text and icon</ListItemHeadline><ListItemTrailing>New<InfoIcon /></ListItemTrailing></ListItem>
            <ListItem><ListItemHeadline>IconButton</ListItemHeadline><ListItemTrailing><IconButton label="More options" size="sm"><MoreVertIcon /></IconButton></ListItemTrailing></ListItem>
            <ListItem><Checkbox><ListItemHeadline>Checkbox</ListItemHeadline></Checkbox></ListItem>
            <ListItem><RadioButton name="loose" value="a"><ListItemHeadline>Radio</ListItemHeadline></RadioButton></ListItem>
            <ListItem><Switch><ListItemHeadline>Switch</ListItemHeadline></Switch></ListItem>
          </List>
        </Panel>
        <Panel width={360} title="One, two and three lines; middle and top">
          <List aria-label="Lines" dividers>
            <ListItem><ListItemLeading><StarIcon /></ListItemLeading><ListItemHeadline>One line</ListItemHeadline><ListItemTrailing>52</ListItemTrailing></ListItem>
            <ListItem><ListItemLeading><StarIcon /></ListItemLeading><ListItemHeadline>Two lines</ListItemHeadline><ListItemSupporting>Supporting text</ListItemSupporting><ListItemTrailing>64</ListItemTrailing></ListItem>
            <ListItem><ListItemLeading><StarIcon /></ListItemLeading><ListItemOverline>Overline</ListItemOverline><ListItemHeadline>Three lines</ListItemHeadline><ListItemSupporting>Supporting text</ListItemSupporting><ListItemTrailing>80</ListItemTrailing></ListItem>
            <ListItem align="top"><ListItemLeading variant="image"><Picture /></ListItemLeading><ListItemHeadline>Top</ListItemHeadline><ListItemSupporting>{SUPPORTING}</ListItemSupporting><ListItemTrailing>top</ListItemTrailing></ListItem>
          </List>
        </Panel>
      </div>

      <h3>Widths: 200, 360 and 800</h3>
      {/* Anchos fijos a propósito: en una pantalla angosta se achican al ancho disponible. */}
      <div style={{ display: 'grid', gap: 24, overflowX: 'auto' }}>
        {[200, 360, 800].map((w) => (
          <Panel key={w} width={w} title={`${w} px`}>
            <List variant="segmented" aria-label={`List at ${w}`}>
              <ListItem>
                <ListItemLeading variant="video"><Picture /></ListItemLeading>
                <ListItemHeadline><ListItemAction href="#list">{LONG}</ListItemAction></ListItemHeadline>
                <ListItemSupporting>{SUPPORTING}</ListItemSupporting>
                <ListItemTrailing>12:45</ListItemTrailing>
              </ListItem>
              <ListItem>
                <ListItemLeading><StarIcon /></ListItemLeading>
                <Checkbox defaultChecked>
                  <ListItemHeadline>Reminder with a long name</ListItemHeadline>
                  <ListItemSupporting>{SUPPORTING}</ListItemSupporting>
                </Checkbox>
              </ListItem>
              <ListItem>
                <ListItemLeading><InfoIcon /></ListItemLeading>
                <ListItemHeadline>With trailing text</ListItemHeadline>
                <ListItemTrailing>3 hours ago</ListItemTrailing>
              </ListItem>
            </List>
          </Panel>
        ))}
      </div>
      <h3>Dragged</h3>
      {/* Estado arrastrado (data-dragged): lo pone la app; matekit solo lo dibuja (Compose ReorderListTokens). */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'start' }}>
        <Panel width={360} title="Standard: rest, dragged, dragged and current">
          <List aria-label="Dragged, standard" dividers>
            <ListItem><ListItemLeading><StarIcon /></ListItemLeading><ListItemHeadline>At rest</ListItemHeadline></ListItem>
            <ListItem data-dragged=""><ListItemLeading><StarIcon /></ListItemLeading><ListItemHeadline>Dragged</ListItemHeadline><ListItemSupporting>Tertiary container, level 4</ListItemSupporting><ListItemTrailing>2</ListItemTrailing></ListItem>
            <ListItem data-dragged=""><ListItemHeadline><ListItemAction href="#list" current>Dragged and current</ListItemAction></ListItemHeadline></ListItem>
          </List>
        </Panel>
        <Panel width={360} title="Segmented, with controls">
          <List variant="segmented" aria-label="Dragged, segmented">
            <ListItem><ListItemHeadline>At rest</ListItemHeadline></ListItem>
            <ListItem data-dragged=""><Checkbox defaultChecked><ListItemHeadline>Dragged, checked</ListItemHeadline></Checkbox></ListItem>
            <ListItem data-dragged=""><Checkbox><ListItemHeadline>Dragged, unchecked</ListItemHeadline></Checkbox></ListItem>
            <ListItem><ListItemHeadline>At rest</ListItemHeadline></ListItem>
          </List>
        </Panel>
      </div>

      <p className="site-caption">
        Switch the direction in Appearance to check RTL. Tab goes through the links, the switch, Ana's button, the more
        options button and the accordion separately.
      </p>
    </>
  )
}

export const listDoc: ComponentDoc = {
  components: [
    'List',
    'ListItem',
    'ListItemLeading',
    'ListItemCheckbox',
    'ListItemOverline',
    'ListItemHeadline',
    'ListItemAction',
    'ListItemSupporting',
    'ListItemTrailing',
    'ListItemDetails',
    'ListItemSummary',
  ],
  summary: (
    <p>
      A vertical index of items: content, links or buttons, selection controls or accordions. It adapts its items to its
      own width, and is meant to live in a 360 px pane.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/lists/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Many items of the same shape read in order: contacts, messages, files.',
      'Settings rows that lead to a subpage, and the list of a list-detail screen.',
      'A set of choices with checkboxes, radios or switches, where the whole row is the target.',
      'Questions and answers that expand in place.',
    ],
    instead: [
      <>
        <a href="#navigation-bar">NavigationBar</a> or <a href="#navigation-rail">NavigationRail</a> for the app's main
        navigation.
      </>,
      <>
        <a href="#card">Card</a> for items of different content in a grid.
      </>,
      <>
        <a href="#menu">Menu</a> for a short list of commands that opens from a button.
      </>,
    ],
  },
  anatomy: {
    tree: {
      name: 'List',
      required: true,
      children: [
        {
          name: 'ListItem',
          required: true,
          children: [
            { name: 'ListItemLeading', note: 'icon, avatar, image, video', children: [{ name: 'ListItemCheckbox', note: 'selects a link row' }] },
            { name: 'ListItemOverline' },
            { name: 'ListItemHeadline', required: true, children: [{ name: 'ListItemAction', note: 'link or button' }] },
            { name: 'ListItemSupporting', note: 'truncated to 2 lines' },
            { name: 'ListItemTrailing', note: 'text, icon, IconButton' },
            {
              name: 'ListItemDetails',
              note: 'accordion, instead of the parts',
              children: [{ name: 'ListItemSummary', required: true, note: 'the row' }],
            },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          Each item is interactive in one way at most: a <code>ListItemAction</code> inside the headline (it covers the item),
          a <code>Checkbox</code>, <code>RadioButton</code> or <code>Switch</code> wrapping the item's text (the control goes
          at the end and its label covers the row), or a <code>ListItemDetails</code>. Never one inside another. The one
          extra control a link row takes is a checkbox in the leading slot, to select it (an inbox): a{' '}
          <code>ListItemCheckbox</code> or a <code>Checkbox</code>.
        </p>
        <p>
          The text parts are <code>&lt;span&gt;</code>, so they are valid inside a <code>&lt;label&gt;</code> and a{' '}
          <code>&lt;summary&gt;</code>. Selected and disabled come from the controls (<code>current</code>,{' '}
          <code>checked</code>, <code>disabled</code>), not from the item. A <code>render</code> that is not an element
          throws <code>MK_RENDER_NOT_ELEMENT</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'content', title: 'Content', description: <p>A list that is only content; <code>dividers</code> draws a line between items (standard list only).</p>, file: ex.Content! },
    {
      id: 'avatar-size',
      title: 'Avatar size',
      description: (
        <p>
          The avatar is 40 px (the kit's). <code>--mk-list-item-avatar-size</code> on the list or an item sets another size,
          such as 32 px for search suggestions; a <code>ListItemCheckbox</code> inside follows it.
        </p>
      ),
      file: ex.AvatarSize!,
    },
    { id: 'actions', title: 'Buttons and secondary actions', file: ex.Actions! },
    { id: 'selection', title: 'Selection', description: <p>The segmented list separates the items into blocks 2 px apart.</p>, file: ex.Selection! },
    {
      id: 'multi-select',
      title: 'Selecting rows that are links',
      description: (
        <p>
          A <code>ListItemCheckbox</code> in the leading slot selects the item while its <code>ListItemAction</code> still
          opens it: the avatar turns into a check and the row takes the selected look, Primary Container (Reply's selected
          email). The open email (<code>current</code>) keeps the kit's Secondary Container, so the two read apart; a row that
          is both looks selected. The check is what identifies a selected row: in some palettes both containers are the same
          color.
        </p>
      ),
      file: ex.MultiSelect!,
    },
    {
      id: 'arrow-keys',
      title: 'Arrow keys',
      description: (
        <p>
          With <code>arrowKeys</code>, up and down move focus to the same control of the next row, and left and right go
          through the controls of the row, as in Compose. Use it in a long list whose rows have several controls: Tab
          alone needs one press per control. While focus is in the list, the arrows do not scroll the page, so it is off
          by default. Under a sticky bar, give the scroll container a <code>scroll-padding-block-start</code> of the bar's
          height: the focused row then stops below the bar.
        </p>
      ),
      file: ex.ArrowKeys!,
    },
    {
      id: 'selection-actions',
      title: 'Acting on the selection',
      description: (
        <>
          <p>
            A selection needs something to do with it. While rows are selected, the list's <a href="#top-app-bar">TopAppBar</a>{' '}
            becomes the selection's: a <code>TopAppBarLeading</code> IconButton that clears it (Close icon), the count as
            the title and the actions as IconButtons in <code>TopAppBarActions</code> (Archive, Delete; Mark as read with{' '}
            <code>MarkEmailReadIcon</code>). Keep one bar and change its content rather than mounting a second one. When the
            list's own bar has to stay (a search the person is using), a floating <a href="#toolbar">Toolbar</a> at the
            bottom of the pane can carry the same actions.
          </p>
          <ul>
            <li>
              <strong>Announce the count</strong> from a <code>role="status"</code> that is always in the page (here in{' '}
              <code>VisuallyHidden</code>, since the title already shows it): a live region mounted together with its text
              is often not read.
            </li>
            <li>
              <strong>Keyboard:</strong> Space on a row's checkbox selects it; the bar comes before the list, so Shift+Tab
              reaches the actions. Escape clears the selection. If the focused action has a <code>Tooltip</code>, the first
              Escape closes the tooltip (WCAG 1.4.13: a tooltip can be dismissed without moving focus) and the second one
              clears; from a checkbox in the list, the first one clears.
            </li>
            <li>
              <strong>Focus:</strong> clearing or acting removes the bar's buttons (and acting may remove rows). Move the
              focus back to the list after React has rendered (<code>flushSync</code>), or it falls to the page.
            </li>
            <li>
              <strong>Undo:</strong> in an app, end each action with a <a href="#snackbar">Snackbar</a> with Undo, which also
              announces what happened.
            </li>
          </ul>
        </>
      ),
      file: ex.SelectionBar!,
    },
    { id: 'radios', title: 'Radios', file: ex.Radios! },
    { id: 'accordion', title: 'Accordion', description: <p>Enter and Space open and close an item.</p>, file: ex.Accordion! },
    {
      id: 'list-detail',
      title: 'List and detail',
      description: (
        <p>
          The open item carries <code>aria-current="page"</code> and the kit's selected look (Secondary Container). For a
          layout that shows one or two panes by width, see <a href="#pane-scaffold">PaneScaffold</a>.
        </p>
      ),
      file: ex.ListDetail!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves through each action and control: the item\'s link or button, a trailing IconButton, a checkbox or switch, a summary'] },
        { keys: ['Enter'], actions: ['Follows a link, activates a button, opens or closes an accordion item'] },
        { keys: ['Space'], actions: ['Activates a button, toggles a checkbox (also a ListItemCheckbox) or switch, opens or closes an accordion item'] },
        { keys: ['↑', '↓'], actions: ['With arrowKeys, moves to the same control of the previous or next row; at the ends, the page scrolls. Inside a RadioGroup, moves to the previous or next radio and checks it'] },
        { keys: ['←', '→'], actions: ['With arrowKeys, moves through the controls of the row (reversed in right-to-left)'] },
      ],
    },
    notes: [
      {
        title: 'Role',
        body: (
          <>
            A <code>&lt;ul role="list"&gt;</code>: without bullets, Safari stops announcing the list with VoiceOver unless the
            role is explicit. Name it with <code>aria-label</code> when there is more than one on the page.
          </>
        ),
      },
      { title: 'Names', body: 'The headline is the name of the item\'s action or control. It wraps and is never truncated; truncated supporting text is still read in full.' },
      {
        title: 'Current item',
        body: (
          <>
            <code>current</code> sets <code>aria-current="page"</code>. If your router's link already sets it (React Router's{' '}
            <code>NavLink</code>), it is not needed.
          </>
        ),
      },
      { title: 'Avatars', body: <>Initials in an avatar repeat the name next to them: mark them <code>aria-hidden</code>.</> },
      {
        title: 'Selected rows',
        body: (
          <>
            A list item has no <code>aria-selected</code> (only options, rows, grid cells and tabs do), and turning the list
            into a listbox would make each link inert. A screen reader learns that a row is selected from its checked{' '}
            <code>ListItemCheckbox</code>, named per row (<code>label={'{`Select "${subject}"`}'}</code>); show the count as
            text in a <code>role="status"</code> that stays in the page, and the actions in the list's bar (see{' '}
            <a href="#list/selection-actions">Acting on the selection</a>).
          </>
        ),
      },
      {
        title: 'Reordering',
        body: (
          <>
            matekit does not drag items, but it draws the state: while your app drags an item, set{' '}
            <code>data-dragged</code> on its <code>ListItem</code> and it takes Compose's reorder look (tertiary container,
            16 px corners, elevation level 4), over the selected look. The drag and drop, a keyboard way to move items (for
            example, move up and move down actions) and announcing each move in a live region are your app's.
          </>
        ),
      },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'Semantics by case (content, links or buttons with an extended area, selection with the control wrapping the text, accordion with details), phrasing parts and states derived from the controls.', adrs: [18] },
    { text: 'The item action extends its area like the card\'s primary action, and the items adapt to the list\'s own width with container queries.', adrs: [15] },
    { text: 'The segmented list is built on Group, which gives each item its corners by position.', adrs: [17] },
    { text: 'Multi-selection of link rows with a checkbox in the leading slot (Reply\'s avatar), no aria-selected and no selected prop; a selected row is Primary Container, apart from the current one.', adrs: [18] },
    { text: <>The action is an <code>&lt;a&gt;</code>, a <code>&lt;button&gt;</code> or your router's link through <code>render</code>.</>, adrs: [10, 20] },
  ],
  testBench: TestBench,
}

export function ListPage() {
  return <ComponentPage doc={listDoc} />
}
