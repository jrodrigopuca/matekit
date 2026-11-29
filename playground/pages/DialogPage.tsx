import { useState, type FormEvent } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeadline,
  DialogIcon,
  DialogSupporting,
  DeleteIcon,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSupporting,
  WarningIcon,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/dialog/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/dialog/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type Case = 'basic' | 'icon' | 'confirm' | 'long' | 'form'

const CASES: Record<Case, string> = {
  basic: 'Basic',
  icon: 'With an icon',
  confirm: 'Confirmation (alert)',
  long: 'Long list that scrolls',
  form: 'Form',
}

/** Caso abierto al cargar, desde la URL (`#dialog?open=icon`, también `#dialog/test-bench?open=icon`): para capturas. */
function initialCase(): Case | null {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('open')
  return value && value in CASES ? (value as Case) : null
}

const COUNTRIES = [
  'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Ecuador', 'El Salvador', 'Guatemala',
  'Honduras', 'Mexico', 'Nicaragua', 'Panama', 'Paraguay', 'Peru', 'Dominican Republic', 'Uruguay', 'Venezuela',
]

// Banco de pruebas: los cinco casos de antes (en inglés) y el registro de los motivos de cierre.
function TestBench() {
  const [openCase, setOpenCase] = useState<Case | null>(initialCase)
  const [log, setLog] = useState<string[]>([])
  const [name, setName] = useState('Mate amargo')
  const [country, setCountry] = useState('Uruguay')

  const note = (text: string) => setLog((l) => [text, ...l].slice(0, 5))
  const close = (why: string) => {
    note(why)
    setOpenCase(null)
  }
  const isOpen = (c: Case) => openCase === c

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    close(`Saved: "${name}"`)
  }

  return (
    <>
      <div className="pg-controls">
        {(Object.keys(CASES) as Case[]).map((c) => (
          <Button key={c} variant="tonal" onClick={() => setOpenCase(c)}>
            {CASES[c]}
          </Button>
        ))}
      </div>
      <p className="pg-hint">
        Escape or a scrim click call <code>onClose(reason)</code>; the dialog closes because the page changes{' '}
        <code>open</code>. The confirmation is an alert that the scrim does not close. On close, focus returns to the
        button that opened it. Last events: {log.length ? log.join(' · ') : '—'}
      </p>

      <Dialog open={isOpen('basic')} onClose={(reason) => close(`Basic: ${reason}`)}>
        <DialogHeadline>Discard draft?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>The message will be deleted from this device and cannot be recovered.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Basic: Cancel')}>Cancel</Button>
          <Button variant="text" onClick={() => close('Basic: Discard')}>Discard</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={isOpen('icon')} onClose={(reason) => close(`Icon: ${reason}`)}>
        <DialogIcon>
          <DeleteIcon />
        </DialogIcon>
        <DialogHeadline>Delete file?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>"budget-2026.pdf" will be permanently deleted from all your devices.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Icon: Cancel')}>Cancel</Button>
          <Button variant="text" onClick={() => close('Icon: Delete')}>Delete</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={isOpen('confirm')} alert closeOnScrimClick={false} onClose={(reason) => close(`Confirmation: ${reason}`)}>
        <DialogIcon>
          <WarningIcon />
        </DialogIcon>
        <DialogHeadline>Reset settings?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>Changes in every account will be lost. This cannot be undone.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Confirmation: Cancel')}>Cancel</Button>
          <Button variant="text" onClick={() => close('Confirmation: Reset')}>Reset</Button>
        </DialogActions>
      </Dialog>

      {/* Contenido largo sin DialogSupporting: el diálogo no tiene descripción (no se lee la lista entera al abrir). */}
      <Dialog open={isOpen('long')} onClose={(reason) => close(`List: ${reason}`)}>
        <DialogHeadline>Choose a country</DialogHeadline>
        <DialogContent>
          <div role="radiogroup" aria-label="Country" className="pg-dialog-list">
            {COUNTRIES.map((c) => (
              <label key={c} className="pg-dialog-option">
                <input
                  type="radio"
                  name="country"
                  checked={country === c}
                  onChange={() => setCountry(c)}
                  {...(country === c ? { 'data-autofocus': '' } : {})}
                />
                {c}
              </label>
            ))}
          </div>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('List: Cancel')}>Cancel</Button>
          <Button variant="text" onClick={() => close(`List: ${country}`)}>OK</Button>
        </DialogActions>
      </Dialog>

      {/* Formulario: DialogSupporting describe solo la introducción, no el campo. */}
      <Dialog open={isOpen('form')} onClose={(reason) => close(`Form: ${reason}`)}>
        <DialogHeadline>Rename list</DialogHeadline>
        <DialogContent>
          <DialogSupporting>If the list is shared, it changes for everyone who sees it.</DialogSupporting>
          <form id="pg-rename" onSubmit={onSubmit}>
            <TextField variant="outlined" error={name.trim() === ''} style={{ width: '100%', marginTop: 8 }}>
              <TextFieldLabel>Name</TextFieldLabel>
              <TextFieldInput value={name} onChange={(e) => setName(e.target.value)} required data-autofocus />
              <TextFieldSupporting>{name.trim() === '' ? 'Type a name' : 'Shown on the home screen'}</TextFieldSupporting>
            </TextField>
          </form>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Form: Cancel')}>Cancel</Button>
          <Button variant="text" type="submit" form="pg-rename" disabled={name.trim() === ''}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export const dialogDoc: ComponentDoc = {
  components: ['Dialog', 'DialogIcon', 'DialogHeadline', 'DialogContent', 'DialogSupporting', 'DialogActions'],
  summary: (
    <p>
      A modal window for a decision or a short task, on the native <code>&lt;dialog&gt;</code>: focus is trapped and the
      rest of the page is inert until it closes.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/dialogs/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Confirming a destructive or irreversible action.',
      'A short task that must finish before going on (rename, choose one option).',
      'An important message that demands an answer (alert).',
    ],
    instead: [
      <><a href="#snackbar">Snackbar</a> for a brief message that needs no answer.</>,
      <><a href="#sheets">BottomSheet or SideSheet</a> for longer content or controls that stay at hand.</>,
      <><a href="#menu">Menu</a> for a list of actions attached to a button.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Dialog',
      required: true,
      children: [
        { name: 'DialogIcon', note: 'optional' },
        { name: 'DialogHeadline', required: true, note: 'the name' },
        { name: 'DialogContent', children: [{ name: 'DialogSupporting', note: 'the description' }] },
        { name: 'DialogActions', note: 'buttons, at the end' },
      ],
    },
    note: (
      <>
        <p>
          <code>DialogHeadline</code> names the dialog without passing ids. Without one, pass <code>aria-label</code>; a dialog
          with no name warns in development once it opens (<code>MK_SURFACE_UNNAMED</code>).
        </p>
        <p>
          Only <code>DialogSupporting</code> describes the dialog: <code>DialogContent</code> alone is not read on open, so a
          list or a form inside is not announced in full.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'alert', title: 'Alert', description: <p>An alert dialog demands an answer: it is announced with its message and the scrim does not close it.</p>, file: ex.Alert! },
    { id: 'scrolling-content', title: 'Scrolling content', file: ex.ScrollingContent! },
    { id: 'form', title: 'Form', file: ex.Form! },
    {
      id: 'ask-before-closing',
      title: 'Ask before closing',
      description: (
        <p>
          <code>onClose(reason)</code> is a request: the dialog stays open until <code>open</code> changes. Here a scrim click
          with text is refused.
        </p>
      ),
      file: ex.AskBeforeClosing!,
    },
  ],
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab', 'Shift+Tab'], actions: ['Moves focus inside the dialog; it never leaves it while open.'] },
        { keys: ['Escape'], actions: [<>Asks to close with <code>onClose('escape')</code>.</>] },
      ],
    },
    notes: [
      { title: 'Initial focus', body: <>The browser focuses the first focusable element; mark another with <code>data-autofocus</code>. React's <code>autoFocus</code> does not work here.</> },
      { title: 'Returning focus', body: 'On close, focus returns to the element that had it before opening.' },
      { title: 'Role', body: <><code>role="dialog"</code>, or <code>alertdialog</code> with <code>alert</code>. Put the message in <code>DialogSupporting</code> so it is read with the headline.</> },
      { title: 'Motion', body: 'The enter and exit animations follow the motion scheme; with reduced motion they are a fade.' },
    ],
  },
  diagnostics: ['MK_SURFACE_UNNAMED', 'MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: <>The app opens it with <code>open</code> and the dialog asks to close with <code>onClose(reason)</code>, a request the app can refuse.</>, adrs: [34] },
    { text: 'Described only on request (DialogSupporting), and warned in development when it has no name.', adrs: [35] },
    { text: 'The modal lifecycle (showModal, focus, Escape, scrim, animated exit) is shared with the sheets and the modal rail.', adrs: [25] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      Open a case from the URL with <code>#dialog?open=basic</code> (also <code>icon</code>, <code>confirm</code>,{' '}
      <code>long</code> and <code>form</code>).
    </>
  ),
}

export function DialogPage() {
  return <ComponentPage doc={dialogDoc} />
}
