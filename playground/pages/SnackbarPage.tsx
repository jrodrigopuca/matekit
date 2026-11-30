import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Button,
  Snackbar,
  SnackbarAction,
  SnackbarClose,
  SnackbarHost,
  SnackbarMessage,
  useSnackbar,
  type SnackbarAlign,
  type SnackbarDuration,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/snackbar/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/snackbar/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type DurationOption = 'default' | Exclude<SnackbarDuration, number>
const DURATIONS: DurationOption[] = ['default', 'short', 'long', 'indefinite']
type CloseOption = 'default' | 'yes' | 'no'
const CLOSES: CloseOption[] = ['default', 'yes', 'no']

function TryIt() {
  return (
    <SnackbarHost>
      <TryItControls />
    </SnackbarHost>
  )
}

function TryItControls() {
  const snackbar = useSnackbar()
  const [message, setMessage] = useState('Photo archived')
  const [action, setAction] = useState('Undo')
  const [duration, setDuration] = useState<DurationOption>('default')
  const [close, setClose] = useState<CloseOption>('default')
  const [newLine, setNewLine] = useState(false)
  const [result, setResult] = useState<string>('—')

  const options = [
    `message: ${JSON.stringify(message)}`,
    action.trim() ? `action: ${JSON.stringify(action.trim())}` : '',
    duration === 'default' ? '' : `duration: '${duration}'`,
    close === 'default' ? '' : `dismissible: ${close === 'yes'}`,
    newLine ? 'actionOnNewLine: true' : '',
  ].filter(Boolean)
  const show = async () => {
    const r = await snackbar.show({
      message,
      action: action.trim() || undefined,
      duration: duration === 'default' ? undefined : duration,
      dismissible: close === 'default' ? undefined : close === 'yes',
      actionOnNewLine: newLine,
    })
    setResult(r)
  }

  return (
    <>
      <Knobs>
        <TextKnob label="Message" value={message} onChange={setMessage} />
        <TextKnob label="Action (empty: none)" value={action} onChange={setAction} />
        <EnumKnob label="Duration" value={duration} options={DURATIONS} onChange={setDuration} />
        <EnumKnob label="Close button" value={close} options={CLOSES} onChange={setClose} />
        <BoolKnob label="Action on a new line" value={newLine} onChange={setNewLine} />
      </Knobs>
      <TryItStage
        code={`const result = await snackbar.show({ ${options.join(', ')} })`}
        log={
          <p className="site-caption" aria-live="polite">
            Last result: <code>{result}</code>
          </p>
        }
      >
        <Button onClick={() => void show()}>Show snackbar</Button>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: la cola, la posición y las configuraciones del kit dibujadas sin host. Un caso
// se abre desde la URL (#snackbar?open=text|action|long), también al cambiar el hash.
type Case = 'text' | 'action' | 'long'
const TWO_LINES = 'The photo could not be uploaded because the connection dropped. It will be retried once you are back online.'

function urlCase(): Case | null {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('open')
  return value === 'text' || value === 'action' || value === 'long' ? value : null
}

function TestBench() {
  const [align, setAlign] = useState<SnackbarAlign>('center')
  const [offset, setOffset] = useState<'0' | '80'>('0')
  return (
    <SnackbarHost align={align} style={{ '--mk-snackbar-offset': `${offset}px` } as CSSProperties}>
      <h3>Queue</h3>
      <Queue />
      <h3>Position</h3>
      <Knobs>
        <EnumKnob label="align (from 600 px)" value={align} options={['center', 'start'] as const} onChange={setAlign} />
        <EnumKnob
          label="--mk-snackbar-offset"
          value={offset}
          options={['0', '80'] as const}
          names={{ '0': '0', '80': '80 px (NavigationBar)' }}
          onChange={setOffset}
        />
      </Knobs>
      <h3>Kit configurations (drawn without a host)</h3>
      <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
        <Labeled label="Text only">
          <Snackbar><SnackbarMessage>Photo archived</SnackbarMessage></Snackbar>
        </Labeled>
        <Labeled label="Text and close">
          <Snackbar><SnackbarMessage>Photo archived</SnackbarMessage><SnackbarClose /></Snackbar>
        </Labeled>
        <Labeled label="Text and action">
          <Snackbar><SnackbarMessage>Photo archived</SnackbarMessage><SnackbarAction>Undo</SnackbarAction></Snackbar>
        </Labeled>
        <Labeled label="Text, action and close">
          <Snackbar>
            <SnackbarMessage>Photo archived</SnackbarMessage>
            <SnackbarAction>Undo</SnackbarAction>
            <SnackbarClose />
          </Snackbar>
        </Labeled>
        <Labeled label="Two lines, action and close">
          <Snackbar style={{ maxInlineSize: 400 }}>
            <SnackbarMessage>{TWO_LINES}</SnackbarMessage>
            <SnackbarAction>Retry</SnackbarAction>
            <SnackbarClose />
          </Snackbar>
        </Labeled>
        <Labeled label="Long action below (actionOnNewLine)">
          <Snackbar actionOnNewLine style={{ maxInlineSize: 400 }}>
            <SnackbarMessage>{TWO_LINES}</SnackbarMessage>
            <SnackbarAction>Try again now</SnackbarAction>
          </Snackbar>
        </Labeled>
        <Labeled label="Long action below, with close">
          <Snackbar actionOnNewLine style={{ maxInlineSize: 400 }}>
            <SnackbarMessage>{TWO_LINES}</SnackbarMessage>
            <SnackbarAction>Try again now</SnackbarAction>
            <SnackbarClose />
          </Snackbar>
        </Labeled>
      </div>
    </SnackbarHost>
  )
}

function Queue() {
  const snackbar = useSnackbar()
  const [log, setLog] = useState<string[]>([])
  const note = (text: string) => setLog((l) => [text, ...l].slice(0, 6))
  const show = async (message: string, action?: string) => {
    const result = await snackbar.show({ message, action })
    note(`"${message}" → ${result}`)
  }

  useEffect(() => {
    const open = () => {
      const c = urlCase()
      if (c === 'text') void snackbar.show({ message: 'Photo archived', duration: 'indefinite', dismissible: false })
      if (c === 'action') void snackbar.show({ message: 'Photo archived', action: 'Undo' })
      if (c === 'long') void snackbar.show({ message: TWO_LINES, action: 'Try again now', actionOnNewLine: true })
    }
    open()
    addEventListener('hashchange', open)
    return () => {
      removeEventListener('hashchange', open)
      snackbar.clear()
    }
  }, [snackbar])

  return (
    <>
      <div className="pg-row">
        <Button onClick={() => void show('Photo archived', 'Undo')}>Show with action</Button>
        <Button variant="tonal" onClick={() => { for (const n of [1, 2, 3]) void show(`Photo archived (${n} of 3)`) }}>
          Queue three
        </Button>
        <Button variant="outlined" onClick={() => snackbar.dismiss()}>Dismiss the visible one</Button>
        <Button variant="text" onClick={() => snackbar.clear()}>Clear the queue</Button>
      </div>
      <p className="site-caption">
        With focus anywhere, <kbd>F6</kbd> moves it to the action or close button and <kbd>F6</kbd> again moves it back;{' '}
        <kbd>Escape</kbd> with focus inside dismisses it. The timer pauses with the pointer over it or focus inside.
      </p>
      <ol className="site-caption" aria-label="Results">
        {log.map((l, i) => (
          <li key={`${i}-${l}`}>{l}</li>
        ))}
      </ol>
    </>
  )
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start', maxWidth: '100%' }}>
      <span className="site-caption">{label}</span>
      {children}
    </div>
  )
}

export const snackbarDoc: ComponentDoc = {
  components: ['SnackbarHost', 'Snackbar', 'SnackbarMessage', 'SnackbarAction', 'SnackbarClose'],
  summary: (
    <p>
      A short message about something the app did, at the bottom of the window, with at most one action. A host shows a
      queue of them one at a time; <code>useSnackbar().show(…)</code> adds one and resolves with how it went away.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/snackbar/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Confirming what just happened ("Photo archived"), with an Undo when it can be reverted.',
      'A brief status that needs no answer, such as "Message sent" or "You are offline".',
    ],
    instead: [
      <><a href="#dialog">Dialog</a> when the user must decide or confirm before going on.</>,
      'An inline message next to the field or section for errors the user has to fix.',
      <><a href="#tooltip">Tooltip</a> to explain a control.</>,
      <><a href="#progress-indicator">A progress indicator</a> for work that is still running.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'SnackbarHost',
      required: true,
      note: 'once, around the app',
      children: [
        { name: 'your app', note: 'calls useSnackbar()' },
        {
          name: 'Snackbar',
          note: 'drawn by the host',
          children: [
            { name: 'SnackbarMessage', required: true },
            { name: 'SnackbarAction', note: 'one at most' },
            { name: 'SnackbarClose' },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          With a host you never write the parts: <code>show()</code> takes the message, the action and the options and the
          host draws them, in the top layer, with a live region that announces each one.
        </p>
        <p>
          The parts on their own only draw. <code>useSnackbar()</code> outside a host throws{' '}
          <code>MK_SNACKBAR_HOST_MISSING</code>; with nested hosts (one per pane, one inside a Dialog), the nearest one wins.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'text-only', title: 'Text only', file: ex.TextOnly! },
    {
      id: 'durations',
      title: 'Durations',
      description: (
        <p>
          Without an action the default is <code>short</code>; with one, <code>indefinite</code>, so there is time to reach
          it with the keyboard or a screen reader (WCAG 2.2.1). Milliseconds work too.
        </p>
      ),
      file: ex.Durations!,
    },
    { id: 'long-action', title: 'Long action', file: ex.LongAction! },
    {
      id: 'own-queue',
      title: 'Your own queue',
      description: <p>Messages wait in line: each one shows when the previous one has gone.</p>,
      file: ex.OwnQueue!,
    },
    {
      id: 'dismiss-on-navigation',
      title: 'Dismiss on navigation',
      description: (
        <p>
          A snackbar with an action does not go away by itself, so in an app with routes it would follow the user to
          the next screen. Pass <code>show()</code> a <code>signal</code> that aborts when the route changes (one{' '}
          <code>AbortController</code> per visit, keyed on the router's pathname): the snackbar leaves the screen, or
          the queue, and its promise resolves to <code>'cancel'</code>.
        </p>
      ),
      file: ex.DismissOnNavigation!,
    },
    { id: 'static', title: 'Drawn without a host', file: ex.Static!, stage: 'start' },
  ],
  tryIt: TryIt,
  strings: ['snackbar'],
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['F6'], actions: ['From anywhere on the page, moves focus to the action (or the close button); again, moves it back'] },
        { keys: ['Tab'], actions: ['Also reaches it: the snackbar sits in document order where the host is'] },
        { keys: ['Escape'], actions: ['With focus inside, dismisses it'] },
      ],
    },
    notes: [
      {
        title: 'Announcement',
        body: (
          <>
            A live region (<code>role="status"</code>) that always exists in the host receives the text when the snackbar
            appears, so it is announced once in every screen reader.
          </>
        ),
      },
      { title: 'Focus', body: 'It does not move when the snackbar appears. When it goes away with focus inside, focus returns to where it was.' },
      { title: 'Timer', body: 'Pauses with the pointer over it, focus inside it or the tab hidden.' },
      {
        title: 'Position',
        body: (
          <>
            12 px above the bottom of the window, or above a <a href="#navigation-suite">NavigationSuite</a> bar and its{' '}
            <code>NavigationSuiteBarFab</code> when the page has them, so it never covers the FAB (Compose's Scaffold does
            the same; the FAB does not move). <code>--mk-snackbar-offset</code> on the host overrides it.
          </>
        ),
      },
    ],
  },
  diagnostics: ['MK_SNACKBAR_HOST_MISSING', 'MK_SNACKBAR_DURATION_INVALID'],
  decisions: [
    {
      text: 'The app creates the queue (the host makes one if you pass none); the host draws one snackbar at a time in a popover and announces it in a live region that always exists.',
      adrs: [22],
    },
    { text: <>The parts are universal; only <code>SnackbarHost</code> is a client component.</>, adrs: [3] },
    { text: 'The close button text is a default string with a prop to change it.', adrs: [28] },
    { text: 'Above the NavigationSuite bar and its FAB without JavaScript, by what the suite publishes on :root.', adrs: [45] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      Show one on load with <code>#snackbar?open=text</code> (also <code>action</code> and <code>long</code>), for
      screenshots.
    </>
  ),
}

export function SnackbarPage() {
  return <ComponentPage doc={snackbarDoc} />
}
