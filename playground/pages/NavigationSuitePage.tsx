import { useState, type ReactNode } from 'react'
import {
  Badge,
  BookmarkIcon,
  EditIcon,
  Fab,
  FavoriteIcon,
  HomeIcon,
  IconButton,
  MenuIcon,
  ModalNavigationRail,
  ModalNavigationRailClose,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  NavigationSuite,
  NavigationSuiteHeader,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  WINDOW_HEIGHT,
  WINDOW_WIDTH,
  type NavigationSuiteLayout,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/navigation-suite/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/navigation-suite/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

/** Los destinos, como datos: se escriben una vez y se dibujan en la suite y en el rail modal. */
const DESTINATIONS: { id: string; label: string; icon: string; render: (active: boolean) => ReactNode; badge?: ReactNode; badgeCode?: string }[] = [
  { id: 'home', label: 'Home', icon: 'HomeIcon', render: (a) => <HomeIcon filled={a} /> },
  { id: 'favorites', label: 'Favorites', icon: 'StarIcon', render: (a) => <StarIcon filled={a} />, badge: <Badge label="New" />, badgeCode: '<Badge label="New" />' },
  { id: 'search', label: 'Search', icon: 'SearchIcon', render: (a) => <SearchIcon filled={a} /> },
  { id: 'saved', label: 'Saved', icon: 'BookmarkIcon', render: (a) => <BookmarkIcon filled={a} />, badge: <Badge label="3 new">3</Badge>, badgeCode: '<Badge label="3 new">3</Badge>' },
  { id: 'liked', label: 'Liked', icon: 'FavoriteIcon', render: (a) => <FavoriteIcon filled={a} /> },
  { id: 'settings', label: 'Settings', icon: 'SettingsIcon', render: (a) => <SettingsIcon filled={a} /> },
]

const LAYOUTS: NavigationSuiteLayout[] = ['auto', 'bar', 'rail', 'none']
const COUNTS = ['3', '4', '5', '6'] as const
const px = (n: number) => `${n} px`

function TryIt() {
  const [layout, setLayout] = useState<NavigationSuiteLayout>('auto')
  const [count, setCount] = useState<(typeof COUNTS)[number]>('4')
  const [header, setHeader] = useState(true)
  const [labels, setLabels] = useState(true)
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const shown = DESTINATIONS.slice(0, Number(count))
  const current = shown.some((d) => d.id === active) ? active : (shown[0]?.id ?? '')
  const code = [
    `<NavigationSuite aria-label="Main"${layout === 'auto' ? '' : ` layout="${layout}"`}${labels ? '' : ' labels="hidden"'}>`,
    ...(header
      ? [
          '  <NavigationSuiteHeader>',
          '    <IconButton label="Open navigation" aria-haspopup="dialog" size="md" shape="square" onClick={…}><MenuIcon /></IconButton>',
          '    <Fab label="Write" color="tertiary-container"><EditIcon /></Fab>',
          '  </NavigationSuiteHeader>',
        ]
      : []),
    ...shown.flatMap((d) => {
      const on = d.id === current
      return [
        `  <NavigationSuiteItem${on ? ' current' : ''} href="/${d.id}">`,
        `    <NavigationSuiteItemIcon><${d.icon}${on ? ' filled' : ''} /></NavigationSuiteItemIcon>`,
        `    <NavigationSuiteItemLabel>${d.label}</NavigationSuiteItemLabel>`,
        ...(d.badgeCode ? [`    ${d.badgeCode}`] : []),
        '  </NavigationSuiteItem>',
      ]
    }),
    '</NavigationSuite>',
  ].join('\n')
  return (
    <>
      <Knobs>
        <EnumKnob label="Layout" value={layout} options={LAYOUTS} onChange={setLayout} />
        <EnumKnob label="Destinations" value={count} options={COUNTS} onChange={setCount} />
        <BoolKnob label="Header (rail only)" value={header} onChange={setHeader} />
        <BoolKnob label="Labels" value={labels} onChange={setLabels} />
      </Knobs>
      <TryItStage code={code}>
        {/* La app ubica la suite con las mismas media queries: abajo la barra, al inicio el rail. */}
        <div className="pg-suite-frame" data-layout={layout} style={{ inlineSize: '100%' }}>
          <NavigationSuite aria-label="Main" layout={layout} labels={labels ? 'visible' : 'hidden'} className="pg-suite-nav">
            {header && (
              <NavigationSuiteHeader>
                <IconButton label="Open navigation" aria-haspopup="dialog" size="md" shape="square" onClick={() => setOpen(true)}>
                  <MenuIcon />
                </IconButton>
                <Fab label="Write" color="tertiary-container">
                  <EditIcon />
                </Fab>
              </NavigationSuiteHeader>
            )}
            {shown.map((d) => (
              <NavigationSuiteItem key={d.id} current={d.id === current} onClick={() => setActive(d.id)}>
                <NavigationSuiteItemIcon>{d.render(d.id === current)}</NavigationSuiteItemIcon>
                <NavigationSuiteItemLabel>{d.label}</NavigationSuiteItemLabel>
                {d.badge}
              </NavigationSuiteItem>
            ))}
          </NavigationSuite>
          <div className="pg-suite-content">{shown.find((d) => d.id === current)?.label}</div>
        </div>
        {/* El menú del rail abre el rail expandido modal con los mismos destinos (los datos de arriba). */}
        <ModalNavigationRail open={open} onClose={() => setOpen(false)}>
          <NavigationRailHeader>
            <ModalNavigationRailClose />
          </NavigationRailHeader>
          {shown.map((d) => (
            <NavigationRailItem key={d.id} current={d.id === current} onClick={() => setActive(d.id)}>
              <NavigationRailItemIcon>{d.render(d.id === current)}</NavigationRailItemIcon>
              <NavigationRailItemLabel>{d.label}</NavigationRailItemLabel>
              {d.badge}
            </NavigationRailItem>
          ))}
        </ModalNavigationRail>
      </TryItStage>
      <p className="site-caption">
        Six destinations go over the limit unless the layout is <code>rail</code>: the console shows{' '}
        <code>MK_NAVIGATION_TOO_MANY_DESTINATIONS</code> in development.
      </p>
    </>
  )
}

function TestBench() {
  return (
    <>
      <h3>Forced layout</h3>
      <div className="pg-suite-fixed">
        <figure>
          <figcaption>
            <code>layout="bar"</code>
          </figcaption>
          <NavigationSuite aria-label="Fixed bar" layout="bar">
            {DESTINATIONS.slice(0, 3).map((d, i) => (
              <NavigationSuiteItem key={d.id} current={i === 0}>
                <NavigationSuiteItemIcon>{d.render(i === 0)}</NavigationSuiteItemIcon>
                <NavigationSuiteItemLabel>{d.label}</NavigationSuiteItemLabel>
              </NavigationSuiteItem>
            ))}
          </NavigationSuite>
        </figure>
        <figure>
          <figcaption>
            <code>layout="rail"</code>
          </figcaption>
          <div className="pg-suite-rail-box">
            <NavigationSuite aria-label="Fixed rail" layout="rail">
              {DESTINATIONS.slice(0, 3).map((d, i) => (
                <NavigationSuiteItem key={d.id} current={i === 0}>
                  <NavigationSuiteItemIcon>{d.render(i === 0)}</NavigationSuiteItemIcon>
                  <NavigationSuiteItemLabel>{d.label}</NavigationSuiteItemLabel>
                  {d.badge}
                </NavigationSuiteItem>
              ))}
            </NavigationSuite>
          </div>
        </figure>
      </div>
    </>
  )
}

export const navigationSuiteDoc: ComponentDoc = {
  components: ['NavigationSuite', 'NavigationSuiteHeader', 'NavigationSuiteBarFab', 'NavigationSuiteItem', 'NavigationSuiteItemIcon', 'NavigationSuiteItemLabel'],
  summary: (
    <p>
      Adaptive navigation: write the destinations once and get a <a href="#navigation-bar">NavigationBar</a> or a
      collapsed <a href="#navigation-rail">NavigationRail</a> depending on the <strong>window</strong>, like Compose's{' '}
      <code>NavigationSuiteScaffold</code>. The choice is CSS, so it works in a Server Component.
    </p>
  ),
  specUrl: 'https://m3.material.io/foundations/layout/applying-layout/window-size-classes',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'An app that runs on phones and on larger screens with the same 3 to 5 top-level destinations.',
      'Server-rendered layouts: the HTML is the same on the server and the client, and nothing jumps on hydration.',
    ],
    instead: [
      <><a href="#navigation-bar">NavigationBar</a> or <a href="#navigation-rail">NavigationRail</a> to choose by hand, or to expand the rail in place.</>,
      <>The <code>ModalNavigationRail</code> (on the <a href="#navigation-rail">NavigationRail</a> page) for more destinations than fit.</>,
      <><a href="#pane-scaffold">PaneScaffold</a> around it when the screen has list and detail panes: it places the suite for you.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'NavigationSuite',
      required: true,
      children: [
        { name: 'NavigationSuiteHeader', note: 'rail only: menu button, FAB' },
        { name: 'NavigationSuiteBarFab', note: 'bar only: the FAB above the bar' },
        {
          name: 'NavigationSuiteItem',
          required: true,
          note: '3 to 5; rail: 3 to 7',
          children: [
            { name: 'NavigationSuiteItemIcon', required: true },
            { name: 'NavigationSuiteItemLabel', note: 'or aria-label on the item' },
            { name: 'Badge', note: 'direct child' },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          The item is the <code>NavigationBarItem</code> (same code and CSS): an <code>&lt;a&gt;</code> with{' '}
          <code>href</code>, a <code>&lt;button&gt;</code> without it, or your router's link with <code>render</code>.
        </p>
        <p>
          The header is not shown in the bar; there, Compose puts the screen's primary action above the bar, which is{' '}
          <code>NavigationSuiteBarFab</code> (it can hold another FAB, as Reply does: a <code>Fab</code> in the rail, an{' '}
          <code>ExtendedFab</code> with the bar). There is no expanded suite: the header's menu button can open a{' '}
          <code>ModalNavigationRail</code> with the same destinations.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'forced-layout',
      title: 'Forced layout',
      description: (
        <p>
          <code>layout="bar"</code> always uses the bar and <code>layout="rail"</code> the collapsed rail, in any window.
        </p>
      ),
      file: ex.ForcedLayout!,
    },
    { id: 'with-modal-rail', title: 'Expanding with a modal rail', file: ex.WithModalRail! },
    {
      id: 'icons-only',
      title: 'Icons only',
      description: (
        <p>
          <code>labels="hidden"</code>: a 56 × 56 indicator in the rail and the 56 × 32 one centered in the bar. The labels
          stay as each destination's accessible name.
        </p>
      ),
      file: ex.IconsOnly!,
    },
    {
      id: 'bar-fab',
      title: 'FAB with the bar, and snackbars above it',
      description: (
        <p>
          <code>NavigationSuiteBarFab</code> shows its FAB only with the bar, 16 px above it at the end. A{' '}
          <a href="#snackbar">SnackbarHost</a> snackbar appears above the bar and that FAB instead of covering them. It
          assumes the bar is at the bottom of the window, as in an app: in this frame it is not, so the snackbar rises by
          their height from the window's bottom.
        </p>
      ),
      file: ex.BarFab!,
    },
    {
      id: 'hiding',
      title: 'Hiding it',
      description: (
        <>
          <p>
            <code>compactLayout="none"</code> hides the suite only where <code>layout="auto"</code> would show the bar
            (under 600 px wide or 480 px tall), for a screen that needs the whole height on a phone; <code>layout="none"</code>{' '}
            hides it in every window, like Compose's <code>NavigationSuiteType.None</code>; the native{' '}
            <code>hidden</code> attribute does the same with any <code>layout</code>. Hidden, <code>:root</code> has{' '}
            <code>--mk-navigation-suite-layout: none</code> and a bottom inset of <code>0px</code>, and a PaneScaffold gives
            the bottom safe area back to its panes.
          </p>
          <p>
            <strong>A phone in landscape.</strong> A short window 840 px wide or more (844 × 390) fits two panes, so there is
            no full-screen view to make room for: <code>compactLayout="none"</code> keeps the bar there, with{' '}
            <code>--mk-navigation-suite-layout: bar</code> and its 64 px inset. Under 840 (a 700 × 390 window, or the same
            phone upright at 390 × 844) it stays hidden. It decides by the <strong>window</strong>, not by the{' '}
            <code>PaneScaffold</code>, so it matches the scaffold when the scaffold fills the window; a scaffold beside a
            sidebar of your own can show one pane in a short, wide window with the bar visible (ADR-0053).
          </p>
        </>
      ),
      file: ex.Hiding!,
    },
    {
      id: 'only-with-bar',
      title: 'Following the form from your CSS',
      description: (
        <p>
          While a suite is on the page, <code>:root</code> has <code>--mk-navigation-suite-layout</code> (<code>bar</code>,{' '}
          <code>rail</code> or <code>none</code>) and <code>--mk-navigation-suite-bottom-inset</code>: use them with a style query or{' '}
          <code>calc()</code> instead of repeating the media query. The suites on this page count too.{' '}
          <code>--mk-navigation-suite-fab-inset</code> is the room the bar's FAB needs above the bar (the FAB and 16 px below and
          above it; <code>0px</code> without one): a PaneScaffold adds it at the end of its panes, so scrolled to the end the
          content is not under the FAB; elsewhere, add it to your bottom padding.
        </p>
      ),
      file: ex.OnlyWithBar!,
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves through the header and the destinations'] },
        { keys: ['Enter'], actions: ['Follows a link, or activates a button'] },
        { keys: ['Space'], actions: ['Activates a button'] },
      ],
    },
    notes: [
      {
        title: 'Window, not container',
        body: (
          <>
            With <code>layout="auto"</code> (the default), the window chooses, with Compose's rule: under{' '}
            {px(WINDOW_WIDTH.medium)} wide, a bar with vertical destinations; otherwise, under {px(WINDOW_HEIGHT.medium)}{' '}
            tall (a phone in landscape), a bar with horizontal destinations; otherwise a collapsed rail, also from{' '}
            {px(WINDOW_WIDTH.large)}. The examples on this page change only when you resize the window, not their frame.
          </>
        ),
      },
      {
        title: 'Placement',
        body: (
          <>
            The app places it with the same media queries (<code>(width &lt; 37.5rem), (height &lt; 30rem)</code>): the
            bar at the bottom, the rail at the start. Inside a <a href="#pane-scaffold">PaneScaffold</a> it places
            itself.
          </>
        ),
      },
      {
        title: 'Hidden',
        body: (
          <>
            Hidden (<code>layout="none"</code>, or <code>compactLayout="none"</code> in a compact window under 840 px wide), the{' '}
            <code>&lt;nav&gt;</code> is <code>display: none</code>: its landmark and destinations leave the accessibility tree
            and the Tab order, at once (no transition, with or without reduced motion). If focus was on a destination when it
            hides (the link that opened the conversation), move it to the new screen's heading, as on any navigation.
          </>
        ),
      },
      { title: 'Landmark', body: <>A single <code>&lt;nav&gt;</code> in every presentation; with more than one on the page, name it with <code>aria-label</code>.</> },
      { title: 'Current destination and names', body: <><code>current</code> sets <code>aria-current="page"</code>. The name is the label and then the badge's <code>label</code>; the icon is decorative.</> },
      {
        title: 'Hidden labels',
        body: (
          <>
            With <code>labels="hidden"</code> each <code>NavigationSuiteItemLabel</code> is still in the page, out of sight,
            and names its destination. Labels help people recognize destinations: hide them only when the icons are
            unmistakable.
          </>
        ),
      },
    ],
  },
  diagnostics: ['MK_NAVIGATION_TOO_MANY_DESTINATIONS', 'MK_RENDER_NOT_ELEMENT'],
  decisions: [
    {
      text: 'One structure that changes presentation with media queries (Compose\'s rule, no automatic expanded rail), instead of rendering both or choosing with matchMedia.',
      adrs: [29],
    },
    { text: 'Destinations limit: 3 to 5 (as a bar in a compact window), 3 to 7 with layout="rail"; above it, a development warning.', adrs: [29] },
    { text: 'The window breakpoints are data (WINDOW_WIDTH, WINDOW_HEIGHT), written in rem in the CSS.', adrs: [16] },
    { text: 'Inside a PaneScaffold, the scaffold places the suite: the rail at the start, the bar at the bottom.', adrs: [30] },
    { text: 'layout="none" and compactLayout="none": hidden with CSS (display: none), :root back to none and 0px, no transition.', adrs: [29, 45] },
    { text: 'compactLayout="none" keeps the bar in a short window that fits two panes (840 px wide or more), by the window.', adrs: [53] },
    { text: 'labels="hidden": the rail\'s unlabeled item from the kit, and Compose\'s icon-only bar item, also in a short window.', adrs: [29] },
    { text: 'The resolved form published on :root, the bar FAB as a part, and snackbars above the bar and its FAB (Compose\'s Scaffold), all without JavaScript.', adrs: [45, 22] },
  ],
  testBench: TestBench,
}

export function NavigationSuitePage() {
  return <ComponentPage doc={navigationSuiteDoc} />
}
