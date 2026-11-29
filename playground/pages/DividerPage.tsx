import { useState } from 'react'
import { Divider, DividerSubhead, type DividerInset, type DividerOrientation } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/divider/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/divider/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type InsetOption = 'none' | DividerInset
const INSETS: InsetOption[] = ['none', 'start', 'both']
const INSET_NAMES: Record<InsetOption, string> = { none: 'Full width', start: 'Inset (start)', both: 'Middle inset' }
const ORIENTATIONS: DividerOrientation[] = ['horizontal', 'vertical']

function TryIt() {
  const [orientation, setOrientation] = useState<DividerOrientation>('horizontal')
  const [inset, setInset] = useState<InsetOption>('none')
  const props = [orientation === 'vertical' ? ' orientation="vertical"' : '', inset === 'none' ? '' : ` inset="${inset}"`].join('')
  return (
    <>
      <Knobs>
        <EnumKnob label="Orientation" value={orientation} options={ORIENTATIONS} onChange={setOrientation} />
        <EnumKnob label="Inset" value={inset} options={INSETS} names={INSET_NAMES} onChange={setInset} />
      </Knobs>
      <TryItStage code={`<Divider${props} />`}>
        {/* Un contenedor flex: el divisor se estira al ancho (horizontal) o al alto (vertical). */}
        <div
          style={{
            display: 'flex',
            flexDirection: orientation === 'vertical' ? 'row' : 'column',
            alignItems: 'stretch',
            gap: 16,
            inlineSize: 'min(100%, 320px)',
            blockSize: orientation === 'vertical' ? 120 : undefined,
            paddingBlock: 16,
            background: 'var(--md-sys-color-surface)',
          }}
        >
          <span style={{ padding: '0 16px', alignSelf: 'center' }}>Before</span>
          <Divider orientation={orientation} inset={inset === 'none' ? undefined : inset} />
          <span style={{ padding: '0 16px', alignSelf: 'center' }}>After</span>
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las variantes del kit una debajo de la otra, sobre Surface.
function TestBench() {
  return (
    <>
      <h3>Kit variants</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'max-content minmax(0, 320px)' }}>
        {INSETS.map((o) => (
          <Variant key={o} name={INSET_NAMES[o]} inset={o === 'none' ? undefined : o} />
        ))}
        <span className="pg-row-head">Vertical</span>
        <div style={{ display: 'flex', height: 96, gap: 24, background: 'var(--md-sys-color-surface)' }}>
          <Divider orientation="vertical" />
          <Divider orientation="vertical" inset="start" />
          <Divider orientation="vertical" inset="both" />
        </div>
        <span className="pg-row-head">With subhead</span>
        <div style={{ background: 'var(--md-sys-color-surface)', paddingBlock: 8 }}>
          <DividerSubhead>
            <h3>Recent</h3>
          </DividerSubhead>
        </div>
      </div>
      <p className="site-caption">Switch the direction in Appearance: the start inset moves to the right in RTL.</p>
    </>
  )
}

function Variant({ name, inset }: { name: string; inset: DividerInset | undefined }) {
  return (
    <>
      <span className="pg-row-head">{name}</span>
      <div style={{ background: 'var(--md-sys-color-surface)', paddingBlock: 12 }}>
        <Divider inset={inset} />
      </div>
    </>
  )
}

export const dividerDoc: ComponentDoc = {
  components: ['Divider', 'DividerSubhead'],
  summary: (
    <p>
      A thin line that separates content in lists and layouts. It is an <code>&lt;hr&gt;</code>, so screen readers
      announce a separator unless you mark it decorative.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/divider/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Separating groups of content that sit on the same surface, such as blocks of text or sections of a panel.',
      'Starting a section with a heading inside a list or a pane (DividerSubhead).',
      'A vertical separator between groups in a row.',
    ],
    instead: [
      <>
        <code>dividers</code> on a <a href="#list">List</a> for lines between its items (an <code>&lt;hr&gt;</code> cannot be a
        child of a <code>&lt;ul&gt;</code>).
      </>,
      <>
        A <a href="#card">Card</a> or spacing with <a href="#layout">Stack</a> when the groups are already clear without a
        line.
      </>,
      <>
        <a href="#menu">MenuDivider</a> between groups of menu items.
      </>,
    ],
  },
  anatomy: {
    tree: {
      name: 'DividerSubhead',
      note: 'optional',
      children: [{ name: 'Divider', required: true, note: 'decorative' }, { name: 'heading', note: 'your <h2>…<h6>' }],
    },
    note: (
      <p>
        <code>Divider</code> works on its own. <code>DividerSubhead</code> draws a decorative divider and, below it, the
        heading you pass as its child: pick the element by its level on the page, so the section shows up in heading
        navigation.
      </p>
    ),
  },
  examples: [
    { id: 'insets', title: 'Insets', description: <p>The inset is 16 px; <code>--mk-divider-inset</code> changes it.</p>, file: ex.Insets! },
    {
      id: 'vertical',
      title: 'Vertical',
      description: <p>A vertical divider stretches to the height of its flex or grid container; the inset goes at the top, or on both ends.</p>,
      file: ex.Vertical!,
    },
    {
      id: 'in-a-list',
      title: 'Decorative and with subhead',
      description: (
        <p>
          Between items of the same group, <code>decorative</code> hides the line from screen readers; the subhead is a real
          heading and its line is not announced.
        </p>
      ),
      file: ex.InAList!,
      stage: 'center',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'Role', body: <>An <code>&lt;hr&gt;</code>, role <code>separator</code>; the vertical one adds <code>aria-orientation="vertical"</code>. It is not focusable.</> },
      {
        title: 'Decorative',
        body: (
          <>
            When the separation is already clear in another way (a heading, a card's edge), <code>decorative</code> sets{' '}
            <code>aria-hidden</code> so it is not announced twice.
          </>
        ),
      },
      { title: 'Subhead', body: 'DividerSubhead marks the section with your heading; its own line is always decorative.' },
      { title: 'Direction', body: 'The start inset follows the writing direction: on the right in RTL.' },
    ],
  },
  decisions: [
    { text: 'Universal: no state or events, it renders in a Server Component.', adrs: [3] },
    { text: <>List draws its <code>dividers</code> as borders between items instead of <code>&lt;hr&gt;</code>, which is not valid inside a <code>&lt;ul&gt;</code>.</>, adrs: [18] },
  ],
  testBench: TestBench,
}

export function DividerPage() {
  return <ComponentPage doc={dividerDoc} />
}
