import { useState, type CSSProperties } from 'react'
import {
  Button,
  Group,
  SPACE,
  Stack,
  type GroupOrientation,
  type SpaceStep,
  type StackAlign,
  type StackDirection,
  type StackJustify,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/layout/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/layout/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const STEPS = Object.keys(SPACE) as `${SpaceStep}`[]
const STEP_NAMES = Object.fromEntries(STEPS.map((s) => [s, `${s} (${SPACE[Number(s) as SpaceStep]} px)`]))
const ALIGNS = ['(CSS)', 'start', 'center', 'end', 'stretch', 'baseline'] as const
const JUSTIFIES = ['(CSS)', 'start', 'center', 'end', 'between', 'around', 'evenly'] as const

const tile: CSSProperties = {
  padding: 'var(--md-sys-space-150) var(--md-sys-space-200)',
  borderRadius: 'var(--md-sys-shape-corner-small)',
  background: 'var(--md-sys-color-secondary-container)',
  color: 'var(--md-sys-color-on-secondary-container)',
}

function TryIt() {
  const [mode, setMode] = useState<'fixed' | 'switchAt'>('fixed')
  const [direction, setDirection] = useState<StackDirection>('row')
  const [gap, setGap] = useState<`${SpaceStep}`>('150')
  const [align, setAlign] = useState<(typeof ALIGNS)[number]>('(CSS)')
  const [justify, setJustify] = useState<(typeof JUSTIFIES)[number]>('(CSS)')
  const [wrap, setWrap] = useState(true)
  const [width, setWidth] = useState(480)
  const props = [
    mode === 'switchAt' ? ' switchAt="30rem"' : direction === 'row' ? ' direction="row"' : '',
    ` gap={${gap}}`,
    align === '(CSS)' ? '' : ` align="${align}"`,
    justify === '(CSS)' ? '' : ` justify="${justify}"`,
    mode === 'fixed' && wrap ? ' wrap' : '',
  ].join('')
  const layout = mode === 'switchAt' ? ({ switchAt: '30rem' } as const) : ({ direction, wrap } as const)
  return (
    <>
      <Knobs>
        <EnumKnob label="Direction" value={mode} options={['fixed', 'switchAt'] as const} names={{ fixed: 'direction', switchAt: 'switchAt="30rem"' }} onChange={setMode} />
        {mode === 'fixed' && <EnumKnob label="direction" value={direction} options={['column', 'row'] as const} onChange={setDirection} />}
        {mode === 'fixed' && <BoolKnob label="wrap" value={wrap} onChange={setWrap} />}
        <EnumKnob label="gap" value={gap} options={STEPS} names={STEP_NAMES} onChange={setGap} />
        <EnumKnob label="align" value={align} options={ALIGNS} onChange={setAlign} />
        <EnumKnob label="justify" value={justify} options={JUSTIFIES} onChange={setJustify} />
        <RangeKnob label="Container width" value={width} min={160} max={1000} step={10} unit=" px" onChange={setWidth} />
      </Knobs>
      <TryItStage code={`<Stack${props}>…</Stack>`}>
        <div className="pg-layout-frame" style={{ inlineSize: `min(${width}px, 100%)` }}>
          <Stack
            {...layout}
            gap={Number(gap) as SpaceStep}
            align={align === '(CSS)' ? undefined : align}
            justify={justify === '(CSS)' ? undefined : (justify as StackJustify)}
          >
            <span style={tile}>One</span>
            <span style={{ ...tile, paddingBlock: 'var(--md-sys-space-300)' }}>Two, taller</span>
            <span style={tile}>Three</span>
            <span style={{ ...tile, flex: 1, minInlineSize: 0 }}>Four (flex: 1)</span>
          </Stack>
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: Group con elementos simples y con el Button, en RTL y angosto; las entradas
// del grupo por estado (hover, presionado, seleccionado) las pone el CSS de la página (.pg-*).
function TestBench() {
  const [orientation, setOrientation] = useState<GroupOrientation>('vertical')
  const [count, setCount] = useState(3)
  const [view, setView] = useState('Week')
  const [format, setFormat] = useState('B')
  return (
    <>
      <h3>Group: segmented list</h3>
      <p className="site-caption">
        16 outside, 4 inside, 2 apart (the defaults; Compose <code>segmentedShapes</code> and the kit). On hover the item
        goes to 12 on all four corners, as in Compose: the child redefines the inputs in its own <code>:hover</code>.
      </p>
      <Knobs>
        <EnumKnob label="orientation" value={orientation} options={['vertical', 'horizontal'] as const} onChange={setOrientation} />
        <RangeKnob label="Items" value={count} min={1} max={6} onChange={setCount} />
      </Knobs>
      <div className="pg-layout-frame" style={{ inlineSize: 'min(420px, 100%)', marginTop: 12 }}>
        <Group orientation={orientation} render={<ul className="pg-plain-list pg-segmented" aria-label="Settings" />}>
          {['Wi-Fi', 'Bluetooth', 'Display', 'Sound', 'Battery', 'Storage'].slice(0, count).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </Group>
      </div>

      <h3>Group: connected buttons</h3>
      <p className="site-caption">
        Compose <code>ConnectedButtonGroupSmallTokens</code>: round outside, 8 inside, 4 when pressed, round when selected,
        2 apart. With plain <code>&lt;button&gt;</code> elements and page CSS:
      </p>
      <Group role="group" aria-label="Calendar view" className="pg-connected">
        {['Day', 'Week', 'Month', 'Year'].map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>
        ))}
      </Group>
      <p className="site-caption">
        With matekit’s <code>Button</code>, which reads <code>--mk-group-corner-*</code> with its own radius as the fallback:
        the page CSS only sets the group inputs per state.
      </p>
      <Group role="group" aria-label="Text format" className="pg-button-group">
        {['N', 'B', 'I', 'U'].map((v) => (
          <Button key={v} variant="tonal" selected={format === v} onClick={() => setFormat(v)}>{v}</Button>
        ))}
      </Group>
      <h3>At 200 px</h3>
      <div className="pg-layout-frame" style={{ width: 200 }}>
        <Group role="group" aria-label="Narrow view" className="pg-connected">
          {['Day', 'Week', 'Month', 'Year'].map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>
          ))}
        </Group>
      </div>
      <p className="site-caption">
        No wrapping (it would break the corners): the blocks shrink and the group does not overflow. If the content does not
        fit, choose <code>orientation="vertical"</code>. Switch the direction in Appearance to check RTL.
      </p>
    </>
  )
}

export const layoutDoc: ComponentDoc = {
  components: ['Stack', 'Group'],
  summary: (
    <p>
      Two thin layout primitives. <code>Stack</code> lays children out in a column or a row with a step of the spacing scale
      between them; <code>Group</code> connects blocks, with large outer corners and small inner ones, like a segmented list
      or connected buttons.
    </p>
  ),
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Spacing between components with the scale’s steps instead of loose margins (Stack).',
      'A row that becomes a column when its container is narrow (Stack switchAt).',
      'Blocks that read as one connected set: a segmented list, cards or buttons (Group).',
    ],
    instead: [
      'CSS grid in your own styles for two-dimensional layouts: Stack is one axis.',
      <><a href="#button-group">ButtonGroup</a> for buttons with selection, sizes and keyboard.</>,
      <><a href="#list">List</a> for rows with text, icons and actions.</>,
      <><a href="#pane-scaffold">PaneScaffold</a> or <a href="#navigation-suite">NavigationSuite</a> for the layout of a whole window.</>,
    ],
  },
  anatomy: {
    tree: { name: 'Stack', note: 'or Group', children: [{ name: 'children', note: 'any elements' }] },
    note: (
      <>
        <p>
          Both render a <code>&lt;div&gt;</code>, or the element you pass in <code>render</code> (a <code>&lt;ul&gt;</code>,
          a <code>&lt;nav&gt;</code>, a <code>&lt;fieldset&gt;</code>) so as not to add a box without meaning. It is cloned
          with the component’s class and layout; its own props win and its <code>style</code> is merged. Anything that is not
          an element throws <code>MK_RENDER_NOT_ELEMENT</code>.
        </p>
        <p>
          Stack is a thin layer over flex: anything not in its props goes in your CSS. Group sets the radius of each corner on
          every direct child (<code>--mk-group-corner-start-start</code> and the other three); a child without a radius of its
          own gets it, and a component with one takes part if it reads those variables (List, Button and IconButton do).
        </p>
      </>
    ),
  },
  examples: [
    { id: 'row', title: 'Row', file: ex.Row! },
    { id: 'switch-at', title: 'Row or column by width', file: ex.SwitchAt! },
    { id: 'semantics', title: 'With a list element', file: ex.Semantics! },
    {
      id: 'group-list',
      title: 'Group: segmented list',
      description: (
        <p>
          <code>--mk-group-gap</code>, <code>--mk-group-outer-radius</code> and <code>--mk-group-inner-radius</code> change
          the defaults, on the group or on a child, also per state.
        </p>
      ),
      file: ex.GroupList!,
    },
    { id: 'group-buttons', title: 'Group: connected buttons', file: ex.GroupButtons! },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'No roles', body: <>Neither adds a role. Give meaning with <code>render</code> (a list) or with props (<code>role="group"</code> and a name for a set of buttons).</> },
      { title: 'Order', body: 'They change the visual layout only: reading and Tab order follow the order of the children.' },
      { title: 'Direction', body: 'Rows follow the text direction; in a Group, the first child’s start corners are on the right in RTL.' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'Stack and Group as atoms: a thin layer over flex with the spacing scale, and connected shapes resolved by position in CSS, so both render on the server.', adrs: [17] },
    { text: <>The gap is a step of the Material 3 spacing scale (<code>--md-sys-space-*</code>), not px.</>, adrs: [16] },
    { text: <>Components adapt to their container (<code>switchAt</code> measures the Stack), not to the window.</>, adrs: [16, 17] },
  ],
  testBench: TestBench,
}

export function LayoutPage() {
  return <ComponentPage doc={layoutDoc} />
}
