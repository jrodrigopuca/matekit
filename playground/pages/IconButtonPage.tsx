import { useState } from 'react'
import {
  IconButton,
  SearchIcon,
  StarIcon,
  type IconButtonShape,
  type IconButtonSize,
  type IconButtonVariant,
  type IconButtonWidth,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/icon-button/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/icon-button/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS: IconButtonVariant[] = ['standard', 'filled', 'tonal', 'outlined']
const SIZES: IconButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const WIDTHS: IconButtonWidth[] = ['narrow', 'default', 'wide']
const SHAPES: IconButtonShape[] = ['round', 'square']
type Toggle = 'none' | 'off' | 'on'

function TryIt() {
  const [variant, setVariant] = useState<IconButtonVariant>('filled')
  const [size, setSize] = useState<IconButtonSize>('md')
  const [width, setWidth] = useState<IconButtonWidth>('default')
  const [shape, setShape] = useState<IconButtonShape>('round')
  const [toggle, setToggle] = useState<Toggle>('off')
  const [disabled, setDisabled] = useState(false)
  const [label, setLabel] = useState('Favorite')
  const [clicks, setClicks] = useState(0)

  const selected = toggle === 'none' ? undefined : toggle === 'on'
  const code = [
    '<IconButton',
    variant !== 'standard' && `variant="${variant}"`,
    size !== 'sm' && `size="${size}"`,
    width !== 'default' && `width="${width}"`,
    shape !== 'round' && `shape="${shape}"`,
    `label="${label}"`,
    selected !== undefined && `selected={${selected}}`,
    disabled && 'disabled',
  ]
    .filter(Boolean)
    .join(' ')
    .concat(`><StarIcon${selected ? ' filled' : ''} /></IconButton>`)

  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="Size" value={size} options={SIZES} onChange={setSize} />
        <EnumKnob label="Width" value={width} options={WIDTHS} onChange={setWidth} />
        <EnumKnob label="Shape" value={shape} options={SHAPES} onChange={setShape} />
        <EnumKnob<Toggle>
          label="Toggle"
          value={toggle}
          options={['none', 'off', 'on']}
          names={{ none: 'Not a toggle', off: 'Unselected', on: 'Selected' }}
          onChange={setToggle}
        />
        <TextKnob label="Label" value={label} onChange={setLabel} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Clicks: {clicks}</p>}>
        <IconButton
          label={label}
          variant={variant}
          size={size}
          width={width}
          shape={shape}
          selected={selected}
          disabled={disabled}
          onClick={() => {
            setClicks((n) => n + 1)
            if (toggle !== 'none') setToggle(toggle === 'on' ? 'off' : 'on')
          }}
        >
          <StarIcon filled={selected === true} />
        </IconButton>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés, con su id del DOM (`como-enlace`).
function TestBench() {
  return (
    <>
      <h3>Styles and states</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(8, max-content)' }}>
        <span />
        {['Default', 'Square', 'Selected', 'Unselected', 'Square selected', 'Disabled', 'Selected disabled'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {VARIANTS.map((v) => (
          <Row key={v} variant={v} />
        ))}
      </div>

      <h3 id="como-enlace">As a link</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(3, max-content)' }}>
        <span />
        {['<button>', '<a href>'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {VARIANTS.map((v) => (
          <LinkRow key={v} variant={v} />
        ))}
      </div>

      <h3>Sizes and widths</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(6, max-content)', alignItems: 'center' }}>
        <span />
        {SIZES.map((z) => (
          <span key={z} className="pg-col-head">
            {z}
          </span>
        ))}
        {WIDTHS.map((w) => (
          <WidthRow key={w} width={w} />
        ))}
      </div>
    </>
  )
}

function Row({ variant }: { variant: IconButtonVariant }) {
  const [on, setOn] = useState(true)
  const [off, setOff] = useState(false)
  const [squareOn, setSquareOn] = useState(true)
  return (
    <>
      <span className="pg-row-head">{variant}</span>
      <span>
        <IconButton label="Search" variant={variant}>
          <SearchIcon />
        </IconButton>
      </span>
      <span>
        <IconButton label="Search" variant={variant} shape="square">
          <SearchIcon />
        </IconButton>
      </span>
      <span>
        <IconButton label="Favorite" variant={variant} selected={on} onClick={() => setOn(!on)}>
          <StarIcon filled={on} />
        </IconButton>
      </span>
      <span>
        <IconButton label="Favorite" variant={variant} selected={off} onClick={() => setOff(!off)}>
          <StarIcon filled={off} />
        </IconButton>
      </span>
      <span>
        <IconButton label="Favorite" variant={variant} shape="square" selected={squareOn} onClick={() => setSquareOn(!squareOn)}>
          <StarIcon filled={squareOn} />
        </IconButton>
      </span>
      <span>
        <IconButton label="Search" variant={variant} disabled>
          <SearchIcon />
        </IconButton>
      </span>
      <span>
        <IconButton label="Favorite" variant={variant} selected disabled>
          <StarIcon filled />
        </IconButton>
      </span>
    </>
  )
}

function LinkRow({ variant }: { variant: IconButtonVariant }) {
  return (
    <>
      <span className="pg-row-head">{variant}</span>
      <span>
        <IconButton label="Search" variant={variant}>
          <SearchIcon />
        </IconButton>
      </span>
      <span>
        <IconButton label="Search (link)" variant={variant} href="#icon-button">
          <SearchIcon />
        </IconButton>
      </span>
    </>
  )
}

function WidthRow({ width }: { width: IconButtonWidth }) {
  return (
    <>
      <span className="pg-row-head">{width}</span>
      {SIZES.map((z) => (
        <span key={z}>
          <IconButton label={`${z} ${width}`} variant="tonal" size={z} width={width}>
            <StarIcon />
          </IconButton>
        </span>
      ))}
    </>
  )
}

export const iconButtonDoc: ComponentDoc = {
  components: ['IconButton'],
  summary: (
    <p>
      A button that shows only an icon, for compact actions in toolbars, app bars and lists. Its <code>label</code> is
      required: it is the name screen readers announce. With <code>href</code> it becomes a link that looks the same.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/icon-buttons/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A common action whose icon is clear on its own: search, share, settings, more options.',
      'Actions in an app bar, a toolbar or a list item, where a text button would not fit.',
      <>A toggle that stays on, like Favorite or Bookmark (with <code>selected</code>).</>,
    ],
    instead: [
      <><a href="#button">Button</a> when the action needs words to be understood.</>,
      <><a href="#fab">FAB</a> for the single most important action of a screen.</>,
      <><a href="#button-group">ButtonGroup</a> for a row of related icon buttons with one Tab stop.</>,
      <><a href="#toolbar">Toolbar</a> for a bar of actions over the content.</>,
    ],
  },
  examples: [
    { id: 'variants', title: 'Variants', description: <p>Four color styles; <code>standard</code> (the default) has no container.</p>, file: ex.Variants! },
    {
      id: 'sizes-and-widths',
      title: 'Sizes and widths',
      description: (
        <p>
          Material 3 Expressive sizes from 32 to 136 px tall; the icon grows with the size. <code>width</code> makes the
          container narrower or wider than its height. The touch target is at least 48 × 48 even on the smaller sizes.
        </p>
      ),
      file: ex.SizesAndWidths!,
    },
    {
      id: 'toggle',
      title: 'Toggle',
      description: (
        <p>
          With <code>selected</code> it is a toggle button, announced as pressed or not. When selected, a round button
          turns square and a square one turns round.
        </p>
      ),
      file: ex.Toggle!,
    },
    {
      id: 'as-a-link',
      title: 'As a link',
      description: (
        <p>
          With <code>href</code> it renders an <code>&lt;a&gt;</code>, and with <code>render</code> a router's link. Links
          have no <code>selected</code> or <code>disabled</code>.
        </p>
      ),
      file: ex.AsALink!,
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus to the button (and shows the focus ring).'] },
        { keys: ['Enter', 'Space'], actions: ['Activates the button. On a link, only Enter follows it, as with any link.'] },
      ],
    },
    notes: [
      {
        title: 'Name',
        body: (
          <>
            <code>label</code> becomes <code>aria-label</code> and wins over any <code>aria-label</code> you pass. Name the
            action ("Search"), not the icon ("Magnifier"). A <a href="#tooltip">Tooltip</a> around it shows the same name
            on hover and focus.
          </>
        ),
      },
      {
        title: 'Toggle',
        body: (
          <>
            <code>selected</code> sets <code>aria-pressed</code>; leave it undefined for a plain button. Keep the label the
            same in both states: the pressed state is announced.
          </>
        ),
      },
      {
        title: 'Disabled',
        body: (
          <>
            A disabled button is native <code>disabled</code>: out of the Tab order. <code>aria-disabled="true"</code> looks
            the same and keeps it focusable. Links can't be disabled; remove <code>href</code> instead.
          </>
        ),
      },
      { title: 'Touch target', body: 'The touch area is at least 48 × 48, larger than the 32 and 40 px buttons.' },
      { title: 'Motion', body: 'The shape change when pressed follows the motion scheme; the ripple is not shown on keyboard focus.' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: <>A button, a link and a router link share one component with three forms: <code>href</code> or <code>render</code> choose the element.</>, adrs: [10, 20] },
    { text: 'Universal: no state or effects, so it renders in a Server Component; shape, sizes and states are CSS.', adrs: [3] },
    { text: <><code>variant</code> names the style, as Material does; a toggle is <code>selected</code>, not a separate component.</>, adrs: [34] },
  ],
  testBench: TestBench,
}

export function IconButtonPage() {
  return <ComponentPage doc={iconButtonDoc} />
}
