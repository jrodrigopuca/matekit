import { useEffect, useState } from 'react'
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  type BottomSheetState,
  Button,
  Checkbox,
  DownloadIcon,
  EditIcon,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ShareIcon,
  SideSheet,
  SideSheetActions,
  SideSheetBack,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
  Switch,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/sheets/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/sheets/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const STOPS = Array.from({ length: 30 }, (_, i) => `Stop ${i + 1}`)
const FILTERS = ['Open now', 'Parking', 'Pets allowed', 'Accessible']

function Filters() {
  return (
    <div style={{ display: 'grid', gap: 12, padding: '0 16px 16px' }}>
      {FILTERS.map((f) => (
        <Checkbox key={f} defaultChecked={f === 'Open now'}>
          {f}
        </Checkbox>
      ))}
    </div>
  )
}

function StopList({ onPick }: { onPick?: (stop: string) => void }) {
  return (
    <List>
      {STOPS.map((p) => (
        <ListItem key={p}>
          <ListItemHeadline>{onPick ? <ListItemAction onClick={() => onPick(p)}>{p}</ListItemAction> : p}</ListItemHeadline>
        </ListItem>
      ))}
    </List>
  )
}

type Kind = 'bottom' | 'side'

function TryIt() {
  const [kind, setKind] = useState<Kind>('bottom')
  const [long, setLong] = useState(true)
  const [skip, setSkip] = useState(false)
  const [scrim, setScrim] = useState(true)
  const [back, setBack] = useState(false)
  const [open, setOpen] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 4))
  const scrimAttr = scrim ? '' : ' closeOnScrimClick={false}'
  const code =
    kind === 'bottom'
      ? [
          `<BottomSheet open={open} onClose={(reason) => setOpen(false)}${skip ? ' skipPartiallyExpanded' : ''}${scrimAttr}>`,
          '  <BottomSheetHandle />',
          '  <BottomSheetTitle>Route</BottomSheetTitle>',
          `  <BottomSheetContent>${long ? '<List>{/* 30 stops */}</List>' : '<p>…</p>'}</BottomSheetContent>`,
          '</BottomSheet>',
        ].join('\n')
      : [
          `<SideSheet open={open} onClose={(reason) => setOpen(false)}${scrimAttr}>`,
          '  <SideSheetHeader>',
          ...(back ? ['    <SideSheetBack onClick={() => setOpen(false)} />'] : []),
          '    <SideSheetTitle>Filters</SideSheetTitle>',
          '    <SideSheetClose />',
          '  </SideSheetHeader>',
          '  <SideSheetContent>…</SideSheetContent>',
          '  <SideSheetActions>…</SideSheetActions>',
          '</SideSheet>',
        ].join('\n')
  const close = (reason: string) => {
    note(`onClose("${reason}")`)
    setOpen(false)
  }
  return (
    <>
      <Knobs>
        <EnumKnob label="Sheet" value={kind} options={['bottom', 'side'] as const} names={{ bottom: 'BottomSheet', side: 'SideSheet' }} onChange={setKind} />
        {kind === 'bottom' && <BoolKnob label="Long content" value={long} onChange={setLong} />}
        {kind === 'bottom' && <BoolKnob label="Skip partially expanded" value={skip} onChange={setSkip} />}
        {kind === 'side' && <BoolKnob label="Back button" value={back} onChange={setBack} />}
        <BoolKnob label="Close on scrim click" value={scrim} onChange={setScrim} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {log.join('\n') || 'Events show up here.'}
          </pre>
        }
      >
        <Button variant="tonal" onClick={() => setOpen(true)}>
          Open the sheet
        </Button>
        <BottomSheet
          open={open && kind === 'bottom'}
          skipPartiallyExpanded={skip}
          closeOnScrimClick={scrim}
          onClose={close}
          onStateChange={(state, reason) => note(`onStateChange("${state}", "${reason}")`)}
        >
          <BottomSheetHandle />
          <BottomSheetTitle>Route</BottomSheetTitle>
          <BottomSheetContent>
            {long ? <StopList /> : <p style={{ margin: 0, padding: '0 16px 16px' }}>Departure 9:40 from platform 2.</p>}
          </BottomSheetContent>
        </BottomSheet>
        <SideSheet open={open && kind === 'side'} closeOnScrimClick={scrim} onClose={close}>
          <SideSheetHeader>
            {back && <SideSheetBack onClick={() => close('back (app)')} />}
            <SideSheetTitle>Filters</SideSheetTitle>
            <SideSheetClose />
          </SideSheetHeader>
          <SideSheetContent>
            <Filters />
          </SideSheetContent>
          <SideSheetActions>
            <Button size="sm" onClick={() => close('apply (app)')}>
              Apply
            </Button>
            <Button size="sm" variant="outlined" onClick={() => close('cancel (app)')}>
              Cancel
            </Button>
          </SideSheetActions>
        </SideSheet>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: los casos de antes, abribles desde la URL (`#sheets?open=long`) para capturas.
type Case = 'short' | 'long' | 'skip' | 'controlled' | 'progress' | 'side' | 'side-back'

const CASES: Record<Case, string> = {
  short: 'Short bottom sheet',
  long: 'Long bottom sheet (partial)',
  skip: 'Long, no partial state',
  controlled: 'Controlled state',
  progress: 'Progress in CSS',
  side: 'Modal side sheet',
  'side-back': 'Side sheet with back',
}

/** Caso abierto al cargar, desde la URL (`#sheets?open=long`): solo para capturas. */
function initialCase(): Case | null {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('open')
  return value && value in CASES ? (value as Case) : null
}

const ACTIONS = [
  { id: 'share', label: 'Share', Icon: ShareIcon },
  { id: 'edit', label: 'Edit', Icon: EditIcon },
  { id: 'download', label: 'Download', Icon: DownloadIcon },
]

function TestBench() {
  const [openCase, setOpenCase] = useState<Case | null>(initialCase)
  // Los enlaces de la nota cambian el hash sin recargar: escucharlo para abrir el caso.
  useEffect(() => {
    const onHash = () => {
      const c = initialCase()
      if (c) setOpenCase(c)
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  const [log, setLog] = useState<string[]>([])
  const [standardOpen, setStandardOpen] = useState(true)
  const [rtl, setRtl] = useState(false)
  const [sheetState, setSheetState] = useState<BottomSheetState>('partial')

  const note = (text: string) => setLog((l) => [text, ...l].slice(0, 5))
  const close = (why: string) => {
    note(why)
    setOpenCase(null)
  }
  const isOpen = (c: Case) => openCase === c

  return (
    <div dir={rtl ? 'rtl' : undefined}>
      <h3>Cases</h3>
      <div className="site-row">
        {(Object.keys(CASES) as Case[]).map((c) => (
          <Button key={c} variant="tonal" onClick={() => setOpenCase(c)}>
            {CASES[c]}
          </Button>
        ))}
        <Switch checked={rtl} onChange={(e) => setRtl(e.currentTarget.checked)}>
          RTL
        </Switch>
      </div>
      <p className="site-caption" aria-live="polite">
        Drag the handle (or anywhere outside the list, or the list with a finger from the very top) up or down; on
        release it decides by velocity and distance. Last events: {log.length ? log.join(' · ') : '—'}
      </p>

      <h3>Standard side sheet</h3>
      <div className="site-row">
        <Button variant="outlined" onClick={() => setStandardOpen((o) => !o)}>
          {standardOpen ? 'Hide' : 'Show'} the side sheet
        </Button>
      </div>
      <div
        style={{
          marginBlock: 16,
          display: 'flex',
          // Sin esto, el ancho mínimo del sheet (320) más el contenido ensancha la sección a 320 px.
          contain: 'inline-size',
          blockSize: 360,
          border: '1px solid var(--md-sys-color-outline-variant)',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <div style={{ flex: 1, minInlineSize: 0, padding: 16 }}>
          <p style={{ margin: 0 }}>Main content. The standard side sheet sits beside it, with a divider.</p>
        </div>
        <SideSheet modal={false} open={standardOpen} onClose={() => setStandardOpen(false)} style={{ maxInlineSize: '60%' }}>
          <SideSheetHeader>
            <SideSheetTitle>Details</SideSheetTitle>
            <SideSheetClose />
          </SideSheetHeader>
          <SideSheetContent>
            <Filters />
          </SideSheetContent>
          <SideSheetActions>
            <Button size="sm">Save</Button>
            <Button size="sm" variant="outlined" onClick={() => setStandardOpen(false)}>
              Cancel
            </Button>
          </SideSheetActions>
        </SideSheet>
      </div>

      <BottomSheet open={isOpen('short')} onClose={(reason) => close(`Short: ${reason}`)}>
        <BottomSheetHandle />
        <BottomSheetTitle>Actions</BottomSheetTitle>
        <BottomSheetContent>
          <List>
            {ACTIONS.map(({ id, label, Icon }) => (
              <ListItem key={id}>
                <ListItemLeading>
                  <Icon />
                </ListItemLeading>
                <ListItemHeadline>
                  <ListItemAction onClick={() => close(`Short: ${label}`)}>{label}</ListItemAction>
                </ListItemHeadline>
              </ListItem>
            ))}
          </List>
        </BottomSheetContent>
      </BottomSheet>

      {(['long', 'skip'] as const).map((c) => (
        <BottomSheet key={c} open={isOpen(c)} skipPartiallyExpanded={c === 'skip'} onClose={(reason) => close(`${CASES[c]}: ${reason}`)}>
          <BottomSheetHandle />
          <BottomSheetTitle>Route</BottomSheetTitle>
          <BottomSheetContent>
            <StopList onPick={(p) => close(`${CASES[c]}: ${p}`)} />
          </BottomSheetContent>
        </BottomSheet>
      ))}

      {/* Controlado: la página guarda el estado y lo cambia con sus botones; el arrastre, el asa y el
          foco solo lo piden. */}
      <BottomSheet
        open={isOpen('controlled')}
        onClose={(reason) => close(`Controlled: ${reason}`)}
        state={sheetState}
        onStateChange={(next, reason) => {
          note(`Controlled: ${next} (${reason})`)
          setSheetState(next)
        }}
      >
        <BottomSheetHandle />
        <BottomSheetTitle>State: {sheetState}</BottomSheetTitle>
        <BottomSheetContent>
          <div className="site-row" style={{ padding: '0 16px' }}>
            <Button size="sm" variant="tonal" disabled={sheetState === 'partial'} onClick={() => setSheetState('partial')}>
              Partial
            </Button>
            <Button size="sm" variant="tonal" disabled={sheetState === 'expanded'} onClick={() => setSheetState('expanded')}>
              Expanded
            </Button>
          </div>
          <p className="site-caption" style={{ padding: '0 16px' }}>
            Last events: {log.length ? log.join(' · ') : '—'}
          </p>
          <StopList />
        </BottomSheetContent>
      </BottomSheet>

      {/* Progreso: --mk-bottom-sheet-progress (0 cerrado, 1 expandido) lo heredan el contenido y el
          ::backdrop. El scrim se oscurece al subir y el aviso aparece recién al expandir. */}
      <style>{`
        .pg-sheet-progress::backdrop {
          background-color: color-mix(in srgb, var(--md-sys-color-scrim) calc(var(--mk-bottom-sheet-progress, 0) * 64%), transparent);
          transition: none;
        }
        .pg-sheet-progress .pg-sheet-reveal {
          opacity: clamp(0, (var(--mk-bottom-sheet-progress, 0) - 0.6) * 2.5, 1);
          translate: 0 calc((1 - var(--mk-bottom-sheet-progress, 0)) * 24px);
        }
      `}</style>
      <BottomSheet className="pg-sheet-progress" open={isOpen('progress')} onClose={(reason) => close(`Progress: ${reason}`)}>
        <BottomSheetHandle />
        <BottomSheetTitle>Route</BottomSheetTitle>
        <BottomSheetContent>
          <p className="site-caption pg-sheet-reveal" style={{ padding: '0 16px' }}>
            Expanded: the scrim reaches 64% and this note shows up; both follow the drag.
          </p>
          <StopList />
        </BottomSheetContent>
      </BottomSheet>

      {(['side', 'side-back'] as const).map((c) => (
        <SideSheet key={c} open={isOpen(c)} onClose={(reason) => close(`${CASES[c]}: ${reason}`)}>
          <SideSheetHeader>
            {c === 'side-back' && <SideSheetBack onClick={() => close(`${CASES[c]}: back`)} />}
            <SideSheetTitle>Filters</SideSheetTitle>
            <SideSheetClose />
          </SideSheetHeader>
          <SideSheetContent>
            <Filters />
          </SideSheetContent>
          <SideSheetActions>
            <Button size="sm" onClick={() => close(`${CASES[c]}: Apply`)}>
              Apply
            </Button>
            <Button size="sm" variant="outlined" onClick={() => close(`${CASES[c]}: Cancel`)}>
              Cancel
            </Button>
          </SideSheetActions>
        </SideSheet>
      ))}
    </div>
  )
}

export const sheetsDoc: ComponentDoc = {
  components: [
    'BottomSheet',
    'BottomSheetHandle',
    'BottomSheetTitle',
    'BottomSheetContent',
    'SideSheet',
    'SideSheetHeader',
    'SideSheetBack',
    'SideSheetTitle',
    'SideSheetClose',
    'SideSheetContent',
    'SideSheetActions',
  ],
  summary: (
    <p>
      Surfaces with secondary content anchored to an edge: a bottom sheet from the bottom of the window, with partially
      expanded and expanded states and dragging; a side sheet from the end edge. Both are modal by default, on the native{' '}
      <code>&lt;dialog&gt;</code> like <a href="#dialog">Dialog</a>, or standard (<code>modal={'{false}'}</code>) beside
      the content.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/bottom-sheets/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A bottom sheet for a short list of actions or details about something on screen, especially on a phone.',
      'A bottom sheet for long content the user can peek at and then expand (a route, a list of results).',
      'A side sheet for filters or details next to the content on a wide window.',
    ],
    instead: [
      <><a href="#dialog">Dialog</a> for a decision that needs an answer before going on.</>,
      <><a href="#menu">Menu</a> for a few commands next to the button that opens them.</>,
      <><a href="#pane-scaffold">PaneScaffold</a> for a supporting pane the window size decides, not the user (ADR-0030).</>,
      <><a href="#navigation-rail">ModalNavigationRail</a> for the app's destinations.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Sheets',
      note: 'two components',
      children: [
        {
          name: 'BottomSheet',
          required: true,
          children: [
            { name: 'BottomSheetHandle', note: 'first child; drag and button' },
            { name: 'BottomSheetTitle', note: 'the accessible name' },
            { name: 'BottomSheetContent', note: 'the only part that scrolls' },
          ],
        },
        {
          name: 'SideSheet',
          required: true,
          children: [
            {
              name: 'SideSheetHeader',
              children: [{ name: 'SideSheetBack', note: 'optional' }, { name: 'SideSheetTitle', note: 'the accessible name' }, { name: 'SideSheetClose' }],
            },
            { name: 'SideSheetContent', note: 'scrolls; no padding of its own' },
            { name: 'SideSheetActions', note: 'small buttons' },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          The title names the sheet (<code>aria-labelledby</code>); without one, pass <code>aria-label</code> or{' '}
          <code>aria-labelledby</code>. A part outside its sheet throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          A standard bottom sheet (<code>BottomSheet modal={'{false}'}</code>) goes as a child of a{' '}
          <a href="#pane-scaffold/standard-bottom-sheet">PaneScaffold</a>, or of an element with{' '}
          <code>position: relative</code>, against its bottom edge.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'partially-expanded',
      title: 'Partially expanded',
      description: (
        <p>
          A sheet taller than half the window opens at half its height. Drag it, or use the handle, to expand it. With{' '}
          <code>skipPartiallyExpanded</code> it opens expanded.
        </p>
      ),
      file: ex.PartiallyExpanded!,
    },
    {
      id: 'controlled-state',
      title: 'Controlled state',
      description: (
        <p>
          <code>state</code> and <code>onStateChange(state, reason)</code>, or <code>defaultState</code> uncontrolled. The
          current state is also in <code>data-state</code>.
        </p>
      ),
      file: ex.ControlledState!,
    },
    {
      id: 'reveal-on-expand',
      title: 'Following the drag in CSS',
      description: (
        <p>
          <code>--mk-bottom-sheet-progress</code> is the visible part of the sheet's height, from 0 to 1. The content and
          the <code>::backdrop</code> inherit it, so a stylesheet can also dim the scrim as the sheet rises.
        </p>
      ),
      file: ex.RevealOnExpand!,
    },
    {
      id: 'side-sheet',
      title: 'Modal side sheet',
      description: (
        <p>
          It enters from the end edge (the left one in RTL), full height, 320 px wide (<code>--mk-side-sheet-width</code>
          ). In a narrow window it leaves at least 48 px of scrim to tap.
        </p>
      ),
      file: ex.ModalSideSheet!,
    },
    {
      id: 'form-in-a-side-sheet',
      title: 'A form in a side sheet',
      description: (
        <>
          <p>
            <code>SideSheetContent</code> has no padding of its own (the kit leaves the content free), so give it yours: 24
            px at the sides (<code>--md-sys-space-300</code>) lines the fields up with <code>SideSheetActions</code>, which
            has 24 at the sides, and at least 8 on top keeps an outlined field's label clear of the scrolling edge. Without a back
            button the title starts at 16, as in the kit: content and actions share one edge, the header has its own.
            Fields in a narrow sheet look better full width (<code>inlineSize: '100%'</code>).
          </p>
          <p>
            The <code>&lt;form&gt;</code> goes inside <code>SideSheetContent</code>, the only part that scrolls, and its
            submit button lives in <code>SideSheetActions</code>, outside it: point the button at the form with{' '}
            <code>form={'{formId}'}</code>. Validation shows in the fields as anywhere else (see{' '}
            <a href="#forms">Forms</a>).
          </p>
        </>
      ),
      file: ex.FormInASideSheet!,
    },
    {
      id: 'standard-side-sheet',
      title: 'Standard side sheet',
      description: <p>An <code>&lt;aside&gt;</code> in the page flow, with no scrim and no trapped focus.</p>,
      file: ex.StandardSideSheet!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  strings: ['bottomSheet', 'sideSheet'],
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab', 'Shift+Tab'], actions: ['In a modal sheet, moves focus inside it; it never leaves it while open.'] },
        { keys: ['Escape'], actions: [<>In a modal sheet, asks to close with <code>onClose('escape')</code>.</>] },
        {
          keys: ['Enter', 'Space'],
          actions: [<>On the handle: expands the partial sheet, takes the expanded one to partial, or closes it when there is no partial state.</>],
        },
      ],
    },
    notes: [
      { title: 'Modal', body: <>Like <code>Dialog</code>: trapped focus, inert page, scrim, animated exit, and focus returned to the element that had it. While a modal bottom sheet is open the page does not scroll.</> },
      { title: 'Initial focus', body: 'The bottom sheet focuses its handle on open, so it goes first.' },
      { title: 'Handle', body: 'A button whose name follows its action: "Expand", "Collapse" or "Close" (BottomSheetHandle expandLabel, collapseLabel and closeLabel).' },
      { title: 'Focus outside the window', body: 'When focus lands on something the partial state leaves outside the window, the sheet expands (reason "focus").' },
      { title: 'Standard', body: <>A standard sheet is an <code>&lt;aside&gt;</code> (a complementary region) with no trapped focus. A hidden standard bottom sheet is <code>inert</code>.</> },
      { title: 'Description', body: <>None by default: point <code>aria-describedby</code> at a paragraph of your own if the sheet needs one.</> },
    ],
  },
  diagnostics: ['MK_SURFACE_UNNAMED', 'MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'On the native <dialog> with a modal base shared with Dialog and ModalNavigationRail; partial and expanded states; pointer-event dragging with the release decision ported from Compose; nested scrolling decided when the gesture starts.', adrs: [25] },
    { text: <>The app opens the sheet with <code>open</code> and the sheet asks to close with <code>onClose(reason)</code>, a request the app can refuse; the state axis is <code>onStateChange(state, reason)</code>.</>, adrs: [34] },
    { text: 'The standard bottom sheet lives in the PaneScaffold, which pads the panes for its peek.', adrs: [30] },
    { text: 'Described only on request, and warned in development when a modal sheet has no name.', adrs: [35] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      Open a case from the URL with <code>#sheets?open=short</code> (also <code>long</code>, <code>skip</code>,{' '}
      <code>controlled</code>, <code>progress</code>, <code>side</code> and <code>side-back</code>), for example{' '}
      <a href="#sheets?open=progress">the progress case</a>.
    </>
  ),
}

export function SheetsPage() {
  return <ComponentPage doc={sheetsDoc} />
}
