import { CodeLine } from '../site/CodeBlock.tsx'
import { Example, exampleFiles } from '../site/Example.tsx'
import { GuidePage } from '../site/GuidePage.tsx'
import { Section } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'

// Pantallas de ejemplo: componentes combinados como en una aplicación, más largos que los ejemplos
// de cada página. Es la semilla del ítem 24a del plan (una app armada con todo, para probar en
// dispositivos): las pantallas nuevas van en playground/examples/examples/.
const ex = exampleFiles(
  import.meta.glob('../examples/examples/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/examples/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

export const examplesToc: TocEntry[] = [
  { id: 'contact-form', title: 'Contact form', level: 2 },
  { id: 'chat', title: 'Chat', level: 2 },
]

export function ExamplesPage() {
  return (
    <GuidePage
      summary={
        <p>
          Components put together as in an app. Each screen follows the theme, palette and contrast you pick in Appearance,
          and its code is the file that runs.
        </p>
      }
      toc={examplesToc}
    >
      <Section id="contact-form" title="Contact form">
        <div className="site-prose">
          <p>
            Shape (the icon background), <a href="#text-field">TextField</a>, <a href="#select">Select</a>,{' '}
            <a href="#checkbox">Checkbox</a>, <a href="#switch">Switch</a>, <a href="#button">Button</a>,{' '}
            <a href="#loading-indicator">LoadingIndicator</a> while sending and an alert <a href="#dialog">Dialog</a> on
            Cancel. The fields are native form controls, so <code>required</code> and the form’s validation work as usual.
          </p>
        </div>
        <Example file={ex.ContactForm!} />
        <div className="site-prose">
          <p>
            In an app, the theme, palette and contrast go on <code>&lt;html&gt;</code> or on any container (see{' '}
            <a href="#theming">Theming</a>):
          </p>
        </div>
        <CodeLine code={'<html data-palette="orange" data-contrast="high" data-theme="dark">'} label="Copy: theme attributes" />
      </Section>

      <Section id="chat" title="Chat">
        <div className="site-prose">
          <p>
            A conversation that grows: a log, a status region for what arrives and a <a href="#toolbar">Toolbar</a> as the
            composer. Send a message and a reply arrives a moment later.
          </p>
          <ul>
            <li>
              The messages go in an element with <code>role="log"</code> and a name (<code>aria-labelledby</code> the
              conversation’s title): new entries are added at the end and old ones do not change.
            </li>
            <li>
              A log is a polite live region by default, so a screen reader would also read your own messages right after you
              send them. Set <code>aria-live="off"</code> on the log and announce only incoming messages, once and with the
              sender’s name, through a separate <code>role="status"</code> region (a <a href="#visually-hidden">VisuallyHidden</a>{' '}
              that is always in the page: a live region added together with its text is often not read).
            </li>
            <li>
              Put the sender and the time in each message as text; for your own, which look different, hide them visually.
            </li>
            <li>
              Don’t move focus when a message arrives, and keep it in the field after sending. Scroll to the newest message
              only if the person was already at the end; otherwise offer a “New messages” button.
            </li>
            <li>
              In a toolbar, the text field keeps its arrow keys and its own Tab stop, and the buttons on each side of it get
              one stop each, so Tab reaches Attach, the field and Send.
            </li>
          </ul>
        </div>
        <Example file={ex.Chat!} stage="start" />
      </Section>
    </GuidePage>
  )
}
