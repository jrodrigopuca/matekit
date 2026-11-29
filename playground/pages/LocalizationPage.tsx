import { type MatekitStrings, defaultStrings } from '@matekit/react'
import esSource from '../examples/localization/es.ts?raw'
import { componentsIn } from '../site/api.ts'
import { DefaultStringsTable } from '../site/ComponentPage.tsx'
import { Example, exampleFiles } from '../site/Example.tsx'
import { CopyButton } from '../site/CodeBlock.tsx'
import { GuidePage } from '../site/GuidePage.tsx'
import { Section } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/localization/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/localization/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

export const localizationToc: TocEntry[] = [
  { id: 'how-it-works', title: 'How it works', level: 2 },
  { id: 'translate-everything', title: 'Translate everything', level: 2 },
  { id: 'all-default-strings', title: 'All default strings', level: 2 },
]

// Todos los grupos de defaultStrings, leídos en tiempo de ejecución: la tabla no puede quedar vieja.
const GROUPS = Object.keys(defaultStrings) as (keyof MatekitStrings)[]
const ALL_COMPONENTS = componentsIn('atoms', 'molecules', 'organisms')

export function LocalizationPage() {
  return (
    <GuidePage
      summary={
        <p>
          Components write a few texts on their own: the name of a close button, a live announcement, an empty state. They
          are in English, and each one has a prop to change it.
        </p>
      }
      toc={localizationToc}
    >
      <Section id="how-it-works" title="How it works">
        <div className="site-prose">
          <p>
            Each text is a prop with an English default, named after what it labels: <code>closeLabel</code> on{' '}
            <code>SnackbarClose</code>, <code>emptyLabel</code> on <code>SearchView</code>. A text that includes data is a
            function (<code>formatCount(count)</code>), so each language builds its own sentence and plural.
          </p>
          <p>
            <code>defaultStrings</code> (exported) holds every default, grouped by component, and{' '}
            <code>MatekitStrings</code> is its type. There is no provider yet: an app passes its strings to the props of the
            components it uses.
          </p>
        </div>
      </Section>

      <Section id="translate-everything" title="Translate everything">
        <div className="site-prose">
          <p>
            Write one <code>MatekitStrings</code> object for your language. The type makes it complete: when matekit adds a
            text, the compiler points at the missing translation. This is the Spanish one this site uses:
          </p>
        </div>
        <figure className="site-example">
          <figcaption className="site-example-bar">
            <code className="site-example-file">examples/localization/es.ts</code>
            <CopyButton text={esSource} />
          </figcaption>
          <pre className="site-code site-example-code">
            <code>{esSource.trimEnd()}</code>
          </pre>
        </figure>
        <div className="site-prose">
          <p>Then pass each group to its component. Switch the language of this example (only this one):</p>
        </div>
        <Example file={ex.LocalizedSearch!} stage="start" />
      </Section>

      <Section id="all-default-strings" title="All default strings">
        <div className="site-prose">
          <p>Read from <code>defaultStrings</code> at run time, so this table always matches the library.</p>
        </div>
        <DefaultStringsTable groups={GROUPS} components={ALL_COMPONENTS} />
      </Section>
    </GuidePage>
  )
}
