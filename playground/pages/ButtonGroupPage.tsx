import { useState } from 'react'
import {
  Button,
  ButtonGroup,
  ButtonGroupItem,
  DeleteIcon,
  EditIcon,
  IconButton,
  ShareIcon,
  type ButtonGroupVariant,
  type ButtonShape,
  type ButtonSize,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/button-group/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/button-group/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS: ButtonGroupVariant[] = ['standard', 'connected']
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const SHAPES: ButtonShape[] = ['round', 'square']
type Mode = 'none' | 'single' | 'multiple'

function TryIt() {
  const [variant, setVariant] = useState<ButtonGroupVariant>('connected')
  const [mode, setMode] = useState<Mode>('single')
  const [required, setRequired] = useState(true)
  const [size, setSize] = useState<ButtonSize>('sm')
  const [shape, setShape] = useState<ButtonShape>('round')
  const [vertical, setVertical] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [single, setSingle] = useState<string | null>('week')
  const [multiple, setMultiple] = useState<string[]>(['week'])

  const chosen = mode === 'single' ? (single ?? 'none') : mode === 'multiple' ? multiple.join(', ') || 'none' : null
  const item = (value: string) =>
    `  <ButtonGroupItem value="${value}"${size !== 'sm' ? ` size="${size}"` : ''}${shape !== 'round' ? ` shape="${shape}"` : ''}${disabled && value === 'month' ? ' disabled' : ''}>…</ButtonGroupItem>`
  const code = [
    [
      '<ButtonGroup',
      variant !== 'standard' && `variant="${variant}"`,
      vertical && 'orientation="vertical"',
      'label="Calendar view"',
      mode !== 'none' && `selectionMode="${mode}"`,
      mode === 'single' && required && 'required',
      mode !== 'none' && 'value={value} onValueChange={setValue}',
    ]
      .filter(Boolean)
      .join(' ') + '>',
    item('day'),
    item('week'),
    item('month'),
    '</ButtonGroup>',
  ].join('\n')

  const items = ['day', 'week', 'month'].map((value) => (
    <ButtonGroupItem key={value} value={value} size={size} shape={shape} disabled={disabled && value === 'month'}>
      {value[0]!.toUpperCase() + value.slice(1)}
    </ButtonGroupItem>
  ))
  const common = { variant, label: 'Calendar view', orientation: vertical ? ('vertical' as const) : ('horizontal' as const) }

  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob<Mode> label="Selection" value={mode} options={['none', 'single', 'multiple']} onChange={setMode} />
        <EnumKnob label="Size" value={size} options={SIZES} onChange={setSize} />
        <EnumKnob label="Shape" value={shape} options={SHAPES} onChange={setShape} />
        <BoolKnob label="Required (single)" value={required} onChange={setRequired} />
        <BoolKnob label="Vertical" value={vertical} onChange={setVertical} />
        <BoolKnob label="One item disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code} log={chosen !== null && <p className="site-caption" aria-live="polite">Selected: {chosen}</p>}>
        {mode === 'single' ? (
          <ButtonGroup {...common} selectionMode="single" required={required} value={single} onValueChange={setSingle}>
            {items}
          </ButtonGroup>
        ) : mode === 'multiple' ? (
          <ButtonGroup {...common} selectionMode="multiple" value={multiple} onValueChange={setMultiple}>
            {items}
          </ButtonGroup>
        ) : (
          <ButtonGroup {...common}>{items}</ButtonGroup>
        )}
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las combinaciones de antes (tamaños y formas de los dos tipos), en inglés.
function TestBench() {
  return (
    <>
      <h3>Connected: sizes and shapes</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(3, max-content)', alignItems: 'center' }}>
        <span />
        {SHAPES.map((s) => (
          <span key={s} className="pg-col-head">
            {s}
          </span>
        ))}
        {SIZES.map((z) => (
          <ConnectedRow key={z} size={z} />
        ))}
      </div>

      <h3>Standard: sizes and shapes</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(3, max-content)', alignItems: 'center' }}>
        <span />
        {SHAPES.map((s) => (
          <span key={s} className="pg-col-head">
            {s}
          </span>
        ))}
        {SIZES.map((z) => (
          <StandardRow key={z} size={z} />
        ))}
      </div>

      <h3>Standard: icon buttons and selection</h3>
      <div className="pg-row">
        <ButtonGroup label="Actions">
          <IconButton variant="filled" label="Edit">
            <EditIcon />
          </IconButton>
          <IconButton variant="tonal" label="Share">
            <ShareIcon />
          </IconButton>
          <IconButton variant="outlined" label="Delete" disabled>
            <DeleteIcon />
          </IconButton>
        </ButtonGroup>
        <ButtonGroup label="Filters" selectionMode="multiple" defaultValue={['fav']}>
          <ButtonGroupItem value="fav" variant="outlined">
            Favorites
          </ButtonGroupItem>
          <ButtonGroupItem value="new" variant="outlined">
            New
          </ButtonGroupItem>
        </ButtonGroup>
      </div>
    </>
  )
}

function ConnectedRow({ size }: { size: ButtonSize }) {
  return (
    <>
      <span className="pg-row-head">{size}</span>
      {SHAPES.map((s) => (
        <span key={s}>
          <ButtonGroup variant="connected" label={`View ${size} ${s}`} selectionMode="single" defaultValue="b">
            <ButtonGroupItem value="a" size={size} shape={s}>
              A
            </ButtonGroupItem>
            <ButtonGroupItem value="b" size={size} shape={s}>
              B
            </ButtonGroupItem>
            <ButtonGroupItem value="c" size={size} shape={s} disabled>
              C
            </ButtonGroupItem>
          </ButtonGroup>
        </span>
      ))}
    </>
  )
}

function StandardRow({ size }: { size: ButtonSize }) {
  return (
    <>
      <span className="pg-row-head">{size}</span>
      {SHAPES.map((s) => (
        <span key={s}>
          <ButtonGroup label={`Text actions ${size} ${s}`}>
            <Button variant="tonal" size={size} shape={s}>
              Copy
            </Button>
            <Button variant="tonal" size={size} shape={s}>
              Paste
            </Button>
            <Button variant="tonal" size={size} shape={s}>
              Cut
            </Button>
          </ButtonGroup>
        </span>
      ))}
    </>
  )
}

export const buttonGroupDoc: ComponentDoc = {
  components: ['ButtonGroup', 'ButtonGroupItem', 'ButtonGroupIconItem'],
  summary: (
    <p>
      Groups related buttons with one Tab stop and arrow keys. <code>connected</code> joins them into segments (the
      replacement for segmented buttons) and, with <code>selectionMode</code>, it holds a single or multiple selection.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/button-groups/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Switching between a few views or modes (day, week, month) with connected segments.',
      'Toggling several options at once, like text formatting (multiple selection).',
      'A row of related actions that should read as one unit (copy, paste, cut).',
    ],
    instead: [
      <><a href="#radio-button">RadioGroup</a> for a choice that submits with a native form.</>,
      <><a href="#chips">FilterChip</a> for filters in a list or a search, which may wrap to several lines.</>,
      <><a href="#tabs">Tabs</a> to switch between sections of content.</>,
      <><a href="#toolbar">Toolbar</a> for a bar of actions over the content.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'ButtonGroup',
      required: true,
      note: 'role="toolbar"',
      children: [
        { name: 'ButtonGroupItem', note: 'text, with selection' },
        { name: 'ButtonGroupIconItem', note: 'icon, with selection' },
        { name: 'Button', note: 'or IconButton, without selection' },
      ],
    },
    note: (
      <>
        <p>
          Children must be direct: the connected shape comes from their position. A <code>Tooltip</code> around a button is
          fine; other wrappers warn in development (<code>MK_BUTTON_GROUP_FOREIGN_CHILD</code>). All buttons in a group
          should be the same size.
        </p>
        <p>
          <code>ButtonGroupItem</code> and <code>ButtonGroupIconItem</code> read the group's selection; outside a{' '}
          <code>ButtonGroup</code> they throw <code>MK_PART_OUTSIDE_PARENT</code>. In the connected variant they default to{' '}
          <code>tonal</code>. To build your own segment, read the group's state with <code>useButtonGroup()</code>.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'multiple-selection',
      title: 'Multiple selection, icons only',
      description: <p>Each icon item needs a <code>label</code>; a Tooltip around it shows that label on hover and focus.</p>,
      file: ex.MultipleSelection!,
    },
    { id: 'icon-and-text', title: 'Icon and text', file: ex.IconAndText! },
    {
      id: 'standard',
      title: 'Standard',
      description: (
        <p>
          Separate <code>Button</code> or <code>IconButton</code> children, 18, 12 or 8 px apart depending on the size. The
          pressed one widens by 15% and its neighbors shrink; with reduced motion there is no animation.
        </p>
      ),
      file: ex.Standard!,
      stage: 'start',
    },
    {
      id: 'narrow-space',
      title: 'In a narrow space',
      description: (
        <p>
          Segments that do not fit move to another row, so every option stays readable at 320 px and with enlarged text. The
          outer corners stay on the first and last segments. If you prefer a column there, use{' '}
          <code>orientation="vertical"</code>.
        </p>
      ),
      file: ex.NarrowSpace!,
    },
    { id: 'vertical', title: 'Vertical', file: ex.Vertical! },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus into the group (to the last focused button) and out of it: one Tab stop.'] },
        { keys: ['←', '→'], actions: ['Moves to the previous or next button, wrapping around; reversed in RTL. In a vertical group, ↑ and ↓.'] },
        { keys: ['Home', 'End'], actions: ['Moves to the first or last button.'] },
        { keys: ['Enter', 'Space'], actions: ['Activates the focused button; with selection, toggles it.'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: <>WAI-ARIA APG toolbar: <code>role="toolbar"</code> with <code>aria-orientation</code>. Disabled buttons are skipped by the arrows.</> },
      {
        title: 'Name',
        body: (
          <>
            The group needs a name: <code>label</code>, <code>aria-label</code> or <code>aria-labelledby</code> (the types
            require one).
          </>
        ),
      },
      {
        title: 'Selection',
        body: (
          <>
            Items are toggle buttons with <code>aria-pressed</code>, in single and multiple mode, so arrows move focus
            without changing the value. For a choice in a form, use RadioGroup.
          </>
        ),
      },
    ],
  },
  diagnostics: ['MK_BUTTON_GROUP_FOREIGN_CHILD', 'MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'A toolbar with a single Tab stop and arrow keys in both variants, like ChipGroup and Toolbar.', adrs: [31, 23] },
    { text: 'Selection is shared by context with toggles (aria-pressed), not radios; the items are parts, so Button and IconButton stay universal.', adrs: [31, 19] },
    { text: 'The connected shape is CSS over Group: the buttons read their corners from their position.', adrs: [31, 17] },
    { text: 'The pressed-widen of the standard group is measured in JavaScript (ported from Compose) and animated in CSS.', adrs: [31] },
  ],
  testBench: TestBench,
}

export function ButtonGroupPage() {
  return <ComponentPage doc={buttonGroupDoc} />
}
