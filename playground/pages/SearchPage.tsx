import { useEffect, useState, type CSSProperties } from 'react'
import {
  ArrowBackIcon,
  Button,
  IconButton,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  MenuIcon,
  MoreVertIcon,
  RefreshIcon,
  Search,
  SearchBar,
  SearchBarLeading,
  SearchBarTrailing,
  SearchIcon,
  SearchSuggestion,
  SearchSuggestionGroup,
  SearchSuggestionGroupLabel,
  SearchView,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  type SearchViewChoice,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/search/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/search/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

// Datos de ejemplo: el filtrado es de la página (la búsqueda no filtra), sin tildes ni mayúsculas.
const FRUITS = [
  { id: 'f1', name: 'Mandarin', kind: 'Citrus' },
  { id: 'f2', name: 'Apple', kind: 'Pome' },
  { id: 'f3', name: 'Mango', kind: 'Tropical' },
  { id: 'f4', name: 'Passion fruit', kind: 'Tropical' },
  { id: 'f5', name: 'Melon', kind: 'Gourd' },
  { id: 'f6', name: 'Quince', kind: 'Pome' },
  { id: 'f7', name: 'Orange', kind: 'Citrus' },
  { id: 'f8', name: 'Pear', kind: 'Pome' },
  { id: 'f9', name: 'Pomelo', kind: 'Citrus' },
  { id: 'f10', name: 'Watermelon', kind: 'Gourd' },
  { id: 'f11', name: 'Grape', kind: 'Berry' },
  { id: 'f12', name: 'Strawberry', kind: 'Berry' },
  { id: 'f13', name: 'Mamey', kind: 'Tropical' },
]
const MAX_RECENT = 5

/**
 * Receta (no es parte de la librería): búsquedas recientes guardadas por la app. Search no guarda
 * nada; avisa con onSubmit, onSelect y onRemove, y esto guarda en localStorage, sin duplicados
 * (la más nueva primero), con un máximo de 5. localStorage puede no estar (ventana privada,
 * bloqueado) o estar lleno: cada lectura y escritura va en try/catch y, si falla, la lista vive
 * solo en memoria.
 */
function useRecentSearches(key: string) {
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      return Array.isArray(saved) ? saved.filter((x): x is string => typeof x === 'string').slice(0, MAX_RECENT) : []
    } catch {
      return []
    }
  })
  const save = (next: string[]) => {
    setRecent(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Privado, bloqueado o lleno: queda en memoria.
    }
  }
  return {
    recent,
    add: (text: string) => {
      const t = text.trim()
      if (t) save([t, ...recent.filter((r) => r !== t)].slice(0, MAX_RECENT))
    },
    remove: (text: string) => save(recent.filter((r) => r !== text)),
    clear: () => save([]),
  }
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const filterFruits = (q: string) => FRUITS.filter((f) => fold(f.name).includes(fold(q.trim())))

/** Búsqueda remota simulada: 600 ms de espera. */
function useRemoteResults(q: string) {
  const [state, setState] = useState({ loading: false, results: FRUITS.slice(0, 0) })
  useEffect(() => {
    if (q.trim() === '') {
      setState({ loading: false, results: [] })
      return
    }
    setState((s) => ({ ...s, loading: true }))
    const timer = setTimeout(() => setState({ loading: false, results: filterFruits(q) }), 600)
    return () => clearTimeout(timer)
  }, [q])
  return state
}

const AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3E%3Crect width='30' height='30' fill='%236b8f71'/%3E%3Ctext x='15' y='20' font-size='14' text-anchor='middle' fill='white'%3EJ%3C/text%3E%3C/svg%3E"

const VIEWS: SearchViewChoice[] = ['auto', 'docked', 'full-screen']

function TryIt() {
  const [view, setView] = useState<SearchViewChoice>('auto')
  const [groups, setGroups] = useState(true)
  const [remote, setRemote] = useState(false)
  const [parts, setParts] = useState(true)
  const [q, setQ] = useState('')
  const [log, setLog] = useState<string[]>([])
  const push = (line: string) => setLog((l) => [line, ...l].slice(0, 4))

  const remoteState = useRemoteResults(remote ? q : '')
  const results = remote ? remoteState.results : q.trim() === '' ? [] : filterFruits(q)
  // La clave de siempre: lo guardado antes de pasar la página al inglés sigue apareciendo.
  const history = useRecentSearches('matekit-playground-busquedas')
  const recents = history.recent.filter((r) => fold(r).includes(fold(q.trim())))
  const nameOf = (id: string) => FRUITS.find((f) => f.id === id)?.name ?? id

  const code = [
    `<Search${view !== 'auto' ? ` view="${view}"` : ''} value={q} onValueChange={setQ} onSubmit={add} onSelect={open}>`,
    '  <SearchBar label="Search fruits" placeholder="Search fruits">',
    ...(parts
      ? ['    <SearchBarLeading><IconButton label="Menu"><MenuIcon /></IconButton></SearchBarLeading>', '    <SearchBarTrailing><img alt="Profile" src={avatar} /></SearchBarTrailing>']
      : []),
    '  </SearchBar>',
    `  <SearchView${remote ? ' loading={loading}' : ''}>`,
    ...(groups
      ? [
          '    <SearchSuggestionGroup>',
          '      <SearchSuggestionGroupLabel>Recent</SearchSuggestionGroupLabel>',
          '      {recent.map((r) => <SearchSuggestion key={r} value={r} onRemove={remove} />)}',
          '    </SearchSuggestionGroup>',
          '    <SearchSuggestionGroup>',
          '      <SearchSuggestionGroupLabel>Fruits</SearchSuggestionGroupLabel>',
          '      {results.map((f) => <SearchSuggestion key={f.id} value={f.id} textValue={f.name} />)}',
          '    </SearchSuggestionGroup>',
        ]
      : ['    {results.map((f) => <SearchSuggestion key={f.id} value={f.id} textValue={f.name} />)}']),
    '  </SearchView>',
    '</Search>',
  ].join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="View" value={view} options={VIEWS} onChange={setView} />
        <BoolKnob label="Grouped, with recent searches" value={groups} onChange={setGroups} />
        <BoolKnob label="Remote search (600 ms)" value={remote} onChange={setRemote} />
        <BoolKnob label="Leading and trailing parts" value={parts} onChange={setParts} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {log.join('\n') || 'Type "ma", then choose or press Enter. Events show up here.'}
          </pre>
        }
      >
        <div style={{ inlineSize: '100%', display: 'grid', gap: 'var(--md-sys-space-200)', justifyItems: 'start' }}>
          <Search
            view={view}
            value={q}
            onValueChange={setQ}
            style={{ inlineSize: '100%' }}
            onSubmit={(v) => {
              push(`onSubmit("${v}")`)
              history.add(v)
            }}
            onSelect={(v) => {
              push(`onSelect("${v}")`)
              history.add(nameOf(v))
            }}
          >
            <SearchBar label="Search fruits" placeholder="Search fruits">
              {parts && (
                <SearchBarLeading>
                  <IconButton label="Menu">
                    <MenuIcon />
                  </IconButton>
                </SearchBarLeading>
              )}
              {parts && (
                <SearchBarTrailing>
                  <img alt="Profile" src={AVATAR} />
                </SearchBarTrailing>
              )}
            </SearchBar>
            <SearchView loading={remote && remoteState.loading}>
              {groups && recents.length > 0 && (
                <SearchSuggestionGroup>
                  <SearchSuggestionGroupLabel>Recent</SearchSuggestionGroupLabel>
                  {recents.map((r) => (
                    <SearchSuggestion
                      key={r}
                      value={r}
                      onRemove={(v) => {
                        history.remove(v)
                        push(`onRemove("${v}")`)
                      }}
                    >
                      <ListItemLeading>
                        <RefreshIcon />
                      </ListItemLeading>
                      <ListItemHeadline>{r}</ListItemHeadline>
                    </SearchSuggestion>
                  ))}
                </SearchSuggestionGroup>
              )}
              {results.length > 0 && groups ? (
                <SearchSuggestionGroup>
                  <SearchSuggestionGroupLabel>Fruits</SearchSuggestionGroupLabel>
                  {results.map((f) => (
                    <SearchSuggestion key={f.id} value={f.id} textValue={f.name}>
                      <ListItemLeading>
                        <SearchIcon />
                      </ListItemLeading>
                      <ListItemHeadline>{f.name}</ListItemHeadline>
                      <ListItemSupporting>{f.kind}</ListItemSupporting>
                    </SearchSuggestion>
                  ))}
                </SearchSuggestionGroup>
              ) : (
                results.map((f) => <SearchSuggestion key={f.id} value={f.id} textValue={f.name} disabled={f.id === 'f6'} />)
              )}
            </SearchView>
          </Search>
          <Button variant="text" size="sm" disabled={history.recent.length === 0} onClick={history.clear}>
            Clear history
          </Button>
        </div>
      </TryItStage>
    </>
  )
}

const frame: CSSProperties = {
  height: 360,
  inlineSize: 'min(100%, 600px)',
  overflow: 'auto',
  border: '1px solid var(--md-sys-color-outline-variant)',
  borderRadius: 16,
  background: 'var(--md-sys-color-surface)',
  color: 'var(--md-sys-color-on-surface)',
}

function TestBench() {
  const [q, setQ] = useState('')
  const [view, setView] = useState<SearchViewChoice>('auto')
  return (
    <>
      <h3>Inside a TopAppBar</h3>
      <p className="site-caption">
        The bar is a direct child and takes the title's place: Surface Container, and Surface Container Highest when the
        box scrolls.
      </p>
      <Knobs>
        <EnumKnob label="View" value={view} options={VIEWS} onChange={setView} />
      </Knobs>
      <div style={frame}>
        <TopAppBar>
          <TopAppBarLeading>
            <IconButton label="Back">
              <ArrowBackIcon />
            </IconButton>
          </TopAppBarLeading>
          <Search view={view} value={q} onValueChange={setQ}>
            <SearchBar label="Search the inbox" placeholder="Search the inbox" />
            <SearchView>
              {filterFruits(q)
                .slice(0, q ? 6 : 0)
                .map((f) => (
                  <SearchSuggestion key={f.id} value={f.name} />
                ))}
            </SearchView>
          </Search>
          <TopAppBarActions>
            <IconButton label="More options">
              <MoreVertIcon />
            </IconButton>
          </TopAppBarActions>
        </TopAppBar>
        <div style={{ padding: 'var(--md-sys-space-200)', display: 'grid', gap: 'var(--md-sys-space-200)' }}>
          {Array.from({ length: 16 }, (_, i) => (
            <p key={i} style={{ margin: 0 }}>
              {i + 1}. Content to scroll under the bar.
            </p>
          ))}
        </div>
      </div>

      <h3>Disabled</h3>
      <Search defaultValue="mate">
        <SearchBar label="Search (disabled)" disabled>
          <SearchBarLeading>
            <SearchIcon />
          </SearchBarLeading>
        </SearchBar>
      </Search>
    </>
  )
}

export const searchDoc: ComponentDoc = {
  components: ['Search', 'SearchBar', 'SearchBarLeading', 'SearchBarTrailing', 'SearchView', 'SearchSuggestionGroup', 'SearchSuggestionGroupLabel', 'SearchSuggestion'],
  summary: (
    <p>
      A search bar with suggestions, as a WAI-ARIA combobox. The suggestions open below the bar in medium and wider windows,
      and in a full-screen view in compact ones. The app provides and filters the suggestions.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/search/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Searching the app or a long collection, with suggestions while typing.',
      'Recent searches the app keeps, which the user can remove.',
      <>A search field in the top app bar (as a direct child of <a href="#top-app-bar">TopAppBar</a>).</>,
      'A plain search field in a form, without suggestions.',
    ],
    instead: [
      <><a href="#select">Select</a> to choose one value from a fixed list.</>,
      <><a href="#text-field">TextField</a> for free text that is not a search.</>,
      <><a href="#chips">Chips</a> (FilterChip) to filter a list by known categories.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Search',
      required: true,
      note: 'the <search> region, shares the state',
      children: [
        { name: 'SearchBar', required: true, note: 'the input; needs a name', children: [{ name: 'SearchBarLeading', note: 'icon or IconButton' }, { name: 'SearchBarTrailing', note: 'IconButtons or an avatar' }] },
        {
          name: 'SearchView',
          note: 'the suggestions; makes the input a combobox',
          children: [{ name: 'SearchSuggestionGroup', children: [{ name: 'SearchSuggestionGroupLabel', note: 'names the group' }, { name: 'SearchSuggestion' }] }, { name: 'SearchSuggestion', note: 'ListItem parts as children' }],
        },
      ],
    },
    note: (
      <>
        <p>
          Without a <code>SearchView</code> the input is a plain search field. The bar adds the clear button by itself
          while there is text. A part outside its <code>Search</code> throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          A suggestion takes <code>ListItemLeading</code>, <code>ListItemHeadline</code>, <code>ListItemSupporting</code> and{' '}
          <code>ListItemTrailing</code>; with no children it shows its text. No controls inside: an option cannot contain
          interactive elements.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'rich-suggestions', title: 'Groups and rich suggestions', file: ex.RichSuggestions!, stage: 'start' },
    {
      id: 'recent-searches',
      title: 'Recent searches',
      description: <p>There is no remove button for the pointer: offer a separate action such as "Clear history".</p>,
      file: ex.RecentSearches!,
      stage: 'start',
    },
    { id: 'loading', title: 'Remote search with loading', file: ex.Loading!, stage: 'start' },
    { id: 'in-top-app-bar', title: 'In a TopAppBar', file: ex.InTopAppBar! },
    { id: 'in-a-form', title: 'Without suggestions, in a form', file: ex.InAForm!, stage: 'start' },
  ],
  tryIt: TryIt,
  strings: ['search'],
  accessibility: {
    keyboard: {
      columns: ['Suggestions closed', 'Suggestions open'],
      rows: [
        { keys: ['↓', '↑'], actions: ['Opens the suggestions', 'Next or previous suggestion, wrapping around'] },
        { keys: ['Alt', '↓'], actions: ['Opens the suggestions', '—'] },
        { keys: ['Enter'], actions: ['Searches (onSubmit), then submits the form if there is one', 'Chooses the active suggestion, or searches'] },
        { keys: ['Escape'], actions: ['Clears the text', 'Closes the suggestions (the full-screen view too)'] },
        { keys: ['Delete'], actions: ['—', 'Removes the active suggestion if it has onRemove'] },
        { keys: ['Tab'], actions: ['Moves on', 'Closes the docked view; in full screen, focus stays inside'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'WAI-ARIA APG combobox with aria-activedescendant: focus stays in the input, the active suggestion is marked with aria-selected. The list is a listbox; groups are role="group" named by their SearchSuggestionGroupLabel, which the arrows skip.' },
      { title: 'Name', body: <>The bar needs <code>label</code>, <code>aria-labelledby</code> or <code>aria-label</code>: the <code>placeholder</code> is not a name. The root is a <code>&lt;search&gt;</code> landmark; with more than one on the page (this site has its own in the header), name each with <code>aria-label</code>.</> },
      { title: 'Full screen', body: 'In a compact window the view is a modal dialog with its own bar (back, the field, clear): focus is trapped inside, Escape and the back button close it, and focus returns to the bar. It opens only when the user interacts with the bar.' },
      { title: 'Announcements', body: 'The number of suggestions is announced in a polite live region half a second after the last change; loading and removing a suggestion are announced too (see Default strings).' },
      { title: 'Shortcuts', body: <>The search has no global shortcut of its own. This site's header search uses <kbd>/</kbd> and <kbd>Ctrl</kbd> <kbd>K</kbd>, and ignores <kbd>/</kbd> while you type in a field, so the examples here are not affected.</> },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'A combobox with aria-activedescendant: suggestions are options that do not take focus, built from the ListItem parts.', adrs: [26, 18] },
    { text: <>The view is docked or full screen by the window class (<code>view="auto"</code>: full screen under 600 px wide or 480 px tall, like Dialog and NavigationSuite), with a modal dialog shared with Dialog and the sheets.</>, adrs: [26, 25] },
    { text: 'The search stores and filters nothing: the app gets onSubmit, onSelect and onRemove.', adrs: [26] },
    { text: <><code>onValueChange(value, event)</code> with the event as second argument.</>, adrs: [34] },
  ],
  testBench: TestBench,
}

export function SearchPage() {
  return <ComponentPage doc={searchDoc} />
}
