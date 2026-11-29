import { useState, type CSSProperties } from 'react'
import { Shape, SHAPES, type ShapeName } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/shapes/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/shapes/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const NAMES = SHAPES.map((s) => s.name)
const COLORS = ['primary', 'secondary', 'tertiary'] as const

function TryIt() {
  const [shape, setShape] = useState<ShapeName>('cookie-9-sided')
  const [size, setSize] = useState(96)
  const [color, setColor] = useState<(typeof COLORS)[number]>('primary')
  return (
    <>
      <Knobs>
        <EnumKnob label="shape" value={shape} options={NAMES} onChange={setShape} />
        <RangeKnob label="Size" value={size} min={32} max={200} step={8} unit=" px" onChange={setSize} />
        <EnumKnob label="Color" value={color} options={COLORS} onChange={setColor} />
      </Knobs>
      <TryItStage
        code={`<Shape shape="${shape}" style={{ width: ${size}, height: ${size}, background: 'var(--md-sys-color-${color})' }} />`}
      >
        <Shape shape={shape} style={{ width: size, height: size, background: `var(--md-sys-color-${color})` }} />
      </TryItStage>
    </>
  )
}

// Avatar sin imágenes: un degradado con los tokens de color, que sigue al tema y a la paleta.
const avatarFill = {
  background:
    'radial-gradient(circle at 30% 25%, var(--md-sys-color-tertiary-container), transparent 55%), ' +
    'linear-gradient(135deg, var(--md-sys-color-primary), var(--md-sys-color-tertiary))',
} as const

// Banco de pruebas: el conjunto del kit con su nombre de Compose para comparar, y una forma en
// varios tamaños.
function TestBench() {
  const [size, setSize] = useState(96)
  const [avatar, setAvatar] = useState<ShapeName>('cookie-9-sided')
  return (
    <>
      <h3>Shape set</h3>
      <Knobs>
        <RangeKnob label="Size" value={size} min={32} max={160} step={8} unit=" px" onChange={setSize} />
      </Knobs>
      <p className="site-caption">In the order of the kit’s “Shape Set”, with the kit and Compose names.</p>
      <div className="pg-shapes" style={{ '--pg-shape-size': `${size}px` } as CSSProperties}>
        {SHAPES.map((s) => (
          <figure key={s.name} className="pg-shape-cell">
            <Shape shape={s.name} className="pg-shape-sample" style={{ background: 'var(--md-sys-color-primary)' }} />
            <figcaption>
              <code>{s.name}</code>
              <span>{s.label}</span>
              <span>{s.compose}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <h3>Avatar sizes</h3>
      <Knobs>
        <EnumKnob label="shape" value={avatar} options={NAMES} onChange={setAvatar} />
      </Knobs>
      <div className="pg-row" style={{ marginTop: 12 }}>
        {[40, 56, 96, 160].map((px) => (
          <Shape key={px} shape={avatar} role="img" aria-label={`Sample avatar, ${px} px`} style={{ width: px, height: px, ...avatarFill }} />
        ))}
      </div>
    </>
  )
}

export const shapesDoc: ComponentDoc = {
  components: ['Shape'],
  summary: (
    <p>
      The 35 decorative shapes of Material 3 Expressive, to clip avatars, images and icon backgrounds. <code>Shape</code>{' '}
      clips its content with a CSS mask, and the shape stretches to the element’s size.
    </p>
  ),
  specUrl: 'https://m3.material.io/styles/shape/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'An avatar or an image with an expressive outline.',
      'A colored background behind an icon, as a visual accent.',
    ],
    instead: [
      <>The corner radius tokens (<a href="#tokens/shape">Shape scale</a>) for the shape of containers and controls.</>,
      'A meaningful outline that must be hit-tested: the clip is visual, the pointer area stays rectangular.',
    ],
  },
  anatomy: {
    tree: { name: 'Shape', required: true, children: [{ name: 'content', note: 'an <img>, an icon, or nothing' }] },
    note: (
      <p>
        <strong>Needs the optional stylesheet</strong> <code>shapes.css</code> (<code>src/shapes.css</code> in the repository),
        besides <code>styles.css</code>: it defines the 35 masks. Without it, <code>Shape</code> does not clip and shows its
        content whole.
      </p>
    ),
  },
  examples: [
    { id: 'icon-background', title: 'Icon background', file: ex.IconBackground! },
    { id: 'stretched', title: 'On a non-square element', file: ex.Stretched! },
    { id: 'all-shapes', title: 'All shapes', file: ex.AllShapes!, stage: 'start' },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      {
        title: 'Decoration',
        body: (
          <>
            The shape is decoration. For a meaningful image, the <code>alt</code> goes on the image inside; a background
            with no image can take <code>role="img"</code> and an <code>aria-label</code>.
          </>
        ),
      },
      { title: 'High contrast', body: 'In forced colors the browser replaces the background, so the shape disappears; an icon inside stays visible.' },
    ],
  },
  decisions: [
    {
      text: 'The shapes are generated at build time by a TypeScript port of androidx.graphics.shapes and MaterialShapes.kt (pnpm shapes), and applied with mask-image: CSS only, universal.',
      adrs: [11, 3],
    },
  ],
  testBench: TestBench,
}

export function ShapesPage() {
  return <ComponentPage doc={shapesDoc} />
}
