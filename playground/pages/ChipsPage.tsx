import { useState } from 'react'
import {
  AddIcon,
  AssistChip,
  ChipAvatar,
  ChipGroup,
  FilterChip,
  InputChip,
  SettingsIcon,
  ShareIcon,
  StarIcon,
  SuggestionChip,
  type ChipVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/chips/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/chips/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS: ChipVariant[] = ['outlined', 'elevated']
const CATEGORIES = ['Pizza', 'Pasta', 'Salads', 'Burgers', 'Sushi', 'Desserts', 'Ice cream', 'Drinks', 'Coffee', 'Grill']

function TryIt() {
  const [variant, setVariant] = useState<ChipVariant>('outlined')
  const [disabled, setDisabled] = useState(false)
  const [selected, setSelected] = useState(false)
  const [last, setLast] = useState('—')
  const v = variant !== 'outlined' ? ` variant="${variant}"` : ''
  const d = disabled ? ' disabled' : ''
  const code = [
    '<ChipGroup aria-label="Chip types">',
    `  <AssistChip${v}${d}><AddIcon />Schedule</AssistChip>`,
    `  <SuggestionChip${v}${d}>Sounds good</SuggestionChip>`,
    `  <FilterChip${v}${d} selected={${selected}}><StarIcon />Favorites</FilterChip>`,
    `  <InputChip${d} onRemove={remove}><ChipAvatar>AG</ChipAvatar>Ana Gómez</InputChip>`,
    '</ChipGroup>',
  ].join('\n')
  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Last: {last}</p>}>
        <ChipGroup aria-label="Chip types">
          <AssistChip variant={variant} disabled={disabled} onClick={() => setLast('Schedule')}>
            <AddIcon />
            Schedule
          </AssistChip>
          <SuggestionChip variant={variant} disabled={disabled} onClick={() => setLast('Sounds good')}>
            Sounds good
          </SuggestionChip>
          <FilterChip variant={variant} disabled={disabled} selected={selected} onClick={() => setSelected(!selected)}>
            <StarIcon />
            Favorites
          </FilterChip>
          <InputChip disabled={disabled} onRemove={() => setLast('Remove Ana Gómez (not removed in this demo)')}>
            <ChipAvatar>AG</ChipAvatar>
            Ana Gómez
          </InputChip>
        </ChipGroup>
      </TryItStage>
      <p className="site-caption">Input chips are outlined only.</p>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés.
function TestBench() {
  const [rtl, setRtl] = useState(false)
  return (
    <>
      <h3>States</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        <span />
        {['Rest', 'Selected', 'Disabled'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {VARIANTS.map((v) => (
          <StateRow key={v} variant={v} />
        ))}
        <span className="pg-row-head">input</span>
        <span>
          <InputChip onRemove={() => {}}>
            <SettingsIcon />
            Setting
          </InputChip>
        </span>
        <span>
          <InputChip selected onRemove={() => {}}>
            <SettingsIcon />
            Setting
          </InputChip>
        </span>
        <span>
          <InputChip disabled onRemove={() => {}}>
            <SettingsIcon />
            Setting
          </InputChip>
        </span>
        <span className="pg-row-head">input avatar</span>
        <span>
          <InputChip onRemove={() => {}}>
            <ChipAvatar>BR</ChipAvatar>Bea
          </InputChip>
        </span>
        <span>
          <InputChip selected onRemove={() => {}}>
            <ChipAvatar>BR</ChipAvatar>Bea
          </InputChip>
        </span>
        <span>
          <InputChip disabled onRemove={() => {}}>
            <ChipAvatar>BR</ChipAvatar>Bea
          </InputChip>
        </span>
      </div>

      <h3>Keyboard and right to left</h3>
      <Knobs>
        <BoolKnob label="RTL" value={rtl} onChange={setRtl} />
      </Knobs>
      <div className="pg-stage" style={{ placeItems: 'center start', padding: 16 }} dir={rtl ? 'rtl' : undefined}>
        <ChipGroup aria-label="One of each type">
          <AssistChip>
            <AddIcon />
            Schedule
          </AssistChip>
          <SuggestionChip>Sounds good</SuggestionChip>
          <FilterChip disabled>Disabled</FilterChip>
          <InputChip onRemove={() => {}}>
            <ChipAvatar>AG</ChipAvatar>Ana Gómez
          </InputChip>
        </ChipGroup>
      </div>
      <p className="pg-hint">
        Tab enters the group in one stop; arrows go through the chips, including the input chip's remove button, and skip
        the disabled one; Home and End go to the ends. In RTL the arrows are reversed.
      </p>

      <h3>Several rows</h3>
      <ChipGroup aria-label="Suggestions">
        {CATEGORIES.map((c) => (
          <SuggestionChip key={c}>{c}</SuggestionChip>
        ))}
      </ChipGroup>

      <h3>Long text and links</h3>
      <div style={{ maxInlineSize: 260 }}>
        <ChipGroup aria-label="Long text">
          <FilterChip>Restaurants with vegan options near home</FilterChip>
          <InputChip onRemove={() => {}}>
            <StarIcon />
            maria.fernanda.rodriguez@example.com
          </InputChip>
          <AssistChip variant="elevated" href="#chips">
            <ShareIcon />
            Share on social networks
          </AssistChip>
        </ChipGroup>
      </div>
      <p className="pg-hint">
        A chip never grows past its container: the label is truncated with an ellipsis and the accessible name is still the
        full text. The last one is a link (<code>href</code>).
      </p>
    </>
  )
}

function StateRow({ variant }: { variant: ChipVariant }) {
  return (
    <>
      <span className="pg-row-head">{variant}</span>
      <span style={{ display: 'flex', gap: 8 }}>
        <AssistChip variant={variant}>
          <AddIcon />
          Assist
        </AssistChip>
        <FilterChip variant={variant}>Filter</FilterChip>
        <SuggestionChip variant={variant}>Suggest</SuggestionChip>
      </span>
      <span style={{ display: 'flex', gap: 8 }}>
        <FilterChip variant={variant} selected>
          Filter
        </FilterChip>
        <SuggestionChip variant={variant} selected>
          <StarIcon />
          Suggest
        </SuggestionChip>
      </span>
      <span style={{ display: 'flex', gap: 8 }}>
        <AssistChip variant={variant} disabled>
          <AddIcon />
          Assist
        </AssistChip>
        <FilterChip variant={variant} selected disabled>
          Filter
        </FilterChip>
      </span>
    </>
  )
}

export const chipsDoc: ComponentDoc = {
  components: ['ChipGroup', 'AssistChip', 'FilterChip', 'InputChip', 'SuggestionChip', 'ChipAvatar', 'ChipLabel'],
  summary: (
    <p>
      Compact elements for an action, a filter, a suggestion or a piece of data the user entered. Four types, usually in a{' '}
      <code>ChipGroup</code> with a single Tab stop.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/chips/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      <><code>AssistChip</code>: a smart or contextual action, like Add to calendar.</>,
      <><code>FilterChip</code>: toggles that filter content, alone or in a group with single or multiple selection.</>,
      <><code>InputChip</code>: data the user entered (recipients, tags) that can be removed.</>,
      <><code>SuggestionChip</code>: a suggested reply or search.</>,
    ],
    instead: [
      <><a href="#radio-button">RadioButton</a> for a required choice in a form (filters can be deselected).</>,
      <><a href="#button-group">ButtonGroup</a> for a segmented control of related options.</>,
      <><a href="#button">Button</a> for the main actions of a screen.</>,
      <><a href="#checkbox">Checkbox</a> for several options in a form.</>,
      <>
        Plain text or a <a href="#list">List</a> for a read-only value (a tag, an attachment with nothing to open): Material
        chips are always interactive, and a chip that does nothing looks pressable.
      </>,
    ],
  },
  anatomy: {
    tree: {
      name: 'ChipGroup',
      note: 'named toolbar, optional',
      children: [
        { name: 'AssistChip' },
        { name: 'SuggestionChip' },
        { name: 'FilterChip', note: 'value for the group selection' },
        { name: 'InputChip', children: [{ name: 'ChipAvatar', note: 'image or initials' }] },
      ],
    },
    note: (
      <>
        <p>
          Plain text is wrapped in the label automatically: <code>&lt;AssistChip&gt;&lt;AddIcon /&gt;Schedule&lt;/AssistChip&gt;</code>.
          What comes before the text is the leading icon, after it the trailing one. Use <code>ChipLabel</code> when the label
          is not plain text.
        </p>
        <p>
          <code>ChipGroup</code> needs <code>aria-label</code> or <code>aria-labelledby</code> (the types require one).{' '}
          <code>useChipGroup()</code> reads its selection to build your own chips.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'filters', title: 'Filters', description: <p>With <code>selectionMode="multiple"</code>, the list comes in click order.</p>, file: ex.Filters!, stage: 'start' },
    {
      id: 'single-choice',
      title: 'Single choice',
      description: (
        <p>
          With <code>single</code>, filters are still toggle buttons and the chosen one can be deselected. For a required form
          choice, use <code>RadioGroup</code>.
        </p>
      ),
      file: ex.SingleChoice!,
      stage: 'start',
    },
    {
      id: 'removable',
      title: 'Removable input chips',
      description: (
        <p>
          The chip does not hide itself: <code>onRemove</code> asks and you remove it from your list. Focus moves to the next
          chip, the previous one if it was the last, or the group if none is left.
        </p>
      ),
      file: ex.Removable!,
      stage: 'start',
    },
    { id: 'scrolling-row', title: 'Scrolling row', description: <p>A single row that scrolls horizontally, for many filters on a small screen.</p>, file: ex.ScrollingRow!, stage: 'start' },
    { id: 'links', title: 'As links', description: <p>Assist and suggestion chips accept <code>href</code> or <code>render</code>, like Button.</p>, file: ex.Links!, stage: 'start' },
    {
      id: 'attachments',
      title: 'Attachments',
      description: (
        <p>
          An attachment chip opens or downloads its file: an <code>AssistChip</code> with <code>href</code> and{' '}
          <code>download</code>. There is no chip without an action (Material and Compose have none).
        </p>
      ),
      file: ex.Attachments!,
      stage: 'start',
    },
    {
      id: 'attachment-rows',
      title: 'Attachments as rows',
      description: (
        <>
        <p>
          In a message, files usually read better as a <a href="#list">List</a>: the name, the size below and a download
          icon at the end, with the whole row as the link (<code>ListItemAction</code> with <code>href</code> and{' '}
          <code>download</code>). A file that cannot be opened stays in the list as text, with no icon at the end and no
          states, and says why. Do not give it a chip's border and corners with your own CSS: that shape tells people they can
          tap it.
        </p>
        <p>
          Inside a container that already pads its content, such as <code>CardContent</code> (16 px) or the content of a{' '}
          <code>ListItemDetails</code>, the rows add their own 16 px and the icon ends up 16 px further in than the message
          text. Pull the list out by that amount on the sides that double, for example{' '}
          <code>{'style={{ marginInline: \'calc(-1 * var(--md-sys-space-200))\' }}'}</code> in a card, or only at the start
          inside the accordion.
        </p>
        </>
      ),
      file: ex.AttachmentRows!,
    },
  ],
  tryIt: TryIt,
  strings: ['inputChip'],
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Enters the group in a single stop and leaves it; Shift+Tab returns to the last focused chip.'] },
        { keys: ['←', '→'], actions: ["Moves between chips, including an input chip's remove button; skips disabled chips and wraps. Reversed in RTL."] },
        { keys: ['Home', 'End'], actions: ['The first or the last stop.'] },
        { keys: ['Enter', 'Space'], actions: ['Activates the chip, toggles a filter or presses the remove button.'] },
        { keys: ['Delete', 'Backspace'], actions: ['On an input chip, asks to remove it.'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'ChipGroup is a WAI-ARIA APG toolbar (role="toolbar", horizontal) with roving focus, like the chip set of @material/web.' },
      {
        title: 'Filters',
        body: (
          <>
            Toggle buttons with <code>aria-pressed</code> in both selection modes. A screen reader does not announce that
            options exclude each other in <code>single</code>.
          </>
        ),
      },
      {
        title: 'Remove button',
        body: (
          <>
            Named "Remove" followed by the chip's label ("Remove Ana"); <code>removeLabel</code> changes the first part. With{' '}
            <code>removeOnly</code>, the label is text and the remove button is the only stop.
          </>
        ),
      },
      { title: 'Long text', body: 'The label is truncated with an ellipsis; the accessible name is still the full text.' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'The group is a toolbar with one Tab stop and arrows, sharing roving focus with Tabs and Toolbar.', adrs: [19, 23] },
    { text: <>Selection lives in the group (<code>selectionMode</code>, <code>value</code>, <code>onValueChange(value, event)</code>), shared with the FilterChips by context.</>, adrs: [19, 34] },
    { text: <>Removing is a request: <code>onRemove</code> is required and the app owns the list; the chip moves focus to a neighbor.</>, adrs: [19] },
    { text: 'Assist and suggestion chips are universal, with the three forms (button, href, render); filter, input and the group are client.', adrs: [19, 10, 3] },
  ],
  testBench: TestBench,
}

export function ChipsPage() {
  return <ComponentPage doc={chipsDoc} />
}
