// Guía de formularios: campos de matekit juntos en un <form>, la validación del navegador en el campo
// (ADR-0054), el mensaje propio, la validación manual con `error`, el foco al primer campo inválido y la
// regla de `onChange` y `onValueChange` (ADR-0012, ADR-0034, ADR-0055). Los hechos salen del JSDoc de cada
// componente y de src/internal/native-validation.ts.
import { adr } from '../site/api.ts'
import { CodeLine } from '../site/CodeBlock.tsx'
import { Example, exampleFiles } from '../site/Example.tsx'
import { GuidePage } from '../site/GuidePage.tsx'
import { Section } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/forms/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/forms/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

export const formsToc: TocEntry[] = [
  { id: 'fields-in-a-form', title: 'Fields in a form', level: 2 },
  { id: 'browser-validation', title: 'Browser validation', level: 2 },
  { id: 'first-invalid-field', title: 'Focus on the first invalid field', level: 2 },
  { id: 'your-own-message', title: 'Your own message', level: 2 },
  { id: 'manual-validation', title: 'Manual validation with error', level: 2 },
  { id: 'on-change-or-on-value-change', title: 'onChange or onValueChange', level: 2 },
]

function Adr({ n }: { n: number }) {
  const a = adr(n)
  return (
    <a className="site-adr" href={a.href} title={a.title}>
      {a.label}
    </a>
  )
}

const CUSTOM_VALIDITY = `<TextFieldInput
  type="email"
  name="email"
  required
  onChange={(e) =>
    e.currentTarget.setCustomValidity(e.currentTarget.value.endsWith('@gmail.com') ? 'Use your work email' : '')
  }
/>`

// Cada fila: el callback, los componentes que lo usan y lo que recibe (la firma completa está en el texto).
const EVENTS = [
  {
    components: ['TextFieldInput', 'TextFieldTextarea', 'Checkbox', 'Switch', 'RadioButton', 'ListItemCheckbox', 'RangeSliderThumb'],
    callback: 'onChange',
    receives: (
      <>
        React's event of the native element: read <code>event.target.value</code> or <code>event.target.checked</code>.
      </>
    ),
  },
  {
    components: ['RadioGroup', 'ButtonGroup', 'ChipGroup', 'Tabs', 'Select'],
    callback: 'onValueChange',
    receives: (
      <>
        The group's value, typed as your union (<code>T</code>), <code>T | null</code> or <code>T[]</code>; the event of the
        item that changed it.
      </>
    ),
  },
  {
    components: ['DateInput', 'DatePicker', 'TimeInput', 'TimeScroll', 'ScrollField', 'Search', 'RangeSlider'],
    callback: 'onValueChange',
    receives: (
      <>
        The value matekit built: <code>"YYYY-MM-DD"</code>, <code>"HH:mm"</code> (or <code>''</code> while incomplete), the
        search text, the number of a wheel (<code>ScrollField</code>), the <code>[start, end]</code> pair of a range.
      </>
    ),
  },
  {
    components: ['Slider'],
    callback: 'onValueChange, onChange',
    receives: (
      <>
        One native range input, so both: the number in <code>onValueChange</code>, and the input's own{' '}
        <code>onChange</code>.
      </>
    ),
  },
  {
    components: ['Button', 'IconButton', 'FilterChip'],
    callback: 'onClick',
    receives: (
      <>
        Toggles are buttons: flip <code>selected</code> yourself in <code>onClick</code> (inside a <code>ButtonGroup</code> or{' '}
        <code>ChipGroup</code>, the group's <code>onValueChange</code> does it).
      </>
    ),
  },
]

export function FormsPage() {
  return (
    <GuidePage
      summary={
        <p>
          matekit's fields are native form controls, or keep one hidden: they submit with <code>name</code>, reset with the
          form, and the browser's validation shows in the field, in Material's error style. This guide puts them together and
          says which callback each one has.
        </p>
      }
      toc={formsToc}
    >
      <Section id="fields-in-a-form" title="Fields in a form">
        <div className="site-prose">
          <p>
            Write a plain <code>&lt;form&gt;</code> and give each field a <code>name</code>: <code>FormData</code> and a server
            action get the values as they would from native inputs. <a href="#text-field">TextFieldInput</a> is the{' '}
            <code>&lt;input&gt;</code> itself; <a href="#date-picker">DateInput</a> submits <code>"YYYY-MM-DD"</code>,{' '}
            <a href="#time-picker">TimeInput</a> <code>"HH:mm"</code> and <a href="#select">Select</a> the chosen value, each
            through a hidden native control. Reset empties them all. Use the outlined variant everywhere: <code>DateInput</code>{' '}
            is always outlined, and a long form reads calmer with one kind of field.
          </p>
        </div>
        <Example file={ex.BookingForm!} stage="start" />
      </Section>

      <Section id="browser-validation" title="Browser validation">
        <div className="site-prose">
          <p>
            The constraints are the browser's: <code>required</code>, <code>type="email"</code>, <code>pattern</code>,{' '}
            <code>minLength</code>, <code>min</code> and <code>max</code>. When a submission fails (or{' '}
            <code>reportValidity()</code> is called), each invalid field takes the error colors and <code>aria-invalid</code>,
            and shows the browser's <code>validationMessage</code> in its supporting text (in a line of its own if it has
            none) instead of the browser's bubble <Adr n={54} />. This is the default in <code>TextFieldInput</code>,{' '}
            <code>TextFieldTextarea</code>, <code>DateInput</code>, <code>TimeInput</code> and <code>Select</code>, with no
            prop to turn on and no <code>noValidate</code> on the form.
          </p>
          <ul>
            <li>
              Nothing is marked before the first submission, and <code>checkValidity()</code> marks nothing either: you can
              call it on every render to enable a button.
            </li>
            <li>
              Once shown, the field checks again as it changes: valid, the error goes away; still invalid, the message
              updates. <code>form.reset()</code> clears it.
            </li>
            <li>
              The message is the browser's, in the browser's language, which may not be your app's. For another text, see{' '}
              <a href="#forms/your-own-message">your own message</a> or <a href="#forms/manual-validation">manual validation</a>.
            </li>
            <li>
              <code>DateInput</code> also checks on its own, without waiting for a submission (as soon as the text is a
              whole date, or when the person leaves the field): a date that does not exist, is outside <code>min</code>–<code>max</code> or is rejected by <code>isDateDisabled</code> shows matekit's message
              and stops the form.
            </li>
            <li>
              <code>Checkbox</code>, <code>RadioButton</code> and <code>Switch</code> keep the browser's bubble: it points at
              the visible control. For an error with text, use the <code>error</code> of{' '}
              <a href="#checkbox">CheckboxGroup</a> or <a href="#radio-button">RadioGroup</a> and write the message in its
              supporting text.
            </li>
            <li>
              To get the bubble back for one field, make it a plain <code>&lt;input&gt;</code>: a matekit field always shows
              the error in place, also with <code>noValidate</code> and your own <code>reportValidity()</code>.
            </li>
          </ul>
        </div>
      </Section>

      <Section id="first-invalid-field" title="Focus on the first invalid field">
        <div className="site-prose">
          <p>
            With the bubble gone, no browser moves the focus, so matekit does: after a failed submission the first invalid
            control in the form's order (<code>form.elements</code>, the order of the markup) gets focus, whatever kind of
            matekit field it is, and the hour field in a <code>TimeInput</code>. The message is painted before the focus moves,
            so a screen reader reads it as the description on arrival. Calling a field's own <code>reportValidity()</code>{' '}
            focuses that field.
          </p>
          <p>
            An error you set with <code>error</code> is yours, and so is its focus: move it after painting the message (see
            the example in <a href="#forms/manual-validation">manual validation</a>). <code>TextFieldInput</code> takes a{' '}
            <code>ref</code>; <code>DateInput</code> gives the text field it types in through <code>fieldRef</code>.
          </p>
        </div>
      </Section>

      <Section id="your-own-message" title="Your own message">
        <div className="site-prose">
          <p>
            A rule the browser doesn't know becomes one more constraint with <code>setCustomValidity(message)</code> (an
            empty string removes it). It shows like <code>required</code>: in the field, on submit, and it updates as the
            person fixes it. On a <code>TextFieldInput</code>, call it in <code>onChange</code>; matekit checks the field
            again after your handler:
          </p>
        </div>
        <CodeLine code={CUSTOM_VALIDITY} label="Copy: setCustomValidity" />
        <div className="site-prose">
          <p>
            <code>TimeInput</code> and <code>Select</code> validate through a hidden native control that you reach with{' '}
            <code>inputRef</code>. Call it from the handler that changes the value (both fields' handlers, when the rule
            compares two), not from an effect, so the field already has the new rule when it renders:
          </p>
        </div>
        <Example file={ex.EventTimes!} stage="start" />
        <div className="site-prose">
          <ul>
            <li>
              <code>form.reset()</code> does not clear a custom message: clear it in the form's <code>onReset</code> if the
              empty value should not keep it.
            </li>
            <li>
              <code>DateInput</code> sets the validity of its hidden input itself (its own checks): a message you set there is
              replaced as they change. For a date rule, use <code>min</code>, <code>max</code>, <code>isDateDisabled</code>{' '}
              or <code>error</code>.
            </li>
          </ul>
        </div>
      </Section>

      <Section id="manual-validation" title="Manual validation with error">
        <div className="site-prose">
          <p>
            Set <code>error</code> on the field when the rule lives in your app: the server's answer, a check as the person
            types, a rule you prefer to keep in your own code. The field takes the error colors and{' '}
            <code>aria-invalid</code>, and the supporting text is yours: change its content to say what is wrong.{' '}
            <code>error</code> wins over the browser's message, so both can live in one form: <code>required</code> from the
            browser, "taken" from your server. To validate everything yourself, put <code>noValidate</code> on the form (the{' '}
            <a href="#text-field/sign-up-form">TextField example</a>).
          </p>
        </div>
        <Example file={ex.ServerError!} stage="start" />
      </Section>

      <Section id="on-change-or-on-value-change" title="onChange or onValueChange">
        <div className="site-prose">
          <p>
            One question decides it: <strong>is the component one native control?</strong> Then it passes that control's
            props through, <code>onChange</code> included, and you write it as you would on an <code>&lt;input&gt;</code>. If
            matekit builds the value (from several radios or buttons, from a listbox, from text it reads as a date), it calls{' '}
            <code>onValueChange(value, event)</code> with the value ready to use and the event that caused it second{' '}
            <Adr n={34} />. The name stays apart from <code>onChange</code> on purpose: on those components' root element,{' '}
            <code>onChange</code> would be the DOM's own (a <code>change</code> bubbling up from any control inside), not the
            component's value <Adr n={12} />. In the selection components the value has your type <Adr n={55} />.
          </p>
        </div>
        <table className="site-props">
          <thead>
            <tr>
              <th scope="col">Callback</th>
              <th scope="col">Components</th>
              <th scope="col">What it receives</th>
            </tr>
          </thead>
          <tbody>
            {EVENTS.map((row) => (
              <tr key={row.callback + row.components[0]}>
                <th scope="row">
                  <code>{row.callback}</code>
                </th>
                <td data-label="Components">
                  {row.components.map((name, i) => (
                    <span key={name}>
                      {i > 0 && ', '}
                      <code>{name}</code>
                    </span>
                  ))}
                </td>
                <td data-label="What it receives">{row.receives}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Example file={ex.ChangeEvents!} stage="start" />
      </Section>
    </GuidePage>
  )
}
