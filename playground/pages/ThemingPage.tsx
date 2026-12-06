import palettes from '../../tokens/palettes.json' with { type: 'json' }
import { adr, API } from '../site/api.ts'
import { CodeLine } from '../site/CodeBlock.tsx'
import { Example, exampleFiles } from '../site/Example.tsx'
import { GuidePage } from '../site/GuidePage.tsx'
import { Section, SectionHeading } from '../site/Section.tsx'
import type { TocEntry } from '../site/Toc.tsx'
import { pageOfComponent } from '../registry.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/theming/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/theming/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

export const themingToc: TocEntry[] = [
  { id: 'attributes', title: 'Theme attributes', level: 2 },
  { id: 'dark-theme', title: 'Light and dark', level: 2 },
  { id: 'palettes', title: 'Palettes', level: 2 },
  { id: 'contrast', title: 'Contrast levels', level: 2 },
  { id: 'motion', title: 'Motion scheme', level: 2 },
  { id: 'saved-theme', title: 'Restore a saved theme before the first paint', level: 2 },
  { id: 'overrides', title: 'Override tokens and variables', level: 2 },
  { id: 'component-variables', title: 'Component variables', level: 3 },
  { id: 'typeface', title: 'Typeface', level: 2 },
  { id: 'layers', title: 'Layers: why your styles win', level: 2 },
]

const PALETTES = Object.entries(palettes.palettes)

// La receta del tema guardado (M22): el layout raíz de Next.js con el script en línea del <head>.
const SAVED_THEME_LAYOUT = `// app/layout.tsx
const THEME_SCRIPT = \`(function () {
  try {
    var s = JSON.parse(localStorage.getItem('my-app:appearance') || '{}')
    var html = document.documentElement
    if (s.theme === 'light' || s.theme === 'dark') html.setAttribute('data-theme', s.theme)
    if (s.contrast === 'standard' || s.contrast === 'medium' || s.contrast === 'high') html.setAttribute('data-contrast', s.contrast)
    if (s.palette === 'blue' || s.palette === 'green' || s.palette === 'orange') html.setAttribute('data-palette', s.palette)
  } catch (e) {}
})()\`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script changes <html>'s attributes before hydration, on purpose.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}`
// Las variables --mk-* públicas, leídas de los datos de API (el JSDoc de cada componente).
const VARIABLES = Object.values(API.components).flatMap((c) => c.cssVariables.map((v) => ({ name: v.name, component: c.name })))

function Adr({ n }: { n: number }) {
  const a = adr(n)
  return (
    <a className="site-adr" href={a.href} title={a.title}>
      {a.label}
    </a>
  )
}

export function ThemingPage() {
  return (
    <GuidePage
      summary={
        <p>
          matekit is themed with CSS only: attributes pick the theme, palette, contrast and motion on any element, and the
          design tokens are custom properties you can override. Nothing runs in the browser, so it works the same from a
          Server Component.
        </p>
      }
      toc={themingToc}
    >
      <Section id="attributes" title="Theme attributes">
        <div className="site-prose">
          <p>
            Four attributes, on <code>&lt;html&gt;</code> or on any container; everything inside follows, and they nest.
            Without them, the theme follows the system, the palette is the kit’s baseline, the contrast follows{' '}
            <code>prefers-contrast</code> and motion is expressive. Try them in <strong>Appearance</strong>, in the top bar.
          </p>
        </div>
        <table className="site-props">
          <thead>
            <tr>
              <th scope="col">Attribute</th>
              <th scope="col">Values</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row"><code>data-theme</code></th>
              <td data-label="Values"><code>light</code>, <code>dark</code> (none: the system’s)</td>
            </tr>
            <tr>
              <th scope="row"><code>data-palette</code></th>
              <td data-label="Values">
                <code>baseline</code>, {PALETTES.map(([id], i) => <span key={id}>{i > 0 && ', '}<code>{id}</code></span>)} (with their stylesheet)
              </td>
            </tr>
            <tr>
              <th scope="row"><code>data-contrast</code></th>
              <td data-label="Values"><code>standard</code>, <code>medium</code>, <code>high</code></td>
            </tr>
            <tr>
              <th scope="row"><code>data-motion</code></th>
              <td data-label="Values"><code>expressive</code>, <code>standard</code></td>
            </tr>
          </tbody>
        </table>
        <Example file={ex.NestedThemes!} stage="start" />
      </Section>

      <Section id="dark-theme" title="Light and dark">
        <div className="site-prose">
          <p>
            Each color role is written once as <code>light-dark(light, dark)</code>. The browser picks by the element’s{' '}
            <code>color-scheme</code>, which is inherited: <code>:root</code> has <code>light dark</code> (follows the system)
            and <code>data-theme</code> fixes it. A nested <code>data-theme</code> works even when the roles come from an
            ancestor. Icons switch to the lighter grade on dark schemes on their own (<a href="#icons">Icons</a>).
          </p>
        </div>
        <CodeLine code={'<section data-theme="dark">…</section>'} label="Copy: dark section" />
      </Section>

      <Section id="palettes" title="Palettes">
        <div className="site-prose">
          <p>
            Besides the kit’s baseline (violet), matekit ships optional palettes, generated at build time with Material’s{' '}
            <code>material-color-utilities</code> from one seed color, in the three contrast levels. Each one is a stylesheet
            to import apart (they are not in <code>styles.css</code>), and <code>data-palette</code> turns it on;{' '}
            <code>data-palette="baseline"</code> goes back to the kit’s colors.
          </p>
        </div>
        <table className="site-props">
          <thead>
            <tr>
              <th scope="col">Palette</th>
              <th scope="col">Seed</th>
              <th scope="col">Variant</th>
              <th scope="col">Stylesheet</th>
            </tr>
          </thead>
          <tbody>
            {PALETTES.map(([id, p]) => (
              <tr key={id}>
                <th scope="row">
                  <span className="site-swatch">
                    <span className="site-swatch-color" data-palette={id} style={{ background: 'var(--md-sys-color-primary)' }} />
                    <code>{id}</code>
                  </span>
                </th>
                <td data-label="Seed"><code>{p.seed}</code></td>
                <td data-label="Variant">{p.variant}</td>
                <td data-label="Stylesheet"><code>@matekit/react/palettes/{id}.css</code></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="site-prose">
          <p>
            <code>@matekit/react/palettes/index.css</code> has all of them. A palette of your own (a brand color) will come
            from a separate package, <code>@matekit/theme</code>, that writes the same CSS from a seed <Adr n={9} />; until it
            is published, add the seed to <code>tokens/palettes.json</code> in the repository and run{' '}
            <code>pnpm tokens</code>. Picking a color at run time is not supported: everything is computed at build time.
          </p>
        </div>
      </Section>

      <Section id="contrast" title="Contrast levels">
        <div className="site-prose">
          <p>
            <code>data-contrast="medium"</code> or <code>"high"</code> raises the contrast of every role; where no element sets
            it, <code>prefers-contrast: more</code> picks the high level. For the baseline, the medium and high values are
            Material’s official ones. Set <code>data-palette</code> and <code>data-contrast</code> on the same element (or on{' '}
            <code>&lt;html&gt;</code>): two different levels above one palette are resolved by order, not by nearness.
          </p>
          <p>
            In your own CSS, combine only pairs whose contrast is guaranteed in every level: <code>on-X</code> over{' '}
            <code>X</code>, and content colors over the surfaces. For text, use <code>on-surface</code>,{' '}
            <code>on-surface-variant</code> or <code>primary</code> (4.5:1). <code>outline</code> only guarantees 3:1: use it
            for borders, icons and large text (24 px, or 18.66 px bold), not for body text. Another pair, such as{' '}
            <code>tertiary</code> over <code>tertiary-container</code>, can pass at standard and fail at medium or high.
          </p>
          <p>
            Every scheme also sets <code>--mk-contrast-level</code> (<code>standard</code>, <code>medium</code> or{' '}
            <code>high</code>), resolved with the same attributes and media query as the colors. Read it, don’t set it: when a
            pair of your own needs other roles at a higher level, use a style query, as the tonal toggle button does{' '}
            <Adr n={31} />.
          </p>
        </div>
        <CodeLine
          code={'@container style(--mk-contrast-level: high) {\n  .my-chip { background: var(--md-sys-color-surface-container-highest); }\n}'}
          label="Copy: style query on the contrast level"
        />
      </Section>

      <Section id="motion" title="Motion scheme">
        <div className="site-prose">
          <p>
            Components move with springs, as tokens (<a href="#tokens/motion">Motion</a>). The expressive scheme is the
            default (it overshoots a little); <code>data-motion="standard"</code> switches to the calmer one. With{' '}
            <code>prefers-reduced-motion: reduce</code>, the spatial springs (movement, shape) take 0 ms and the effects ones
            (color, opacity) stay, whatever the scheme.
          </p>
        </div>
      </Section>

      <Section id="saved-theme" title="Restore a saved theme before the first paint">
        <div className="site-prose">
          <p>
            When your app lets people choose the theme, palette or contrast and stores the choice, apply it before the page
            paints. Setting the attributes in an effect is too late: the browser paints the system theme first and then
            switches (a flash of the wrong theme). With HTML from the server or a static export, put a small inline script
            in <code>&lt;head&gt;</code>: it runs before the <code>&lt;body&gt;</code> is parsed, so the first paint already has
            the stored theme.
          </p>
          <ul>
            <li>
              It is your script, with your storage key and your values: matekit only reads the attributes. Validate what you
              read (an old or edited value must not reach the attribute) and catch errors (storage can be blocked).
            </li>
            <li>
              “System” is no attribute at all: without <code>data-theme</code> and <code>data-contrast</code>, the CSS follows{' '}
              <code>prefers-color-scheme</code> and <code>prefers-contrast</code> by itself.
            </li>
            <li>
              React would warn that the attributes of <code>&lt;html&gt;</code> differ from the server’s:{' '}
              <code>suppressHydrationWarning</code> on <code>&lt;html&gt;</code> silences only that element’s own attributes,
              not its children.
            </li>
            <li>
              A settings form that shows the stored values reads them after hydration (for example with{' '}
              <code>useSyncExternalStore</code>, whose server snapshot is the defaults), and sets the attributes again when
              they change.
            </li>
            <li>
              With a Content Security Policy, give the script a nonce or allow its hash. If a server renders every request,
              a cookie lets it write the attributes in the HTML instead, with no script.
            </li>
          </ul>
        </div>
        <CodeLine code={SAVED_THEME_LAYOUT} label="Copy: Next.js root layout with the theme script" />
        <div className="site-prose">
          <p>
            Without React on the server (a Vite single-page app), the same script goes inline in the{' '}
            <code>&lt;head&gt;</code> of <code>index.html</code>, before the module script. This site does that.
          </p>
        </div>
      </Section>

      <Section id="overrides" title="Override tokens and variables">
        <div className="site-prose">
          <p>
            Tokens are custom properties (<code>--md-sys-color-*</code>, <code>--md-sys-shape-corner-*</code>,{' '}
            <code>--md-sys-typescale-*</code>…, listed in <a href="#tokens">Tokens</a>): set them on any element and the
            components inside use them. Colors you choose by hand lose the contrast guarantee of the generated palettes, so
            prefer a palette and keep each <code>on-X</code> with its <code>X</code>.
          </p>
        </div>
        <Example file={ex.Overrides!} />
        <SectionHeading level={3} id="component-variables">
          Component variables
        </SectionHeading>
        <div className="site-prose">
          <p>
            Some components expose <code>--mk-*</code> variables for what tokens do not cover (a width, an offset, a selected
            color). They are public API, read from each component’s documentation:
          </p>
        </div>
        <table className="site-props">
          <thead>
            <tr>
              <th scope="col">Variable</th>
              <th scope="col">Component</th>
            </tr>
          </thead>
          <tbody>
            {VARIABLES.map((v) => {
              const page = pageOfComponent(v.component)
              return (
                <tr key={v.name}>
                  <th scope="row"><code>{v.name}</code></th>
                  <td data-label="Component">{page ? <a href={`#${page}/css-variables`}>{v.component}</a> : v.component}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Section>

      <Section id="typeface" title="Typeface">
        <div className="site-prose">
          <p>
            Two tokens hold the families: <code>--md-ref-typeface-brand</code> (display, headline and title large) and{' '}
            <code>--md-ref-typeface-plain</code> (everything else). Both are Roboto Flex, self-hosted in the package and loaded
            by <code>styles.css</code> (<a href="#introduction/typography">Typography</a>). Set them to use another family:
          </p>
        </div>
        <CodeLine
          code={":root {\n  --md-ref-typeface-brand: 'My Brand', system-ui, sans-serif;\n  --md-ref-typeface-plain: 'My Text', system-ui, sans-serif;\n}"}
          label="Copy: typeface tokens"
        />
        <div className="site-prose">
          <p>
            The browser never downloads Roboto Flex if no text uses it, but your build still copies its files: import{' '}
            <code>styles-no-fonts.css</code> instead of <code>styles.css</code> to leave them out, and load your font yourself{' '}
            <Adr n={38} />.
          </p>
        </div>
      </Section>

      <Section id="layers" title="Layers: why your styles win">
        <div className="site-prose">
          <p>
            All of matekit’s CSS lives in cascade layers, in this order: <code>matekit.tokens</code>,{' '}
            <code>matekit.palettes</code>, <code>matekit.atoms</code>, <code>matekit.components</code> and{' '}
            <code>matekit.hidden</code> (one rule: the native <code>hidden</code> attribute wins over a component's{' '}
            <code>display</code> <Adr n={50} />). A style of yours outside any <code>@layer</code> always wins over a layered
            one, whatever its specificity, so overriding needs no <code>!important</code> and no long selectors <Adr n={5} />.
          </p>
          <p>
            Classes are prefixed <code>mk-</code> and variables <code>--mk-</code>; both are public API. If your app uses
            layers too, declare yours after matekit’s.
          </p>
        </div>
        <CodeLine code={'.mk-card {\n  border-radius: 8px; /* unlayered: wins over matekit.components */\n}'} label="Copy: override a class" />
        <CodeLine code={'@layer matekit.tokens, matekit.palettes, matekit.atoms, matekit.components, matekit.hidden, app;'} label="Copy: layer order" />
      </Section>
    </GuidePage>
  )
}
