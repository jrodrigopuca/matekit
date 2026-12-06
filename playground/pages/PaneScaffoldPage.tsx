import { useEffect, useRef, useState } from 'react'
import {
  ArrowBackIcon,
  BookmarkIcon,
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  type BottomSheetState,
  HomeIcon,
  IconButton,
  InfoIcon,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  ListItemTrailing,
  NavigationSuite,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  Pane,
  PaneScaffold,
  type ListDetailPaneName,
  type PaneName,
  type PaneScaffoldVariant,
  SettingsIcon,
  StarIcon,
  type SupportingPaneName,
  Switch,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
  WINDOW_WIDTH,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/pane-scaffold/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/pane-scaffold/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const px = (n: number) => `${n} px`

// Los landmarks (ADR-0057; antes, la receta del ADR-0030): texto y no ejemplo vivo, porque el sitio ya tiene su
// <main> y el main automático quedaría anidado (los ejemplos vivos llevan mainLandmark={false}).
const LANDMARKS_RECIPE = `// Full screen: the current pane is the main landmark on its own.
<PaneScaffold pane={pane}>
  <NavigationSuite aria-label="Main">
    …
  </NavigationSuite>
  <Pane name="list" render={<section aria-label="Inbox" />}>
    …
  </Pane>
  <Pane name="detail" render={<section aria-labelledby="subject" />}>
    …
  </Pane>
</PaneScaffold>

// The app already has its own <main> around the scaffold:
<main>
  <PaneScaffold pane={pane} mainLandmark={false}>…</PaneScaffold>
</main>`

// M42 (hallado por mk-mail): llegar al panel de apoyo en un teléfono, con una URL por panel.
const SUPPORTING_RECIPE = `// /groups/<id>/ and /groups/<id>/about/ render the same screen,
// each with its pane (two routes, or one route that reads the path).
function GroupScreen({ id, pane }: { id: string; pane: SupportingPaneName }) {
  return (
    <PaneScaffold variant="supporting" pane={pane}>
      <Pane name="main" render={<section aria-labelledby="group" />}>
        <TopAppBar>
          <TopAppBarTitle id="group">Mate lovers</TopAppBarTitle>
          <TopAppBarActions className="to-details">
            <IconButton label="Group details" render={<Link href={\`/groups/\${id}/about/\`} />}>
              <InfoIcon />
            </IconButton>
          </TopAppBarActions>
        </TopAppBar>
        …
      </Pane>
      <Pane name="supporting" render={<section aria-labelledby="about" />}>
        <TopAppBar>
          <TopAppBarLeading className="to-main">
            <IconButton label="Back to Mate lovers" render={<Link href={\`/groups/\${id}/\`} />}>
              <ArrowBackIcon />
            </IconButton>
          </TopAppBarLeading>
          <TopAppBarTitle id="about" level={2}>About this group</TopAppBarTitle>
        </TopAppBar>
        …
      </Pane>
    </PaneScaffold>
  )
}

/* With two panes both are on screen: the buttons that move between them go. */
@container not style(--mk-pane-scaffold-panes: 1) {
  .to-details, .to-main { display: none; }
}`

/** Cuántos paneles muestra un scaffold de este ancho (los cortes de pane-scaffold.css). */
const paneCount = (width: number) => (width >= WINDOW_WIDTH.large ? 3 : width >= WINDOW_WIDTH.expanded ? 2 : 1)

/** El ancho de un elemento, en vivo. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry!.contentBoxSize[0]!.inlineSize)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

const NAMES: Record<PaneScaffoldVariant, readonly PaneName[]> = {
  'list-detail': ['list', 'detail', 'extra'],
  supporting: ['main', 'supporting', 'extra'],
}
type FrameWidth = 'fill' | '600' | '840' | '1200'

function TryIt() {
  const [variant, setVariant] = useState<PaneScaffoldVariant>('list-detail')
  const [pane, setPane] = useState<PaneName>('list')
  const [extra, setExtra] = useState(false)
  const [nav, setNav] = useState(false)
  const [frame, setFrame] = useState<FrameWidth>('fill')
  const [ref, width] = useWidth<HTMLDivElement>()
  // Al elegir un ancho, olvidar el que dejó el arrastre de la esquina (`resize` escribe `width`).
  useEffect(() => {
    ref.current?.style.removeProperty('width')
  }, [frame, ref])
  const names = NAMES[variant].filter((n) => extra || n !== 'extra')
  const shown = names.includes(pane) ? pane : names[0]!
  const code = [
    `<PaneScaffold${variant === 'supporting' ? ' variant="supporting"' : ''} pane="${shown}">`,
    ...(nav ? ['  <NavigationSuite aria-label="Main">…</NavigationSuite>'] : []),
    ...names.map((n) => `  <Pane name="${n}">…</Pane>`),
    '</PaneScaffold>',
  ].join('\n')
  const panes = names.map((n) => (
    <Pane key={n} name={n} render={<section aria-label={`Pane ${n}`} />}>
      <TopAppBar>
        <TopAppBarTitle level={3}>{n}</TopAppBarTitle>
      </TopAppBar>
      <p style={{ margin: 0, padding: '0 16px' }}>{n === shown ? 'The pane prop.' : 'Shown by priority.'}</p>
    </Pane>
  ))
  const navigation = nav && (
    <NavigationSuite aria-label="Main">
      <NavigationSuiteItem current>
        <NavigationSuiteItemIcon>
          <HomeIcon filled />
        </NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Home</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
      <NavigationSuiteItem>
        <NavigationSuiteItemIcon>
          <StarIcon />
        </NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
    </NavigationSuite>
  )
  return (
    <>
      <Knobs>
        <EnumKnob
          label="Variant"
          value={variant}
          options={['list-detail', 'supporting'] as const}
          onChange={(v) => {
            setVariant(v)
            setPane(NAMES[v][0]!)
          }}
        />
        <EnumKnob label="Pane" value={shown} options={names} onChange={setPane} />
        <BoolKnob label="Extra pane" value={extra} onChange={setExtra} />
        <BoolKnob label="NavigationSuite" value={nav} onChange={setNav} />
        <EnumKnob label="Frame width" value={frame} options={['fill', '600', '840', '1200'] as const} names={{ fill: '100%', 600: '600 px', 840: '840 px', 1200: '1200 px' }} onChange={setFrame} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <p className="site-caption" aria-live="polite">
            Scaffold width: {px(width)}, room for {paneCount(width)} {paneCount(width) === 1 ? 'pane' : 'panes'}. Drag the frame's
            corner to resize it; a fixed width wider than the column scrolls sideways.
          </p>
        }
      >
        {/* El marco puede ser más ancho que la columna (840 o 1200, para ver dos o tres paneles): se
            desplaza dentro de este contenedor, no la página. */}
        <div style={{ inlineSize: '100%', overflowX: 'auto' }}>
        <div
          ref={ref}
          style={{
            inlineSize: frame === 'fill' ? '100%' : `${frame}px`,
            minInlineSize: 200,
            resize: 'horizontal',
            overflow: 'hidden',
            border: '1px solid var(--md-sys-color-outline-variant)',
            borderRadius: 16,
          }}
        >
          {variant === 'supporting' ? (
            <PaneScaffold variant="supporting" pane={shown as SupportingPaneName} mainLandmark={false} style={{ blockSize: 320 }}>
              {navigation}
              {panes}
            </PaneScaffold>
          ) : (
            <PaneScaffold pane={shown as ListDetailPaneName} mainLandmark={false} style={{ blockSize: 320 }}>
              {navigation}
              {panes}
            </PaneScaffold>
          )}
        </div>
        </div>
      </TryItStage>
    </>
  )
}

// --- Banco de pruebas: las demostraciones de antes, en inglés ---

const MESSAGES = Array.from({ length: 24 }, (_, i) => {
  const base = [
    { from: 'Ana Rivas', initials: 'AR', subject: 'Thursday meeting', body: 'Shall we meet on Thursday at 10 to go over the budget? I will bring the quarter numbers.' },
    { from: 'Martín Gómez', initials: 'MG', subject: 'Trip photos', body: 'Here is the link to the photos; let me know if any of them does not load.' },
    { from: 'Lucía Pérez', initials: 'LP', subject: 'November invoice', body: 'The invoice is attached. It is due on the 10th of next month.' },
  ][i % 3]!
  return { id: `m${i + 1}`, when: i === 0 ? '10:24' : `Nov ${(i % 28) + 1}`, ...base }
})

const PARAGRAPHS = Array.from(
  { length: 12 },
  (_, i) => `Paragraph ${i + 1} of the message, long enough for the pane to scroll and show how its bar sticks to the top and changes color.`,
)

function AppNav() {
  return (
    <NavigationSuite aria-label="Main">
      <NavigationSuiteItem href="#pane-scaffold" current onClick={(e) => e.preventDefault()}>
        <NavigationSuiteItemIcon>
          <HomeIcon filled />
        </NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
      <NavigationSuiteItem href="#pane-scaffold" onClick={(e) => e.preventDefault()}>
        <NavigationSuiteItemIcon>
          <StarIcon />
        </NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
      <NavigationSuiteItem href="#pane-scaffold" onClick={(e) => e.preventDefault()}>
        <NavigationSuiteItemIcon>
          <SettingsIcon />
        </NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Settings</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
    </NavigationSuite>
  )
}

/** Lista y detalle: la List en el panel de 360, una barra por panel y el detalle con volver. */
function ListDetailDemo() {
  const [current, setCurrent] = useState<ListDetailPaneName>('list')
  const [open, setOpen] = useState('m1')
  const [nav, setNav] = useState(true)
  const [extra, setExtra] = useState(false)
  const message = MESSAGES.find((m) => m.id === open) ?? MESSAGES[0]!
  return (
    <>
      <div className="site-row">
        <Switch checked={nav} onChange={(e) => setNav(e.currentTarget.checked)}>
          With NavigationSuite
        </Switch>
        <Switch checked={extra} onChange={(e) => setExtra(e.currentTarget.checked)}>
          Extra pane
        </Switch>
        <span className="site-caption">
          Current pane: <code>{current}</code>
        </span>
      </div>
      <PaneScaffold pane={current} mainLandmark={false} className="pg-panes-frame">
        {nav && <AppNav />}
        <Pane name="list" render={<section aria-label="Messages" />}>
          <TopAppBar>
            <TopAppBarTitle level={4}>Inbox</TopAppBarTitle>
          </TopAppBar>
          <List aria-label="Messages">
            {MESSAGES.map((m) => (
              <ListItem key={m.id}>
                <ListItemLeading variant="avatar">
                  <span aria-hidden="true">{m.initials}</span>
                </ListItemLeading>
                <ListItemHeadline>
                  <ListItemAction
                    href={`#pane-scaffold-${m.id}`}
                    current={m.id === open}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(m.id)
                      setCurrent('detail')
                    }}
                  >
                    {m.from}
                  </ListItemAction>
                </ListItemHeadline>
                <ListItemSupporting>{m.subject}</ListItemSupporting>
                <ListItemTrailing>{m.when}</ListItemTrailing>
              </ListItem>
            ))}
          </List>
        </Pane>
        <Pane name="detail" render={<section aria-label="Message" />}>
          <TopAppBar size="md">
            {/* Volver solo hace falta con un panel: con dos, la lista ya se ve (CSS de la app). */}
            <TopAppBarLeading className="pg-panes-back">
              <IconButton label="Back to the list" onClick={() => setCurrent('list')}>
                <ArrowBackIcon />
              </IconButton>
            </TopAppBarLeading>
            <TopAppBarTitle level={4}>{message.subject}</TopAppBarTitle>
            <TopAppBarSubtitle>{message.from}</TopAppBarSubtitle>
            <TopAppBarActions>
              <IconButton label="Save">
                <BookmarkIcon />
              </IconButton>
              {extra && (
                <IconButton label="Information" onClick={() => setCurrent('extra')}>
                  <InfoIcon />
                </IconButton>
              )}
            </TopAppBarActions>
          </TopAppBar>
          <div className="pg-panes-body">
            <p>{message.body}</p>
            {PARAGRAPHS.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Pane>
        {extra && (
          <Pane name="extra" render={<aside aria-label="Information" />}>
            <TopAppBar>
              <TopAppBarLeading className="pg-panes-back-extra">
                <IconButton label="Back to the message" onClick={() => setCurrent('detail')}>
                  <ArrowBackIcon />
                </IconButton>
              </TopAppBarLeading>
              <TopAppBarTitle level={4}>Information</TopAppBarTitle>
            </TopAppBar>
            <div className="pg-panes-body">
              <p>From: {message.from}</p>
              <p>Received: {message.when}</p>
            </div>
          </Pane>
        )}
      </PaneScaffold>
    </>
  )
}

/** Contenido con panel de apoyo. */
function SupportingDemo() {
  const [current, setCurrent] = useState<SupportingPaneName>('main')
  return (
    <PaneScaffold variant="supporting" pane={current} mainLandmark={false} className="pg-panes-frame pg-panes-short">
      <Pane name="main" render={<section aria-label="Article" />}>
        <TopAppBar>
          <TopAppBarTitle level={4}>How to brew a good mate</TopAppBarTitle>
          <TopAppBarActions>
            <IconButton label="Related" className="pg-panes-to-supporting" onClick={() => setCurrent('supporting')}>
              <InfoIcon />
            </IconButton>
          </TopAppBarActions>
        </TopAppBar>
        <div className="pg-panes-body">
          {PARAGRAPHS.slice(0, 6).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Pane>
      <Pane name="supporting" render={<aside aria-label="Related" />}>
        <TopAppBar>
          <TopAppBarLeading className="pg-panes-back">
            <IconButton label="Back to the article" onClick={() => setCurrent('main')}>
              <ArrowBackIcon />
            </IconButton>
          </TopAppBarLeading>
          <TopAppBarTitle level={4}>Related</TopAppBarTitle>
        </TopAppBar>
        <List>
          {['Yerba and water', 'Bombillas', 'Gourd mates', 'Thermoses'].map((t) => (
            <ListItem key={t}>
              <ListItemHeadline>{t}</ListItemHeadline>
            </ListItem>
          ))}
        </List>
      </Pane>
    </PaneScaffold>
  )
}

const PLACES = Array.from({ length: 12 }, (_, i) => ({ name: `Stop ${i + 1}`, where: `${(i + 1) * 120} m` }))

/** Bottom sheet standard: asomado sobre el contenido, que sigue usable. */
function StandardSheetDemo() {
  const [open, setOpen] = useState(true)
  const [closable, setClosable] = useState(false)
  const [state, setState] = useState<BottomSheetState>('partial')
  return (
    <>
      <div className="site-row">
        <Switch checked={open} onChange={(e) => setOpen(e.currentTarget.checked)}>
          Visible (open)
        </Switch>
        <Switch checked={closable} onChange={(e) => setClosable(e.currentTarget.checked)}>
          Can be hidden by dragging (onClose)
        </Switch>
        <span className="site-caption">
          State: <code>{state}</code>
        </span>
      </div>
      <PaneScaffold variant="supporting" mainLandmark={false} className="pg-panes-frame pg-panes-short">
        <Pane name="main" render={<section aria-label="Map" />}>
          <TopAppBar>
            <TopAppBarTitle level={4}>Nearby stops</TopAppBarTitle>
          </TopAppBar>
          <div className="pg-panes-body">
            {PARAGRAPHS.slice(0, 8).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Pane>
        <Pane name="supporting" render={<aside aria-label="Filters" />}>
          <TopAppBar>
            <TopAppBarTitle level={4}>Filters</TopAppBarTitle>
          </TopAppBar>
        </Pane>
        <BottomSheet
          modal={false}
          open={open}
          state={state}
          onStateChange={(next) => setState(next)}
          onClose={closable ? () => setOpen(false) : undefined}
        >
          <BottomSheetHandle />
          <BottomSheetTitle>Stops</BottomSheetTitle>
          <BottomSheetContent>
            <List>
              {PLACES.map((p) => (
                <ListItem key={p.name}>
                  <ListItemHeadline>{p.name}</ListItemHeadline>
                  <ListItemTrailing>{p.where}</ListItemTrailing>
                </ListItem>
              ))}
            </List>
          </BottomSheetContent>
        </BottomSheet>
      </PaneScaffold>
    </>
  )
}

function TestBench() {
  return (
    <>
      <h3>List and detail</h3>
      <ListDetailDemo />
      <p className="site-caption">
        With one pane, choosing a message goes to the detail and back returns to the list where it was. With two, the
        back button is hidden by the app's container query.
      </p>
      <h3>Content with a supporting pane</h3>
      <SupportingDemo />
      <h3>Standard bottom sheet</h3>
      <StandardSheetDemo />
      <p className="site-caption">The handle toggles peeking and expanded (with the keyboard, Tab and Enter); so does dragging.</p>
    </>
  )
}

export const paneScaffoldDoc: ComponentDoc = {
  components: ['PaneScaffold', 'Pane'],
  summary: (
    <p>
      Material 3 pane layout: list and detail, or content with a supporting pane, showing one, two or three panes like
      Compose's <code>ListDetailPaneScaffold</code> and <code>SupportingPaneScaffold</code>. It counts panes by{' '}
      <strong>its own width</strong>, not the window's: 1 pane below {px(WINDOW_WIDTH.expanded)}, 2 from there and 3
      from {px(WINDOW_WIDTH.large)}. The examples on this page are as wide as the text column, under 840 px, so they show
      one pane; <a href="#pane-scaffold/try-it">Try it</a> makes the frame 840 or 1200 px wide (scrolling sideways),
      resizable from its corner, and shows the measured width.
    </p>
  ),
  specUrl: 'https://m3.material.io/foundations/layout/canonical-layouts/list-detail',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'A list whose items open a detail: mail, messages, settings, files.',
      'Main content with related content beside it on wide screens (a supporting pane).',
      'A screen-level layout that adapts from one pane on a phone to two or three on a large window.',
    ],
    instead: [
      <><a href="#sheets">SideSheet</a> for content the user opens and closes, not what the width decides (ADR-0030).</>,
      <><a href="#navigation-suite">NavigationSuite</a> alone for the app's destinations, without panes.</>,
      <><a href="#layout">Stack and Group</a> for layout inside a pane.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'PaneScaffold',
      required: true,
      children: [
        { name: 'NavigationSuite', note: 'optional; rail at the start or bar at the bottom' },
        { name: 'Pane', required: true, note: 'list or main', children: [{ name: 'TopAppBar', note: 'first child; sticks in the pane' }] },
        { name: 'Pane', note: 'detail or supporting; without it, the one pane fills the width' },
        { name: 'Pane', note: 'extra, optional' },
        { name: 'BottomSheet', note: 'standard (modal={false}), optional' },
      ],
    },
    note: (
      <>
        <p>
          Panes go as direct children, in start-to-end order (list, detail, extra; or main, supporting, extra), which is
          also the reading and Tab order. A <code>Pane</code> with a name from the other variant is never shown and warns{' '}
          <code>MK_PANE_NOT_IN_VARIANT</code>.
        </p>
        <p>
          Only the panes that exist take room: a screen with a single <code>Pane</code> (nothing to support it yet) fills
          the width at every size, with no empty column.
        </p>
        <p id="landmarks">
          <strong>Landmarks.</strong> The pane that is the <code>pane</code> is the page's <code>main</code> on its own (
          <code>role="main"</code>), with no code in the app: on a phone, whichever pane is on screen; with two panes, the
          one the user is looking at. There is always exactly one visible <code>main</code>, and the{' '}
          <code>NavigationSuite</code> is a <code>&lt;nav&gt;</code> outside it. Make each pane a named{' '}
          <code>&lt;section&gt;</code> with <code>render</code>, so the others are named regions. It works when the panes
          come from components of their own (a Next.js page inside a layout), it is already in the server HTML, and
          changing <code>pane</code> moves the attribute without mounting the pane again. A <code>role</code> of your own
          on a <code>Pane</code> wins, so the recipe before 0.5.0 (a <code>role</code> the app computed per pane) still works, and a{' '}
          <code>render</code> element that is already a landmark (<code>&lt;main&gt;</code>, <code>&lt;nav&gt;</code>,{' '}
          <code>&lt;aside&gt;</code>) keeps it; a fixed <code>render={'{<main />}'}</code> is only for a screen that ever
          has one pane. If the app already wraps the scaffold in its own <code>&lt;main&gt;</code>, set{' '}
          <code>mainLandmark={'{false}'}</code>: a page has only one <code>main</code>.
        </p>
        <pre className="site-code">
          <code>{LANDMARKS_RECIPE}</code>
        </pre>
        <p id="supporting-on-a-phone">
          <strong>Reaching the supporting pane on a phone.</strong> Below {px(WINDOW_WIDTH.expanded)} the scaffold shows only
          the <code>pane</code>, so the supporting content needs a way in and a way back. Give it its own URL (
          <code>/groups/&lt;id&gt;/</code> shows the main pane, <code>/groups/&lt;id&gt;/about/</code> the supporting one):
          a button in the main pane links to it, a back button in the supporting pane links back, the browser's back button
          and a shared link just work, and the landmark follows <code>pane</code>. Hide both buttons when two panes show,
          with a style query on <code>--mk-pane-scaffold-panes</code>. Without a router, keep <code>pane</code> in state and push a history entry
          when you change it (<code>history.pushState</code>, and set <code>pane</code> again on <code>popstate</code>), so
          back still returns to the main pane. A <code>SideSheet</code> is not the way in: it is content the user opens, not
          what the width decides (ADR-0030).
        </p>
        <pre className="site-code">
          <code>{SUPPORTING_RECIPE}</code>
        </pre>
      </>
    ),
  },
  examples: [
    {
      id: 'supporting-pane',
      title: 'Supporting pane',
      description: (
        <p>
          The supporting pane is 360 px wide (412 from {px(WINDOW_WIDTH.large)}); the main pane takes the rest, with 24
          between them.
        </p>
      ),
      file: ex.Supporting!,
      stage: 'start',
    },
    {
      id: 'what-is-shown',
      title: 'Depending on what is shown',
      description: (
        <>
          <p>
            The scaffold publishes how many panes it shows, by the same rules as its layout, so the app never repeats the
            840 and 1200 px breakpoints. In CSS, <code>--mk-pane-scaffold-panes</code> (<code>1</code>, <code>2</code> or{' '}
            <code>3</code>) on everything inside it, read with a style query:{' '}
            <code>@container not style(--mk-pane-scaffold-panes: 1) {'{ .back { display: none } }'}</code> hides a back
            button when more than one pane shows, as in the overview; it is CSS, so the server HTML is already right. It
            counts the panes shown, not the ones that fit: a single <code>Pane</code> is <code>1</code> at any width.
          </p>
          <p>
            In app logic, <code>usePaneScaffold()</code> in any descendant returns <code>{'{ panes, isShown(name) }'}</code>,
            like Compose's per-pane state, or <code>null</code> on the server and during hydration. Here a row is{' '}
            <code>current</code> only while its detail is on screen; turn on the wide frame to see it marked. Outside a{' '}
            <code>PaneScaffold</code> it throws <code>MK_PART_OUTSIDE_PARENT</code>.
          </p>
        </>
      ),
      file: ex.WhatIsShown!,
      stage: 'start',
    },
    {
      id: 'with-navigation',
      title: 'With a NavigationSuite',
      description: (
        <p>
          Unlike the panes, rail or bar is decided by the <strong>window</strong> (ADR-0029): resize the browser, not the
          frame. Panes stick to the rail.
        </p>
      ),
      file: ex.WithNavigation!,
      stage: 'start',
    },
    {
      id: 'standard-bottom-sheet',
      title: 'Standard bottom sheet',
      description: (
        <p>
          <code>BottomSheet modal={'{false}'}</code> peeks 56 px (80 with a title; <code>--mk-bottom-sheet-peek-height</code>
          ) over the panes, with no scrim: what is behind stays usable. Without <code>onClose</code> it cannot be hidden by
          dragging. See <a href="#sheets">Sheets</a>.
        </p>
      ),
      file: ex.StandardBottomSheet!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'Hidden panes', body: 'Panes the width leaves out stay mounted but hidden, also from accessibility; their state and scroll position are kept.' },
      { title: 'Order', body: 'DOM order is start-to-end, so reading and Tab order follow what is on screen.' },
      {
        title: 'Landmarks',
        body: (
          <>
            The pane that is the <code>pane</code> gets <code>role="main"</code> on its own, so exactly one{' '}
            <code>main</code> is always visible, also on a phone, and the navigation stays outside it. Make each pane a
            named <code>&lt;section&gt;</code> with <code>render</code> so the others are named regions. A{' '}
            <code>role</code> of your own wins. With your own <code>&lt;main&gt;</code> around the scaffold, set{' '}
            <code>mainLandmark={'{false}'}</code> (<a href="#pane-scaffold/landmarks">more</a>); the examples on this page
            do, because the site already has its <code>main</code>.
          </>
        ),
      },
      {
        title: 'One pane',
        body: (
          <>
            With one pane, the app moves between panes with <code>pane</code>; give the detail (or the supporting pane) a back
            button and hide it with a style query on <code>--mk-pane-scaffold-panes</code> when two panes show. Back should also work with the browser's
            button: a URL per pane, or a history entry (<a href="#pane-scaffold/supporting-on-a-phone">recipe</a>).
          </>
        ),
      },
      { title: 'Safe areas', body: <>With <code>viewport-fit=cover</code>, the scaffold keeps panes inside <code>env(safe-area-inset-*)</code>, except where the NavigationSuite already takes them.</> },
    ],
  },
  diagnostics: ['MK_PANE_NOT_IN_VARIANT', 'MK_RENDER_NOT_ELEMENT'],
  decisions: [
    {
      text: (
        <>
          Universal: a grid that changes with its own width through container queries (
          <code>@container mk-pane-scaffold</code>), hidden panes kept mounted, surface from 600, safe areas in one place,
          and the standard bottom sheet.
        </>
      ),
      adrs: [30],
    },
    { text: 'The NavigationSuite inside still follows the window, with its own media queries.', adrs: [29] },
    {
      text: (
        <>
          It publishes how many panes it shows: <code>--mk-pane-scaffold-panes</code> from the same container queries, and{' '}
          <code>usePaneScaffold()</code>, which reads it (and which panes are visible) from the CSS through a small client
          part inside the scaffold; the scaffold still renders from a Server Component.
        </>
      ),
      adrs: [53, 24],
    },
    {
      text: (
        <>
          The current pane is the <code>main</code> landmark without app code: <code>Pane</code> stays universal and draws
          its element through a small client part that reads the current pane from the scaffold's context (also for panes
          drawn by other components, and in the server HTML); a <code>role</code> of your own wins, and{' '}
          <code>mainLandmark={'{false}'}</code> turns it off. It replaces the manual recipe of ADR-0030.
        </>
      ),
      adrs: [57, 30],
    },
    { text: <>The current pane is <code>pane</code>, not <code>current</code>, which names a navigation destination.</>, adrs: [34] },
    { text: 'A TopAppBar as the first child of a pane sticks and collapses with that pane’s scroll.', adrs: [24] },
  ],
  testBench: TestBench,
}

export function PaneScaffoldPage() {
  return <ComponentPage doc={paneScaffoldDoc} />
}
