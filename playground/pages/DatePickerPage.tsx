import { useState } from 'react'
import { DateInput, DateInputSupporting, DateInputTrailing, DatePicker, IconButton, TodayIcon, type DayOfWeek } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/date-picker/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/date-picker/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const LOCALES = ['en-US', 'en-GB', 'es-AR', 'ar-EG'] as const
const FIRST_DAYS = ['locale', 'mon', 'sun', 'sat'] as const
const VARIANTS = ['modal', 'docked'] as const

function TryIt() {
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]>('modal')
  const [locale, setLocale] = useState<(typeof LOCALES)[number]>('en-US')
  const [firstDay, setFirstDay] = useState<(typeof FIRST_DAYS)[number]>('locale')
  const [weekends, setWeekends] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [date, setDate] = useState('')
  const [log, setLog] = useState<string[]>([])
  const code = [
    `<DatePicker`,
    variant !== 'modal' && ` variant="${variant}"`,
    ` aria-label="Date" value={date} onValueChange={setDate} locale="${locale}"`,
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
        <EnumKnob label="variant" value={variant} options={[...VARIANTS]} onChange={setVariant} />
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
            variant={variant}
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
      <h3>Docked states</h3>
      <div id="pg-date-picker-docked-matrix" className="pg-grid" style={{ gridTemplateColumns: 'repeat(2, max-content)', alignItems: 'start' }}>
        <DatePicker variant="docked" aria-label="Docked: chosen, today and unavailable days" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" isDateDisabled={weekend} min="2026-03-04" />
        <DatePicker variant="docked" aria-label="Docked: disabled" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" disabled />
      </div>
      <h3>Text input states</h3>
      <div id="pg-date-input-matrix" className="pg-grid" style={{ gridTemplateColumns: 'repeat(2, max-content)', alignItems: 'start' }}>
        <DateInput locale="en-US" />
        <DateInput locale="en-US" defaultValue="2026-12-15" />
        <DateInput locale="en-US" max="2026-12-31" defaultValue="2027-01-05" />
        <DateInput locale="en-US" defaultValue="2026-12-15" error>
          <DateInputSupporting>Error set by the app</DateInputSupporting>
        </DateInput>
        <DateInput locale="en-US" defaultValue="2026-12-15" disabled />
        {[false, true].map((error) => (
          <DateInput key={String(error)} locale="en-US" defaultValue="2026-12-15" error={error}>
            <DateInputTrailing><IconButton label="Choose from calendar" aria-haspopup="dialog"><TodayIcon /></IconButton></DateInputTrailing>
          </DateInput>
        ))}
        <DateInput locale="en-US" defaultValue="2026-12-15" disabled>
          <DateInputTrailing><IconButton label="Choose from calendar" aria-haspopup="dialog" disabled><TodayIcon /></IconButton></DateInputTrailing>
        </DateInput>
      </div>
      <h3>Right to left</h3>
      <div dir="rtl" className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
        <DatePicker aria-label="التاريخ" locale="ar-EG" today="2026-12-02" defaultValue="2026-12-15" />
        <DatePicker variant="docked" aria-label="التاريخ" locale="ar-EG" today="2026-12-02" defaultValue="2026-12-15" />
        <DateInput locale="ar-EG" label="التاريخ" defaultValue="2026-12-15" />
      </div>
    </>
  )
}

export const datePickerDoc: ComponentDoc = {
  components: ['DatePicker', 'DateInput', 'DateInputLabel', 'DateInputSupporting', 'DateInputTrailing', 'DatePickerDialog', 'DatePickerHeader', 'DatePickerHeadline'],
  summary: (
    <p>
      Lets people pick a date from a month calendar: <code>DatePicker</code> is the calendar (a grid of days, the previous
      and next month buttons and a year view), inline in a page or a form, or in a <code>DatePickerDialog</code> with
      Cancel and OK. <code>DateInput</code> is the text mode: an outlined text field that reads the date typed in the
      locale's order, with any separator and two-digit years. Both share the value, <code>"YYYY-MM-DD"</code>, the same
      text as <code>&lt;input type="date"&gt;</code>, and the dialog can offer both with a button that switches them.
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
      <><code>DateInput</code> (below) for a date people know by heart and far from today, such as a birth date: typing beats paging through decades.</>,
      <><a href="#select">Select</a> or <a href="#chips">chips</a> for a few fixed dates.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'DatePickerDialog',
      children: [
        { name: 'DatePickerHeader', children: [{ name: 'DialogHeadline', note: 'names the dialog' }, { name: 'DatePickerHeadline', note: 'the chosen date' }] },
        { name: 'DialogContent', children: [{ name: 'DatePicker', note: 'or DateInput, with DateInputLabel and DateInputSupporting' }] },
        { name: 'DialogActions', note: 'Clear, Cancel, OK' },
      ],
    },
    note: (
      <p>
        <code>DatePicker</code> draws its own month and year button, month buttons, grid and year view (with
        <code> variant="docked"</code>, its card, the month and year selectors and the lists of months and years): it has no parts.
        <code> DatePickerDialog</code> takes the <a href="#dialog">Dialog</a> parts plus <code>DatePickerHeader</code>,
        which places the title, the date and an optional icon button (the switch between the calendar and the text
        mode). <code>DateInput</code> is a <a href="#text-field">TextField</a>: <code>DateInputLabel</code> (defaults to
        "Date") and <code>DateInputSupporting</code> are its label and supporting text, and <code>DateInputTrailing</code>
        holds an icon or an icon button at the end of the field, in the place of a text field's trailing icon. There is
        no ready-made calendar button: compose an <code>IconButton</code> that opens a <code>DatePickerDialog</code>.
      </p>
    ),
  },
  examples: [
    { id: 'date-input', title: 'Text input', description: <p><code>DateInput</code> on its own: the day, month and year in the locale's order; the format shows as a hint once the field has focus.</p>, file: ex.DateInputInline!, stage: 'start' },
    { id: 'flexible-typing', title: 'Flexible typing', description: <p>Any of <code>/</code>, <code>-</code>, <code>.</code> or a space separates the fields; 8 digits in a row work too, and so does a pasted ISO date. A two-digit year is read from 80 years back to 19 ahead (with 2026: <code>26</code> is 2026, <code>45</code> is 2045, <code>46</code> is 1946), or in the other century when only that one fits <code>min</code>–<code>max</code>. Leaving the field rewrites the full date.</p>, file: ex.FlexibleTyping!, stage: 'start' },
    { id: 'dialog-with-modes', title: 'Dialog with both modes', description: <p>One draft for both modes and an icon button in the header that switches them (<code>edit</code> to type, <code>today</code> to go back, wide in the text mode), as in the kit. The app composes it: there is no mode prop.</p>, file: ex.DialogWithModes! },
    { id: 'with-a-calendar-button', title: 'With a calendar button', description: <p>An <code>IconButton</code> with <code>TodayIcon</code> in <code>DateInputTrailing</code> opens the dialog with both modes; OK writes the date back to the field. The button sits after the input in the DOM and in Tab order, takes the error color with the field, and needs its own <code>disabled</code> when the field is disabled.</p>, file: ex.WithACalendarButton!, stage: 'start' },
    { id: 'date-input-in-a-form', title: 'Text input in a form', description: <p>A birth date with <code>max</code> today: an invalid or future date shows its own message; submitting with no date shows the browser's message in the field (no bubble) and focuses it. Both stop the form, and Reset clears them.</p>, file: ex.DateInputInAForm!, stage: 'start' },
    { id: 'in-a-dialog', title: 'In a dialog', description: <p>The modal date picker of Material 3: the dialog edits a draft, OK commits it, Clear empties it.</p>, file: ex.InADialog! },
    { id: 'docked-variant', title: 'Docked variant', description: <p><code>variant="docked"</code> is the calendar of the docked date picker, a desktop pattern, on its own card: a month selector and a year selector, each with its previous and next buttons, and a menu button that opens a scrolling list of months or years. The calendar under a date field, with Cancel and OK, is coming as a <code>DateInput</code> part (ADR-0058).</p>, file: ex.DockedVariant!, stage: 'start' },
    { id: 'min-max-and-disabled', title: 'Limits and unavailable days', description: <p><code>min</code> and <code>max</code> bound the calendar and the year view; <code>isDateDisabled</code> marks days that cannot be chosen.</p>, file: ex.MinMaxAndDisabled!, stage: 'start' },
    { id: 'first-day-and-locale', title: 'First day of the week and locale', description: <p>Month and day names come from <code>Intl</code> (Gregorian calendar, digits 0–9); the first day of the week from the locale or <code>firstDayOfWeek</code>.</p>, file: ex.FirstDayAndLocale!, stage: 'start' },
    { id: 'in-a-form', title: 'In a form', description: <p>Submitting without a date is stopped by the browser: the browser's message shows in a line below the grid, with no bubble, and focus moves to the calendar. Choosing a day clears it, and so does Reset.</p>, file: ex.InAForm!, stage: 'start' },
    { id: 'converting-the-value', title: 'Converting the value', description: <p><code>parseDateValue</code>, <code>dateValueToPlainDate</code>, <code>dateValueToTimestamp</code> (with the time zone) and <code>dateValueToDate</code> convert the value at the edges of the app.</p>, file: ex.ConvertingTheValue!, stage: 'start' },
  ],
  tryIt: TryIt,
  strings: ['datePicker', 'dateInput', 'datePickerHeadline'],
  accessibility: {
    keyboard: {
      columns: ['Day grid', 'Year view', 'Month and year lists (docked)'],
      rows: [
        { keys: ['←', '→'], actions: ['Previous or next day (mirrored right to left)', 'Previous or next year', '—'] },
        { keys: ['↑', '↓'], actions: ['Same day of the previous or next week', 'Three years back or forward', 'Previous or next month or year'] },
        { keys: ['Home', 'End'], actions: ['First or last day of the week', 'First or last year of the row', 'First or last of the list'] },
        { keys: ['Page Up', 'Page Down'], actions: ['Previous or next month (same day, or the last of the month)', '12 years back or forward', '—'] },
        { keys: ['Shift + Page Up', 'Shift + Page Down'], actions: ['Same day of the previous or next year', '—', '—'] },
        { keys: ['Enter', 'Space'], actions: ['Chooses the day', 'Chooses the year and returns to the days', 'Chooses and returns to the days'] },
        { keys: ['Letters and digits'], actions: ['—', '—', 'Jumps to the month or year that starts with them'] },
        { keys: ['Escape'], actions: ['Closes the dialog (Cancel)', 'Closes the year view', 'Returns to the days, with focus on the menu button'] },
        { keys: ['Tab'], actions: ['One stop in the grid: the chosen day, or today', 'One stop in the years', 'One stop in the list'] },
      ],
    },
    notes: [
      { title: 'Pattern', body: 'The date grid of the WAI-ARIA APG date picker dialog: a table with role="grid" named by the month and year, one Tab stop that moves with the arrows, and aria-selected on the chosen day.' },
      { title: 'Names', body: 'Each day is a button named by its full date ("Wednesday, December 2, 2026"); today has aria-current="date"; days that cannot be chosen have aria-disabled and stay reachable with the arrows. The weekday header is hidden from screen readers: each day already says it.' },
      { title: 'Announcements', body: 'A month changed with the month buttons or the year view is announced in a polite live region; with focus in the grid, the day names already say the month.' },
      { title: 'Docked variant', body: 'The month and year menu buttons have aria-expanded and names that start with the text they show ("Dec, choose month"); the grid is named by the full month and year. The lists follow the APG listbox: role="listbox" with one Tab stop on the options, aria-selected on the shown month or year, and aria-disabled on months outside min–max or with no day that can be chosen. While a list is open, the other menu button is disabled and the arrows are hidden. Month names come from Intl.' },
      { title: 'Forms', body: 'A hidden native <input> carries name, required and reset: FormData gets "YYYY-MM-DD". After a failed submission with no date, the browser\'s validationMessage shows in a line below the grid, instead of the bubble, and describes the day that has the Tab stop; for your own text, call setCustomValidity on inputRef.' },
      { title: 'Text input (DateInput)', body: 'An outlined text field named by its label ("Date" by default), described by the format ("mm/dd/yyyy") and by DateInputSupporting. An invalid, out-of-range or unavailable date sets aria-invalid and its message in the supporting text, and blocks the form; after a failed submission, a missing required date does the same with the browser\'s validationMessage, instead of the bubble. Separators are not inserted while typing, so the caret, input methods and autofill behave as in any text field; leaving the field (or Enter) rewrites the full date.' },
      { title: 'Calendar button (DateInputTrailing)', body: 'The icon button at the end of the field comes right after the input in the DOM, whatever order the parts are written in, so Tab and screen readers reach the field first. Give it a name ("Choose from calendar") and aria-haspopup="dialog"; when the field is disabled, disable the button too.' },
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
    { text: 'DateInput is one outlined TextField with flexible typing (any separator, two-digit years in a sliding window), its own validation messages and the same value and limits as DatePicker.', adrs: [52] },
    { text: <>DateInput shows the browser's validation errors in the field too (a missing required date), like <code>TextField</code>; its own messages win. DatePicker shows them in a line below the grid.</>, adrs: [54] },
    { text: <><code>DateInputTrailing</code> puts an icon or icon button at the end of the field, like <code>TextFieldTrailing</code>; the app composes the calendar button, and the docked calendar is left for later.</>, adrs: [56] },
    { text: <><code>variant="docked"</code> draws the calendar of the docked date picker on its own card, with month and year selectors and lists of months and years; a <code>DateInput</code> part that opens it under the field, with Cancel and OK, comes next.</>, adrs: [58] },
  ],
  testBench: TestBench,
}

export function DatePickerPage() {
  return <ComponentPage doc={datePickerDoc} />
}
