import { useState } from 'react'
import { AddIcon, EditIcon, ExtendedFab, Fab, type FabColor, type FabSize } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/fab/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/fab/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const COLORS: FabColor[] = ['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary']
const SIZES: FabSize[] = ['sm', 'md', 'lg']
const SIZE_NAMES: Record<FabSize, string> = { sm: 'sm (56)', md: 'md (80)', lg: 'lg (96)' }
const MAILS = Array.from({ length: 14 }, (_, i) => `Message ${i + 1}`)

function TryIt() {
  const [color, setColor] = useState<FabColor>('primary-container')
  const [size, setSize] = useState<FabSize>('sm')
  const [extended, setExtended] = useState(true)
  const [expanded, setExpanded] = useState(true)
  const [lowered, setLowered] = useState(false)
  const [label, setLabel] = useState('Write')
  const [clicks, setClicks] = useState(0)

  const props = [color !== 'primary-container' && `color="${color}"`, size !== 'sm' && `size="${size}"`, lowered && 'lowered']
  const code = extended
    ? ['<ExtendedFab', ...props, !expanded && 'expanded={false}'].filter(Boolean).join(' ').concat(`><EditIcon />${label}</ExtendedFab>`)
    : ['<Fab', `label="${label}"`, ...props].filter(Boolean).join(' ').concat('><EditIcon /></Fab>')

  return (
    <>
      <Knobs>
        <EnumKnob label="Color" value={color} options={COLORS} onChange={setColor} />
        <EnumKnob label="Size" value={size} options={SIZES} names={SIZE_NAMES} onChange={setSize} />
        <TextKnob label={extended ? 'Text' : 'Label'} value={label} onChange={setLabel} />
        <BoolKnob label="Extended" value={extended} onChange={setExtended} />
        {extended && <BoolKnob label="Expanded" value={expanded} onChange={setExpanded} />}
        <BoolKnob label="Lowered" value={lowered} onChange={setLowered} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Clicks: {clicks}</p>}>
        {extended ? (
          <ExtendedFab color={color} size={size} expanded={expanded} lowered={lowered} onClick={() => setClicks((n) => n + 1)}>
            <EditIcon />
            {label}
          </ExtendedFab>
        ) : (
          <Fab label={label} color={color} size={size} lowered={lowered} onClick={() => setClicks((n) => n + 1)}>
            <EditIcon />
          </Fab>
        )}
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés (la página vieja no tenía ids del DOM).
function TestBench() {
  return (
    <>
      <h3>In the corner of a screen</h3>
      <p className="site-caption">Scroll the list: the extended FAB collapses.</p>
      <CornerExample />

      <h3>Colors</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        <span />
        {['FAB', 'Extended', 'Collapsed'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {COLORS.map((c) => (
          <ColorRow key={c} color={c} />
        ))}
      </div>

      <h3>Sizes</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        <span />
        {['FAB', 'Extended', 'Collapsed'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {SIZES.map((z) => (
          <SizeRow key={z} size={z} />
        ))}
      </div>

      <h3>States</h3>
      <p className="site-caption">Hover, press or reach them with Tab. Lowered drops the shadow to level 1 (2 on hover).</p>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        <span />
        {['FAB', 'Extended', 'As a link'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        <span className="pg-row-head">Default</span>
        <span><Fab label="New"><AddIcon /></Fab></span>
        <span><ExtendedFab><AddIcon />New</ExtendedFab></span>
        <span><Fab label="New (link)" href="#fab"><AddIcon /></Fab></span>
        <span className="pg-row-head">Lowered</span>
        <span><Fab label="New" lowered><AddIcon /></Fab></span>
        <span><ExtendedFab lowered><AddIcon />New</ExtendedFab></span>
        <span><ExtendedFab lowered href="#fab"><AddIcon />Link</ExtendedFab></span>
      </div>
    </>
  )
}

function CornerExample() {
  const [atTop, setAtTop] = useState(true)
  return (
    <figure className="pg-phone pg-fab-phone">
      <div className="pg-phone-screen pg-fab-screen">
        <ul className="pg-fab-list" onScroll={(e) => setAtTop(e.currentTarget.scrollTop < 8)}>
          {MAILS.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <ExtendedFab className="pg-fab-corner" expanded={atTop}>
          <EditIcon />
          Write
        </ExtendedFab>
      </div>
    </figure>
  )
}

function ColorRow({ color }: { color: FabColor }) {
  return (
    <>
      <span className="pg-row-head">{color}</span>
      <span><Fab label={`Write ${color}`} color={color}><EditIcon /></Fab></span>
      <span><ExtendedFab color={color}><EditIcon />Write</ExtendedFab></span>
      <span><ExtendedFab color={color} expanded={false}><EditIcon />Write</ExtendedFab></span>
    </>
  )
}

function SizeRow({ size }: { size: FabSize }) {
  return (
    <>
      <span className="pg-row-head">{SIZE_NAMES[size]}</span>
      <span><Fab label={`New ${size}`} size={size}><AddIcon /></Fab></span>
      <span><ExtendedFab size={size}><AddIcon />New</ExtendedFab></span>
      <span><ExtendedFab size={size} expanded={false}><AddIcon />New</ExtendedFab></span>
    </>
  )
}

export const fabDoc: ComponentDoc = {
  components: ['Fab', 'ExtendedFab'],
  summary: (
    <p>
      The floating action button holds the most important action of a screen. <code>Fab</code> shows only an icon;{' '}
      <code>ExtendedFab</code> adds text and can collapse to an icon.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/floating-action-button/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'The single primary action of a screen, like Write, New or Create.',
      'An action that should stay in reach while the content scrolls (the app places it in a corner).',
      'With text (ExtendedFab) when the icon alone is not clear; collapse it on scroll to free space.',
    ],
    instead: [
      <><a href="#button">Button</a> for actions inside the content or a dialog.</>,
      <><a href="#fab-menu">FabMenu</a> when the main action opens a few related ones.</>,
      <><a href="#toolbar">Toolbar</a> with a FAB (ToolbarLayout) for a set of contextual actions.</>,
      <><a href="#icon-button">IconButton</a> for less important icon actions.</>,
    ],
  },
  examples: [
    { id: 'sizes', title: 'Sizes', description: <p>Material 3 Expressive sizes: 56, 80 and 96 px. A collapsed extended FAB looks like the FAB of its size.</p>, file: ex.Sizes! },
    { id: 'colors', title: 'Colors', description: <p><code>color</code> takes a color role: the three containers, or the stronger tones Expressive adds.</p>, file: ex.Colors! },
    {
      id: 'collapse-on-scroll',
      title: 'Collapse on scroll',
      description: (
        <p>
          The FAB does not position itself: the app places it. With <code>expanded={'{false}'}</code> the extended FAB
          collapses with the spatial spring and the text fades out.
        </p>
      ),
      file: ex.CollapseOnScroll!,
    },
    {
      id: 'as-a-link',
      title: 'As a link',
      description: (
        <p>
          With <code>href</code> it renders an <code>&lt;a&gt;</code>; <code>render</code> takes a router link.{' '}
          <code>lowered</code> drops the elevation for a FAB on an elevated surface.
        </p>
      ),
      file: ex.AsALink!,
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus to the FAB (and shows the focus ring).'] },
        { keys: ['Enter', 'Space'], actions: ['Activates it. As a link, only Enter follows it.'] },
      ],
    },
    notes: [
      { title: 'Name', body: <><code>Fab</code> requires <code>label</code>, which becomes <code>aria-label</code>. The text of <code>ExtendedFab</code> is its name, also when collapsed.</> },
      { title: 'No disabled state', body: 'Neither the Material kit nor Compose defines a disabled FAB: hide it when the action is not available.' },
      { title: 'Motion', body: 'Collapsing animates the width with the spatial spring; with reduced motion, the width changes without animating.' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: <>Two components instead of an <code>extended</code> prop: the icon-only FAB requires <code>label</code>, the extended one has <code>expanded</code>.</>, adrs: [2] },
    { text: <>A button, a link or a router link with the same three forms as <code>Button</code> (<code>href</code>, <code>render</code>).</>, adrs: [10, 20] },
    { text: 'Universal: sizes, colors, elevation by state and collapsing are CSS, so it renders in a Server Component.', adrs: [3] },
    { text: <><code>color</code> is a color role, not a style.</>, adrs: [34] },
  ],
  testBench: TestBench,
}

export function FabPage() {
  return <ComponentPage doc={fabDoc} />
}
