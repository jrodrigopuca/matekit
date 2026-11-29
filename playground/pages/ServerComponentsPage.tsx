import { adr, API, type ApiComponent } from '../site/api.ts'
import { CodeLine } from '../site/CodeBlock.tsx'
import { GuidePage } from '../site/GuidePage.tsx'
import { Section } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'
import { pageOfComponent } from '../registry.tsx'

export const serverComponentsToc: TocEntry[] = [
  { id: 'universal-or-client', title: 'Universal or Client', level: 2 },
  { id: 'composition', title: 'Client parents, server children', level: 2 },
  { id: 'which-is-which', title: 'Which component is which', level: 2 },
  { id: 'routers', title: 'Links and routers', level: 2 },
  { id: 'rendering-on-the-server', title: 'Rendering on the server', level: 2 },
]

// La tabla sale de api.json (`client`: si el módulo empieza con 'use client'), no de una lista a mano.
const LAYERS = ['atom', 'molecule', 'organism'] as const
const LAYER_NAMES = { atom: 'Atoms', molecule: 'Molecules', organism: 'Organisms' } as const
const ALL = Object.values(API.components)
const of = (client: boolean, layer: ApiComponent['layer']) => ALL.filter((c) => c.client === client && c.layer === layer)
const COUNT = { universal: ALL.filter((c) => !c.client).length, client: ALL.filter((c) => c.client).length }

function Adr({ n }: { n: number }) {
  const a = adr(n)
  return (
    <a className="site-adr" href={a.href} title={a.title}>
      {a.label}
    </a>
  )
}

function Names({ list }: { list: ApiComponent[] }) {
  if (!list.length) return <>—</>
  return (
    <>
      {list.map((c, i) => {
        const page = pageOfComponent(c.name)
        return (
          <span key={c.name}>
            {i > 0 && ', '}
            {page ? (
              <a href={`#${page}`}>
                <code>{c.name}</code>
              </a>
            ) : (
              <code>{c.name}</code>
            )}
          </span>
        )
      })}
    </>
  )
}

export function ServerComponentsPage() {
  return (
    <GuidePage
      summary={
        <p>
          matekit works the same in React Server Components (the Next.js App Router) and in a client-only app (React with
          Vite). Components without state or events have no <code>'use client'</code> and render on the server; the
          interactive ones start with it. Each component page says which, with a <strong>Universal</strong> or{' '}
          <strong>Client</strong> badge.
        </p>
      }
      toc={serverComponentsToc}
    >
      <Section id="universal-or-client" title="Universal or Client">
        <div className="site-prose">
          <p>
            <strong>Universal</strong> modules use no state, effects, React context or event handlers, and have no{' '}
            <code>'use client'</code>. Imported from a Server Component they render on the server and send no JavaScript;
            imported from a client component they run there. Their states (hover, focus, pressed, the window size) are
            resolved with CSS.
          </p>
          <p>
            <strong>Client</strong> modules need one of those, so their first line is <code>'use client'</code>. You can still
            import them from a Server Component: the directive makes them the boundary. Hooks such as{' '}
            <code>useSnackbar</code>, <code>useRadioGroup</code> and <code>useButtonGroup</code> are only callable from a
            client component of yours <Adr n={3} />.
          </p>
        </div>
      </Section>

      <Section id="composition" title="Client parents, server children">
        <div className="site-prose">
          <p>
            Components are built from parts (<Adr n={2} />), and the parts without interaction stay universal even inside a
            client parent: what you pass as children can be rendered by the server. A <code>Dialog</code> is client, but{' '}
            <code>DialogContent</code> and <code>DialogActions</code> are universal, and so can be your content inside them.{' '}
            <code>SnackbarHost</code> takes the whole app as children, Server Components included.
          </p>
        </div>
        <CodeLine
          code={
            "// app/page.tsx: a Server Component\nimport { Card, CardContent, CardHeader, CardHeadline } from '@matekit/react'\n\nexport default async function Page() {\n  const order = await getOrder()\n  return (\n    <Card>\n      <CardHeader><CardHeadline>Order {order.id}</CardHeadline></CardHeader>\n      <CardContent>{order.summary}</CardContent>\n    </Card>\n  )\n}"
          }
          label="Copy: Server Component page"
        />
      </Section>

      <Section id="which-is-which" title="Which component is which">
        <div className="site-prose">
          <p>
            {COUNT.universal} universal and {COUNT.client} client exports, read from each module’s first line when the API
            data is generated, so this table always matches the code.
          </p>
        </div>
        <table className="site-props">
          <thead>
            <tr>
              <th scope="col">Layer</th>
              <th scope="col">Universal</th>
              <th scope="col">Client</th>
            </tr>
          </thead>
          <tbody>
            {LAYERS.map((layer) => (
              <tr key={layer}>
                <th scope="row">{LAYER_NAMES[layer]}</th>
                <td data-label="Universal">
                  <Names list={of(false, layer)} />
                </td>
                <td data-label="Client">
                  <Names list={of(true, layer)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="site-caption">Icons (StarIcon, SearchIcon…) are universal too.</p>
      </Section>

      <Section id="routers" title="Links and routers">
        <div className="site-prose">
          <p>
            Navigation needs no client code either. Destinations, buttons and list actions with <code>href</code> render a
            real <code>&lt;a&gt;</code>; to navigate without reloading, pass your router’s link as an element in{' '}
            <code>render</code>, and the current destination is the <code>current</code> prop (or the{' '}
            <code>aria-current</code> your router’s link sets), so the component does not read the URL <Adr n={10} />. It works
            with the <a href="https://nextjs.org/docs/app/api-reference/components/link">Next.js Link</a> and the{' '}
            <a href="https://reactrouter.com/api/components/Link">React Router Link</a>; see{' '}
            <a href="#interactive">Interactive</a> for the contract the element must follow.
          </p>
        </div>
        <CodeLine
          code={"import Link from 'next/link'\n\n<NavigationBarItem render={<Link href=\"/inbox\" />} current>\n  <NavigationBarItemIcon><HomeIcon filled /></NavigationBarItemIcon>\n  <NavigationBarItemLabel>Inbox</NavigationBarItemLabel>\n</NavigationBarItem>"}
          label="Copy: Next.js link"
        />
      </Section>

      <Section id="rendering-on-the-server" title="Rendering on the server">
        <dl className="site-notes">
          <div>
            <dt>Adaptive layouts</dt>
            <dd>
              <a href="#navigation-suite">NavigationSuite</a> chooses bar or rail with media queries, and{' '}
              <a href="#pane-scaffold">PaneScaffold</a> chooses one or two panes with container queries: no JavaScript, so the
              server HTML is already the right one and nothing jumps on hydration <Adr n={29} /> <Adr n={30} />.
            </dd>
          </div>
          <div>
            <dt>Select</dt>
            <dd>
              The field computes the chosen option’s text during render, so the server HTML already shows it when the option
              is a <code>SelectOption</code> written inside <code>SelectContent</code> (or a <code>SelectGroup</code>) with
              plain-text children or <code>textValue</code>. Otherwise the field is empty until hydration, and{' '}
              <code>MK_OPTION_TEXT_UNRESOLVED</code> warns in development.
            </dd>
          </div>
          <div>
            <dt>Snackbar queue</dt>
            <dd>
              Create a queue of your own inside React (<code>useState(createSnackbarQueue)</code>) or per request, never at
              module level: on the server it would be shared between requests.
            </dd>
          </div>
          <div>
            <dt>Fonts</dt>
            <dd>
              Roboto Flex loads with <code>font-display: swap</code> and a local fallback resized to its metrics, so text
              rendered on the server keeps its layout when the font arrives (in Safari the baseline may move slightly){' '}
              <Adr n={38} />.
            </dd>
          </div>
          <div>
            <dt>Packaging</dt>
            <dd>
              The <code>'use client'</code> directives only work if the build keeps one file per module; the package is not
              published yet, and that is a requirement of how it will be built <Adr n={3} />.
            </dd>
          </div>
        </dl>
      </Section>
    </GuidePage>
  )
}
