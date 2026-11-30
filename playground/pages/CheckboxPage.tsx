import { useState } from 'react'
import { Checkbox } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/checkbox/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/checkbox/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type CheckState = 'unchecked' | 'checked' | 'indeterminate'

function TryIt() {
  const [state, setState] = useState<CheckState>('checked')
  const [error, setError] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [label, setLabel] = useState('Label')

  const code = [
    '<Checkbox',
    state === 'checked' && 'checked',
    state === 'indeterminate' && 'indeterminate',
    error && 'error',
    disabled && 'disabled',
    'onChange={…}',
  ]
    .filter(Boolean)
    .join(' ')
    .concat(`>${label}</Checkbox>`)

  return (
    <>
      <Knobs>
        <EnumKnob<CheckState> label="State" value={state} options={['unchecked', 'checked', 'indeterminate']} onChange={setState} />
        <TextKnob label="Label" value={label} onChange={setLabel} />
        <BoolKnob label="Error" value={error} onChange={setError} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code}>
        <Checkbox
          checked={state === 'checked'}
          indeterminate={state === 'indeterminate'}
          error={error}
          disabled={disabled}
          onChange={(e) => setState(e.target.checked ? 'checked' : 'unchecked')}
        >
          {label}
        </Checkbox>
      </TryItStage>
    </>
  )
}

function Row({ name, props }: { name: string; props: { defaultChecked?: boolean; indeterminate?: boolean } }) {
  return (
    <>
      <span className="pg-row-head">{name}</span>
      <Checkbox {...props}>Label</Checkbox>
      <Checkbox {...props} error>
        Label
      </Checkbox>
      <Checkbox {...props} disabled>
        Label
      </Checkbox>
    </>
  )
}

// Banco de pruebas: la matriz de estados de antes, en inglés (la página vieja no tenía ids propios).
function TestBench() {
  return (
    <>
      <h3>States</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        <span />
        {['Default', 'Error', 'Disabled'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {(
          [
            ['Unchecked', {}],
            ['Checked', { defaultChecked: true }],
            ['Indeterminate', { indeterminate: true }],
          ] as const
        ).map(([name, props]) => (
          <Row key={name} name={name} props={props} />
        ))}
      </div>
    </>
  )
}

export const checkboxDoc: ComponentDoc = {
  components: ['Checkbox', 'CheckboxGroup', 'CheckboxGroupLabel', 'CheckboxGroupSupporting'],
  summary: (
    <p>
      Lets people turn options on or off, one or several from a list, on a native{' '}
      <code>&lt;input type="checkbox"&gt;</code> that works in forms.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/checkbox/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Choosing several options from a list, or none.',
      'A single option that applies when the form is submitted ("I accept the terms").',
      'A parent that checks or clears its children, with the indeterminate state.',
    ],
    instead: [
      <><a href="#switch">Switch</a> for a setting that takes effect right away.</>,
      <><a href="#radio-button">RadioButton</a> when exactly one option can be chosen.</>,
      <><a href="#chips">FilterChip</a> for filters in a compact row.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'CheckboxGroup',
      children: [
        { name: 'CheckboxGroupLabel', note: 'the <legend>, names the group' },
        { name: 'Checkbox', required: true, note: 'one or more' },
        { name: 'CheckboxGroupSupporting', note: 'description, or the error message' },
      ],
    },
    note: (
      <p>
        <code>Checkbox</code> alone has no parts: its children are the label. <code>CheckboxGroup</code> is optional, for a
        titled set with supporting or error text, like <a href="#radio-button">RadioGroup</a>. Each checkbox keeps its own{' '}
        <code>checked</code>, <code>name</code> and <code>value</code>. <code>CheckboxGroupSupporting</code> outside a group
        throws <code>MK_PART_OUTSIDE_PARENT</code>.
      </p>
    ),
  },
  examples: [
    {
      id: 'group',
      title: 'Group with supporting and error text',
      description: (
        <p>
          A <code>&lt;fieldset&gt;</code> named by <code>CheckboxGroupLabel</code> and described by{' '}
          <code>CheckboxGroupSupporting</code>. <code>error</code> on the group puts every checkbox in error (unless one sets
          its own) and the supporting text in the error color; <code>disabled</code> disables them all.{' '}
          <code>orientation="horizontal"</code> puts them in a row.
        </p>
      ),
      file: ex.Group!,
      stage: 'start',
    },
    {
      id: 'select-all',
      title: 'Select all',
      description: (
        <p>
          <code>indeterminate</code> shows that only some children are checked. It is a DOM property, applied on every
          render, so the checkbox keeps following the prop after a click.
        </p>
      ),
      file: ex.SelectAll!,
      stage: 'start',
    },
    { id: 'in-a-form', title: 'In a form', description: <p>Submitting without the required box is stopped by the browser.</p>, file: ex.InAForm!, stage: 'start' },
    { id: 'error-and-disabled', title: 'Error and disabled', file: ex.ErrorAndDisabled!, stage: 'start' },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus to the checkbox (and shows the focus ring).'] },
        { keys: ['Space'], actions: ['Checks or clears it.'] },
      ],
    },
    notes: [
      { title: 'Name', body: 'The label text is the accessible name; clicking it also toggles the checkbox.' },
      {
        title: 'States',
        body: (
          <>
            Native <code>checked</code>, <code>indeterminate</code> (announced as mixed) and <code>disabled</code>. With{' '}
            <code>error</code> the input gets <code>aria-invalid</code>.
          </>
        ),
      },
      {
        title: 'Group',
        body: (
          <>
            <code>CheckboxGroup</code> is a <code>&lt;fieldset&gt;</code> (role <code>group</code>): screen readers say its
            title when focus enters it, and its supporting text is the group's description (<code>aria-describedby</code>).
            Without a <code>CheckboxGroupLabel</code>, pass <code>aria-label</code> or <code>aria-labelledby</code>.
          </>
        ),
      },
      { title: 'Target size', body: 'The input covers a 48 × 48 touch area around the box.' },
      { title: 'Contrast', body: 'In forced colors the box keeps a visible border and mark.' },
    ],
  },
  decisions: [
    { text: 'A molecule on a native checkbox inside a label: forms, keyboard and screen readers work with no extra code.', adrs: [2] },
    { text: <>Client only because <code>indeterminate</code> is a DOM property, not an attribute.</>, adrs: [3] },
    { text: <>A titled group as a <code>&lt;fieldset&gt;</code> that hands its error to the checkboxes and takes its description from the supporting text, without owning the values.</>, adrs: [48, 12] },
  ],
  diagnostics: ['MK_PART_OUTSIDE_PARENT'],
  testBench: TestBench,
}

export function CheckboxPage() {
  return <ComponentPage doc={checkboxDoc} />
}
