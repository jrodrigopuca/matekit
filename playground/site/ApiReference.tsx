// Sección API (D7), dibujada desde playground/generated/api.json: una subsección por parte con su
// tabla de props, las formas de elemento (ADR-0010) antes de la tabla, los atributos heredados al pie,
// las partes sin props propias juntas en un párrafo y las variables CSS en su propia tabla.
import { Fragment } from 'react'
import { AssistChip, ChipGroup } from '@matekit/react'
import { apiOf, type ApiComponent, type ApiForm, type ApiInherits, type ApiProp } from './api.ts'
import { Markdown } from './Markdown.tsx'
import { SectionHeading } from './Section.tsx'
import { sectionHref, usePage } from './page-context.ts'

export const apiSectionId = (name: string) => `api-${name.toLowerCase()}`

/** Una parte sin props propias: solo `children` y `ref` (los atributos de su elemento vienen aparte). */
export const hasOwnProps = (c: ApiComponent) => c.props.some((p) => p.name !== 'children' && p.name !== 'ref')

/** Las partes que llevan subsección propia (para el índice lateral y la búsqueda). */
export function apiParts(components: readonly string[]): { name: string; id: string }[] {
  return components
    .map((name) => apiOf(name))
    .filter((c): c is ApiComponent => !!c && hasOwnProps(c))
    .map((c) => ({ name: c.name, id: apiSectionId(c.name) }))
}

export const hasCssVariables = (components: readonly string[]) => components.some((n) => (apiOf(n)?.cssVariables.length ?? 0) > 0)

const unquote = (v: string) => v.replace(/^'(.*)'$/, '$1')

function ValueChips({ values }: { values: string[] }) {
  return (
    <span className="site-values">
      {values.map((v) => (
        <code key={v} className="site-value">
          {unquote(v)}
        </code>
      ))}
    </span>
  )
}

function TypeCell({ prop }: { prop: ApiProp }) {
  if (prop.values) {
    return (
      <>
        {prop.alias && <span className="site-type-alias">{prop.alias}</span>}
        <ValueChips values={prop.values} />
      </>
    )
  }
  return (
    <>
      <code className="site-type">{prop.type}</code>
      {prop.refs?.map((r) => (
        <span key={r.name} className="site-type-ref">
          <span className="site-type-alias">{r.name}</span>
          <ValueChips values={r.values} />
        </span>
      ))}
    </>
  )
}

function DefaultCell({ value }: { value: string | undefined }) {
  if (value === undefined) return <span aria-label="No default">—</span>
  // Un literal (`filled`, `true`, `''`, "Close") va como código; una frase, como texto.
  return /^(['"].*['"]|[\w.-]+)$/.test(value) ? <code>{value}</code> : <Markdown text={value} inline />
}

function PropsTable({ component }: { component: ApiComponent }) {
  return (
    <table className="site-props">
      <thead>
        <tr>
          <th scope="col">Prop</th>
          <th scope="col">Type</th>
          <th scope="col">Default</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        {component.props.map((p) => (
          <tr key={p.name}>
            <th scope="row" className="site-prop-name">
              <code>{p.name}</code>
              {p.required && <span className="site-required">Required</span>}
            </th>
            <td data-label="Type">
              <TypeCell prop={p} />
            </td>
            <td data-label="Default">
              <DefaultCell value={p.default} />
            </td>
            <td data-label="Description">{p.description ? <Markdown text={p.description} /> : null}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// Los parámetros de tipo de un componente genérico (ADR-0055), antes de la tabla que los nombra.
function TypeParameters({ component }: { component: ApiComponent }) {
  if (!component.typeParameters) return null
  return (
    <dl className="site-type-params" aria-label="Type parameters">
      {component.typeParameters.map((tp) => (
        <Fragment key={tp.name}>
          <dt>
            <code>
              {tp.name}
              {tp.constraint && ` extends ${tp.constraint}`}
              {tp.default && ` = ${tp.default}`}
            </code>
          </dt>
          <dd>
            <Markdown text={tp.description} inline />
          </dd>
        </Fragment>
      ))}
    </dl>
  )
}

const elementName = (element: string | null) => (element ? `<${element}>` : 'the rendered element')

function InheritsLine({ inherits }: { inherits: ApiInherits | null }) {
  if (!inherits) return null
  const except = inherits.omit.filter((k) => k !== 'children')
  return (
    <p className="site-inherits">
      Also accepts the attributes of {inherits.element ? <code>{elementName(inherits.element)}</code> : 'any HTML element'} (
      <code>{inherits.attributes}</code>)
      {except.length > 0 && (
        <>
          , except{' '}
          {except.map((k, i) => (
            <Fragment key={k}>
              {i > 0 && (i === except.length - 1 ? ' and ' : ', ')}
              <code>{k}</code>
            </Fragment>
          ))}
        </>
      )}
      .
    </p>
  )
}

function Forms({ forms }: { forms: ApiForm[] }) {
  return (
    <div className="site-forms" role="group" aria-label="Element forms">
      {forms.map((f) => (
        <div key={f.when} className="site-form">
          <span className="site-form-when">
            <Markdown text={f.when} inline />
          </span>
          <span className="site-form-element">
            → <code>{elementName(f.element)}</code>
          </span>
          {f.notes && (
            <span className="site-form-notes">
              <Markdown text={f.notes} inline />
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

export function ApiReference({ components }: { components: readonly string[] }) {
  const page = usePage()
  const data = components.map((name) => ({ name, api: apiOf(name) }))
  const missing = data.filter((d) => !d.api).map((d) => d.name)
  if (missing.length) {
    return (
      <p className="site-note" role="note">
        API data is missing for {missing.join(', ')}. Run <code>pnpm docs:api</code>.
      </p>
    )
  }
  const all = data.map((d) => d.api!)
  const withProps = all.filter(hasOwnProps)
  const without = all.filter((c) => !hasOwnProps(c))
  const vars = all.flatMap((c) => c.cssVariables.map((v) => ({ ...v, component: c.name })))
  return (
    <>
      {withProps.length > 3 && (
        <ChipGroup aria-label="Parts" className="site-part-chips">
          {withProps.map((c) => (
            <AssistChip key={c.name} href={sectionHref(page.id, apiSectionId(c.name))}>
              {c.name}
            </AssistChip>
          ))}
        </ChipGroup>
      )}
      {withProps.map((c) => (
        <section key={c.name} className="site-api-part" aria-labelledby={apiSectionId(c.name)}>
          <SectionHeading level={3} id={apiSectionId(c.name)}>
            <code>{c.name}</code>
          </SectionHeading>
          <p className="site-api-summary">
            <Markdown text={c.summary} inline />
          </p>
          {c.forms && <Forms forms={c.forms} />}
          <TypeParameters component={c} />
          <PropsTable component={c} />
          <InheritsLine inherits={c.inherits} />
        </section>
      ))}
      {without.length > 0 && (
        <p className="site-api-plain">
          {without.map((c, i) => (
            <Fragment key={c.name}>
              {i > 0 && (i === without.length - 1 ? ' and ' : ', ')}
              <code>{c.name}</code>
            </Fragment>
          ))}
          : no props of their own. {without.length > 1 ? 'They accept' : 'It accepts'} the attributes of{' '}
          {without.length > 1 ? 'their element' : 'its element'} and <code>ref</code> (
          {without.map((c, i) => (
            <Fragment key={c.name}>
              {i > 0 && ', '}
              <code>{elementName(c.element)}</code>
            </Fragment>
          ))}
          ).
        </p>
      )}
      {vars.length > 0 && (
        <section aria-labelledby="css-variables">
          <SectionHeading level={3} id="css-variables">
            CSS variables
          </SectionHeading>
          <table className="site-props site-vars">
            <thead>
              <tr>
                <th scope="col">Variable</th>
                <th scope="col">Changes</th>
              </tr>
            </thead>
            <tbody>
              {vars.map((v) => (
                <tr key={`${v.component}${v.name}`}>
                  <th scope="row">
                    <code>{v.name}</code>
                    {withProps.length + without.length > 1 && <span className="site-required">{v.component}</span>}
                  </th>
                  <td data-label="Changes">
                    <Markdown text={v.description} inline />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  )
}
