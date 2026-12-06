import { useState, type ReactNode } from 'react'
import {
  InfoIcon,
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectLabel,
  SelectLeading,
  SelectOption,
  SelectSupporting,
  type SelectVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/select/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/select/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS: SelectVariant[] = ['filled', 'outlined']

const SUBJECTS = [
  { value: 'general', label: 'General question' },
  { value: 'billing', label: 'Billing' },
  { value: 'support', label: 'Technical support' },
  { value: 'sales', label: 'Sales' },
  { value: 'other', label: 'Other (disabled)', disabled: true },
]

// Lista larga para ver el desplazamiento y la búsqueda por letra (escribir "pa" va a Paraguay).
const COUNTRIES = [
  'Argentina', 'Australia', 'Austria', 'Belgium', 'Bolivia', 'Brazil', 'Canada', 'Chile', 'China', 'Colombia',
  'Costa Rica', 'Cuba', 'Denmark', 'Ecuador', 'Egypt', 'El Salvador', 'Finland', 'France', 'Germany', 'Greece',
  'Guatemala', 'Honduras', 'India', 'Ireland', 'Italy', 'Japan', 'Mexico', 'Netherlands', 'New Zealand', 'Nicaragua',
  'Norway', 'Panama', 'Paraguay', 'Peru', 'Portugal', 'South Korea', 'Spain', 'Sweden', 'Switzerland',
  'United Kingdom', 'United States', 'Uruguay', 'Venezuela',
]

const subjectOptions = (
  <SelectContent>
    {SUBJECTS.map((s) => (
      <SelectOption key={s.value} value={s.value} disabled={s.disabled}>
        {s.label}
      </SelectOption>
    ))}
  </SelectContent>
)

function TryIt() {
  const [variant, setVariant] = useState<SelectVariant>('outlined')
  const [leading, setLeading] = useState(false)
  const [error, setError] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [subject, setSubject] = useState('')
  const [log, setLog] = useState<string[]>([])
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 4))
  const code = [
    `<Select variant="${variant}" value={value} onValueChange={setValue}`,
    error && ' error',
    disabled && ' disabled',
    '>\n',
    leading ? '  <SelectLeading><InfoIcon /></SelectLeading>\n' : '',
    '  <SelectLabel>Subject</SelectLabel>\n  <SelectContent>…</SelectContent>\n</Select>',
  ]
    .filter(Boolean)
    .join('')
  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <BoolKnob label="Leading icon" value={leading} onChange={setLeading} />
        <BoolKnob label="Error" value={error} onChange={setError} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {log.join('\n') || 'Events show up here.'}
          </pre>
        }
      >
        <Select
          variant={variant}
          placeholder="Choose one"
          error={error}
          disabled={disabled}
          value={subject}
          onValueChange={(v, e) => {
            setSubject(v)
            note(`onValueChange("${v}", ${e.type})`)
          }}
          onOpenChange={(open, reason) => note(`onOpenChange(${open}, "${reason}")`)}
        >
          {leading && (
            <SelectLeading>
              <InfoIcon />
            </SelectLeading>
          )}
          <SelectLabel>Subject</SelectLabel>
          {subjectOptions}
          <SelectSupporting>{error ? 'Choose a subject to continue' : 'We answer within 48 hours'}</SelectSupporting>
        </Select>
      </TryItStage>
    </>
  )
}

interface StateCase {
  name: string
  defaultValue?: string
  error?: boolean
  disabled?: boolean
  supporting?: string
  leading?: boolean
}

const STATES: StateCase[] = [
  { name: 'Empty' },
  { name: 'With a value', defaultValue: 'billing' },
  { name: 'Error', defaultValue: 'billing', error: true, supporting: 'Subject not available' },
  { name: 'Disabled', defaultValue: 'billing', disabled: true },
  { name: 'With an icon', defaultValue: 'support', leading: true },
]

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <span className="pg-row-head" style={{ paddingTop: 20 }}>
        {name}
      </span>
      {children}
    </>
  )
}

function TestBench() {
  return (
    <>
      <h3>States</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)', alignItems: 'start' }}>
        <span />
        {VARIANTS.map((v) => (
          <span key={v} className="pg-col-head">
            {v}
          </span>
        ))}
        {STATES.map((s) => (
          <Row key={s.name} name={s.name}>
            {VARIANTS.map((v) => (
              <Select key={v} variant={v} defaultValue={s.defaultValue} error={s.error} disabled={s.disabled}>
                {s.leading && (
                  <SelectLeading>
                    <InfoIcon />
                  </SelectLeading>
                )}
                <SelectLabel>Subject</SelectLabel>
                {subjectOptions}
                {s.supporting && <SelectSupporting>{s.supporting}</SelectSupporting>}
              </Select>
            ))}
          </Row>
        ))}
      </div>

      <h3>Long list and groups</h3>
      <div className="pg-row" style={{ alignItems: 'start' }}>
        <Select defaultValue="Uruguay">
          <SelectLabel>Country</SelectLabel>
          <SelectContent>
            {COUNTRIES.map((c) => (
              <SelectOption key={c} value={c}>
                {c}
              </SelectOption>
            ))}
          </SelectContent>
          <SelectSupporting>Type to search</SelectSupporting>
        </Select>
        <Select variant="outlined">
          <SelectLabel>Fruit or vegetable</SelectLabel>
          <SelectContent>
            <SelectGroup>
              <SelectGroupLabel>Fruit</SelectGroupLabel>
              <SelectOption value="apple">Apple</SelectOption>
              <SelectOption value="pear">Pear</SelectOption>
              <SelectOption value="grape">Grape</SelectOption>
            </SelectGroup>
            <SelectGroup>
              <SelectGroupLabel>Vegetables</SelectGroupLabel>
              <SelectOption value="squash">Squash</SelectOption>
              <SelectOption value="chard">Chard</SelectOption>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <h3>Right to left</h3>
      <div dir="rtl" className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
        <Select variant="outlined" defaultValue="b">
          <SelectLeading>
            <InfoIcon />
          </SelectLeading>
          <SelectLabel>الموضوع</SelectLabel>
          <SelectContent>
            <SelectOption value="a">استفسار عام</SelectOption>
            <SelectOption value="b">الفواتير</SelectOption>
            <SelectOption value="c">الدعم الفني</SelectOption>
          </SelectContent>
        </Select>
      </div>
    </>
  )
}

export const selectDoc: ComponentDoc = {
  components: ['Select', 'SelectLeading', 'SelectLabel', 'SelectSupporting', 'SelectContent', 'SelectOption', 'SelectGroup', 'SelectGroupLabel'],
  summary: (
    <p>
      Lets people choose one option from a list, in a text field that submits with a form. Built from parts, like{' '}
      <code>TextField</code>.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/menus/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Choosing one value from about 5 to 15 options in a form.',
      'A value that submits with the form and takes part in native validation (required).',
      'Long lists where typing a letter jumps to the option.',
    ],
    instead: [
      <><a href="#radio-button">RadioButton</a> for 2 to 4 options that should all be visible.</>,
      <><a href="#menu">Menu</a> for actions (a menu runs commands; a select holds a value).</>,
      <><a href="#search">Search</a> when people type to find an option among many.</>,
      <><a href="#chips">FilterChip</a> for several values at once.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Select',
      required: true,
      children: [
        { name: 'SelectLeading', note: 'icon, optional' },
        { name: 'SelectLabel', required: true, note: "the field's name" },
        { name: 'SelectSupporting', note: 'help or error' },
        {
          name: 'SelectContent',
          required: true,
          note: 'the list',
          children: [
            { name: 'SelectOption', required: true },
            { name: 'SelectGroup', children: [{ name: 'SelectGroupLabel' }, { name: 'SelectOption' }] },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          Parts are direct children with flat names and their order does not matter: the field places them. A part outside
          its <code>Select</code> throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          <strong>Bold</strong> parts are needed for a usable field. Without <code>SelectLabel</code>, pass{' '}
          <code>aria-label</code> to the <code>Select</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'groups', title: 'Groups and a leading icon', description: <p>Open the list to see the groups; a letter jumps to the next option starting with it.</p>, file: ex.Groups!, stage: 'start' },
    { id: 'in-a-form', title: 'In a form', description: <p>Submitting without a value is stopped by the browser: the field shows the browser's message in its supporting text, with the error colors and no bubble, and takes focus. Choosing a value clears the error, and so does Reset.</p>, file: ex.InAForm!, stage: 'start' },
    { id: 'controlled', title: 'Controlled', file: ex.Controlled!, stage: 'start' },
    { id: 'error-and-disabled', title: 'Error and disabled', description: <p>A disabled option is announced and skipped by the keyboard.</p>, file: ex.ErrorAndDisabled!, stage: 'start' },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      columns: ['Closed', 'Open'],
      rows: [
        { keys: ['↓', '↑'], actions: ['Opens on the chosen option (or the first)', 'Moves the active option, without wrapping'] },
        { keys: ['Enter', 'Space'], actions: ['Opens the list', 'Chooses the active option and closes'] },
        { keys: ['Alt+↓'], actions: ['Opens the list', '—'] },
        { keys: ['Alt+↑'], actions: ['—', 'Chooses and closes'] },
        { keys: ['Home', 'End'], actions: ['Opens on the first or last option', 'Jumps to the first or last'] },
        { keys: ['Page Up', 'Page Down'], actions: ['—', 'Jumps ten options'] },
        { keys: ['A–Z'], actions: ['Opens on the next option starting with the letter', 'Searches by typing'] },
        { keys: ['Escape'], actions: ['—', 'Closes without changing the value'] },
        { keys: ['Tab'], actions: ['Moves on', 'Chooses the active option and moves on'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'WAI-ARIA APG select-only combobox: role="combobox" with a listbox. Focus never leaves the field; the active option is aria-activedescendant.' },
      { title: 'Name', body: 'SelectLabel names the field and the list (aria-labelledby). Without it, pass aria-label; a field with no name warns in development (MK_FIELD_UNNAMED).' },
      { title: 'Description and errors', body: "SelectSupporting is the description (aria-describedby); with error, the field sets aria-invalid and the text takes the error color. After a failed form submission with no value, the field sets aria-invalid and the browser's validationMessage becomes its description (in SelectSupporting, or in a line of its own); the app's error wins." },
      { title: 'Groups', body: 'SelectGroup is a role="group" named by its SelectGroupLabel (aria-labelledby). The label is not an option: the arrows and the typeahead skip it.' },
      { title: 'Forms', body: "A hidden native <select> carries name, required and reset, so validation, FormData and reset work as with a native field. Its validation message shows in the field instead of the browser's bubble." },
    ],
  },
  diagnostics: ['MK_FIELD_UNNAMED', 'MK_OPTION_TEXT_UNRESOLVED', 'MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'Built from parts like TextField, with the field box of TextField and the list of Menu.', adrs: [36, 2] },
    { text: "The chosen option's text is computed during render, so the server HTML already shows the value.", adrs: [36] },
    { text: <>Opening uses <code>open</code>, <code>defaultOpen</code> and <code>onOpenChange(open, reason)</code>, like every component with a trigger.</>, adrs: [34] },
    { text: <>Browser validation errors show in the field, like <code>TextField</code>, not in the native bubble.</>, adrs: [54] },
  ],
  testBench: TestBench,
}

export function SelectPage() {
  return <ComponentPage doc={selectDoc} />
}
