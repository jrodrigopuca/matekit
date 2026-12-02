import { useState, type ReactNode } from 'react'
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardMedia,
  CardPrimaryAction,
  CardSubhead,
  IconButton,
  MoreVertIcon,
  Shape,
  type CardOrientation,
  type CardVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/card/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/card/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

// Imagen y avatar sin archivos: degradados con los tokens de color, que siguen al tema y a la paleta.
const mediaFill = {
  background:
    'radial-gradient(circle at 70% 30%, var(--md-sys-color-tertiary-container), transparent 50%), ' +
    'linear-gradient(160deg, var(--md-sys-color-primary-container), var(--md-sys-color-secondary))',
} as const
const avatarFill = {
  background: 'linear-gradient(135deg, var(--md-sys-color-primary), var(--md-sys-color-tertiary))',
} as const

const Avatar = () => <Shape shape="circle" aria-hidden="true" style={{ width: 40, height: 40, ...avatarFill }} />
const Picture = ({ label }: { label: string }) => <div role="img" aria-label={label} style={mediaFill} />

type Mode = 'surface' | 'link' | 'button' | 'disabled'
const MODES: Mode[] = ['surface', 'link', 'button', 'disabled']
const MODE_NAMES: Record<Mode, string> = { surface: 'none', link: 'link', button: 'button', disabled: 'disabled button' }
const VARIANTS: CardVariant[] = ['elevated', 'filled', 'outlined']
const ORIENTATIONS: CardOrientation[] = ['vertical', 'horizontal']
const WIDTHS = ['220', '360', '700'] as const
type Width = (typeof WIDTHS)[number]

const title = (mode: Mode, text: string): ReactNode =>
  mode === 'surface' ? (
    text
  ) : mode === 'link' ? (
    <CardPrimaryAction href="#card">{text}</CardPrimaryAction>
  ) : (
    <CardPrimaryAction disabled={mode === 'disabled'}>{text}</CardPrimaryAction>
  )

/** El ejemplo apilado del kit ("Media & text", 360 × 480). */
function Stacked({ variant, mode, orientation = 'vertical', adaptive = true, text = 'Title' }: {
  variant: CardVariant
  mode: Mode
  orientation?: CardOrientation
  adaptive?: boolean
  text?: string
}) {
  return (
    <Card variant={variant} orientation={orientation} adaptive={adaptive}>
      <CardHeader>
        <Avatar />
        <CardHeadline>{title(mode, text)}</CardHeadline>
        <CardSubhead>Subhead</CardSubhead>
        <IconButton label="More options" size="sm">
          <MoreVertIcon />
        </IconButton>
      </CardHeader>
      <CardMedia>
        <Picture label="Sample landscape" />
      </CardMedia>
      <CardContent>
        <CardHeadline level={4}>Content title</CardHeadline>
        <CardSubhead>Subhead</CardSubhead>
        <p>Supporting text for the card: what it is about, in a few lines.</p>
        <CardActions>
          <Button variant="outlined" size="sm">Secondary</Button>
          <Button size="sm">Primary</Button>
        </CardActions>
      </CardContent>
    </Card>
  )
}

/** El ejemplo horizontal del kit (360 × 80). */
function Horizontal({ variant, mode, adaptive = true, text = 'Title' }: { variant: CardVariant; mode: Mode; adaptive?: boolean; text?: string }) {
  return (
    <Card variant={variant} orientation="horizontal" adaptive={adaptive}>
      <CardHeader>
        <Avatar />
        <CardHeadline>{title(mode, text)}</CardHeadline>
        <CardSubhead>Subhead</CardSubhead>
      </CardHeader>
      <CardMedia>
        <Picture label="Sample thumbnail" />
      </CardMedia>
    </Card>
  )
}

function TryIt() {
  const [variant, setVariant] = useState<CardVariant>('elevated')
  const [mode, setMode] = useState<Mode>('link')
  const [orientation, setOrientation] = useState<CardOrientation>('vertical')
  const [adaptive, setAdaptive] = useState(true)
  const [width, setWidth] = useState<Width>('360')
  const [long, setLong] = useState(false)
  const text = long ? 'A very long title with a word without spaces: supercalifragilisticexpialidocious' : 'Title'
  const headline =
    mode === 'surface'
      ? text
      : `<CardPrimaryAction${mode === 'link' ? ' href="/notes/1"' : mode === 'disabled' ? ' disabled' : ' onClick={open}'}>${text}</CardPrimaryAction>`
  const attrs = [
    variant === 'elevated' ? '' : ` variant="${variant}"`,
    orientation === 'vertical' ? '' : ' orientation="horizontal"',
    adaptive ? '' : ' adaptive={false}',
  ].join('')
  const code = [
    `<Card${attrs}>`,
    '  <CardHeader>',
    `    <CardHeadline>${headline}</CardHeadline>`,
    '    <CardSubhead>Subhead</CardSubhead>',
    '  </CardHeader>',
    '  <CardMedia><img src="…" alt="" /></CardMedia>',
    ...(orientation === 'vertical' ? ['  <CardContent>…</CardContent>'] : []),
    '</Card>',
  ].join('\n')
  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="Primary action" value={mode} options={MODES} names={MODE_NAMES} onChange={setMode} />
        <EnumKnob label="Orientation" value={orientation} options={ORIENTATIONS} onChange={setOrientation} />
        <EnumKnob label="Card width (px)" value={width} options={WIDTHS} onChange={setWidth} />
        <BoolKnob label="adaptive" value={adaptive} onChange={setAdaptive} />
        <BoolKnob label="Long title" value={long} onChange={setLong} />
      </Knobs>
      <TryItStage code={code}>
        <div style={{ width: `min(100%, ${width}px)` }}>
          {orientation === 'vertical' ? (
            <Stacked variant={variant} mode={mode} adaptive={adaptive} text={text} />
          ) : (
            <Horizontal variant={variant} mode={mode} adaptive={adaptive} text={text} />
          )}
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: los ejemplos del kit en los tres estilos y la adaptación al ancho de la tarjeta.
function TestBench() {
  return (
    <>
      <h3>Kit examples</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, min(100%, 360px))', alignItems: 'start' }}>
        {VARIANTS.map((v) => (
          <Stacked key={v} variant={v} mode="link" />
        ))}
        {VARIANTS.map((v) => (
          <Horizontal key={v} variant={v} mode="link" />
        ))}
        {VARIANTS.map((v) => (
          <Horizontal key={`b-${v}`} variant={v} mode="button" text="Action as a button" />
        ))}
      </div>
      <p className="site-caption">
        Row 1: stacked, primary action as a link; row 2: horizontal; row 3: horizontal with the primary action as a button.
      </p>

      <h3>Adapting to the card's width</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24, background: 'var(--md-sys-color-surface)', padding: 16 }}>
        {[700, 400].map((w) => (
          <div key={w} style={{ width: `min(100%, ${w}px)` }}>
            <p className="site-caption">Vertical at {w} px</p>
            <Stacked variant="outlined" mode="link" />
          </div>
        ))}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          {[360, 280, 220].map((w) => (
            <div key={w} style={{ width: `min(100%, ${w}px)` }}>
              <p className="site-caption">Horizontal at {w} px</p>
              <Horizontal variant="filled" mode="link" />
            </div>
          ))}
        </div>
        <div style={{ width: 'min(100%, 220px)' }}>
          <p className="site-caption">Vertical at 220 px (stacked actions)</p>
          <Stacked variant="elevated" mode="link" />
        </div>
      </div>
    </>
  )
}

export const cardDoc: ComponentDoc = {
  components: ['Card', 'CardHeader', 'CardHeadline', 'CardPrimaryAction', 'CardSubhead', 'CardMedia', 'CardContent', 'CardActions'],
  specUrl: 'https://m3.material.io/components/cards/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A summary of one subject (a note, a product, a place) that leads to its detail.',
      'A collection of items of different content, laid out in a grid.',
      'Grouping content and a few actions about the same thing on a surface.',
    ],
    instead: [
      <>
        A <a href="#list">List</a> for many items of the same shape that are read in order.
      </>,
      <>
        A <a href="#divider">Divider</a> or spacing when the content only needs separating, not a surface.
      </>,
      <>
        A <a href="#dialog">Dialog</a> for content that interrupts and asks for a decision.
      </>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Card',
      required: true,
      children: [
        {
          name: 'CardHeader',
          note: 'avatar, headline, trailing button',
          children: [{ name: 'CardHeadline', children: [{ name: 'CardPrimaryAction', note: 'link or button' }] }, { name: 'CardSubhead' }],
        },
        { name: 'CardMedia', note: 'your <img> or <video>' },
        {
          name: 'CardContent',
          children: [{ name: 'CardHeadline' }, { name: 'CardSubhead' }, { name: 'CardActions', note: 'buttons' }],
        },
      ],
    },
    note: (
      <>
        <p>
          All parts are optional, and anything else (an avatar, icons, free text: the kit's "Slot") is your own content. A{' '}
          <code>&lt;p&gt;</code> inside <code>CardContent</code> is the supporting text. In the header, whatever comes before
          the headline in the code goes at the start and whatever comes after goes at the end.
        </p>
        <p>
          Use one <code>CardPrimaryAction</code> per card, around the headline text: its area covers the card. Its{' '}
          <code>render</code> must be an element (<code>render={'{<Link href="/" />}'}</code>), or it throws{' '}
          <code>MK_RENDER_NOT_ELEMENT</code>. The same goes for the card's own <code>render</code>{' '}
          (<code>render={'{<article />}'}</code>), which only changes its element.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'variants', title: 'Variants', description: <p>Elevated (the default), filled and outlined.</p>, file: ex.Variants! },
    { id: 'horizontal', title: 'Horizontal', file: ex.Horizontal! },
    { id: 'action-as-a-button', title: 'Primary action as a button', file: ex.ActionAsButton! },
    {
      id: 'as-an-article',
      title: 'As an article',
      description: (
        <p>
          <code>render</code> swaps the card's <code>&lt;div&gt;</code> for another element, like Stack: an{' '}
          <code>&lt;article&gt;</code> for a message in a thread or a post in a feed, an <code>&lt;li&gt;</code> for a card in a
          list. The card stays a surface: to make it a link or a button, use <code>CardPrimaryAction</code>.
        </p>
      ),
      file: ex.AsArticle!,
    },
    {
      id: 'grid',
      title: 'Grid of cards',
      description: (
        <p>
          A card measures its own width (<code>container-type: inline-size</code>), so its width can't come from its content:
          in a grid the cell gives it one; in a flex row, give it <code>flex: 1</code> or a width.
        </p>
      ),
      file: ex.Grid!,
    },
    {
      id: 'editorial-title',
      title: 'A stronger title in the content',
      description: (
        <p>
          In <code>CardHeader</code> the headline is Title Medium; in <code>CardContent</code> it is Body Large, as in the
          kit's stacked card (the same in the three styles), so in an editorial grid it weighs the same as the summary.
          For a title style there, set the typescale tokens on the headline with a class or <code>style</code>.
        </p>
      ),
      file: ex.EditorialTitle!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves through the primary action, then each other control of the card (header button, actions), one by one'] },
        { keys: ['Enter'], actions: ['Activates the focused link or button'] },
        { keys: ['Space'], actions: ['Activates the focused button (not a link)'] },
      ],
    },
    notes: [
      {
        title: 'Headline',
        body: (
          <>
            <code>CardHeadline</code> is a heading (<code>&lt;h3&gt;</code> by default, <code>level</code> to change it), so
            screen readers can jump from card to card. It wraps and is never truncated.
          </>
        ),
      },
      {
        title: 'Primary action',
        body: 'Its accessible name is the headline it wraps. The other controls sit on top of its area and are separate stops: no nested interactive elements.',
      },
      {
        title: 'No disabled state',
        body: 'The card has none (the kit has none). A disabled button as primary action stops the pointer reactions without changing the colors.',
      },
      { title: 'Media', body: <>A decorative image takes <code>alt=""</code>; one that conveys something, its alternative text.</> },
      {
        title: 'Semantics',
        body: (
          <>
            The card is a <code>&lt;div&gt;</code> without a role. When it is a self-contained piece (a message, a post), give it{' '}
            <code>render={'{<article aria-labelledby="…" />}'}</code> named by its headline; in a list of cards,{' '}
            <code>render={'{<li />}'}</code> inside a <code>&lt;ul&gt;</code>.
          </>
        ),
      },
      { title: 'Text selection', body: 'While the primary action covers the card, its text cannot be selected with the pointer (the text of the controls on top can).' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    {
      text: 'A surface that is never interactive itself; a primary action part (link or button) extends its area to the whole card, and the layout follows the card\'s own width with container queries.',
      adrs: [15],
    },
    { text: <>The primary action is an <code>&lt;a&gt;</code>, a <code>&lt;button&gt;</code> or your router's link through <code>render</code>.</>, adrs: [10, 20] },
    { text: 'Universal: states and layout are CSS, so it renders in a Server Component.', adrs: [3] },
    { text: 'Built from parts with flat names, each one for something you would otherwise write in CSS.', adrs: [2] },
  ],
  testBench: TestBench,
}

export function CardPage() {
  return <ComponentPage doc={cardDoc} />
}
