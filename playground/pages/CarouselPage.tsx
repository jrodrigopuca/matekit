import { useState } from 'react'
import { Carousel, CarouselItem, CarouselItemText, CarouselNext, CarouselPrevious, Stack, type CarouselLayout } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/carousel/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/carousel/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const LAYOUTS: CarouselLayout[] = ['multi-browse', 'uncontained', 'hero', 'center-aligned-hero']
const DEFAULT_SIZE: Record<CarouselLayout, number> = { 'multi-browse': 186, uncontained: 154, hero: 316, 'center-aligned-hero': 252 }
const COLORS = ['primary', 'secondary', 'tertiary']

// Una función y no un componente: el carrusel reparte sus hijos en el render y no ve los CarouselItem
// que dibuja otro componente (MK_PART_MISPLACED).
function items(count = 8) {
  return Array.from({ length: count }, (_, i) => (
    <CarouselItem key={i} aria-label={`Item ${i + 1}`}>
      <a href={`#carousel`} onClick={(e) => e.preventDefault()} style={{ background: `var(--md-sys-color-${COLORS[i % 3]}-container)` }}>
        <CarouselItemText>Item {i + 1}</CarouselItemText>
      </a>
    </CarouselItem>
  ))
}

function TryIt() {
  const [layout, setLayout] = useState<CarouselLayout>('multi-browse')
  const [size, setSize] = useState(186)
  const [buttons, setButtons] = useState(true)
  const sizeProp = size === DEFAULT_SIZE[layout] ? '' : ` itemSize={${size}}`
  const layoutProp = layout === 'multi-browse' ? '' : ` layout="${layout}"`
  const code = [
    `<Carousel label="Items"${layoutProp}${sizeProp}>`,
    ...(buttons ? ['  <Stack direction="row" justify="end"><CarouselPrevious /><CarouselNext /></Stack>'] : []),
    '  <CarouselItem><a href="…">…</a></CarouselItem>',
    '  …',
    '</Carousel>',
  ].join('\n')
  return (
    <>
      <Knobs>
        <EnumKnob
          label="Layout"
          value={layout}
          options={LAYOUTS}
          onChange={(v) => {
            setLayout(v)
            setSize(DEFAULT_SIZE[v])
          }}
        />
        <RangeKnob label="itemSize" value={size} min={80} max={400} step={2} unit=" px" onChange={setSize} />
        <BoolKnob label="Previous and next" value={buttons} onChange={setButtons} />
      </Knobs>
      <TryItStage code={code}>
        <div style={{ inlineSize: 'min(100%, 412px)' }}>
          <Carousel label="Items" layout={layout} itemSize={size}>
            {buttons && (
              <Stack direction="row" justify="end" gap={100} style={{ paddingInline: 'var(--md-sys-space-200)' }}>
                <CarouselPrevious />
                <CarouselNext />
              </Stack>
            )}
            {items()}
          </Carousel>
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: multi-browse en tres anchos (280, 412 del kit y 640) y uncontained en 412, con
// los ids de siempre para capturas.
function TestBench() {
  return (
    <>
      <h3>Multi-browse by width</h3>
      <div id="pg-carousel-widths" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        {[280, 412, 640].map((w) => (
          <div key={w} style={{ inlineSize: w, maxInlineSize: '100%' }}>
            <p className="site-caption">{w} px</p>
            <Carousel label={`Multi-browse ${w}`}>
              {items()}
            </Carousel>
          </div>
        ))}
      </div>
      <h3>Hero and center-aligned hero</h3>
      <div id="pg-carousel-hero" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        {(['hero', 'center-aligned-hero'] as const).map((layout) => (
          <div key={layout} style={{ inlineSize: 'min(100%, 412px)' }}>
            <p className="site-caption">{layout}</p>
            <Carousel label={layout} layout={layout}>
              {items()}
            </Carousel>
          </div>
        ))}
        <div style={{ inlineSize: 'min(100%, 412px)' }}>
          <p className="site-caption">center-aligned-hero, two items (aligned to the start)</p>
          <Carousel label="Two items centered" layout="center-aligned-hero">
            {items(2)}
          </Carousel>
        </div>
      </div>
      <h3>Uncontained and few items</h3>
      <div id="pg-carousel-uncontained" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        <div style={{ inlineSize: 'min(100%, 412px)' }}>
          <Carousel label="Uncontained" layout="uncontained">
            {items()}
          </Carousel>
        </div>
        <div style={{ inlineSize: 'min(100%, 412px)' }}>
          <Carousel label="Two items">
            {items(2)}
          </Carousel>
        </div>
      </div>
      <p className="site-caption">Switch the direction in Appearance: the row starts on the right and the masks mirror.</p>
    </>
  )
}

export const carouselDoc: ComponentDoc = {
  components: ['Carousel', 'CarouselItem', 'CarouselItemText', 'CarouselPrevious', 'CarouselNext'],
  specUrl: 'https://m3.material.io/components/carousel/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Browsing a collection of visual items (photos, albums, stories) in a row that takes little vertical space.',
      'Featuring a few items on a page where the user may scroll to see more, but does not need to see them all at once.',
    ],
    instead: [
      <>
        A grid of <a href="#card">Cards</a> when every item matters and should be visible, or when items carry a lot of
        text.
      </>,
      <>
        A <a href="#list">List</a> for items that are mostly text, or that the user compares or picks from.
      </>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Carousel',
      children: [
        { name: 'heading row', note: 'your heading, CarouselPrevious and CarouselNext (optional)' },
        {
          name: 'CarouselItem',
          required: true,
          note: 'direct children; one action each',
          children: [{ name: 'image or link' }, { name: 'CarouselItemText', note: 'optional' }],
        },
      ],
    },
    note: (
      <p>
        The carousel sorts its children: <code>CarouselItem</code>s go into the scrolling row, anything else goes before it in
        the order you wrote it. Items must be direct children (an array or a fragment is fine) so they can be numbered
        while rendering.
      </p>
    ),
  },
  examples: [
    { id: 'uncontained', title: 'Uncontained', description: <p>Items of one width that run past the edge; no masks and no snapping.</p>, file: ex.Uncontained! },
    {
      id: 'with-buttons',
      title: 'Previous and next',
      description: <p>Optional buttons anywhere inside the carousel; a visible heading names it through <code>aria-labelledby</code>.</p>,
      file: ex.WithButtons!,
    },
    {
      id: 'item-size',
      title: 'Item size',
      description: <p>A wider large item and a wider container: the arrangement adapts to the available width.</p>,
      file: ex.ItemSize!,
    },
    {
      id: 'hero',
      title: 'Hero',
      description: (
        <>
          <p>One large item and a small one after it, for featured content; it snaps one item at a time.</p>
          <p>
            In a wide row, the hero fits as many large items as the width allows, each close to <code>itemSize</code>. With
            fewer items than that, they keep their size and the rest of the row stays empty, as in Compose (three items at
            1300 px use 929 px); nothing scrolls, so <code>CarouselPrevious</code> and <code>CarouselNext</code> hide. To fill a
            wide row, show more items or pass a larger <code>itemSize</code> (in px).
          </p>
        </>
      ),
      file: ex.Hero!,
    },
    {
      id: 'center-aligned-hero',
      title: 'Center-aligned hero',
      description: (
        <p>
          The large item in the middle with a small one on each side. The first and last items become large at the ends
          of the row; with fewer than 3 items it is aligned to the start.
        </p>
      ),
      file: ex.CenterAlignedHero!,
    },
    { id: 'right-to-left', title: 'Right to left', description: <p>The row, the masks, the keys and the arrows follow the direction.</p>, file: ex.RightToLeft! },
  ],
  tryIt: TryIt,
  strings: ['carousel'],
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Enters the carousel once, on the action of the item in view (or the last one focused); the next Tab moves through the other controls of that item and then leaves. Without actions in the items, the row itself is the stop.'] },
        { keys: ['→', '←'], actions: ['Next and previous item (reversed in right to left), scrolling it to its place. Without actions, the native scroll of the row.'] },
        { keys: ['Home', 'End'], actions: ['First or last item.'] },
      ],
    },
    notes: [
      {
        title: 'Roles and names',
        body: (
          <>
            A <code>&lt;section&gt;</code> region with <code>aria-roledescription="carousel"</code> and a required name; each
            item is a <code>group</code> called "slide", named by its <code>aria-label</code> or by its position ("3 of 8").
            Name items by their content when you can: the position is a fallback (APG).
          </>
        ),
      },
      { title: 'Nothing is hidden', body: 'Clipped and scrolled-out items stay in the accessibility tree; CarouselItemText fades only visually.' },
      {
        title: 'Previous and next',
        body: 'They keep focus where it is and stay focusable at the ends (aria-disabled), so pressing Next until the end does not drop focus.',
      },
      { title: 'Focus', body: 'Keyboard focus that enters an item scrolls it to its place, so it is shown large, not as a sliver.' },
      { title: 'Pointer', body: 'Touch and pen scroll natively; the mouse drags the row and snaps one item, or the next one when flung. The vertical wheel scrolls the page.' },
      { title: 'Reduced motion', body: 'The masks follow the scroll you make; the scrolls the carousel makes (keys, buttons, focus) jump instead of gliding.' },
      { title: 'No auto-rotation', body: 'The carousel never moves on its own, so it needs no pause control.' },
    ],
  },
  diagnostics: ['MK_REGION_UNNAMED', 'MK_PART_MISPLACED'],
  decisions: [
    {
      text: 'Items keep the large width and the carousel animates a mask and an offset on each one over a ScrollTimeline, with the keylines algorithm ported from Compose; the structure renders on the server, and a small client part does the rest.',
      adrs: [51],
    },
    { text: 'Universal parts with an isolated client part, like the TopAppBar.', adrs: [3, 24] },
  ],
  testBench: TestBench,
}

export function CarouselPage() {
  return <ComponentPage doc={carouselDoc} />
}
