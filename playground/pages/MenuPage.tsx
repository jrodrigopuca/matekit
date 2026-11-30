import { type ReactNode, useEffect, useState } from 'react'
import {
  Button,
  CheckIcon,
  DeleteIcon,
  DownloadIcon,
  EditIcon,
  IconButton,
  Menu,
  MenuContent,
  MenuDivider,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemLeading,
  MenuItemSupporting,
  MenuItemTrailing,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  MoreVertIcon,
  RefreshIcon,
  SettingsIcon,
  ShareIcon,
  StarIcon,
  type MenuColor,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/menu/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/menu/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const COLORS: MenuColor[] = ['standard', 'vibrant']

function TryIt() {
  const [color, setColor] = useState<MenuColor>('standard')
  const [icons, setIcons] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [keepOpen, setKeepOpen] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 4))
  const items = [
    { text: 'Edit', Icon: EditIcon, icon: 'EditIcon' },
    { text: 'Share', Icon: ShareIcon, icon: 'ShareIcon', disabled },
    { text: 'Download', Icon: DownloadIcon, icon: 'DownloadIcon' },
  ]
  const code = [
    '<Menu onOpenChange={(open, reason) => …}>',
    '  <MenuTrigger><IconButton label="More options"><MoreVertIcon /></IconButton></MenuTrigger>',
    color === 'standard' ? '  <MenuContent>' : `  <MenuContent color="${color}">`,
    ...items.map(
      (i) =>
        `    <MenuItem${i.disabled ? ' disabled' : ''}${keepOpen ? ' onSelect={(e) => e.preventDefault()}' : ''}>${icons ? `<MenuItemLeading><${i.icon} /></MenuItemLeading>` : ''}${i.text}</MenuItem>`,
    ),
    '  </MenuContent>',
    '</Menu>',
  ].join('\n')
  return (
    <>
      <Knobs>
        <EnumKnob label="Color" value={color} options={COLORS} onChange={setColor} />
        <BoolKnob label="Leading icons" value={icons} onChange={setIcons} />
        <BoolKnob label="Disabled item" value={disabled} onChange={setDisabled} />
        <BoolKnob label="Keep open on select" value={keepOpen} onChange={setKeepOpen} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {log.join('\n') || 'Events show up here.'}
          </pre>
        }
      >
        <Menu onOpenChange={(open, reason) => note(`onOpenChange(${open}, "${reason}")`)}>
          <MenuTrigger>
            <IconButton label="More options">
              <MoreVertIcon />
            </IconButton>
          </MenuTrigger>
          <MenuContent color={color}>
            {items.map(({ text, Icon, disabled: off }) => (
              <MenuItem
                key={text}
                disabled={off}
                onSelect={(e) => {
                  if (keepOpen) e.preventDefault()
                  note(`onSelect: ${text}`)
                }}
              >
                {icons && (
                  <MenuItemLeading>
                    <Icon />
                  </MenuItemLeading>
                )}
                {text}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: los casos de antes, controlados para abrir uno desde la URL (`#menu?open=…`).
type Case =
  | 'basic'
  | 'selected'
  | 'disabled'
  | 'vibrant'
  | 'groups'
  | 'groups-vibrant'
  | 'submenus'
  | 'submenus-vibrant'
  | 'edge'

const CASES: Record<Case, string> = {
  basic: 'Basic',
  selected: 'With icons and selected',
  disabled: 'With disabled items',
  vibrant: 'Vibrant',
  groups: 'Groups, labels and supporting text',
  'groups-vibrant': 'Groups, Vibrant',
  submenus: 'Submenus (two levels, in groups)',
  'submenus-vibrant': 'Submenus, Vibrant',
  edge: 'Near the edge (with a submenu)',
}

/** Caso abierto al cargar, desde la URL (`#menu?open=selected`): solo para capturas. */
function initialCase(): Case | null {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('open')
  return value && value in CASES ? (value as Case) : null
}

type Sort = 'name' | 'date' | 'size'
const SORTS: Record<Sort, string> = { name: 'Name', date: 'Date', size: 'Size' }

function TestBench() {
  const [openCase, setOpenCase] = useState<Case | null>(initialCase)
  // El caso "cerca del borde" es un botón fijo en la esquina: solo se dibuja si la URL lo pide
  // (#menu?open=edge), así no flota sobre toda la página de documentación.
  const [showEdge, setShowEdge] = useState(() => initialCase() === 'edge')
  // El enlace de la nota cambia el hash sin recargar: escucharlo para dibujar el caso y abrirlo.
  useEffect(() => {
    const onHash = () => {
      if (initialCase() === 'edge') {
        setShowEdge(true)
        setOpenCase('edge')
      }
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  const [log, setLog] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('name')
  const [hidden, setHidden] = useState(false)
  const [starred, setStarred] = useState(true)

  const note = (text: string) => setLog((l) => [text, ...l].slice(0, 5))
  const control = (c: Case) => ({
    open: openCase === c,
    onOpenChange: (open: boolean) => setOpenCase(open ? c : null),
  })

  return (
    <>
      <h3>Cases</h3>
      <div className="pg-row" style={{ alignItems: 'start' }}>
        <Labeled label={CASES.basic}>
          <Menu {...control('basic')}>
            <MenuTrigger>
              <IconButton label="More options"><MoreVertIcon /></IconButton>
            </MenuTrigger>
            <MenuContent>
              <MenuItem onSelect={() => note('Edit')}>Edit</MenuItem>
              <MenuItem onSelect={() => note('Share')}>Share</MenuItem>
              <MenuItem onSelect={() => note('Download')}>Download</MenuItem>
              <MenuDivider />
              <MenuItem onSelect={() => note('Delete')}>Delete</MenuItem>
            </MenuContent>
          </Menu>
        </Labeled>

        <Labeled label={CASES.selected}>
          <Menu {...control('selected')}>
            <MenuTrigger><Button variant="tonal">Sort: {SORTS[sort]}</Button></MenuTrigger>
            <MenuContent>
              {(Object.keys(SORTS) as Sort[]).map((s) => (
                <MenuItem key={s} type="radio" selected={sort === s} onSelect={() => { setSort(s); note(`Sort: ${SORTS[s]}`) }}>
                  <MenuItemLeading>{sort === s ? <CheckIcon /> : null}</MenuItemLeading>
                  {SORTS[s]}
                </MenuItem>
              ))}
              <MenuDivider />
              <MenuItem
                type="checkbox"
                selected={hidden}
                onSelect={(e) => {
                  // Un checkbox no cierra el menú: se puede cambiar varias veces.
                  e.preventDefault()
                  setHidden(!hidden)
                  note(`Hidden: ${!hidden ? 'yes' : 'no'}`)
                }}
              >
                <MenuItemLeading>{hidden ? <CheckIcon /> : null}</MenuItemLeading>
                Show hidden
              </MenuItem>
              <MenuItem type="checkbox" selected={starred} onSelect={() => setStarred(!starred)}>
                <MenuItemLeading><StarIcon filled={starred} /></MenuItemLeading>
                Starred only
              </MenuItem>
            </MenuContent>
          </Menu>
        </Labeled>

        <Labeled label={CASES.disabled}>
          <Menu {...control('disabled')}>
            <MenuTrigger><Button variant="outlined">File</Button></MenuTrigger>
            <MenuContent>
              <MenuItem aria-keyshortcuts="Control+E" onSelect={() => note('Edit')}>
                <MenuItemLeading><EditIcon /></MenuItemLeading>Edit<MenuItemTrailing>Ctrl+E</MenuItemTrailing>
              </MenuItem>
              <MenuItem disabled>
                <MenuItemLeading><ShareIcon /></MenuItemLeading>Share<MenuItemTrailing>Ctrl+S</MenuItemTrailing>
              </MenuItem>
              <MenuItem onSelect={() => note('Download')}>
                <MenuItemLeading><DownloadIcon /></MenuItemLeading>Download
              </MenuItem>
              <MenuDivider />
              <MenuItem disabled>
                <MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete
              </MenuItem>
            </MenuContent>
          </Menu>
        </Labeled>

        <Labeled label={CASES.vibrant}>
          <Menu {...control('vibrant')}>
            <MenuTrigger><IconButton variant="tonal" label="Settings"><SettingsIcon /></IconButton></MenuTrigger>
            <MenuContent color="vibrant">
              <MenuItem onSelect={() => note('Refresh')}>
                <MenuItemLeading><RefreshIcon /></MenuItemLeading>Refresh
              </MenuItem>
              <MenuItem type="radio" selected={sort === 'name'} onSelect={() => setSort('name')}>
                <MenuItemLeading><StarIcon filled={sort === 'name'} /></MenuItemLeading>By name
              </MenuItem>
              <MenuItem type="radio" selected={sort === 'date'} onSelect={() => setSort('date')}>
                <MenuItemLeading><StarIcon filled={sort === 'date'} /></MenuItemLeading>By date
              </MenuItem>
              <MenuDivider />
              <MenuItem disabled><MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete</MenuItem>
            </MenuContent>
          </Menu>
        </Labeled>

        {(['groups', 'groups-vibrant'] as const).map((c) => (
          <Labeled key={c} label={CASES[c]}>
            <Menu {...control(c)}>
              <MenuTrigger><Button variant="outlined">{c === 'groups' ? 'Groups' : 'Vibrant groups'}</Button></MenuTrigger>
              <MenuContent color={c === 'groups' ? 'standard' : 'vibrant'}>
                <MenuGroup>
                  <MenuGroupLabel>Edit</MenuGroupLabel>
                  <MenuItem aria-keyshortcuts="Control+E" onSelect={() => note('Rename')}>
                    <MenuItemLeading><EditIcon /></MenuItemLeading>Rename
                    <MenuItemSupporting>Change the title</MenuItemSupporting>
                    <MenuItemTrailing>Ctrl+E</MenuItemTrailing>
                  </MenuItem>
                  <MenuItem onSelect={() => note('Share')}><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuItem>
                  <MenuDivider />
                  <MenuItem disabled>
                    <MenuItemLeading><DownloadIcon /></MenuItemLeading>Download
                    <MenuItemSupporting>Not available offline</MenuItemSupporting>
                  </MenuItem>
                </MenuGroup>
                <MenuGroup>
                  <MenuGroupLabel>Sort by</MenuGroupLabel>
                  {(Object.keys(SORTS) as Sort[]).map((s) => (
                    <MenuItem key={s} type="radio" selected={sort === s} onSelect={() => setSort(s)}>
                      <MenuItemLeading>{sort === s ? <CheckIcon /> : null}</MenuItemLeading>
                      {SORTS[s]}
                      {s === 'size' && <MenuItemSupporting>Largest first</MenuItemSupporting>}
                    </MenuItem>
                  ))}
                </MenuGroup>
                <MenuGroup>
                  <MenuItem onSelect={() => note('Delete')}><MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete</MenuItem>
                </MenuGroup>
              </MenuContent>
            </Menu>
          </Labeled>
        ))}

        {/* Con el caso abierto desde la URL, el primer submenú también (para capturas). */}
        {(['submenus', 'submenus-vibrant'] as const).map((c) => (
          <Labeled key={c} label={CASES[c]}>
            <Menu {...control(c)}>
              <MenuTrigger><Button variant="outlined">{c === 'submenus' ? 'Format' : 'Vibrant format'}</Button></MenuTrigger>
              <MenuContent color={c === 'submenus' ? 'standard' : 'vibrant'}>
                <MenuGroup>
                  <MenuItem onSelect={() => note('Rename')}><MenuItemLeading><EditIcon /></MenuItemLeading>Rename</MenuItem>
                  <MenuSub defaultOpen={initialCase() === c}>
                    <MenuSubTrigger><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuSubTrigger>
                    <MenuSubContent>
                      <MenuGroup>
                        <MenuGroupLabel>People</MenuGroupLabel>
                        <MenuItem onSelect={() => note('Share: Ana')}>Ana</MenuItem>
                        <MenuItem onSelect={() => note('Share: Luis')}>Luis</MenuItem>
                      </MenuGroup>
                      <MenuGroup>
                        <MenuItem onSelect={() => note('Copy link')}>Copy link</MenuItem>
                        <MenuSub>
                          <MenuSubTrigger>More apps</MenuSubTrigger>
                          <MenuSubContent>
                            <MenuItem onSelect={() => note('Share: Mail')}>Mail</MenuItem>
                            <MenuItem onSelect={() => note('Share: Chat')}>Chat</MenuItem>
                          </MenuSubContent>
                        </MenuSub>
                      </MenuGroup>
                    </MenuSubContent>
                  </MenuSub>
                  <MenuSub>
                    <MenuSubTrigger><MenuItemLeading><StarIcon /></MenuItemLeading>Sort by</MenuSubTrigger>
                    <MenuSubContent>
                      {(Object.keys(SORTS) as Sort[]).map((s) => (
                        <MenuItem key={s} type="radio" selected={sort === s} onSelect={() => setSort(s)}>
                          <MenuItemLeading>{sort === s ? <CheckIcon /> : null}</MenuItemLeading>
                          {SORTS[s]}
                        </MenuItem>
                      ))}
                    </MenuSubContent>
                  </MenuSub>
                  <MenuSub>
                    <MenuSubTrigger disabled><MenuItemLeading><DownloadIcon /></MenuItemLeading>Export</MenuSubTrigger>
                    <MenuSubContent><MenuItem>PDF</MenuItem></MenuSubContent>
                  </MenuSub>
                </MenuGroup>
                <MenuGroup>
                  <MenuItem onSelect={() => note('Delete')}><MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete</MenuItem>
                </MenuGroup>
              </MenuContent>
            </Menu>
          </Labeled>
        ))}
      </div>
      <p className="site-caption" aria-live="polite">
        Last events: {log.length ? log.join(' · ') : '—'}
      </p>

      {/* Fijo en la esquina inferior derecha: el menú se da vuelta hacia arriba y hacia la izquierda. */}
      {showEdge && (
      <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 1 }}>
        <Menu {...control('edge')}>
          <MenuTrigger><IconButton variant="filled" label="Near the edge"><MoreVertIcon /></IconButton></MenuTrigger>
          <MenuContent>
            <MenuItem onSelect={() => note('Edge: Edit')}><MenuItemLeading><EditIcon /></MenuItemLeading>Edit</MenuItem>
            <MenuItem onSelect={() => note('Edge: Share')}><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuItem>
            {/* Sin lugar a la derecha ni abajo: el submenú pasa a la izquierda y sube. */}
            <MenuSub defaultOpen={initialCase() === 'edge'}>
              <MenuSubTrigger><MenuItemLeading><DownloadIcon /></MenuItemLeading>Export as</MenuSubTrigger>
              <MenuSubContent>
                {['PDF', 'Image', 'Plain text', 'Web page'].map((t) => (
                  <MenuItem key={t} onSelect={() => note(`Edge: ${t}`)}>{t}</MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuItem onSelect={() => note('Edge: Delete')}><MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete</MenuItem>
          </MenuContent>
        </Menu>
      </div>
      )}
    </>
  )
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <span className="site-caption">{label}</span>
      {children}
    </div>
  )
}

export const menuDoc: ComponentDoc = {
  components: [
    'Menu',
    'MenuTrigger',
    'MenuContent',
    'MenuGroup',
    'MenuGroupLabel',
    'MenuItem',
    'MenuItemLeading',
    'MenuItemSupporting',
    'MenuItemTrailing',
    'MenuDivider',
    'MenuSub',
    'MenuSubTrigger',
    'MenuSubContent',
  ],
  summary: (
    <p>
      A list of actions that opens from a button, with the WAI-ARIA menu button pattern. It sits next to its trigger in
      the top layer and flips when it does not fit.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/menus/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Secondary actions behind a "More options" button, in an app bar, a card or a list item.',
      'Actions that do not fit in a toolbar.',
      'Options that change a view, like sorting (radio items) or showing hidden files (checkbox items).',
      'A related set of options behind one item (a submenu), when listing them all would make the menu too long.',
    ],
    instead: [
      <><a href="#select">Select</a> for choosing a value in a form (a menu runs commands; a select holds a value).</>,
      <><a href="#split-button">SplitButton</a> for a main action with alternatives next to it.</>,
      <><a href="#fab-menu">FabMenu</a> for the variants of a screen's primary action.</>,
      <><a href="#dialog">Dialog</a> when the choice needs explanation or confirmation.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Menu',
      required: true,
      note: 'renders no element',
      children: [
        { name: 'MenuTrigger', required: true, note: 'wraps a button' },
        {
          name: 'MenuContent',
          required: true,
          note: 'the popover',
          children: [
            {
              name: 'MenuGroup',
              note: 'optional; its own surface',
              children: [
                { name: 'MenuGroupLabel', note: 'names the group' },
                { name: 'MenuItem', note: 'as below' },
              ],
            },
            {
              name: 'MenuItem',
              required: true,
              children: [
                { name: 'MenuItemLeading', note: 'icon' },
                { name: 'MenuItemSupporting', note: 'text under the label' },
                { name: 'MenuItemTrailing', note: 'shortcut, icon' },
              ],
            },
            { name: 'MenuDivider', note: 'between sets of items' },
            {
              name: 'MenuSub',
              note: 'optional; renders no element',
              children: [
                { name: 'MenuSubTrigger', required: true, note: 'the item that opens it' },
                { name: 'MenuSubContent', required: true, note: 'a popover like MenuContent' },
              ],
            },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          <code>MenuTrigger</code> adds no element: its single child must be (or render) a <code>&lt;button&gt;</code> that
          passes <code>id</code>, <code>style</code>, <code>ref</code>, the events and the <code>aria-*</code> attributes;{' '}
          <code>Button</code> and <code>IconButton</code> do. Several children, text or nothing throws{' '}
          <code>MK_TRIGGER_NOT_ELEMENT</code>.
        </p>
        <p>
          A part outside its <code>Menu</code> throws <code>MK_PART_OUTSIDE_PARENT</code> (also <code>MenuGroupLabel</code>{' '}
          outside a <code>MenuGroup</code> and <code>MenuItemSupporting</code> outside a <code>MenuItem</code>). If an item's
          text mixes elements, wrap it in a <code>&lt;span&gt;</code>.
        </p>
        <p>
          With groups, <code>MenuContent</code> paints nothing and each <code>MenuGroup</code> is a surface: put every item in
          a group (an item, divider or other element next to the groups warns in development with{' '}
          <code>MK_MENU_ITEM_OUTSIDE_GROUP</code>). The first and last items of a menu, or of each group, round their outer corners (12 px), like Compose's
          item shapes.
        </p>
        <p>
          A <code>MenuSub</code> goes wherever an item goes (also inside a <code>MenuGroup</code> or another submenu). Its{' '}
          <code>MenuSubTrigger</code> takes the content of an item and adds the kit's <code>arrow_right</code> icon at the
          end (mirrored in right-to-left). <code>MenuSubContent</code> takes the <code>color</code> of the menu it opens from
          unless you pass one. <code>MenuSubTrigger</code> or <code>MenuSubContent</code> outside a <code>MenuSub</code>, and{' '}
          <code>MenuSub</code> outside a menu, throw <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'icons-and-shortcuts', title: 'Icons, shortcuts and disabled items', description: <p>A disabled item is announced and focusable with the arrows, but does not activate.</p>, file: ex.IconsAndShortcuts! },
    {
      id: 'selectable-items',
      title: 'Selectable items',
      description: (
        <p>
          <code>selected</code> is announced as <code>aria-checked</code>. Separate a group of radio items from the rest with
          dividers.
        </p>
      ),
      file: ex.SelectableItems!,
    },
    {
      id: 'groups',
      title: 'Groups',
      description: (
        <p>
          Each <code>MenuGroup</code> is its own surface, 2 px from the next, with large outer corners and small inner ones.{' '}
          <code>MenuGroupLabel</code> is the kit's section label and the group's name. The keyboard moves through all groups
          as one list.
        </p>
      ),
      file: ex.Groups!,
    },
    {
      id: 'supporting-text',
      title: 'Supporting text',
      description: (
        <p>
          <code>MenuItemSupporting</code> adds a line under the label (Body Medium). The label stays the item's name and the
          supporting text is its description.
        </p>
      ),
      file: ex.SupportingText!,
    },
    {
      id: 'submenus',
      title: 'Submenus',
      description: (
        <p>
          The submenu opens at the end side of its item, aligned with its top, and flips to the other side or upwards when
          it does not fit. Resting the pointer on the item opens it after 400 ms, and moving diagonally towards it does not
          close it. Choosing an item in a submenu closes the whole menu.
        </p>
      ),
      file: ex.Submenus!,
    },
    { id: 'vibrant', title: 'Vibrant', description: <p>The kit's two color schemes, the same names as the Toolbar's.</p>, file: ex.Vibrant! },
    { id: 'controlled', title: 'Controlled', file: ex.Controlled! },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      columns: ['On the trigger', 'In the menu'],
      rows: [
        { keys: ['Enter', 'Space'], actions: ['Opens and focuses the first item', 'Chooses the item and closes (on a submenu item, opens the submenu)'] },
        { keys: ['↓'], actions: ['Opens and focuses the first item', 'Next item, wrapping around (across groups)'] },
        { keys: ['↑'], actions: ['Opens and focuses the last item', 'Previous item, wrapping around'] },
        { keys: ['Home', 'End'], actions: ['—', 'First or last item'] },
        { keys: ['A–Z'], actions: ['—', 'Focuses the next item whose label starts with the letter (group labels and supporting text do not count)'] },
        { keys: ['Escape'], actions: ['—', 'Closes and returns focus to the trigger (in a submenu, only the submenu, back to its item)'] },
        { keys: ['→ (← in RTL)'], actions: ['—', 'On a submenu item: opens the submenu and focuses its first item'] },
        { keys: ['← (→ in RTL)'], actions: ['—', 'In a submenu: closes it and returns focus to its item'] },
        { keys: ['Tab'], actions: ['Moves on', 'Closes and moves to the next focusable'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'WAI-ARIA APG menu button: the trigger gets aria-haspopup="menu", aria-expanded and aria-controls; the menu is role="menu", named after the trigger (aria-labelledby).' },
      { title: 'Items', body: 'Items are buttons out of the Tab order: focus moves with the arrows. radio and checkbox items are menuitemradio and menuitemcheckbox with aria-checked.' },
      { title: 'Choosing', body: <>Choosing calls <code>onSelect</code>, closes and returns focus to the trigger; <code>event.preventDefault()</code> keeps the menu open.</> },
      { title: 'Groups', body: <>A <code>MenuGroup</code> is <code>role="group"</code>, named by its <code>MenuGroupLabel</code> (<code>aria-labelledby</code>). The label is not focusable, and the arrows and typeahead skip it.</> },
      { title: 'Supporting text', body: <><code>MenuItemSupporting</code> is the item's description (<code>aria-describedby</code>), read after the name; it is left out of the name.</> },
      { title: 'Pointer', body: 'A click outside the menu and the trigger closes it, without moving focus. With groups, the gap between two groups counts as outside.' },
      { title: 'Submenus', body: <>WAI-ARIA APG menu pattern: <code>MenuSubTrigger</code> is a <code>menuitem</code> with <code>aria-haspopup="menu"</code>, <code>aria-expanded</code> and <code>aria-controls</code>, and the submenu is <code>role="menu"</code> named after it. Arrows, Home, End and typeahead stay inside the submenu. Choosing an item, Tab or a click outside closes every level; <code>onOpenChange</code> of <code>MenuSub</code> gets a <code>MenuSubOpenChangeReason</code>.</> },
      { title: 'Submenus with a pointer', body: 'Resting on the item opens its submenu after 400 ms without moving focus; a quick pass does not. Moving on to another item closes it, except while the pointer heads diagonally towards the submenu. A touch opens it with the tap.' },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT', 'MK_TRIGGER_NOT_ELEMENT', 'MK_MENU_ITEM_OUTSIDE_GROUP'],
  decisions: [
    { text: 'A popover in the top layer, placed with CSS anchor positioning, with a script fallback where anchor positioning is missing.', adrs: [7, 21] },
    { text: <>Opening uses <code>open</code>, <code>defaultOpen</code> and <code>onOpenChange(open, reason)</code> with <code>MenuOpenChangeReason</code>; <code>color</code> is the color scheme.</>, adrs: [34] },
    { text: 'Typeahead (a letter focuses the next item) is shared with Select.', adrs: [36] },
    { text: 'Groups as separate surfaces with shapes by position, a section label built on the same base as SelectGroupLabel, supporting text as the description, and item shapes by position.', adrs: [39] },
    { text: 'Submenus as flat parts with their own open state, a manual popover nested in the menu (not popover="auto"), placed at the end side of their item, and a pointer grace triangle.', adrs: [40, 7] },
    { text: 'Built from parts with flat names; the trigger is your own button.', adrs: [2] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      Open a case from the URL with <code>#menu?open=basic</code> (also <code>selected</code>, <code>disabled</code>,{' '}
      <code>vibrant</code>, <code>groups</code>, <code>groups-vibrant</code>, <code>submenus</code>, <code>submenus-vibrant</code> and{' '}
      <code>edge</code>; the submenu cases and the edge case also open their first submenu). The edge case, a filled button fixed at the bottom right corner, is
      only drawn when the URL asks for it: <a href="#menu?open=edge">open the edge case</a>.
    </>
  ),
}

export function MenuPage() {
  return <ComponentPage doc={menuDoc} />
}
