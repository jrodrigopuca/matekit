import { useState, type AnchorHTMLAttributes, type Ref } from 'react'
import { FocusRing, Interactive, Ripple, StateLayer, StarIcon, type InteractiveProps } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/interactive/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/interactive/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

// El control propio del banco y de Try it: su CSS (.pg-topic en playground.css) define forma,
// colores y el deshabilitado; los estados los resuelven los átomos con pseudo-clases.
function Topic({ className, children, ...props }: InteractiveProps) {
  return (
    <Interactive {...props} className={['pg-topic', className].filter(Boolean).join(' ')}>
      <StateLayer />
      <Ripple />
      <FocusRing />
      <StarIcon />
      {children}
    </Interactive>
  )
}

/** Imita el Link de un enrutador: navega "sin recargar" (acá, avisa) y reparte sus props en el <a>. */
function DemoLink({
  to,
  onNavigate,
  ref,
  ...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string; onNavigate: (to: string) => void; ref?: Ref<HTMLAnchorElement> | undefined }) {
  return (
    <a
      {...rest}
      ref={ref}
      href={to}
      onClick={(e) => {
        e.preventDefault()
        onNavigate(to)
      }}
    />
  )
}

type Form = 'button' | 'link' | 'render'
const FORM_NAMES: Record<Form, string> = { button: 'Button', link: 'Link (href)', render: 'render (router Link)' }

function TryIt() {
  const [form, setForm] = useState<Form>('button')
  const [disabled, setDisabled] = useState(false)
  const [log, setLog] = useState('Nothing yet.')
  const code =
    form === 'link'
      ? '<Topic href="/topics/material">Material 3</Topic>'
      : form === 'render'
        ? '<Topic render={<Link href="/topics/material" />}>Material 3</Topic>'
        : `<Topic${disabled ? ' disabled' : ''} onClick={…}>Material 3</Topic>`
  return (
    <>
      <Knobs>
        <EnumKnob label="Form" value={form} options={['button', 'link', 'render'] as const} names={FORM_NAMES} onChange={setForm} />
        {form === 'button' && <BoolKnob label="disabled" value={disabled} onChange={setDisabled} />}
      </Knobs>
      <TryItStage
        code={code}
        log={
          <p className="site-caption" aria-live="polite">
            {log}
          </p>
        }
      >
        {form === 'link' ? (
          <Topic href="#interactive/try-it">Material 3</Topic>
        ) : form === 'render' ? (
          <Topic render={<DemoLink to="/topics/material" onNavigate={(to) => setLog(`Navigated to ${to} without reloading.`)} />}>
            Material 3
          </Topic>
        ) : (
          <Topic disabled={disabled} onClick={() => setLog('Clicked the button.')}>
            Material 3
          </Topic>
        )}
      </TryItStage>
    </>
  )
}

// Banco de pruebas: los estados en las tres formas (normal y deshabilitado).
function TestBench() {
  const [log, setLog] = useState('—')
  return (
    <>
      <h3>States in the three forms</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)' }}>
        <span />
        {['Button', 'Link', 'render'].map((h) => (
          <span key={h} className="pg-col-head">{h}</span>
        ))}
        <span className="pg-row-head">Enabled</span>
        <span><Topic onClick={() => setLog('Button')}>Button</Topic></span>
        <span><Topic href="#interactive/test-bench">Link</Topic></span>
        <span>
          <Topic render={<DemoLink to="/topics" onNavigate={(to) => setLog(`Navigated to ${to}`)} />}>Router</Topic>
        </span>
        <span className="pg-row-head">Disabled</span>
        <span><Topic disabled>Button</Topic></span>
        <span className="site-caption">—</span>
        <span className="site-caption">—</span>
      </div>
      <p className="site-caption" aria-live="polite">
        Hover, press or Tab to each one: the layer, ripple and ring are the ones matekit’s components use. Last: {log}
      </p>
    </>
  )
}

export const interactiveDoc: ComponentDoc = {
  components: ['Interactive', 'StateLayer', 'Ripple', 'FocusRing'],
  summary: (
    <p>
      The building blocks of matekit’s controls, public so you can build your own that behave the same.{' '}
      <code>Interactive</code> renders a <code>&lt;button&gt;</code>, an <code>&lt;a href&gt;</code> or your router’s link;{' '}
      <code>StateLayer</code>, <code>Ripple</code> and <code>FocusRing</code> add the hover, press and keyboard focus feedback.
    </p>
  ),
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A clickable element of your own (a tag, a tile, a custom row) that should look and react like matekit’s controls.',
      'The atoms on an element that already exists, to get the Material states without Interactive.',
    ],
    instead: [
      <><a href="#button">Button</a>, <a href="#icon-button">IconButton</a> or a <a href="#chips">chip</a> when one of them fits: they already handle their sizes, colors and accessibility.</>,
      <><a href="#card">CardPrimaryAction</a> to make a whole card clickable.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'Interactive',
      required: true,
      note: '<button>, <a> or render',
      children: [{ name: 'StateLayer', note: 'direct child' }, { name: 'Ripple', note: 'direct child' }, { name: 'FocusRing', note: 'direct child' }, { name: 'content' }],
    },
    note: (
      <>
        <p>
          The atoms go as <strong>direct children</strong> of the element that receives the pointer and focus, and react to
          its pseudo-classes (<code>:hover</code>, <code>:focus-visible</code>, <code>:active</code>, <code>:disabled</code>);
          they inherit its border radius. <code>Interactive</code> adds no styles and no atoms: your CSS sets shape, color and{' '}
          <code>outline: none</code>, or the browser draws its own ring next to <code>FocusRing</code>.
        </p>
        <p>
          When focus or the pointer is on another element (a hidden <code>&lt;input&gt;</code>), drive them with{' '}
          <code>--mk-state-layer-opacity</code> and <code>--mk-focus-ring-visible</code>, as Checkbox does.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'as-a-link', title: 'As a link', file: ex.AsLink! },
    { id: 'with-a-router', title: 'With a router', file: ex.WithRouter! },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'The element decides the role', body: <>A real <code>&lt;button type="button"&gt;</code> (it does not submit forms unless you pass <code>type="submit"</code>) or a real <code>&lt;a href&gt;</code>, announced and operated as such.</> },
      { title: 'Disabled', body: <>Only the button form takes <code>disabled</code>. A link is not disabled: ARIA in HTML says to remove its <code>href</code>. That is the control’s decision, not Interactive’s.</> },
      { title: 'Focus ring', body: 'FocusRing shows on keyboard focus only (:focus-visible), not on click: 3 px in secondary, 2 px away from the element.' },
      { title: 'Ripple', body: 'Only on a pointer press; with the keyboard the state layer is enough. With reduced motion it does not grow: it appears in full and fades.' },
      {
        title: 'The render contract',
        body: (
          <>
            <code>render</code> takes an element (<code>render={'{<Link href="/" />}'}</code>), not a component; it is
            cloned, its own props win (also its <code>ref</code>) and its children are replaced. It must pass{' '}
            <code>className</code>, <code>aria-*</code>, <code>ref</code> and the children on to its <code>&lt;a&gt;</code>, as
            the Next.js and React Router links do. <code>href</code> and <code>render</code> don’t go together.
          </>
        ),
      },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'Links and routers through a real <a href> or the render element, with a contract shared by every control.', adrs: [10] },
    { text: 'Interactive is public, so apps build their own controls on the same base.', adrs: [20] },
    { text: <>State layer and focus ring are CSS only (universal); <code>Ripple</code> listens to its parent’s pointer events, so it is a client component.</>, adrs: [3] },
  ],
  testBench: TestBench,
}

export function InteractivePage() {
  return <ComponentPage doc={interactiveDoc} />
}
