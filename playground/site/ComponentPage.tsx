// Plantilla de página de componente (D1, D2): fija el orden de las secciones y no dibuja las vacías.
// La página solo entrega datos (ComponentDoc); el índice lateral y la búsqueda salen de los mismos
// datos con sectionsOf, así que ninguna página puede romper el orden ni desincronizar su índice.
import { Fragment, type ComponentType, type ReactNode } from 'react'
import { AssistChip, defaultStrings, OpenInNewIcon, type MatekitStrings } from '@matekit/react'
import diagnosticsMarkdown from '../../docs/diagnostics.md?raw'
import { adr, apiOf, SOURCE_BASE, type ApiComponent } from './api.ts'
import { ApiReference, apiParts, hasCssVariables } from './ApiReference.tsx'
import { CodeLine } from './CodeBlock.tsx'
import { catalogLink, parseCatalog } from './diagnostics-catalog.ts'
import { Example, type ExampleFile } from './Example.tsx'
import { Markdown } from './Markdown.tsx'
import { usePage } from './page-context.ts'
import { Section, SectionHeading } from './Section.tsx'
import { TocInline, TocSide, type TocEntry } from './Toc.tsx'

export interface ExampleEntry {
  /** Id de la sección (`variants`): único en la página. */
  id: string
  title: string
  description?: ReactNode
  file: ExampleFile
  stage?: 'center' | 'start'
}

export interface AnatomyNode {
  name: string
  /** Necesaria para un uso que funcione: se resalta. */
  required?: boolean
  note?: string
  children?: AnatomyNode[]
}

export interface KeyboardSpec {
  /** Columnas de acción cuando cambian por estado (`['Closed', 'Open']`); sin ellas, una sola "Action". */
  columns?: string[]
  rows: { keys: string[]; actions: ReactNode[] }[]
}

export interface ComponentDoc {
  /** Las partes, en el orden del árbol de anatomía; la primera es el componente principal. */
  components: string[]
  /** Reemplaza la primera oración del JSDoc del componente principal. */
  summary?: ReactNode
  specUrl?: string
  overview: ExampleFile
  overviewStage?: 'center' | 'start'
  whenToUse?: { use: ReactNode[]; instead: ReactNode[] }
  anatomy?: { tree: AnatomyNode; note?: ReactNode }
  examples?: ExampleEntry[]
  tryIt?: ComponentType
  /** Grupos de `defaultStrings` que el componente usa (`'search'`). */
  strings?: (keyof MatekitStrings)[]
  accessibility?: { keyboard?: KeyboardSpec; notes?: { title: string; body: ReactNode }[] }
  diagnostics?: string[]
  decisions?: { text: ReactNode; adrs: number[] }[]
  testBench?: ComponentType
  /** Qué parámetros de URL de prueba acepta la página (`#dialog?open=basic`), dicho en el banco de pruebas. */
  testBenchNote?: ReactNode
}

/** Las secciones de la página en orden, sin las vacías: alimenta el índice y la búsqueda. */
export function sectionsOf(doc: ComponentDoc): TocEntry[] {
  const out: TocEntry[] = [{ id: 'overview', title: 'Overview', level: 2 }]
  if (doc.whenToUse) out.push({ id: 'when-to-use', title: 'When to use', level: 2 })
  if (doc.anatomy) out.push({ id: 'anatomy', title: 'Anatomy', level: 2 })
  if (doc.examples?.length) {
    out.push({ id: 'examples', title: 'Examples', level: 2 })
    for (const e of doc.examples) out.push({ id: e.id, title: e.title, level: 3 })
  }
  if (doc.tryIt) out.push({ id: 'try-it', title: 'Try it', level: 2 })
  out.push({ id: 'api', title: 'API', level: 2 })
  for (const p of apiParts(doc.components)) out.push({ id: p.id, title: p.name, level: 3 })
  if (hasCssVariables(doc.components)) out.push({ id: 'css-variables', title: 'CSS variables', level: 3 })
  if (doc.strings?.length) out.push({ id: 'default-strings', title: 'Default strings', level: 2 })
  if (doc.accessibility) out.push({ id: 'accessibility', title: 'Accessibility', level: 2 })
  if (doc.diagnostics?.length) out.push({ id: 'diagnostics', title: 'Diagnostics', level: 2 })
  if (doc.decisions?.length) out.push({ id: 'design-decisions', title: 'Design decisions', level: 2 })
  if (doc.testBench) out.push({ id: 'test-bench', title: 'Test bench', level: 2 })
  return out
}

const LAYER_LABEL = { atom: 'Atom', molecule: 'Molecule', organism: 'Organism' } as const

export function PageHeader({
  title,
  summary,
  main,
  components,
  specUrl,
}: {
  title: string
  summary: ReactNode
  main?: ApiComponent | undefined
  components?: string[]
  specUrl?: string | undefined
}) {
  const page = usePage()
  return (
    <header className="site-page-header">
      <p className="site-overline">{page.group}</p>
      <h1 tabIndex={-1}>{title}</h1>
      <div className="site-lead">{summary}</div>
      {(main || specUrl) && (
        <div className="site-badges">
          {main && <span className="site-badge">{LAYER_LABEL[main.layer]}</span>}
          {main && (
            <span className="site-badge" title={main.client ? "Its module starts with 'use client'" : 'Renders in a Server Component'}>
              {main.client ? 'Client' : 'Universal'}
            </span>
          )}
          {specUrl && (
            <AssistChip href={specUrl}>
              Material 3 spec
              <OpenInNewIcon />
            </AssistChip>
          )}
          {main && (
            <AssistChip href={SOURCE_BASE + main.file}>
              Source
              <OpenInNewIcon />
            </AssistChip>
          )}
        </div>
      )}
      {components && components.length > 0 && <CodeLine code={`import { ${components.join(', ')} } from '@matekit/react'`} />}
    </header>
  )
}

function AnatomyTree({ node, depth = 0, last = true, prefix = '' }: { node: AnatomyNode; depth?: number; last?: boolean; prefix?: string }) {
  const element = apiOf(node.name)?.element
  const branch = depth === 0 ? '' : last ? '└ ' : '├ '
  return (
    <>
      <span className="site-anatomy-row">
        <span className="site-anatomy-branch" aria-hidden="true">
          {prefix}
          {branch}
        </span>
        <span className={node.required ? 'site-anatomy-name site-anatomy-required' : 'site-anatomy-name'}>{node.name}</span>
        {element && <span className="site-anatomy-element">&lt;{element}&gt;</span>}
        {node.note && <span className="site-anatomy-note">{node.note}</span>}
      </span>
      {node.children?.map((child, i) => (
        <AnatomyTree
          key={child.name + i}
          node={child}
          depth={depth + 1}
          last={i === node.children!.length - 1}
          prefix={depth === 0 ? '' : prefix + (last ? '  ' : '│ ')}
        />
      ))}
    </>
  )
}

/** El nombre de cada nodo como texto plano, para lectores de pantalla (el árbol dibujado es visual). */
const anatomyText = (node: AnatomyNode): string =>
  `${node.name}${node.required ? ' (required)' : ''}${node.children?.length ? `, containing ${node.children.map(anatomyText).join('; ')}` : ''}`

function KeyboardTable({ spec }: { spec: KeyboardSpec }) {
  const columns = spec.columns ?? ['Action']
  return (
    <table className="site-props site-keyboard">
      <thead>
        <tr>
          <th scope="col">Key</th>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {spec.rows.map((row, i) => (
          <tr key={i}>
            <th scope="row">
              {row.keys.map((k, j) => (
                <Fragment key={k}>
                  {j > 0 && ' '}
                  <kbd>{k}</kbd>
                </Fragment>
              ))}
            </th>
            {columns.map((c, j) => (
              <td key={c} data-label={c}>
                {row.actions[j] ?? '—'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

let catalog: ReturnType<typeof parseCatalog> | null = null
const catalogEntry = (code: string) => (catalog ??= parseCatalog(diagnosticsMarkdown)).get(code)

/** Texto por defecto de una clave de `defaultStrings`: el valor real si es texto, el del JSDoc si es función. */
function defaultText(components: readonly string[], key: string, value: unknown): ReactNode {
  if (typeof value === 'string') return <code>"{value}"</code>
  const documented = components.map((n) => apiOf(n)?.props.find((p) => p.name === key)?.default).find(Boolean)
  return documented ? <Markdown text={documented} inline /> : <em>a function</em>
}

export function DefaultStringsTable({ groups, components }: { groups: readonly (keyof MatekitStrings)[]; components: readonly string[] }) {
  return (
    <table className="site-props">
      <thead>
        <tr>
          <th scope="col">Prop</th>
          <th scope="col">Default</th>
          {groups.length > 1 && <th scope="col">Key in MatekitStrings</th>}
        </tr>
      </thead>
      <tbody>
        {groups.flatMap((g) =>
          Object.entries(defaultStrings[g]).map(([key, value]) => (
            <tr key={`${g}.${key}`}>
              <th scope="row">
                <code>{key}</code>
              </th>
              <td data-label="Default">{defaultText(components, key, value)}</td>
              {groups.length > 1 && (
                <td data-label="Key">
                  <code>
                    {g}.{key}
                  </code>
                </td>
              )}
            </tr>
          )),
        )}
      </tbody>
    </table>
  )
}

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const page = usePage()
  const main = apiOf(doc.components[0]!)
  const toc = sectionsOf(doc)
  const TryIt = doc.tryIt
  const TestBench = doc.testBench
  return (
    <div className="site-page">
      <article className="site-article">
        <PageHeader
          title={page.label}
          summary={doc.summary ?? (main ? <Markdown text={main.summary} inline /> : null)}
          main={main}
          components={doc.components}
          specUrl={doc.specUrl}
        />
        <TocInline entries={toc} />

        <Section id="overview" label="Overview">
          <Example file={doc.overview} open stage={doc.overviewStage ?? 'center'} />
        </Section>

        {doc.whenToUse && (
          <Section id="when-to-use" title="When to use">
            <div className="site-usage">
              <div>
                <h3 className="site-usage-title">Use it for</h3>
                <ul>
                  {doc.whenToUse.use.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="site-usage-title">Use something else</h3>
                <ul>
                  {doc.whenToUse.instead.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>
        )}

        {doc.anatomy && (
          <Section id="anatomy" title="Anatomy">
            <div className="site-anatomy">
              <div className="site-anatomy-tree" role="img" aria-label={anatomyText(doc.anatomy.tree)}>
                <AnatomyTree node={doc.anatomy.tree} />
              </div>
              {doc.anatomy.note && <div className="site-anatomy-text">{doc.anatomy.note}</div>}
            </div>
          </Section>
        )}

        {doc.examples && doc.examples.length > 0 && (
          <Section id="examples" title="Examples">
            {doc.examples.map((e) => (
              <section key={e.id} className="site-subsection" aria-labelledby={e.id}>
                <SectionHeading level={3} id={e.id}>
                  {e.title}
                </SectionHeading>
                {e.description && <div className="site-prose">{e.description}</div>}
                <Example file={e.file} stage={e.stage ?? 'center'} />
              </section>
            ))}
          </Section>
        )}

        {TryIt && (
          <Section id="try-it" title="Try it">
            <TryIt />
          </Section>
        )}

        <Section id="api" title="API">
          <ApiReference components={doc.components} />
        </Section>

        {doc.strings && doc.strings.length > 0 && (
          <Section id="default-strings" title="Default strings">
            <div className="site-prose">
              <p>
                Text the component writes on its own, in English. Each one has a prop to change it; to translate them
                all at once, see <a href="#localization">Localization</a>.
              </p>
            </div>
            <DefaultStringsTable groups={doc.strings} components={doc.components} />
          </Section>
        )}

        {doc.accessibility && (
          <Section id="accessibility" title="Accessibility">
            {doc.accessibility.keyboard && <KeyboardTable spec={doc.accessibility.keyboard} />}
            {doc.accessibility.notes && (
              <dl className="site-notes">
                {doc.accessibility.notes.map((n) => (
                  <div key={n.title}>
                    <dt>{n.title}</dt>
                    <dd>{n.body}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Section>
        )}

        {doc.diagnostics && doc.diagnostics.length > 0 && (
          <Section id="diagnostics" title="Diagnostics">
            <div className="site-prose">
              <p>
                Warnings show up in development only, once; errors are thrown always. Each code links to its entry in
                the catalog.
              </p>
            </div>
            <table className="site-props">
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">What happened</th>
                  <th scope="col">Fix</th>
                </tr>
              </thead>
              <tbody>
                {doc.diagnostics.map((code) => {
                  const entry = catalogEntry(code)
                  return (
                    <tr key={code}>
                      <th scope="row">
                        <a href={catalogLink(code)}>
                          <code>{code}</code>
                        </a>
                        <span className="site-required">{entry ? (entry.kind === 'error' ? 'Error' : 'Warning') : '—'}</span>
                      </th>
                      <td data-label="What happened">{entry ? <Markdown text={entry.cause} inline /> : 'Missing from the catalog.'}</td>
                      <td data-label="Fix">{entry ? <Markdown text={entry.fix} inline /> : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Section>
        )}

        {doc.decisions && doc.decisions.length > 0 && (
          <Section id="design-decisions" title="Design decisions">
            <ul className="site-decisions">
              {doc.decisions.map((d, i) => (
                <li key={i}>
                  {d.text}{' '}
                  {d.adrs.map((n) => {
                    const a = adr(n)
                    return (
                      <a key={n} className="site-adr" href={a.href} title={a.title}>
                        {a.label}
                      </a>
                    )
                  })}
                </li>
              ))}
            </ul>
            <p className="site-caption">Decision records are written in Spanish.</p>
          </Section>
        )}

        {TestBench && (
          <Section id="test-bench" title="Test bench" className="site-test-bench">
            <div className="site-prose">
              <p>
                State matrices for manual checks and screenshots. Not part of the usage docs.
                {doc.testBenchNote && <> {doc.testBenchNote}</>}
              </p>
            </div>
            <TestBench />
          </Section>
        )}
      </article>
      <TocSide entries={toc} />
    </div>
  )
}
