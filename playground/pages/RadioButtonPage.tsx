import { useState } from 'react'
import { RadioButton, RadioGroup, RadioGroupLabel, RadioGroupSupporting, type RadioGroupOrientation } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/radio-button/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/radio-button/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const SHIPPING = [
  ['pickup', 'Pick up in store'],
  ['home', 'Home delivery'],
  ['mail', 'By mail'],
] as const

function TryIt() {
  const [orientation, setOrientation] = useState<RadioGroupOrientation>('vertical')
  const [disabled, setDisabled] = useState(false)
  const [lastDisabled, setLastDisabled] = useState(false)
  const [withLabel, setWithLabel] = useState(true)
  const [value, setValue] = useState<string | null>('home')

  const code = [
    `<RadioGroup value={value} onValueChange={setValue}${orientation !== 'vertical' ? ` orientation="${orientation}"` : ''}${disabled ? ' disabled' : ''}${withLabel ? '' : ' aria-label="Delivery"'}>`,
    withLabel && '  <RadioGroupLabel>Delivery</RadioGroupLabel>',
    ...SHIPPING.map(([v, l], i) => `  <RadioButton value="${v}"${lastDisabled && i === SHIPPING.length - 1 ? ' disabled' : ''}>${l}</RadioButton>`),
    '</RadioGroup>',
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="Orientation" value={orientation} options={['vertical', 'horizontal']} onChange={setOrientation} />
        <BoolKnob label="Group label" value={withLabel} onChange={setWithLabel} />
        <BoolKnob label="Group disabled" value={disabled} onChange={setDisabled} />
        <BoolKnob label="Last option disabled" value={lastDisabled} onChange={setLastDisabled} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Value: {value ?? 'null'}</p>}>
        <RadioGroup
          value={value}
          onValueChange={setValue}
          disabled={disabled}
          orientation={orientation}
          {...(withLabel ? {} : { 'aria-label': 'Delivery' })}
        >
          {withLabel && <RadioGroupLabel>Delivery</RadioGroupLabel>}
          {SHIPPING.map(([v, l], i) => (
            <RadioButton key={v} value={v} disabled={lastDisabled && i === SHIPPING.length - 1}>
              {l}
            </RadioButton>
          ))}
        </RadioGroup>
      </TryItStage>
    </>
  )
}

function Row({ name, checked }: { name: string; checked: boolean }) {
  return (
    <>
      <span className="pg-row-head">{name}</span>
      <RadioButton name={`state-${name}`} defaultChecked={checked}>
        Label
      </RadioButton>
      <RadioButton name={`state-${name}-off`} defaultChecked={checked} disabled>
        Label
      </RadioButton>
    </>
  )
}

// Banco de pruebas: la matriz de antes, en inglés (la página vieja no tenía ids propios).
function TestBench() {
  return (
    <>
      <h3>States</h3>
      <p className="pg-hint">
        Standalone radios, without a group, each with its own <code>name</code>. Check hover, focus and pressed with the
        pointer and the keyboard; in Safari, the arrows do not wrap at the ends.
      </p>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(3, max-content)' }}>
        <span />
        {['Default', 'Disabled'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {(
          [
            ['Unselected', false],
            ['Selected', true],
          ] as const
        ).map(([name, checked]) => (
          <Row key={name} name={name} checked={checked} />
        ))}
      </div>

      <h3 id="pg-radio-error">Error</h3>
      <p className="pg-hint">
        Groups with <code>error</code>: the radios stay in the error color on hover, focus and press; disabled wins.
      </p>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(2, max-content)', alignItems: 'start' }}>
        <RadioGroup error defaultValue="a" name="pg-error">
          <RadioGroupLabel>Error</RadioGroupLabel>
          <RadioButton value="a">Selected</RadioButton>
          <RadioButton value="b">Unselected</RadioButton>
          <RadioGroupSupporting>Error text</RadioGroupSupporting>
        </RadioGroup>
        <RadioGroup error disabled defaultValue="a" name="pg-error-off">
          <RadioGroupLabel>Error, disabled</RadioGroupLabel>
          <RadioButton value="a">Selected</RadioButton>
          <RadioButton value="b">Unselected</RadioButton>
          <RadioGroupSupporting>Error text</RadioGroupSupporting>
        </RadioGroup>
      </div>
    </>
  )
}

export const radioButtonDoc: ComponentDoc = {
  components: ['RadioGroup', 'RadioGroupLabel', 'RadioButton', 'RadioGroupSupporting'],
  summary: (
    <p>
      Lets people choose exactly one option from a short list. A <code>RadioGroup</code> holds the value and names its
      native radios, so each <code>RadioButton</code> only needs a <code>value</code>.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/radio-button/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Choosing one option from 2 to about 5 that should all be visible.',
      'A choice that applies when the form is submitted.',
      'Options that need a short description next to each.',
    ],
    instead: [
      <><a href="#select">Select</a> for longer lists, or to save space.</>,
      <><a href="#checkbox">Checkbox</a> when several options, or none, can be chosen.</>,
      <><a href="#switch">Switch</a> for a single on/off setting.</>,
      <><a href="#button-group">ButtonGroup</a> for a compact segmented choice.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'RadioGroup',
      required: true,
      note: 'value, name, disabled, error',
      children: [
        { name: 'RadioGroupLabel', note: 'the name, first' },
        { name: 'RadioButton', required: true, note: 'one per option' },
        { name: 'RadioGroupSupporting', note: 'supporting or error text, last' },
      ],
    },
    note: (
      <>
        <p>
          The group is a <code>&lt;fieldset role="radiogroup"&gt;</code> and <code>RadioGroupLabel</code> its{' '}
          <code>&lt;legend&gt;</code>, which names it; without one, pass <code>aria-label</code> or{' '}
          <code>aria-labelledby</code>.
        </p>
        <p>
          Radios don't need to be direct children: <code>useRadioGroup()</code> reads the group's{' '}
          <code>{'{ name, value, disabled, error }'}</code> from any descendant. A radio with its own <code>checked</code>,{' '}
          <code>defaultChecked</code> or <code>name</code> doesn't take that from the group. A <code>RadioButton</code> also
          works alone, with native props.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'controlled',
      title: 'Controlled',
      description: (
        <p>
          The value lives in the group; a radio's own <code>onChange</code> runs before the group's <code>onValueChange</code>. The
          group takes the type of <code>value</code>: with a union in <code>useState</code>, <code>onValueChange</code> receives that
          union, without <code>as</code>.
        </p>
      ),
      file: ex.Controlled!,
      stage: 'start',
    },
    { id: 'horizontal', title: 'In a row', file: ex.Horizontal!, stage: 'start' },
    { id: 'disabled', title: 'Disabled', file: ex.Disabled!, stage: 'start' },
    {
      id: 'with-error',
      title: 'Supporting and error text',
      description: (
        <p>
          <code>RadioGroupSupporting</code> goes last and describes the group. With <code>error</code>, it takes the error
          color, every radio inside the error look and the group <code>aria-invalid</code>; change the text to say what to
          fix. Leave the group without a choice to see it.
        </p>
      ),
      file: ex.WithError!,
      stage: 'start',
    },
    { id: 'in-a-form', title: 'In a form', description: <p>With <code>required</code>, submitting without a choice is stopped by the browser.</p>, file: ex.InAForm!, stage: 'start' },
    {
      id: 'custom-option',
      title: 'Custom option with useRadioGroup',
      description: <p>Each option reads the group's value and highlights itself when chosen.</p>,
      file: ex.CustomOption!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Enters the group on the selected radio (or the first): one Tab stop for the whole group.'] },
        { keys: ['↓', '→'], actions: ['Selects the next option, skipping disabled ones; wraps at the end (not in Safari).'] },
        { keys: ['↑', '←'], actions: ['Selects the previous option; wraps at the start (not in Safari).'] },
        { keys: ['Space'], actions: ['Selects the focused radio.'] },
      ],
    },
    notes: [
      {
        title: 'Pattern',
        body: 'Native radios with a shared name, in a fieldset with role="radiogroup" (WAI-ARIA APG radio group). The browser handles the keyboard and announces the position in the group.',
      },
      { title: 'Name', body: "The label text is each radio's name; RadioGroupLabel (a legend) names the group." },
      {
        title: 'Focus ring',
        body: 'Safari drops :focus-visible on a radio reached with the arrows; matekit marks it so the focus ring still shows.',
      },
      { title: 'Disabled', body: 'disabled on the group is the fieldset’s: it disables every radio inside, also those that don’t read the group.' },
      {
        title: 'Error',
        body: (
          <>
            <code>RadioGroupSupporting</code> is the group's description (<code>aria-describedby</code>), read when focus
            enters the group. <code>error</code> puts <code>aria-invalid</code> on the radiogroup, where ARIA 1.2 allows it
            (not on each radio), and the message is the supporting text: color alone doesn't say what is wrong.
          </>
        ),
      },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: <>The value lives in the group (<code>value</code>, <code>defaultValue</code>, <code>onValueChange(value, event)</code>) and is shared by context, so both are Client components.</>, adrs: [12, 34] },
    { text: 'Native radios and fieldset: no roving focus of our own; keyboard and form submission are the browser’s.', adrs: [12] },
    { text: <><code>useRadioGroup()</code> is public, to compose custom options.</>, adrs: [12] },
    { text: <>Supporting and error text like <code>CheckboxGroup</code>; the radios' error look is matekit's (the kit and Compose have none), by analogy with the kit's checkbox.</>, adrs: [12, 48] },
  ],
  testBench: TestBench,
}

export function RadioButtonPage() {
  return <ComponentPage doc={radioButtonDoc} />
}
