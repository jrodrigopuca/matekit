import { useState } from 'react'
import { DatePicker, type DayOfWeek } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/date-picker/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/date-picker/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const LOCALES = ['en-US', 'en-GB', 'es-AR', 'ar-EG'] as const
const FIRST_DAYS = ['locale', 'mon', 'sun', 'sat'] as const

function TryIt() {
  const [locale, setLocale] = useState<(typeof LOCALES)[number]>('en-US')
  const [firstDay, setFirstDay] = useState<(typeof FIRST_DAYS)[number]>('locale')
  const [weekends, setWeekends] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [date, setDate] = useState('')
  const [log, setLog] = useState<string[]>([])
  const code = [
    `<DatePicker aria-label="Date" value={date} onValueChange={setDate} locale="${locale}"`,
    firstDay !== 'locale' && ` firstDayOfWeek="${firstDay}"`,
    weekends && ' isDateDisabled={isWeekend}',
    disabled && ' disabled',
    ' />',
  ]
    .filter(Boolean)
    .join('')
  return (
    <>
      <Knobs>
        <EnumKnob label="locale" value={locale} options={[...LOCALES]} onChange={setLocale} />
        <EnumKnob label="firstDayOfWeek" value={firstDay} options={[...FIRST_DAYS]} onChange={setFirstDay} />
        <BoolKnob label="Weekends disabled" value={weekends} onChange={setWeekends} />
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
        <div dir={locale === 'ar-EG' ? 'rtl' : undefined}>
          <DatePicker
            aria-label="Date"
            value={date}
            locale={locale}
            firstDayOfWeek={firstDay === 'locale' ? undefined : (firstDay as DayOfWeek)}
            isDateDisabled={weekends ? (d) => [0, 6].includes(new Date(`${d}T00:00`).getDay()) : undefined}
            disabled={disabled}
            onValueChange={(v, e) => {
              setDate(v)
              setLog((l) => [`onValueChange("${v}", ${e.type})`, ...l].slice(0, 4))
            }}
            onMonthChange={(m, reason) => setLog((l) => [`onMonthChange("${m}", "${reason}")`, ...l].slice(0, 4))}
          />
        </div>
      </TryItStage>
    </>
  )
}

function TestBench() {
  const weekend = (d: string) => [0, 6].includes(new Date(`${d}T00:00`).getDay())
  return (
    <>
      <h3>States</h3>
      <div id="pg-date-picker-matrix" className="pg-grid" style={{ gridTemplateColumns: 'repeat(2, max-content)', alignItems: 'start' }}>
        <DatePicker aria-label="Chosen, today and unavailable days" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" isDateDisabled={weekend} min="2026-12-04" />
        <DatePicker aria-label="Disabled" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" disabled />
      </div>
      <h3>Right to left</h3>
      <div dir="rtl" className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
        <DatePicker aria-label="التاريخ" locale="ar-EG" today="2026-12-02" defaultValue="2026-12-15" />
      </div>
    </>
  )
}

export const datePickerDoc: ComponentDoc = {
  components: ['DatePicker', 'DatePickerDialog', 'DatePickerHeader', 'DatePickerHeadline'],
  summary: (
    <p>
      Lets people pick a date from a month calendar: <code>DatePicker</code> is the calendar (a grid of days, the previous
      and next month buttons and a year view), inline in a page or a form, or in a <code>DatePickerDialog</code> with
      Cancel and OK. The value is <code>"YYYY-MM-DD"</code>, the same text as <code>&lt;input type="date"&gt;</code>. The
      text input mode (<code>DateInput</code>) comes next.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/date-pickers/overview',
  overview: ex.Overview!,
  overviewStage: 'start',
  whenToUse: {
    use: [
      'Choosing a date near today, or when the day of the week matters (a delivery, an appointment, a deadline).',
      'A date that submits with a form as "YYYY-MM-DD" and takes part in native validation.',
      'Confirming a date in a dialog, with Cancel and OK.',
    ],
    instead: [
      <>A <a href="#text-field">TextField</a> with <code>type="date"</code> for a date people know by heart and far from today (a birthday), until <code>DateInput</code> arrives.</>,
      <><a href="#select">Select</a> or <a href="#chips">chips</a> for a few fixed dates.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'DatePickerDialog',
      children: [
        { name: 'DatePickerHeader', children: [{ name: 'DialogHeadline', note: 'names the dialog' }, { name: 'DatePickerHeadline', note: 'the chosen date' }] },
        { name: 'DialogContent', children: [{ name: 'DatePicker', required: true }] },
        { name: 'DialogActions', note: 'Clear, Cancel, OK' },
      ],
    },
    note: (
      <p>
        <code>DatePicker</code> draws its own month and year button, month buttons, grid and year view: it has no parts.
        <code> DatePickerDialog</code> takes the <a href="#dialog">Dialog</a> parts plus <code>DatePickerHeader</code>,
        which places the title, the date and an optional icon button (the switch to text input, once it exists).
      </p>
    ),
  },
  examples: [
    { id: 'in-a-dialog', title: 'In a dialog', description: <p>The modal date picker of Material 3: the dialog edits a draft, OK commits it, Clear empties it.</p>, file: ex.InADialog! },
    { id: 'min-max-and-disabled', title: 'Limits and unavailable days', description: <p><code>min</code> and <code>max</code> bound the calendar and the year view; <code>isDateDisabled</code> marks days that cannot be chosen.</p>, file: ex.MinMaxAndDisabled!, stage: 'start' },
    { id: 'first-day-and-locale', title: 'First day of the week and locale', description: <p>Month and day names come from <code>Intl</code> (Gregorian calendar, digits 0–9); the first day of the week from the locale or <code>firstDayOfWeek</code>.</p>, file: ex.FirstDayAndLocale!, stage: 'start' },
    { id: 'in-a-form', title: 'In a form', description: <p>Submitting without a date is stopped by the browser and focus moves to the calendar.</p>, file: ex.InAForm!, stage: 'start' },
    { id: 'converting-the-value', title: 'Converting the value', description: <p><code>parseDateValue</code>, <code>dateValueToPlainDate</code>, <code>dateValueToTimestamp</code> (with the time zone) and <code>dateValueToDate</code> convert the value at the edges of the app.</p>, file: ex.ConvertingTheValue!, stage: 'start' },
  ],
  tryIt: TryIt,
  strings: ['datePicker', 'datePickerHeadline'],
  accessibility: {
    keyboard: {
      columns: ['Day grid', 'Year view'],
      rows: [
        { keys: ['←', '→'], actions: ['Previous or next day (mirrored right to left)', 'Previous or next year'] },
        { keys: ['↑', '↓'], actions: ['Same day of the previous or next week', 'Three years back or forward'] },
        { keys: ['Home', 'End'], actions: ['First or last day of the week', 'First or last year of the row'] },
        { keys: ['Page Up', 'Page Down'], actions: ['Previous or next month (same day, or the last of the month)', '12 years back or forward'] },
        { keys: ['Shift + Page Up', 'Shift + Page Down'], actions: ['Same day of the previous or next year', '—'] },
        { keys: ['Enter', 'Space'], actions: ['Chooses the day', 'Chooses the year and returns to the days'] },
        { keys: ['Escape'], actions: ['Closes the dialog (Cancel)', 'Closes the year view'] },
        { keys: ['Tab'], actions: ['One stop in the grid: the chosen day, or today', 'One stop in the years'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'The date grid of the WAI-ARIA APG date picker dialog: a table with role="grid" named by the month and year, one Tab stop that moves with the arrows, and aria-selected on the chosen day.' },
      { title: 'Names', body: 'Each day is a button named by its full date ("Wednesday, December 2, 2026"); today has aria-current="date"; days that cannot be chosen have aria-disabled and stay reachable with the arrows. The weekday header is hidden from screen readers: each day already says it.' },
      { title: 'Announcements', body: 'A month changed with the month buttons or the year view is announced in a polite live region; with focus in the grid, the day names already say the month.' },
      { title: 'Forms', body: 'A hidden native <input> carries name, required and reset: FormData gets "YYYY-MM-DD".' },
      { title: 'Server rendering', body: 'The server sends the frame of the calendar (same height, no names or days); the locale texts and today are written once the page hydrates, so they never mismatch.' },
      { title: 'Temporal', body: 'Dates are computed with Temporal (Chrome and Edge 144, Firefox 139, Safari 27.3 or later). Without it, the calendar throws MK_TEMPORAL_UNAVAILABLE once it hydrates.' },
    ],
  },
  diagnostics: ['MK_DATE_VALUE_INVALID', 'MK_TEMPORAL_UNAVAILABLE', 'MK_SURFACE_UNNAMED'],
  decisions: [
    { text: <>The value is <code>"YYYY-MM-DD"</code>, like <code>&lt;input type="date"&gt;</code>, with conversion functions; dates are computed with Temporal.</>, adrs: [52] },
    { text: 'The calendar is the APG date grid with one Tab stop; disabled days stay focusable; months changed by buttons are announced.', adrs: [52] },
    { text: 'Locale texts are written after hydration (Gregorian calendar, digits 0–9); the server sends the frame.', adrs: [52, 42] },
    { text: 'DatePickerDialog is a Dialog with the kit measures, the Dialog parts and DatePickerHeader.', adrs: [52, 25] },
  ],
  testBench: TestBench,
}

export function DatePickerPage() {
  return <ComponentPage doc={datePickerDoc} />
}
