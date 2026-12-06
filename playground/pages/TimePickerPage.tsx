import { useState, type ReactNode } from 'react'
import { TimeInput, TimeInputLabel, TimeInputSupporting, TimeScroll, TimeScrollLabel, TimeScrollSupporting, type TimeHourCycle } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/time-picker/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/time-picker/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const CYCLES = ['12', '24'] as const
const MODES = ['TimeInput', 'TimeScroll'] as const

function TryIt() {
  const [mode, setMode] = useState<(typeof MODES)[number]>('TimeInput')
  const [cycle, setCycle] = useState<(typeof CYCLES)[number]>('12')
  const [error, setError] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [time, setTime] = useState('07:30')
  const [log, setLog] = useState<string[]>([])
  const code = [
    `<${mode} value={time} onValueChange={setTime} hourCycle={${cycle}}`,
    error && ' error',
    disabled && ' disabled',
    `>\n  <${mode}Label>Alarm</${mode}Label>\n</${mode}>`,
  ]
    .filter(Boolean)
    .join('')
  return (
    <>
      <Knobs>
        <EnumKnob label="Mode" value={mode} options={[...MODES]} onChange={setMode} />
        <EnumKnob label="hourCycle" value={cycle} options={[...CYCLES]} onChange={setCycle} />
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
        {mode === 'TimeInput' ? (
          <TimeInput
            value={time}
            hourCycle={Number(cycle) as TimeHourCycle}
            error={error}
            disabled={disabled}
            onValueChange={(v, e) => {
              setTime(v)
              setLog((l) => [`onValueChange("${v}", ${e.type})`, ...l].slice(0, 4))
            }}
          >
            <TimeInputLabel>Alarm</TimeInputLabel>
            {error && <TimeInputSupporting>Choose another time</TimeInputSupporting>}
          </TimeInput>
        ) : (
          <TimeScroll
            value={time}
            hourCycle={Number(cycle) as TimeHourCycle}
            error={error}
            disabled={disabled}
            onValueChange={(v, e) => {
              setTime(v)
              setLog((l) => [`onValueChange("${v}", ${e.type})`, ...l].slice(0, 4))
            }}
          >
            <TimeScrollLabel>Alarm</TimeScrollLabel>
            {error && <TimeScrollSupporting>Choose another time</TimeScrollSupporting>}
          </TimeScroll>
        )}
      </TryItStage>
    </>
  )
}

function Cell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <span className="pg-row-head" style={{ paddingTop: 24 }}>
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
      <div id="pg-time-input-matrix" className="pg-grid" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)', alignItems: 'start' }}>
        <span />
        <span className="pg-col-head">24 h</span>
        <span className="pg-col-head">12 h</span>
        {[
          { name: 'Empty' },
          { name: 'With a value', defaultValue: '19:05' },
          { name: 'Error', defaultValue: '19:05', error: true },
          { name: 'Disabled', defaultValue: '19:05', disabled: true },
        ].map((s) => (
          <Cell key={s.name} name={s.name}>
            {([24, 12] as const).map((cycle) => (
              <TimeInput key={cycle} aria-label={`${s.name}, ${cycle} h`} hourCycle={cycle} defaultValue={s.defaultValue} error={s.error} disabled={s.disabled}>
                {s.error && <TimeInputSupporting>Error message</TimeInputSupporting>}
              </TimeInput>
            ))}
          </Cell>
        ))}
      </div>

      <h3>Wheel states</h3>
      <div id="pg-time-scroll-matrix" className="pg-grid" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)', alignItems: 'start' }}>
        <span />
        <span className="pg-col-head">24 h</span>
        <span className="pg-col-head">12 h</span>
        {[
          { name: 'Empty' },
          { name: 'With a value', defaultValue: '19:05' },
          { name: 'Error', defaultValue: '19:05', error: true },
          { name: 'Disabled', defaultValue: '19:05', disabled: true },
        ].map((s) => (
          <Cell key={s.name} name={s.name}>
            {([24, 12] as const).map((cycle) => (
              <TimeScroll key={cycle} aria-label={`${s.name}, ${cycle} h (wheel)`} hourCycle={cycle} defaultValue={s.defaultValue} error={s.error} disabled={s.disabled}>
                {s.error && <TimeScrollSupporting>Error message</TimeScrollSupporting>}
              </TimeScroll>
            ))}
          </Cell>
        ))}
      </div>

      <h3>Right to left</h3>
      <div dir="rtl" className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
        <TimeInput defaultValue="19:05" locale="ar-EG" hourCycle={12} hourLabel="الساعة" minuteLabel="الدقيقة">
          <TimeInputLabel>المنبه</TimeInputLabel>
        </TimeInput>
        <TimeScroll defaultValue="19:05" locale="ar-EG" hourCycle={12} hourLabel="الساعة" minuteLabel="الدقيقة">
          <TimeScrollLabel>المنبه</TimeScrollLabel>
        </TimeScroll>
      </div>
    </>
  )
}

export const timePickerDoc: ComponentDoc = {
  components: ['TimeInput', 'TimeInputLabel', 'TimeInputSupporting', 'TimeScroll', 'TimeScrollLabel', 'TimeScrollSupporting', 'ScrollField', 'TimePickerDialog'],
  summary: (
    <p>
      Lets people pick a time in two modes with the same value and props: <code>TimeInput</code> types it (an hour
      field, a minute field) and <code>TimeScroll</code> scrolls it (an hour wheel and a minute wheel); on the 12-hour
      clock both add an AM/PM selector. Inline in a form, or in a <code>TimePickerDialog</code> with Cancel and OK and a
      button that switches modes.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/time-pickers/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Entering a known time quickly (an alarm, a meeting, a pickup slot).',
      'A time that submits with a form as "HH:mm" and takes part in native validation.',
      'Confirming a time in a dialog, with Cancel and OK.',
      'TimeScroll when people browse rather than type (touch screens, a time near the current one); TimeInput when they know the time.',
    ],
    instead: [
      <><a href="#select">Select</a> for a few fixed slots (09:00, 12:00, 15:00).</>,
      <><a href="#chips">FilterChip</a> to pick several slots at once.</>,
      <>
        A list item that shows the time and opens the dialog, or a <a href="#text-field">TextField</a> with{' '}
        <code>type="time"</code>, where a large <code>TimeInput</code> does not fit (a settings row, a dense form): see{' '}
        <a href="#time-picker/compact-rows">Compact rows</a>.
      </>,
    ],
  },
  anatomy: {
    tree: {
      name: 'TimeInput',
      required: true,
      children: [
        { name: 'TimeInputLabel', note: 'names the group' },
        { name: 'TimeInputSupporting', note: 'help or error' },
      ],
    },
    note: (
      <>
        <p>
          The hour and minute fields and the AM/PM selector are drawn by <code>TimeInput</code>; the parts are optional
          and placed by the component. A part outside its <code>TimeInput</code> throws <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          <code>TimeScroll</code> has the same shape with <code>TimeScrollLabel</code> and <code>TimeScrollSupporting</code>;
          its two wheels are <code>ScrollField</code>s, which also work on their own for any range of numbers.
        </p>
        <p>
          <code>TimePickerDialog</code> takes the <a href="#dialog">Dialog</a> parts: <code>DialogHeadline</code> (shown
          small, as the kit's "Enter time"), <code>DialogContent</code> and <code>DialogActions</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'hour-cycle', title: '12 and 24 hours', description: <p>The clock and the AM/PM names follow <code>hourCycle</code> and <code>locale</code>.</p>, file: ex.HourCycle!, stage: 'start' },
    { id: 'scroll', title: 'Scroll wheel', description: <p><code>TimeScroll</code> takes the same value and props as <code>TimeInput</code>: the number that stops in the middle of a wheel is chosen.</p>, file: ex.Scroll!, stage: 'start' },
    { id: 'scroll-hour-cycle', title: 'Wheel: 12 and 24 hours', file: ex.ScrollHourCycle!, stage: 'start' },
    {
      id: 'compact-rows',
      title: 'Compact rows',
      description: (
        <p>
          <code>TimeInput</code> has one size, the large one of the kit and of Compose (fields of 96 × 72): there is no compact
          time input in Material 3. Where two of them would take a phone screen, show the time in a list item that opens the{' '}
          <code>TimePickerDialog</code> (the Android settings pattern), or use a native <code>&lt;input type="time"&gt;</code>{' '}
          in a <code>TextField</code>.
        </p>
      ),
      file: ex.CompactRows!,
    },
    { id: 'in-a-dialog', title: 'In a dialog', description: <p>The time picker dialog of Material 3: the dialog edits a draft and OK commits it.</p>, file: ex.InADialog! },
    { id: 'dialog-with-modes', title: 'Dialog with both modes', description: <p>One draft for both modes and an icon button in the actions that switches between them, as in Compose. The app composes it: <code>TimePickerDialog</code> has no mode prop.</p>, file: ex.DialogWithModes! },
    { id: 'in-a-form', title: 'In a form', description: <p>Submitting without a time is stopped by the browser: the time input shows the browser's message in its supporting text, with the error colors and no bubble, and focus goes to the hour. A complete time clears the error, and so does Reset.</p>, file: ex.InAForm!, stage: 'start' },
    { id: 'scroll-in-a-form', title: 'Wheel in a form', description: <p>The same as the time input: submitting without a time shows the browser's message in <code>TimeScrollSupporting</code>, with the error outline on both wheels and no bubble, and focus goes to the hour wheel. Choosing a time clears the error, and so does Reset.</p>, file: ex.ScrollInAForm!, stage: 'start' },
    { id: 'error-and-disabled', title: 'Error and disabled', file: ex.ErrorAndDisabled!, stage: 'start' },
    { id: 'scroll-field', title: 'ScrollField on its own', file: ex.ScrollFieldNumber!, stage: 'start' },
  ],
  tryIt: TryIt,
  strings: ['timeInput', 'timeScroll'],
  accessibility: {
    keyboard: {
      columns: ['Hour or minute', 'AM/PM'],
      rows: [
        { keys: ['0–9'], actions: ['Replaces the number; the hour moves on to the minute once complete', '—'] },
        { keys: ['↑', '↓'], actions: ['Adds or takes 1, wrapping', 'Chooses the other period'] },
        { keys: ['←', '→'], actions: ['Moves the caret; at the edge, to the other field', 'Chooses the other period'] },
        { keys: ['Page Up', 'Page Down'], actions: ['2 hours or 15 minutes', '—'] },
        { keys: ['Home', 'End'], actions: ['First or last value', '—'] },
        { keys: ['A', 'P'], actions: ['Chooses AM or PM (the first letter of each name)', '—'] },
        { keys: ['Backspace'], actions: ['On an empty minute, back to the hour', '—'] },
        { keys: ['Tab'], actions: ['Hour, minute, then the chosen period', 'Moves on'] },
      ],
    },
    // La rueda tiene su propia tabla abajo, en las notas: la tabla de teclado admite un solo juego de columnas.
    notes: [
      { title: 'Pattern', body: 'Each field is a text input with role="spinbutton" (WAI-ARIA APG), named by its visible label ("Hour", "Minute"), with aria-valuemin, aria-valuemax and aria-valuenow. The AM/PM selector is a radio group with a single Tab stop.' },
      { title: 'Name', body: 'TimeInputLabel names the group (role="group"); without it, pass aria-label. In TimePickerDialog, the DialogHeadline names the dialog.' },
      { title: 'Description and errors', body: "TimeInputSupporting describes both fields; with error, both set aria-invalid and the text takes the error color. After a failed form submission with no time, both fields set aria-invalid and the browser's validationMessage becomes their description (in TimeInputSupporting, or in a line of its own); the app's error wins. TimeScroll does the same with its wheels and TimeScrollSupporting." },
      { title: 'Forms', body: 'A hidden native <input> carries name, required and reset: FormData gets "HH:mm" and the browser validates as with a native time field. In TimeInput and TimeScroll, its message shows in the component instead of the browser\'s bubble.' },
      { title: 'Wheel (TimeScroll, ScrollField)', body: 'Each wheel is one element with role="spinbutton" and a single Tab stop, named "Hour" or "Minute", with aria-valuenow (and "7 PM" as aria-valuetext for the 12-hour hour); the list of numbers is hidden from screen readers, which announce the value, not 60 options. Arrow Up and Down add or take 1 (wrapping in TimeScroll), Page Up and Down 2 hours or 15 minutes, Home and End the first or last, digits pick a number, and A or P the period. A scroll changes the value once it stops on a number; with reduced motion, keys and clicks jump without animating.' },
      { title: 'Direction', body: 'The digits always read left to right (hour, then minute), also in right-to-left pages, like Compose and <input type="time">; the AM/PM selector follows the page direction.' },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT', 'MK_TIME_VALUE_INVALID'],
  decisions: [
    { text: <>The value is <code>"HH:mm"</code> on the 24-hour clock, the same text as <code>&lt;input type="time"&gt;</code>, shared with the future wheel mode.</>, adrs: [42] },
    { text: 'Text fields with the spin button role, a hidden native time input for forms, and the clock and AM/PM names from Intl after hydration.', adrs: [42, 36] },
    { text: 'TimePickerDialog is a Dialog with the kit measures and the Dialog parts.', adrs: [42, 25] },
    { text: <>TimeInput and TimeScroll show browser validation errors in the component, like <code>TextField</code>, not in the native bubble.</>, adrs: [54] },
    { text: 'The wheel is ScrollField, a spin button drawn with CSS scroll snapping; TimeScroll composes two with the TimeInput value and props, and the app composes the mode switch in the dialog.', adrs: [43, 42] },
  ],
  testBench: TestBench,
}

export function TimePickerPage() {
  return <ComponentPage doc={timePickerDoc} />
}
