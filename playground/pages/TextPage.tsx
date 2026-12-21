import { useState } from 'react'
import { Text, type TextLevel, type TextVariant } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/text/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/text/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS = [
  'display-large',
  'display-medium',
  'display-small',
  'headline-large',
  'headline-medium',
  'headline-small',
  'title-large',
  'title-medium',
  'title-small',
  'body-large',
  'body-medium',
  'body-small',
  'label-large',
  'label-medium',
  'label-small',
] as const satisfies readonly TextVariant[]
const LEVELS = ['(style)', '1', '2', '3', '4', '5', '6'] as const

// Try it: el texto va en un contenedor del ancho elegido (real: si no entra, se desplaza dentro del
// escenario), así se ve la escalera de adaptive. El
// texto del escenario usa level 4 como mínimo para no sumar h1 a h3 a la página.
function TryIt() {
  const [variant, setVariant] = useState<TextVariant>('display-small')
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('(style)')
  const [emphasized, setEmphasized] = useState(false)
  const [adaptive, setAdaptive] = useState(true)
  const [width, setWidth] = useState(880)
  const props = [
    ` variant="${variant}"`,
    level === '(style)' ? '' : ` level={${level}}`,
    emphasized ? ' emphasized' : '',
    adaptive ? ' adaptive' : '',
  ].join('')
  const stageLevel = Math.max(4, level === '(style)' ? 4 : Number(level)) as TextLevel
  return (
    <>
      <Knobs>
        <EnumKnob label="variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="level" value={level} options={LEVELS} onChange={setLevel} />
        <BoolKnob label="emphasized" value={emphasized} onChange={setEmphasized} />
        <BoolKnob label="adaptive" value={adaptive} onChange={setAdaptive} />
        <RangeKnob label="Container width" value={width} min={240} max={1000} step={10} unit=" px" onChange={setWidth} />
      </Knobs>
      <TryItStage code={`<Text${props}>Good morning</Text>`}>
        <div role="group" aria-label="Container" tabIndex={0} style={{ inlineSize: '100%', overflowX: 'auto' }}>
          <div style={{ containerType: 'inline-size', boxSizing: 'content-box', inlineSize: width, border: '1px dashed var(--md-sys-color-outline-variant)', padding: 'var(--md-sys-space-150)' }}>
            <Text variant={variant} level={stageLevel} emphasized={emphasized} adaptive={adaptive}>
              Good morning
            </Text>
          </div>
        </div>
      </TryItStage>
    </>
  )
}

export const textDoc: ComponentDoc = {
  components: ['Text'],
  summary: (
    <p>
      Text outside the components with a style of the Material 3 type scale: the title of a page without a top app bar,
      a section title, a highlighted paragraph. The style picks a default element, <code>level</code> sets the heading,
      and <code>adaptive</code> steps a large title down when its container is narrow.
    </p>
  ),
  specUrl: 'https://m3.material.io/styles/typography/applying-type',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Page and section titles, and paragraphs, that are not part of a component.',
      <>A large title that must fit a phone and a wide pane alike, with <code>adaptive</code>.</>,
    ],
    instead: [
      <>
        The parts of the components, which already bring their style: <code>TopAppBarTitle</code> (
        <a href="#top-app-bar">TopAppBar</a>), <code>CardHeadline</code> (<a href="#card">Card</a>),{' '}
        <code>DialogHeadline</code> (<a href="#dialog">Dialog</a>).
      </>,
      <>
        A <a href="#top-app-bar">TopAppBar</a> with a larger <code>size</code> when the title belongs to a bar: that is what
        the kit's examples change on wider screens.
      </>,
    ],
  },
  anatomy: {
    tree: { name: 'Text', required: true, note: 'h1, h2, h3, p or span by style; the heading of level; or the render element' },
    note: (
      <p>
        One element, no wrapper. It has no margins and keeps the color of its parent: space it with{' '}
        <a href="#layout">Stack</a> and color it with <code>style</code> or a class.
      </p>
    ),
  },
  examples: [
    {
      id: 'adaptive',
      title: 'Adaptive titles',
      description: (
        <p>
          The width is the nearest container's: each <code>Pane</code> of a <a href="#pane-scaffold">PaneScaffold</a>, a{' '}
          <a href="#card">Card</a>, a <a href="#list">List</a>, or an element of yours with{' '}
          <code>container-type: inline-size</code>. With no container around, the window decides. An adaptive title can go
          down to <code>title-large</code>: use <code>title-medium</code> or smaller for the headings below it, so they do
          not end up the same size on a phone.
        </p>
      ),
      file: ex.Adaptive!,
    },
    { id: 'levels', title: 'Heading levels', file: ex.Levels! },
    { id: 'emphasized', title: 'Emphasized', file: ex.Emphasized! },
    { id: 'scale', title: 'The type scale', file: ex.Scale! },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      {
        title: 'Level is structure, style is looks',
        body: (
          <>
            The default element is a guess: a <code>title-large</code> becomes an <code>&lt;h3&gt;</code>, which skips a
            level right below an <code>&lt;h1&gt;</code>. Set <code>level</code> so the headings follow the page (WCAG
            1.3.1), and <code>render={'{<p />}'}</code> for a title style that is not a heading.
          </>
        ),
      },
      {
        title: 'Text resize',
        body: 'Sizes are in rem: they follow the browser font size setting. Adaptive steps depend on width, not on that setting.',
      },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'One component for loose text; the parts of the components keep their own styles.', adrs: [59] },
    { text: 'The default element comes from the style, and level corrects it, as in CardHeadline and TopAppBarTitle.', adrs: [59] },
    {
      text: 'adaptive follows the nearest container with the window as fallback; the text is not its own container, which collapsed it in flex rows.',
      adrs: [59],
    },
  ],
}

export function TextPage() {
  return <ComponentPage doc={textDoc} />
}
