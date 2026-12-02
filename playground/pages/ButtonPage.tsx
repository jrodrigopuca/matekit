import { useState } from 'react'
import { AddIcon, Button, StarIcon, type ButtonColor, type ButtonShape, type ButtonSize, type ButtonVariant } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/button/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/button/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS: ButtonVariant[] = ['filled', 'tonal', 'outlined', 'elevated', 'text']
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const SHAPES: ButtonShape[] = ['round', 'square']
const COLORS: ButtonColor[] = ['default', 'error']
type Toggle = 'none' | 'off' | 'on'

function TryIt() {
  const [variant, setVariant] = useState<ButtonVariant>('filled')
  const [size, setSize] = useState<ButtonSize>('sm')
  const [shape, setShape] = useState<ButtonShape>('round')
  const [color, setColor] = useState<ButtonColor>('default')
  const [toggle, setToggle] = useState<Toggle>('none')
  const [withIcon, setWithIcon] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [label, setLabel] = useState('Label')
  const [clicks, setClicks] = useState(0)

  const selected = toggle === 'none' ? undefined : toggle === 'on'
  const code = [
    '<Button',
    variant !== 'filled' && `variant="${variant}"`,
    size !== 'sm' && `size="${size}"`,
    shape !== 'round' && `shape="${shape}"`,
    color !== 'default' && `color="${color}"`,
    selected !== undefined && `selected={${selected}}`,
    disabled && 'disabled',
  ]
    .filter(Boolean)
    .join(' ')
    .concat(`>${withIcon ? '<AddIcon />' : ''}${label}</Button>`)

  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="Size" value={size} options={SIZES} onChange={setSize} />
        <EnumKnob label="Shape" value={shape} options={SHAPES} onChange={setShape} />
        <EnumKnob label="Color" value={color} options={COLORS} onChange={setColor} />
        <EnumKnob<Toggle>
          label="Toggle"
          value={toggle}
          options={['none', 'off', 'on']}
          names={{ none: 'Not a toggle', off: 'Unselected', on: 'Selected' }}
          onChange={setToggle}
        />
        <TextKnob label="Label" value={label} onChange={setLabel} />
        <BoolKnob label="Icon" value={withIcon} onChange={setWithIcon} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Clicks: {clicks}</p>}>
        <Button
          variant={variant}
          size={size}
          shape={shape}
          color={color}
          selected={selected}
          disabled={disabled}
          onClick={() => {
            setClicks((n) => n + 1)
            if (toggle !== 'none') setToggle(toggle === 'on' ? 'off' : 'on')
          }}
        >
          {withIcon && <AddIcon />}
          {label}
        </Button>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés, con sus ids del DOM (`como-enlace`).
function TestBench() {
  return (
    <>
      <h3>Styles and states</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(6, max-content)' }}>
        <span />
        {['Default', 'Square', 'Selected', 'Unselected', 'Disabled'].map((h) => (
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

      <h3 id="pg-button-error">Destructive (color="error")</h3>
      <div className="pg-row">
        {VARIANTS.map((v) => (
          <Button key={v} variant={v} color="error">
            {v}
          </Button>
        ))}
        <Button color="error" disabled>
          disabled
        </Button>
      </div>

      <h3>Sizes</h3>
      {SHAPES.map((s) => (
        <div key={s} className="pg-row">
          {SIZES.map((z) => (
            <Button key={z} size={z} shape={s}>
              <StarIcon />
              {z}
            </Button>
          ))}
        </div>
      ))}
    </>
  )
}

function Row({ variant }: { variant: ButtonVariant }) {
  const [on, setOn] = useState(true)
  const [off, setOff] = useState(false)
  const togglable = variant !== 'text'
  return (
    <>
      <span className="pg-row-head">{variant}</span>
      <span>
        <Button variant={variant}>
          <AddIcon />
          Label
        </Button>
      </span>
      <span>
        <Button variant={variant} shape="square">
          Square
        </Button>
      </span>
      <span>
        {togglable && (
          <Button variant={variant} selected={on} onClick={() => setOn(!on)}>
            <StarIcon filled={on} />
            Favorite
          </Button>
        )}
      </span>
      <span>
        {togglable && (
          <Button variant={variant} selected={off} onClick={() => setOff(!off)}>
            <StarIcon filled={off} />
            Favorite
          </Button>
        )}
      </span>
      <span>
        <Button variant={variant} disabled>
          Disabled
        </Button>
      </span>
    </>
  )
}

function LinkRow({ variant }: { variant: ButtonVariant }) {
  return (
    <>
      <span className="pg-row-head">{variant}</span>
      <span>
        <Button variant={variant}>
          <AddIcon />
          View details
        </Button>
      </span>
      <span>
        <Button variant={variant} href="#button">
          <AddIcon />
          View details
        </Button>
      </span>
    </>
  )
}

export const buttonDoc: ComponentDoc = {
  components: ['Button'],
  summary: (
    <p>
      Buttons let people take an action with one tap: save, send, create. With <code>href</code> it becomes a link that
      looks the same.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/buttons/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'The main action of a screen or a dialog (one filled button per screen).',
      'Secondary actions next to it, with less emphasis: tonal, outlined or text.',
      'A toggle that stays on, like Star or Follow (with selected).',
      <>Navigation that should look like an action, with <code>href</code> or a router link.</>,
    ],
    instead: [
      <><a href="#icon-button">IconButton</a> when an icon says it all (in a toolbar or an app bar).</>,
      <><a href="#fab">FAB</a> for the single most important action of a screen, floating above the content.</>,
      <><a href="#button-group">ButtonGroup</a> for a set of related options, like a segmented control.</>,
      <><a href="#chips">Chips</a> for filters, choices or suggestions.</>,
    ],
  },
  examples: [
    { id: 'variants', title: 'Variants', description: <p>Five styles, from most to least emphasis.</p>, file: ex.Variants! },
    {
      id: 'sizes-and-shape',
      title: 'Sizes and shape',
      description: <p>Material 3 Expressive sizes from 32 to 136 px tall, round or square. Pressed, any button turns square.</p>,
      file: ex.SizesAndShape!,
    },
    {
      id: 'toggle',
      title: 'Toggle',
      description: (
        <p>
          With <code>selected</code> it is a toggle button: announced as pressed or not, square and filled when selected.
          The <code>text</code> style has no toggle version.
        </p>
      ),
      file: ex.Toggle!,
    },
    {
      id: 'toggle-changing-text',
      title: 'Toggle whose text changes',
      description: (
        <p>
          A fixed text is best: <code>aria-pressed</code> already announces the state, and the WAI-ARIA APG asks that a
          toggle's label not change. When it must (Join → Joined), the accessible name still starts with the visible text
          (WCAG 2.5.3, Label in Name), and what it refers to goes after it in <code>VisuallyHidden</code>, so several "Join"
          buttons on a screen are told apart. Don't name it with <code>aria-label</code>: it replaces the visible text and
          would have to change with it.
        </p>
      ),
      file: ex.ToggleWithChangingText!,
    },
    {
      id: 'as-a-link',
      title: 'As a link',
      description: (
        <p>
          With <code>href</code> it renders an <code>&lt;a&gt;</code>: it opens in a new tab from the context menu and Enter
          follows it. Links have no <code>selected</code> or <code>disabled</code>.
        </p>
      ),
      file: ex.AsALink!,
    },
    {
      id: 'destructive',
      title: 'Destructive',
      description: (
        <p>
          <code>color="error"</code> gives any style the error color roles, for an action that deletes or signs out.
          Material 3 has no destructive button; this is matekit's, built only from the scheme's error pairs, so it keeps
          its contrast in every palette and level. Toggles keep their colors, and disabled looks like any disabled button.
        </p>
      ),
      file: ex.Destructive!,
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
        body: 'The text inside is the accessible name. A button with only an icon needs a name: use IconButton, whose label is required.',
      },
      {
        title: 'Toggle',
        body: (
          <>
            <code>selected</code> sets <code>aria-pressed</code>; leave it undefined for a plain button. Keep the text
            fixed (the pressed state says the rest); if it changes, the name starts with the visible text and adds context
            with <code>VisuallyHidden</code> (<a href="#button/toggle-changing-text">example</a>).
          </>
        ),
      },
      {
        title: 'Disabled',
        body: (
          <>
            A disabled button is native <code>disabled</code>: out of the Tab order and not announced as actionable. Links
            can't be disabled; remove <code>href</code> instead (ARIA in HTML).
          </>
        ),
      },
      { title: 'Motion and contrast', body: 'The shape change and the ripple follow the motion scheme and reduced motion; in forced colors the button keeps a visible border.' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: <>A button, a link and a router link share one component with three forms: <code>href</code> or <code>render</code> choose the element.</>, adrs: [10, 20] },
    { text: 'Universal: no state or effects, so it renders in a Server Component; states are CSS.', adrs: [3] },
    { text: <><code>variant</code> names the style, as Material does; a toggle is <code>selected</code>, not a separate component.</>, adrs: [34] },
    { text: <><code>color="error"</code> for destructive actions: not in Material 3, built from the error pairs only; no public color variables yet.</>, adrs: [47, 34] },
  ],
  testBench: TestBench,
}

export function ButtonPage() {
  return <ComponentPage doc={buttonDoc} />
}
