import { Card, CardContent, CardHeader, CardHeadline, CardPrimaryAction } from '@matekit/react'
import { GuidePage } from '../site/GuidePage.tsx'
import { CodeLine } from '../site/CodeBlock.tsx'
import { Section } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'

export const introductionToc: TocEntry[] = [
  { id: 'get-started', title: 'Get started', level: 2 },
  { id: 'concepts', title: 'Concepts', level: 2 },
  { id: 'browse', title: 'Browse the components', level: 2 },
]

const STEPS = [
  {
    title: 'Install',
    body: (
      <p>
        Not on npm yet. Once published it will be <code>pnpm add @matekit/react</code>, with React 19 as a peer
        dependency. Until then, work from the repository.
      </p>
    ),
    code: 'pnpm add @matekit/react',
  },
  {
    title: 'Import the styles once',
    body: (
      <p>
        One stylesheet holds the tokens and every component (plain CSS in <code>@layer matekit.*</code>, so your styles win
        without fighting specificity). In the repository it is <code>src/styles.css</code>; the published path is not
        decided yet.
      </p>
    ),
    code: "import '<path-to-matekit>/src/styles.css' // published path not decided",
  },
  {
    title: 'Use a component',
    body: <p>Components are named exports. Simple cases stay short; icons go in as children.</p>,
    code: "import { Button, AddIcon } from '@matekit/react'\n\n<Button><AddIcon />Create</Button>",
  },
  {
    title: 'Pick a theme',
    body: (
      <p>
        Light and dark follow the system. Fix one, or choose a palette and a contrast level, with attributes on any element
        (usually <code>&lt;html&gt;</code>); everything inside follows. Try them in <strong>Appearance</strong>, in the top bar.
      </p>
    ),
    code: '<html data-theme="dark" data-palette="baseline" data-contrast="medium">',
  },
]

const CONCEPTS = [
  {
    title: 'Universal or Client',
    body: "Components without state or effects render in a Server Component; the interactive ones start with 'use client'. Each page says which.",
  },
  {
    title: 'Composition by parts',
    body: 'A component with several pieces is written with flat-named parts (SelectLabel, DialogHeadline) instead of content props, so each part takes its own attributes.',
  },
  {
    title: 'Default strings',
    body: 'Every text a component writes on its own is in English and has a prop to change it. One MatekitStrings object translates them all.',
    href: '#localization',
  },
  {
    title: 'Diagnostics',
    body: 'Misuse is reported with a stable code and a fix: warnings in development, errors always. Each page lists the codes its component can emit.',
  },
]

const GROUPS = [
  { title: 'Actions', href: '#button', body: 'Button, IconButton, FAB, Menu, Toolbar…' },
  { title: 'Inputs', href: '#select', body: 'TextField, Select, Checkbox, Switch, Slider, Chips…' },
  { title: 'Navigation', href: '#navigation-suite', body: 'NavigationSuite, NavigationBar, Tabs, TopAppBar, Search…' },
  { title: 'Containment', href: '#dialog', body: 'Card, List, Dialog, Sheets, PaneScaffold…' },
  { title: 'Feedback', href: '#snackbar', body: 'Snackbar, Tooltip, progress and loading indicators.' },
  { title: 'Foundations', href: '#tokens', body: 'Tokens, layout with Stack and Group, shapes and icons.' },
]

export function IntroductionPage() {
  return (
    <GuidePage
      summary={
        <>
          <p>
            <strong>matekit</strong> is a React 19 component library on Material 3 Expressive: native elements first,
            keyboard and screen reader support from the WAI-ARIA patterns, and plain CSS themed with design tokens.
          </p>
          <p className="site-note" role="note">
            Draft: not on npm yet. The API is settling and the packaging (entry points, stylesheet path) is not decided, so
            the install steps below are provisional.
          </p>
        </>
      }
      toc={introductionToc}
    >
      <Section id="get-started" title="Get started">
        <ol className="site-steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              {s.body}
              <CodeLine code={s.code} label={`Copy: ${s.title}`} />
            </li>
          ))}
        </ol>
      </Section>
      <Section id="concepts" title="Concepts">
        <div className="site-cards">
          {CONCEPTS.map((c) => (
            <Card key={c.title} variant="outlined">
              <CardHeader>
                <CardHeadline>{c.href ? <CardPrimaryAction href={c.href}>{c.title}</CardPrimaryAction> : c.title}</CardHeadline>
              </CardHeader>
              <CardContent>
                <p>{c.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>
      <Section id="browse" title="Browse the components">
        <div className="site-cards">
          {GROUPS.map((g) => (
            <Card key={g.title} variant="filled">
              <CardHeader>
                <CardHeadline>
                  <CardPrimaryAction href={g.href}>{g.title}</CardPrimaryAction>
                </CardHeadline>
              </CardHeader>
              <CardContent>
                <p>{g.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>
    </GuidePage>
  )
}
