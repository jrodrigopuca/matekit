import { useState } from 'react'
import {
  CancelIcon,
  IconButton,
  SearchIcon,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldLeading,
  TextFieldSupporting,
  TextFieldTextarea,
  TextFieldTrailing,
  type TextFieldVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/text-field/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/text-field/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VARIANTS: TextFieldVariant[] = ['filled', 'outlined']

function TryIt() {
  const [variant, setVariant] = useState<TextFieldVariant>('outlined')
  const [leading, setLeading] = useState(true)
  const [trailing, setTrailing] = useState(true)
  const [supporting, setSupporting] = useState(true)
  const [error, setError] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [label, setLabel] = useState('Search')
  const [value, setValue] = useState('')

  const code = [
    `<TextField${variant !== 'filled' ? ` variant="${variant}"` : ''}${error ? ' error' : ''}${disabled ? ' disabled' : ''}>`,
    leading && '  <TextFieldLeading><SearchIcon /></TextFieldLeading>',
    `  <TextFieldLabel>${label}</TextFieldLabel>`,
    '  <TextFieldInput value={value} onChange={(e) => setValue(e.target.value)} />',
    trailing && '  <TextFieldTrailing><IconButton label="Clear"><CancelIcon /></IconButton></TextFieldTrailing>',
    supporting && `  <TextFieldSupporting>${error ? 'Try another search' : 'Search by name or email'}</TextFieldSupporting>`,
    '</TextField>',
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <TextKnob label="Label" value={label} onChange={setLabel} />
        <BoolKnob label="Leading icon" value={leading} onChange={setLeading} />
        <BoolKnob label="Trailing button" value={trailing} onChange={setTrailing} />
        <BoolKnob label="Supporting text" value={supporting} onChange={setSupporting} />
        <BoolKnob label="Error" value={error} onChange={setError} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code}>
        <TextField variant={variant} error={error} disabled={disabled}>
          {leading && (
            <TextFieldLeading>
              <SearchIcon />
            </TextFieldLeading>
          )}
          <TextFieldLabel>{label}</TextFieldLabel>
          <TextFieldInput value={value} onChange={(e) => setValue(e.target.value)} />
          {trailing && (
            <TextFieldTrailing>
              <IconButton label="Clear" disabled={disabled || value === ''} onClick={() => setValue('')}>
                <CancelIcon />
              </IconButton>
            </TextFieldTrailing>
          )}
          {supporting && <TextFieldSupporting>{error ? 'Try another search' : 'Search by name or email'}</TextFieldSupporting>}
        </TextField>
      </TryItStage>
    </>
  )
}

interface StateDef {
  name: string
  value?: string
  error?: boolean
  disabled?: boolean
  icons?: boolean
}

const STATES: StateDef[] = [
  { name: 'Empty' },
  { name: 'With text', value: 'Ana' },
  { name: 'With icons', value: 'Ana', icons: true },
  { name: 'Error', value: 'Ana', error: true, icons: true },
  { name: 'Disabled', disabled: true },
  { name: 'Disabled with text', value: 'Ana', disabled: true, icons: true },
]

function StateRow({ name, value, error = false, disabled = false, icons = false }: StateDef) {
  return (
    <>
      <span className="pg-row-head" style={{ paddingTop: 20 }}>
        {name}
      </span>
      {VARIANTS.map((v) => (
        <TextField key={v} variant={v} error={error} disabled={disabled}>
          {icons && (
            <TextFieldLeading>
              <SearchIcon />
            </TextFieldLeading>
          )}
          <TextFieldLabel>Name</TextFieldLabel>
          <TextFieldInput {...(value === undefined ? {} : { defaultValue: value })} />
          {icons && (
            <TextFieldTrailing>
              <IconButton label="Clear" disabled={disabled}>
                <CancelIcon />
              </IconButton>
            </TextFieldTrailing>
          )}
          <TextFieldSupporting>{error ? 'Name not available' : 'Supporting text'}</TextFieldSupporting>
        </TextField>
      ))}
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés (la página vieja no tenía ids propios).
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
          <StateRow key={s.name} {...s} />
        ))}
      </div>

      <h3>Types and multiline</h3>
      <p className="pg-hint">
        On a surface-container-low background the outlined field cuts its border for the label without painting a
        background.
      </p>
      <div className="pg-row" style={{ alignItems: 'start' }}>
        {VARIANTS.map((v) => (
          <TextField key={`date-${v}`} variant={v}>
            <TextFieldLabel>Date</TextFieldLabel>
            <TextFieldInput type="date" />
            <TextFieldSupporting>type="date": the label stays up</TextFieldSupporting>
          </TextField>
        ))}
        {VARIANTS.map((v) => (
          <TextField key={`ph-${v}`} variant={v}>
            <TextFieldLabel>Email</TextFieldLabel>
            <TextFieldInput type="email" placeholder="ana@example.com" />
            <TextFieldSupporting>The placeholder shows with focus</TextFieldSupporting>
          </TextField>
        ))}
        {VARIANTS.map((v) => (
          <TextField key={`ta-${v}`} variant={v}>
            <TextFieldLabel>Comment</TextFieldLabel>
            <TextFieldTextarea rows={3} defaultValue={'First line\nSecond line'} />
            <TextFieldSupporting>TextFieldTextarea, 3 rows</TextFieldSupporting>
          </TextField>
        ))}
      </div>
    </>
  )
}

export const textFieldDoc: ComponentDoc = {
  components: ['TextField', 'TextFieldLeading', 'TextFieldLabel', 'TextFieldInput', 'TextFieldTextarea', 'TextFieldTrailing', 'TextFieldSupporting'],
  summary: (
    <p>
      Lets people type text in a form: a native <code>&lt;input&gt;</code> or <code>&lt;textarea&gt;</code> with a
      floating label, icons and supporting text. Built from parts.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/text-fields/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Free text in a form: names, email, passwords, numbers, dates.',
      'Longer text in several lines, with TextFieldTextarea.',
      'A field with help or an error message below it.',
    ],
    instead: [
      <><a href="#select">Select</a> to choose one value from a fixed list.</>,
      <><a href="#search">Search</a> for a search bar with suggestions.</>,
      <><a href="#checkbox">Checkbox</a>, <a href="#radio-button">RadioButton</a> or <a href="#switch">Switch</a> for yes/no and choices.</>,
      <><a href="#slider">Slider</a> for a number in a range where the exact value matters less.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'TextField',
      required: true,
      children: [
        { name: 'TextFieldLeading', note: 'icon, optional' },
        { name: 'TextFieldLabel', required: true, note: "the field's name" },
        { name: 'TextFieldInput', required: true, note: 'or TextFieldTextarea' },
        { name: 'TextFieldTrailing', note: 'icon or IconButton' },
        { name: 'TextFieldSupporting', note: 'help or error' },
      ],
    },
    note: (
      <>
        <p>
          Parts are direct children with flat names and their order does not matter: the container is a grid that places
          them. The label and the supporting text are associated with the input without passing ids; ids you pass are kept.
        </p>
        <p>
          <code>TextFieldLabel</code>, <code>TextFieldInput</code>, <code>TextFieldTextarea</code> and{' '}
          <code>TextFieldSupporting</code> outside a <code>TextField</code> throw <code>MK_PART_OUTSIDE_PARENT</code>.
          Without <code>TextFieldLabel</code>, pass <code>aria-label</code> to the input.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'variants', title: 'Variants', description: <p>Filled (the default) and outlined.</p>, file: ex.Variants!, stage: 'start' },
    {
      id: 'input-types',
      title: 'Input types and placeholder',
      description: (
        <p>
          <code>TextFieldInput</code> takes every prop of the native input. Your own <code>placeholder</code> shows only
          after the label floats, as in Material 3.
        </p>
      ),
      file: ex.InputTypes!,
      stage: 'start',
    },
    { id: 'multiline', title: 'Multiline', description: <p>A <code>TextFieldTextarea</code> in place of the input, with the same label and description rules.</p>, file: ex.Multiline!, stage: 'start' },
    {
      id: 'growing-and-unlabelled',
      title: 'Growing text area, and a field without a label',
      description: (
        <p>
          <code>maxRows</code> makes a <code>TextFieldTextarea</code> grow with its content from <code>rows</code> lines up
          to that many, then scroll. It is CSS (<code>field-sizing: content</code>), so the server HTML already has the
          right height; a browser without it keeps <code>rows</code> and scrolls. A field without{' '}
          <code>TextFieldLabel</code> needs <code>aria-label</code> or <code>aria-labelledby</code>; its placeholder then
          shows at rest.
        </p>
      ),
      file: ex.GrowingAndUnlabelled!,
      stage: 'start',
    },
    { id: 'error-and-disabled', title: 'Error and disabled', file: ex.ErrorAndDisabled!, stage: 'start' },
    {
      id: 'browser-validation',
      title: 'Browser validation',
      description: (
        <p>
          The input's native constraints (<code>required</code>, <code>type="email"</code>, <code>pattern</code>,{' '}
          <code>minLength</code>, <code>setCustomValidity</code>) are checked by the browser. Submit the form empty: each
          invalid field shows the browser's message in its supporting text (or in a line of its own) with the error
          colors, instead of the browser's bubble, and the first one gets focus. Once a field is valid its error goes
          away; Reset clears them. Nothing is marked before the first submission. <a href="#forms">Forms</a> puts it
          together with DateInput, TimeInput and Select, and shows a message of your own with <code>setCustomValidity</code>.
        </p>
      ),
      file: ex.BrowserValidation!,
      stage: 'start',
    },
    {
      id: 'sign-up-form',
      title: 'Manual validation',
      description: (
        <p>
          When the rule lives in your app, set <code>error</code> and write the message in{' '}
          <code>TextFieldSupporting</code>: it wins over the browser's message. Here the form uses <code>noValidate</code> and checks the password length
          on submit, with a trailing IconButton that shows or hides it. With <code>error</code>, moving the focus to the field
          is yours (<a href="#forms/manual-validation">Forms</a>).
        </p>
      ),
      file: ex.SignUpForm!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus to the input, then to a trailing button if there is one.'] },
        { keys: ['Typing'], actions: ['Native input or textarea behavior; the label floats as soon as there is text.'] },
      ],
    },
    notes: [
      {
        title: 'Name',
        body: (
          <>
            <code>TextFieldLabel</code> is a <code>&lt;label&gt;</code> associated with the input. Without it, pass{' '}
            <code>aria-label</code> or <code>aria-labelledby</code>; a <code>placeholder</code> is not a name, and a field
            with no name warns in development (<code>MK_FIELD_UNNAMED</code>).
          </>
        ),
      },
      {
        title: 'Description and errors',
        body: (
          <>
            <code>TextFieldSupporting</code> becomes the input's description (<code>aria-describedby</code>). With{' '}
            <code>error</code> the input gets <code>aria-invalid</code>; change the supporting text to say what is wrong.
            After a failed form submission, an input that breaks a native constraint gets <code>aria-invalid</code> and
            the browser's <code>validationMessage</code> as its description, in the browser's language, and the first
            invalid field takes focus, so a screen reader reads the error on arrival. The browser's bubble does not
            appear; to get it back, the field has to be a plain <code>&lt;input&gt;</code>.
          </>
        ),
      },
      {
        title: 'Icons',
        body: 'A leading icon is decorative. A trailing IconButton needs its own label; when the field is disabled, disable the button too.',
      },
      { title: 'Without JavaScript', body: 'The floating label and the states are CSS, so the field looks right before hydration.' },
    ],
  },
  diagnostics: ['MK_FIELD_UNNAMED', 'MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'Built from parts with flat names, placed by the container in any order.', adrs: [2] },
    { text: 'Client: the parts share ids through context; the universal parts (leading and trailing) live in their own module.', adrs: [3] },
    { text: 'A field with no accessible name warns in development, measured in the DOM after mounting.', adrs: [35] },
    { text: <>The <code>Select</code> uses the same field box.</>, adrs: [36] },
    {
      text: (
        <>
          Browser validation errors show in the field (error colors, <code>aria-invalid</code> and the{' '}
          <code>validationMessage</code> as supporting text), not in the native bubble; your <code>error</code> wins.
        </>
      ),
      adrs: [54],
    },
  ],
  testBench: TestBench,
}

export function TextFieldPage() {
  return <ComponentPage doc={textFieldDoc} />
}
