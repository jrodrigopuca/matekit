import { Card, CardContent, CardHeader, CardHeadline, CardPrimaryAction } from '@matekit/react'
import { GuidePage } from '../site/GuidePage.tsx'
import { CodeLine } from '../site/CodeBlock.tsx'
import { Section } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'

export const introductionToc: TocEntry[] = [
  { id: 'get-started', title: 'Get started', level: 2 },
  { id: 'typography', title: 'Typography', level: 2 },
  { id: 'typography-swap', title: 'Use another family', level: 3 },
  { id: 'concepts', title: 'Concepts', level: 2 },
  { id: 'browse', title: 'Browse the components', level: 2 },
]

const STEPS = [
  {
    title: 'Install',
    body: (
      <p>
        From npm, with React 19 (<code>react</code> and <code>react-dom</code>) as a peer dependency, on Node.js 26 or
        later (the package declares <code>engines</code>; the date picker uses <code>Temporal</code>). Any package
        manager works: <code>npm install @matekit/react</code> too.
      </p>
    ),
    code: 'pnpm add @matekit/react',
  },
  {
    title: 'Import the styles once',
    body: (
      <p>
        One stylesheet holds the tokens, every component and the font (plain CSS in <code>@layer matekit.*</code>, so your
        styles win without fighting specificity). Import it once, at the root of your app; any bundler that handles CSS
        imports picks up the font files next to it.
      </p>
    ),
    code: "import '@matekit/react/styles.css'",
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
    title: 'Forms and events',
    body: 'Fields submit with name and show the browser’s validation in place. A native control (TextFieldInput, Checkbox, Switch) takes onChange; a component that builds its value (Select, RadioGroup, DateInput) calls onValueChange(value, event).',
    href: '#forms',
  },
  {
    title: 'Diagnostics',
    body: 'Misuse is reported with a stable code and a fix: warnings in development, errors always. Each page lists the codes its component can emit.',
  },
  {
    title: 'Hiding a component',
    body: 'Render it conditionally, as usual in React. The native hidden attribute also works on every component, to keep it mounted (its state and scroll) or to hide it with CSS alone (the same server HTML). hidden="until-found" is left to the browser, for find-in-page (TabPanel findable uses it).',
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
          <p>
            See it in a real app: <a href="https://jrodrigopuca.github.io/mk-mail/">mk-mail</a>, an email, chat and reading
            app (a web port of Compose's Reply sample) built with Next.js and this package from npm.{' '}
            <a href="https://github.com/jrodrigopuca/mk-mail">Source on GitHub</a>.
          </p>
          <p className="site-note" role="note">
            On npm as <a href="https://www.npmjs.com/package/@matekit/react">@matekit/react</a>, version {__MK_VERSION__}.
            While in 0.x, a minor version may include breaking changes; each one is listed in the{' '}
            <a href="https://github.com/jrodrigopuca/matekit/blob/main/CHANGELOG.md">changelog</a>.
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
      <Section id="typography" title="Typography">
        <p>
          matekit uses <strong>Roboto Flex</strong>, the variable family that Material 3's own tokens name for variable
          type. One file covers every weight (100 to 1000), the optical size (<code>opsz</code>, applied automatically:
          display text gets tighter letterforms, small labels more open ones) and the grade axis (<code>GRAD</code>).
        </p>
        <p>
          The font ships <strong>inside the package</strong> and <code>styles.css</code> loads it: no request to a third
          party, so no visitor IP sent to a font CDN. It is split by script (Latin, Latin Extended, Cyrillic, Cyrillic
          Extended, Greek, Vietnamese); the browser downloads only the parts a page uses, about 120 KB for English text.
          While it loads, text is drawn with a local fallback (Arial or Liberation Sans) resized to Roboto Flex's
          metrics, so the layout does not shift when the font arrives (in Safari the width matches; the baseline may move
          slightly). The font is licensed under the SIL Open Font License 1.1, next to the files.
        </p>
        <p>
          The components bring their own type styles. For the text around them, such as a page title or a paragraph, use{' '}
          <a href="#text">Text</a>: it applies a style of the type scale and can step large titles down in a narrow space.
        </p>
        <h3 id="typography-swap">Use another family</h3>
        <p>
          Set the two typeface tokens; every type style follows. The browser never downloads Roboto Flex if no text uses
          it, but your build still copies its files: import <code>styles-no-fonts.css</code> instead of{' '}
          <code>styles.css</code> to leave them out, and load your font yourself (ideally self-hosted too).
        </p>
        <CodeLine
          code={":root {\n  --md-ref-typeface-brand: 'My Brand', system-ui, sans-serif; /* display, headline, title-large */\n  --md-ref-typeface-plain: 'My Text', system-ui, sans-serif;  /* everything else */\n}"}
          label="Copy: typeface tokens"
        />
        <p>
          <strong>Google Sans Flex</strong> is a common choice for a Material look. It is open (OFL 1.1) but weigh it
          first: it has no Cyrillic or Greek (those characters fall back mid-line), it is heavier (about 50 KB per script
          with weight only, 135 KB with optical size), its published version has no grade axis, and the name is a Google
          trademark that must not suggest Google endorses your product.
        </p>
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
