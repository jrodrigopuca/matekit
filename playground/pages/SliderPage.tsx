import { useState } from 'react'
import {
  RangeSlider,
  RangeSliderEnd,
  RangeSliderStart,
  Slider,
  type RangeSliderValue,
  type SliderOrientation,
  type SliderSize,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/slider/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/slider/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const SIZES: SliderSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const ORIENTATIONS: SliderOrientation[] = ['horizontal', 'vertical']
type Kind = 'single' | 'centered' | 'range'

function TryIt() {
  const [kind, setKind] = useState<Kind>('single')
  const [size, setSize] = useState<SliderSize>('xs')
  const [orientation, setOrientation] = useState<SliderOrientation>('horizontal')
  const [ticks, setTicks] = useState(false)
  const [indicator, setIndicator] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [volume, setVolume] = useState(40)
  const [balance, setBalance] = useState(10)
  const [price, setPrice] = useState<RangeSliderValue>([20, 70])
  const vertical = orientation === 'vertical'
  const step = ticks ? 10 : 1
  const common = { size, orientation, disabled, ticks, step, valueIndicator: indicator }
  const lengthStyle = vertical ? { blockSize: 240 } : { inlineSize: '100%', maxInlineSize: 360 }

  const attrs = [
    size !== 'xs' && `size="${size}"`,
    vertical && 'orientation="vertical"',
    ticks && 'step={10} ticks',
    !indicator && 'valueIndicator={false}',
    disabled && 'disabled',
  ]
    .filter(Boolean)
    .map((a) => ` ${a}`)
    .join('')
  const code =
    kind === 'range'
      ? `<RangeSlider aria-label="Price" value={price} onValueChange={setPrice}${attrs}>\n  <RangeSliderStart label="Minimum price" />\n  <RangeSliderEnd label="Maximum price" />\n</RangeSlider>`
      : kind === 'centered'
        ? `<Slider label="Balance" centered min={-50} max={50} value={balance} onValueChange={setBalance}${attrs} />`
        : `<Slider label="Volume" value={volume} onValueChange={setVolume}${attrs} />`
  const value = kind === 'range' ? `[${price[0]}, ${price[1]}]` : kind === 'centered' ? balance : volume

  return (
    <>
      <Knobs>
        <EnumKnob<Kind> label="Kind" value={kind} options={['single', 'centered', 'range']} onChange={setKind} />
        <EnumKnob label="Size" value={size} options={SIZES} onChange={setSize} />
        <EnumKnob label="Orientation" value={orientation} options={ORIENTATIONS} onChange={setOrientation} />
        <BoolKnob label="Ticks (step 10)" value={ticks} onChange={setTicks} />
        <BoolKnob label="Value indicator" value={indicator} onChange={setIndicator} />
        <BoolKnob label="Disabled" value={disabled} onChange={setDisabled} />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Value: {value}</p>}>
        <div style={{ display: 'grid', justifyItems: vertical ? 'center' : 'stretch', inlineSize: '100%', paddingBlockStart: 56 }}>
          {kind === 'single' && <Slider {...common} label="Volume" value={volume} onValueChange={setVolume} style={lengthStyle} />}
          {kind === 'centered' && (
            <Slider {...common} label="Balance" centered min={-50} max={50} value={balance} onValueChange={setBalance} style={lengthStyle} />
          )}
          {kind === 'range' && (
            <RangeSlider {...common} aria-label="Price" value={price} onValueChange={setPrice} style={lengthStyle}>
              <RangeSliderStart label="Minimum price" />
              <RangeSliderEnd label="Maximum price" />
            </RangeSlider>
          )}
        </div>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: las matrices de antes, en inglés.
function TestBench() {
  return (
    <>
      <h3>Sizes and states</h3>
      <div
        className="pg-grid"
        style={{ gridTemplateColumns: 'max-content repeat(3, minmax(160px, 1fr))', columnGap: 32, rowGap: 24, alignItems: 'center' }}
      >
        <span />
        {['Value 0', 'Value 50, steps', 'Disabled'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {SIZES.map((s) => (
          <Row key={s} size={s} />
        ))}
        <span className="pg-row-head">centered</span>
        <Slider centered min={-50} max={50} defaultValue={-20} aria-label="Centered, −20" />
        <Slider centered min={-50} max={50} step={10} ticks defaultValue={30} aria-label="Centered with steps, 30" />
        <Slider centered min={-50} max={50} defaultValue={20} disabled aria-label="Centered, disabled" />
        <span className="pg-row-head">range</span>
        <RangeSlider defaultValue={[50, 50]}>
          <RangeSliderStart aria-label="Equal range, start" />
          <RangeSliderEnd aria-label="Equal range, end" />
        </RangeSlider>
        <RangeSlider defaultValue={[20, 60]} step={10} ticks>
          <RangeSliderStart aria-label="Range with steps, start" />
          <RangeSliderEnd aria-label="Range with steps, end" />
        </RangeSlider>
        <RangeSlider defaultValue={[30, 70]} disabled>
          <RangeSliderStart aria-label="Disabled range, start" />
          <RangeSliderEnd aria-label="Disabled range, end" />
        </RangeSlider>
      </div>

      <h3>Vertical</h3>
      <div className="pg-stage" style={{ display: 'flex', flexWrap: 'wrap', gap: 48, padding: 32, alignItems: 'center' }}>
        {SIZES.map((s) => (
          <Slider key={s} size={s} orientation="vertical" defaultValue={60} aria-label={`Vertical ${s}`} />
        ))}
        <Slider orientation="vertical" centered min={-50} max={50} step={10} ticks defaultValue={20} aria-label="Vertical centered" />
        <RangeSlider orientation="vertical" defaultValue={[30, 70]}>
          <RangeSliderStart aria-label="Vertical range, start" />
          <RangeSliderEnd aria-label="Vertical range, end" />
        </RangeSlider>
      </div>

      <h3>Right to left</h3>
      <div dir="rtl" className="pg-stage" style={{ display: 'grid', gap: 40, padding: '72px 48px 32px' }}>
        <Slider defaultValue={30} aria-label="RTL slider" />
        <RangeSlider defaultValue={[20, 60]}>
          <RangeSliderStart aria-label="RTL range, start" />
          <RangeSliderEnd aria-label="RTL range, end" />
        </RangeSlider>
      </div>
      <p className="pg-hint">
        In RTL the minimum is on the right and the arrows move the handle toward the arrow; in vertical, Up and Right
        increase. Check in the three engines.
      </p>
    </>
  )
}

function Row({ size }: { size: SliderSize }) {
  return (
    <>
      <span className="pg-row-head">{size}</span>
      <Slider size={size} defaultValue={0} aria-label={`${size}, value 0`} />
      <Slider size={size} step={10} ticks defaultValue={50} aria-label={`${size}, value 50 with steps`} />
      <Slider size={size} defaultValue={50} disabled aria-label={`${size}, disabled`} />
    </>
  )
}

export const sliderDoc: ComponentDoc = {
  components: ['Slider', 'SliderLabel', 'RangeSlider', 'RangeSliderLabel', 'RangeSliderStart', 'RangeSliderEnd'],
  summary: (
    <p>
      Lets people pick a value, or a range with two handles, along a track. Drawn over a native{' '}
      <code>&lt;input type="range"&gt;</code>, so the keyboard, dragging and forms are the browser's.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/sliders/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Adjusting a value where the exact number matters less than the feel: volume, brightness.',
      <>A value around zero, like a balance, with <code>centered</code>.</>,
      <>A range between a minimum and a maximum (price, dates) with <code>RangeSlider</code>.</>,
      <>A few discrete steps, with <code>step</code> and <code>ticks</code>.</>,
    ],
    instead: [
      <><a href="#text-field">TextField</a> with <code>type="number"</code> when people need to type an exact value.</>,
      <><a href="#select">Select</a> or <a href="#radio-button">RadioButton</a> for a few named options.</>,
      <><a href="#progress-indicator">Progress indicators</a> to show progress people don't control.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'RangeSlider',
      children: [
        { name: 'RangeSliderLabel', note: 'visible label above, names the group' },
        { name: 'RangeSliderStart', required: true, note: 'the lower value' },
        { name: 'RangeSliderEnd', required: true, note: 'the higher value' },
      ],
    },
    note: (
      <>
        <p>
          <code>Slider</code> takes one optional part, <code>SliderLabel</code>: a visible <code>&lt;label&gt;</code> above
          the control, associated with the native input (it names the slider, and in Chrome and Firefox a click on it focuses the handle). With
          it, <code>className</code> and <code>style</code> go to the outer element that holds the label and the control.
          The kit draws no label on a slider; the part matches <code>TextFieldLabel</code>, <code>SelectLabel</code> and{' '}
          <code>TimeInputLabel</code>. <code>RangeSlider</code> holds two handles, each a native range input with its
          own accessible name and <code>name</code>; the handles do not cross. A handle outside its{' '}
          <code>RangeSlider</code> throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          With a <code>RangeSliderLabel</code>, <code>aria-label</code> or <code>aria-labelledby</code>, the{' '}
          <code>RangeSlider</code> container becomes a group, named by the label.
        </p>
      </>
    ),
  },
  examples: [
    {
      id: 'with-label',
      title: 'With a visible label',
      description: (
        <p>
          <code>SliderLabel</code> and <code>RangeSliderLabel</code> show the name above the control, for forms and settings
          screens. Outside their slider they throw <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
      ),
      file: ex.WithLabel!,
    },
    { id: 'sizes-and-steps', title: 'Sizes and steps', description: <p>Five sizes, with a track from 16 to 96 px. <code>ticks</code> draws a dot at every step; it is meant for few steps.</p>, file: ex.SizesAndSteps! },
    { id: 'centered', title: 'Centered', description: <p>The active track goes from the center to the value, with stop dots at both ends.</p>, file: ex.Centered! },
    {
      id: 'formatted-value',
      title: 'Formatted value',
      description: (
        <p>
          <code>format</code> writes both the value indicator and <code>aria-valuetext</code>, so what people see is what screen
          readers say. Controlled with <code>value</code> and <code>onValueChange(value, event)</code>.
        </p>
      ),
      file: ex.Formatted!,
    },
    { id: 'range', title: 'Range', description: <p>Two handles, each submitted with its own <code>name</code>.</p>, file: ex.Range! },
    { id: 'vertical', title: 'Vertical', description: <p>The minimum at the bottom. A vertical slider takes the height you give it.</p>, file: ex.Vertical! },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves focus to the handle (each handle of a range is its own stop) and shows the value indicator.'] },
        { keys: ['←', '→', '↑', '↓'], actions: ['One step down or up. In RTL the handle moves toward the arrow; in vertical, Up and Right increase.'] },
        { keys: ['Page Up', 'Page Down'], actions: ['Ten percent of the range up or down.'] },
        { keys: ['Home', 'End'], actions: ['The minimum or the maximum. On a range, a handle stops at the other one.'] },
      ],
    },
    notes: [
      {
        title: 'Name',
        body: (
          <>
            Required by the types: a <code>SliderLabel</code> child, <code>label</code>, <code>aria-labelledby</code> or{' '}
            <code>aria-label</code> on the <code>Slider</code>, and a name on each range handle. A visible label
            (<code>SliderLabel</code>) is the better choice in a form (WCAG 3.3.2).
          </>
        ),
      },
      {
        title: 'Role and value',
        body: (
          <>
            The native input is the <code>slider</code> with its values. Without <code>format</code> the screen reader announces
            the number; with it, <code>aria-valuetext</code> says the same text as the indicator.
          </>
        ),
      },
      { title: 'Range', body: 'WAI-ARIA APG multi-thumb slider: each handle keeps the min and max of the whole track, as ARIA in HTML asks for native inputs.' },
      { title: 'Motion and contrast', body: 'With reduced motion, the handle width and the indicator change without a transition; the position never animates. Forced colors have their own styles.' },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'Drawn with its own elements under an invisible native range input: pointer, keyboard, forms and the slider role are the browser’s; the drawing is the same in the three engines.', adrs: [14] },
    { text: 'Client: it keeps the value to draw the active track, which CSS alone cannot read from a native range in Chrome and WebKit.', adrs: [14, 3] },
    { text: 'The range is two native inputs that do not cross, sharing the value with its handles by context, like RadioGroup.', adrs: [14, 2] },
    { text: <>The visible label is a part outside the drawn control (the invisible input covers the control), like the label of the other fields.</>, adrs: [14, 2] },
    { text: <><code>onValueChange(value, event)</code> passes the event second, like every component with a value.</>, adrs: [34] },
  ],
  testBench: TestBench,
}

export function SliderPage() {
  return <ComponentPage doc={sliderDoc} />
}
