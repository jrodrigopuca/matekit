import { useState } from 'react'
import { Switch } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/switch/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/switch/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

function TryIt() {
  const [checked, setChecked] = useState(true)
  const [icons, setIcons] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [label, setLabel] = useState('Wi-Fi')
  const code = [
    '<Switch checked={on} onChange={(e) => setOn(e.target.checked)}',
    icons && ' icons',
    disabled && ' disabled',
    `>${label}</Switch>`,
  ]
    .filter(Boolean)
    .join('')
  return (
    <>
      <Knobs>
        <TextKnob label="Label" value={label} onChange={setLabel} />
        <BoolKnob label="Icons" value={icons} onChange={setIcons} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">checked: {String(checked)}</p>}>
        <Switch checked={checked} onChange={(e) => setChecked(e.target.checked)} icons={icons} disabled={disabled}>
          {label}
        </Switch>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: la matriz de estados de antes, en inglés.
function TestBench() {
  return (
    <>
      <h3>States</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(5, max-content)' }}>
        <span />
        {['Default', 'With icons', 'Disabled', 'Disabled with icons'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {(
          [
            ['Off', false],
            ['On', true],
          ] as const
        ).map(([name, checked]) => (
          <Row key={name} name={name} checked={checked} />
        ))}
      </div>
      <p className="pg-hint">Hold Space on a focused switch: the handle grows while pressed.</p>
    </>
  )
}

function Row({ name, checked }: { name: string; checked: boolean }) {
  return (
    <>
      <span className="pg-row-head">{name}</span>
      <Switch defaultChecked={checked} aria-label={`${name}, default`} />
      <Switch defaultChecked={checked} icons aria-label={`${name}, with icons`} />
      <Switch defaultChecked={checked} disabled aria-label={`${name}, disabled`} />
      <Switch defaultChecked={checked} icons disabled aria-label={`${name}, disabled with icons`} />
    </>
  )
}

export const switchDoc: ComponentDoc = {
  components: ['Switch'],
  summary: (
    <p>
      Turns a single setting on or off, and the change applies right away. A native checkbox with{' '}
      <code>role="switch"</code>, so it works in forms and is announced as on or off.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/switch/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A setting that takes effect immediately, like Wi-Fi or dark mode.',
      'A list of independent on/off preferences.',
      'An on/off value in a form, submitted with its name.',
    ],
    instead: [
      <><a href="#checkbox">Checkbox</a> for choices confirmed later with a button, or several picks from a list.</>,
      <><a href="#radio-button">RadioButton</a> to choose one of several options.</>,
      <><a href="#button">Button</a> with <code>selected</code> for a toggle that is an action (Favorite, Follow).</>,
    ],
  },
  examples: [
    { id: 'with-icons', title: 'With icons', description: <p>A check mark on the handle when on, a cross when off.</p>, file: ex.WithIcons! },
    { id: 'controlled', title: 'Controlled', description: <p>The native <code>checked</code> and <code>onChange</code> pass through as they are.</p>, file: ex.Controlled! },
    { id: 'in-a-form', title: 'In a form', description: <p>With <code>name</code>, the value is submitted only when the switch is on; reset restores <code>defaultChecked</code>.</p>, file: ex.InAForm!, stage: 'start' },
    { id: 'disabled', title: 'Disabled', file: ex.Disabled! },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus to the switch (and shows the focus ring).'] },
        { keys: ['Space'], actions: ['Toggles it. While held, the handle grows as when pressed.'] },
      ],
    },
    notes: [
      { title: 'Role', body: <>A native <code>&lt;input type="checkbox" role="switch"&gt;</code>: screen readers announce a switch that is on or off.</> },
      {
        title: 'Name',
        body: (
          <>
            The children are the label and the accessible name; clicking the label also toggles it. Without a visible label,
            pass <code>aria-label</code>.
          </>
        ),
      },
      { title: 'No indeterminate state', body: <>Unlike <code>Checkbox</code>, a switch is only on or off.</> },
      { title: 'Motion and contrast', body: 'The handle moves with the spatial spring, which reduced motion turns off (colors still change); in forced colors the switch keeps system colors.' },
    ],
  },
  decisions: [
    { text: 'Universal: the native input and CSS resolve every state (checked, hover, focus, pressed), so it renders in a Server Component.', adrs: [3] },
  ],
  testBench: TestBench,
}

export function SwitchPage() {
  return <ComponentPage doc={switchDoc} />
}
