import { useState, type CSSProperties, type FormEvent } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogHeadline,
  DialogIcon,
  DialogSupporting,
  DeleteIcon,
  List,
  ListItem,
  ListItemHeadline,
  RefreshIcon,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSupporting,
  WarningIcon,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/dialog/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/dialog/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type Case = 'basic' | 'icon' | 'confirm' | 'long' | 'form' | 'full-screen' | 'full-screen-auto'

const CASES: Record<Case, string> = {
  basic: 'Basic',
  icon: 'With an icon',
  confirm: 'Confirmation (alert)',
  long: 'Long list that scrolls',
  form: 'Form',
  'full-screen': 'Full screen',
  'full-screen-auto': 'Full screen (auto)',
}

const EVENT_FIELDS = ['Title', 'Location', 'Guests', 'Starts', 'Ends', 'Time zone', 'Repeats', 'Calendar', 'Reminder', 'Color', 'Visibility', 'Notes', 'Attachment', 'Link']

/** Caso abierto al cargar, desde la URL (`#dialog?open=icon`, también `#dialog/test-bench?open=icon`): para capturas. */
function initialCase(): Case | null {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('open')
  return value && value in CASES ? (value as Case) : null
}

const COUNTRIES = [
  'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Ecuador', 'El Salvador', 'Guatemala',
  'Honduras', 'Mexico', 'Nicaragua', 'Panama', 'Paraguay', 'Peru', 'Dominican Republic', 'Uruguay', 'Venezuela',
]

// Try it: solo lo que el Dialog admite según su JSDoc y el ADR-0035 (icono, título o `aria-label`,
// descripción a pedido, contenido que se desplaza, acciones, `alert`, `closeOnScrimClick` y el ancho
// por `--mk-dialog-width`, entre 280 y 560).
const ACTION_COUNTS = ['0', '1', '2', '3'] as const
const ACTION_LABELS = ['OK', 'Cancel', 'Learn more'] as const
const LONG_ITEMS = Array.from({ length: 24 }, (_, i) => `Backup ${i + 1}`)

function TryIt() {
  const [icon, setIcon] = useState(true)
  const [headline, setHeadline] = useState(true)
  const [supporting, setSupporting] = useState(true)
  const [scrolling, setScrolling] = useState(false)
  const [actions, setActions] = useState<(typeof ACTION_COUNTS)[number]>('2')
  const [alert, setAlert] = useState(false)
  const [scrim, setScrim] = useState(true)
  const [width, setWidth] = useState(312)
  const [open, setOpen] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 4))
  const close = (line: string) => {
    note(line)
    setOpen(false)
  }

  // Las acciones, de la menos a la más importante (la principal al final): "Learn more", "Cancel", "OK".
  const labels = ACTION_LABELS.slice(0, Number(actions)).reverse()
  const attrs = [
    'open={open}',
    'onClose={(reason) => setOpen(false)}',
    alert && 'alert',
    !scrim && 'closeOnScrimClick={false}',
    !headline && 'aria-label="Restore backup"',
    width !== 312 && `style={{ '--mk-dialog-width': '${width}px' }}`,
  ].filter(Boolean)
  const content = [
    supporting && '    <DialogSupporting>Your settings and files will be replaced.</DialogSupporting>',
    scrolling && '    <List>{/* 24 backups */}</List>',
  ].filter(Boolean)
  const code = [
    `<Dialog ${attrs.join(' ')}>`,
    icon && '  <DialogIcon><RefreshIcon /></DialogIcon>',
    headline && '  <DialogHeadline>Restore backup?</DialogHeadline>',
    content.length > 0 && ['  <DialogContent>', ...content, '  </DialogContent>'].join('\n'),
    labels.length > 0 &&
      ['  <DialogActions>', ...labels.map((l) => `    <Button variant="text">${l}</Button>`), '  </DialogActions>'].join('\n'),
    '</Dialog>',
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <>
      <Knobs>
        <BoolKnob label="Icon" value={icon} onChange={setIcon} />
        <BoolKnob label="Headline" value={headline} onChange={setHeadline} />
        <BoolKnob label="Supporting text" value={supporting} onChange={setSupporting} />
        <BoolKnob label="Scrolling content" value={scrolling} onChange={setScrolling} />
        <EnumKnob label="Actions" value={actions} options={ACTION_COUNTS} onChange={setActions} />
        <BoolKnob label="Alert (alertdialog)" value={alert} onChange={setAlert} />
        <BoolKnob label="Close on scrim click" value={scrim} onChange={setScrim} />
        <RangeKnob label="Width" value={width} min={280} max={560} step={8} unit=" px" onChange={setWidth} />
      </Knobs>
      <TryItStage
        code={code}
        log={
          <pre className="site-code site-log" aria-live="polite">
            {log.join('\n') || 'Events show up here.'}
          </pre>
        }
      >
        <Button variant="tonal" onClick={() => setOpen(true)}>
          Open the dialog
        </Button>
        <Dialog
          open={open}
          alert={alert}
          closeOnScrimClick={scrim}
          aria-label={headline ? undefined : 'Restore backup'}
          style={{ '--mk-dialog-width': `${width}px` } as CSSProperties}
          onClose={(reason) => close(`onClose("${reason}")`)}
        >
          {icon && (
            <DialogIcon>
              <RefreshIcon />
            </DialogIcon>
          )}
          {headline && <DialogHeadline>Restore backup?</DialogHeadline>}
          {(supporting || scrolling) && (
            <DialogContent>
              {supporting && <DialogSupporting>Your settings and files will be replaced.</DialogSupporting>}
              {scrolling && (
                <List>
                  {LONG_ITEMS.map((item) => (
                    <ListItem key={item}>
                      <ListItemHeadline>{item}</ListItemHeadline>
                    </ListItem>
                  ))}
                </List>
              )}
            </DialogContent>
          )}
          {labels.length > 0 && (
            <DialogActions>
              {labels.map((label) => (
                <Button key={label} variant="text" onClick={() => close(`${label} (app)`)}>
                  {label}
                </Button>
              ))}
            </DialogActions>
          )}
        </Dialog>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: los cinco casos de antes (en inglés) y el registro de los motivos de cierre.
function TestBench() {
  const [openCase, setOpenCase] = useState<Case | null>(initialCase)
  const [log, setLog] = useState<string[]>([])
  const [name, setName] = useState('Mate amargo')
  const [country, setCountry] = useState('Uruguay')
  const [event, setEvent] = useState<Record<string, string>>({})
  const [discarding, setDiscarding] = useState<Case | null>(null)
  const dirty = Object.values(event).some((v) => v.trim() !== '')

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

      {/* Pantalla completa: siempre, y `auto` (solo en una ventana compacta). Un formulario largo que
          se desplaza bajo la cabecera (cambia de color) y, con cambios, cerrar pregunta antes en un
          diálogo básico encima (el único diálogo sobre el que se abre otro, MDC-Android). */}
      {(['full-screen', 'full-screen-auto'] as const).map((c) => (
        <Dialog
          key={c}
          id={`pg-dialog-${c}`}
          view={c === 'full-screen' ? 'full-screen' : 'auto'}
          open={isOpen(c)}
          onClose={(reason) => {
            if (dirty) {
              note(`${CASES[c]}: ${reason} (asks first)`)
              setDiscarding(c)
            } else close(`${CASES[c]}: ${reason}`)
          }}
        >
          <DialogHeader>
            <DialogClose />
            <DialogHeadline>New event</DialogHeadline>
            <Button variant="text" type="submit" form={`pg-event-${c}`}>
              Save
            </Button>
          </DialogHeader>
          <DialogContent>
            <form
              id={`pg-event-${c}`}
              onSubmit={(e) => {
                e.preventDefault()
                setEvent({})
                close(`${CASES[c]}: Save`)
              }}
              style={{ display: 'grid', gap: 16, paddingBlockEnd: 8 }}
            >
              {EVENT_FIELDS.map((field) => (
                <TextField key={field} variant="outlined" style={{ width: '100%' }}>
                  <TextFieldLabel>{field}</TextFieldLabel>
                  <TextFieldInput value={event[field] ?? ''} onChange={(e) => setEvent((v) => ({ ...v, [field]: e.target.value }))} />
                </TextField>
              ))}
            </form>
          </DialogContent>
        </Dialog>
      ))}

      <Dialog open={discarding !== null} onClose={() => setDiscarding(null)}>
        <DialogHeadline>Discard changes?</DialogHeadline>
        <DialogActions>
          <Button variant="text" onClick={() => setDiscarding(null)}>Keep editing</Button>
          <Button
            variant="text"
            onClick={() => {
              const c = discarding
              setDiscarding(null)
              setEvent({})
              if (c) close(`${CASES[c]}: discarded`)
            }}
          >
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export const dialogDoc: ComponentDoc = {
  components: ['Dialog', 'DialogIcon', 'DialogHeadline', 'DialogContent', 'DialogSupporting', 'DialogActions', 'DialogHeader', 'DialogClose'],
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
      <>A long form or task on a phone: <code>view="auto"</code> fills a compact window and stays a basic dialog on larger ones.</>,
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
        {
          name: 'DialogHeader',
          note: 'full screen, instead of the icon',
          children: [{ name: 'DialogClose' }, { name: 'DialogHeadline', note: 'and the confirming Button' }],
        },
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
          list or a form inside is not announced in full. It goes inside <code>DialogContent</code> (unlike{' '}
          <code>DialogHeadline</code>, which goes directly in the <code>Dialog</code>); outside, it loses its margins and development
          builds warn (<code>MK_PART_MISPLACED</code>).
        </p>
        <p>
          A full-screen dialog (<code>view="full-screen"</code>) starts with a <code>DialogHeader</code> instead of the icon: <code>DialogClose</code>,
          the <code>DialogHeadline</code> and the confirming action (a <code>text</code> <code>Button</code>); it usually has no{' '}
          <code>DialogActions</code>.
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
    {
      id: 'full-screen',
      title: 'Full screen',
      description: (
        <p>
          <code>view="auto"</code> fills a compact window (narrower than 600 px or shorter than 480 px, like NavigationSuite) with a
          header bar: close, the headline and the confirming action. On a larger window it is a basic dialog with the same header. The switch is CSS, so the server
          HTML matches. <code>DialogClose</code> asks to close with <code>onClose('close-button')</code>. In a window shorter than
          15rem (a phone in landscape with the keyboard open) the header slides away while the content scrolls down and comes
          back while it scrolls up, so the field keeps the room.
        </p>
      ),
      file: ex.FullScreen!,
    },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab', 'Shift+Tab'], actions: ['Moves focus inside the dialog; it never leaves it while open.'] },
        { keys: ['Escape'], actions: [<>Asks to close with <code>onClose('escape')</code>.</>] },
        { keys: ['Enter', 'Space'], actions: [<>On <code>DialogClose</code>: asks to close with <code>onClose('close-button')</code>.</>] },
      ],
    },
    notes: [
      { title: 'Initial focus', body: <>The browser focuses the first focusable element; mark another with <code>data-autofocus</code>. React's <code>autoFocus</code> does not work here.</> },
      { title: 'Returning focus', body: 'On close, focus returns to the element that had it before opening.' },
      { title: 'Role', body: <><code>role="dialog"</code>, or <code>alertdialog</code> with <code>alert</code>. Put the message in <code>DialogSupporting</code> so it is read with the headline.</> },
      { title: 'Motion', body: 'The enter and exit animations follow the motion scheme (a full-screen dialog slides up from the bottom); with reduced motion they are a fade.' },
      { title: 'Full-screen focus order', body: <>Close, the confirming action, then the content. On open, focus goes to the close button (the least destructive choice); mark the first field with <code>data-autofocus</code> to start there.</> },
    ],
  },
  strings: ['dialog'],
  diagnostics: ['MK_SURFACE_UNNAMED', 'MK_PART_MISPLACED', 'MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: <>The app opens it with <code>open</code> and the dialog asks to close with <code>onClose(reason)</code>, a request the app can refuse.</>, adrs: [34] },
    { text: 'Described only on request (DialogSupporting, inside DialogContent), and warned in development when it has no name or the supporting text is misplaced.', adrs: [35] },
    { text: 'The modal lifecycle (showModal, focus, Escape, scrim, animated exit) is shared with the sheets and the modal rail.', adrs: [25] },
    { text: <>Full screen is a prop of the same <code>Dialog</code> (<code>view="full-screen"</code>, or <code>'auto'</code> by a CSS media query), with its own header part rather than the TopAppBar; in a very short window that header scrolls away like the TopAppBar's <code>enter-always</code>.</>, adrs: [41, 25, 24] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      Open a case from the URL with <code>#dialog?open=basic</code> (also <code>icon</code>, <code>confirm</code>,{' '}
      <code>long</code>, <code>form</code>, <code>full-screen</code> and <code>full-screen-auto</code>).
    </>
  ),
}

export function DialogPage() {
  return <ComponentPage doc={dialogDoc} />
}
