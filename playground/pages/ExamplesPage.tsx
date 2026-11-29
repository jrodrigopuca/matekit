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

export const examplesToc: TocEntry[] = [{ id: 'contact-form', title: 'Contact form', level: 2 }]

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
    </GuidePage>
  )
}
