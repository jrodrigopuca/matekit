import { useState } from 'react'
import { ICONS } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/icons/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/icons/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

// El nombre del componente sale del nombre del símbolo (more_vert → MoreVertIcon), no de
// `Component.name`, que el build minifica.
const componentName = (name: string) => name.replace(/(^|_)(\w)/g, (_, __, c: string) => c.toUpperCase()) + 'Icon'
const NAMES = ICONS.map((i) => i.name)
const NAME_LABELS = Object.fromEntries(ICONS.map((i) => [i.name, componentName(i.name)]))

function TryIt() {
  const [name, setName] = useState('star')
  const [size, setSize] = useState(24)
  const [filled, setFilled] = useState(false)
  const [label, setLabel] = useState(false)
  const icon = ICONS.find((i) => i.name === name)!
  const Glyph = icon.component
  const props = [size === 24 ? '' : ` size={${size}}`, filled ? ' filled' : '', label ? ' label="Starred"' : ''].join('')
  return (
    <>
      <Knobs>
        <EnumKnob label="Icon" value={name} options={NAMES} names={NAME_LABELS} onChange={setName} />
        <RangeKnob label="size" value={size} min={16} max={64} step={4} unit=" px" onChange={setSize} />
        <BoolKnob label={icon.fillable ? 'filled' : 'filled (no fill version)'} value={filled} onChange={setFilled} />
        <BoolKnob label="label" value={label} onChange={setLabel} />
      </Knobs>
      <TryItStage code={`<${componentName(name)}${props} />`}>
        <Glyph size={size} filled={filled} label={label ? 'Starred' : undefined} />
      </TryItStage>
    </>
  )
}

// Banco de pruebas: el catálogo completo para comparar trazos y relleno; un clic copia el JSX.
// El grado -25 del tema oscuro se ve cambiando el tema en la cabecera.
function TestBench() {
  const [size, setSize] = useState(24)
  const [filled, setFilled] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const groups = [...new Set(ICONS.map((i) => i.group))]
  const copy = async (component: string) => {
    try {
      await navigator.clipboard.writeText(`<${component} />`)
      setCopied(component)
    } catch {
      setCopied(null)
    }
  }
  return (
    <>
      <Knobs>
        <RangeKnob label="size" value={size} min={16} max={48} step={4} unit=" px" onChange={setSize} />
        <BoolKnob label="filled (where supported)" value={filled} onChange={setFilled} />
      </Knobs>
      <p className="site-caption" aria-live="polite">
        Click an icon to copy its JSX.{copied && ` Copied: <${copied} />`} Switch the theme to see the dark grade (-25).
      </p>
      {groups.map((group) => (
        <div key={group}>
          <h3>{group}</h3>
          <div className="pg-icons" style={{ marginTop: 8 }}>
            {ICONS.filter((i) => i.group === group).map(({ name, component: Glyph, fillable }) => (
              <button key={name} type="button" className="pg-icon-cell" onClick={() => void copy(componentName(name))}>
                <Glyph size={size} filled={fillable && filled} />
                <code>{name}</code>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

export const iconsDoc: ComponentDoc = {
  components: ['Icon'],
  summary: (
    <p>
      {ICONS.length} Material Symbols ship as components (<code>StarIcon</code>, <code>SearchIcon</code>…), and{' '}
      <code>Icon</code> gives size, color and accessibility to any SVG, so your own icons or another library’s behave the
      same.
    </p>
  ),
  specUrl: 'https://m3.material.io/styles/icons/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Icons inside matekit components: buttons, navigation destinations, list items, fields.',
      'An icon that carries meaning on its own, with label.',
      'Wrapping an SVG of yours so it takes the component’s size and color.',
    ],
    instead: [
      <><a href="#shapes">Shape</a> for an expressive background behind an icon.</>,
      <><a href="#badge">Badge</a> to mark something new on an icon.</>,
    ],
  },
  anatomy: {
    tree: { name: 'Icon', required: true, note: 'StarIcon, SearchIcon…', children: [{ name: '<svg>', required: true }] },
    note: (
      <p>
        Each included icon is an <code>Icon</code> with its paths. The size comes from <code>--mk-icon-size</code>, which
        components set (20 px in a small button, 40 in an XL one); outside them, 24 px. The color is the text color (
        <code>currentColor</code>).
      </p>
    ),
  },
  examples: [
    { id: 'size-and-fill', title: 'Size and fill', file: ex.SizeAndFill! },
    { id: 'meaningful', title: 'An icon with meaning', file: ex.Meaningful! },
    { id: 'your-own-svg', title: 'Your own SVG', file: ex.YourOwnSvg! },
    {
      id: 'your-own-filled',
      title: 'Your own icon with a filled version',
      file: ex.YourOwnFilled!,
      description: (
        <p>
          A destination’s icon fills while it is current. For an icon outside the set, write a small component that
          takes <code>filled</code> and picks its path, as the included ones do; <code>Icon</code> cannot draw the
          filled shape of an SVG it does not know.
        </p>
      ),
    },
    { id: 'catalog', title: 'Included icons', file: ex.Catalog!, stage: 'start' },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'Decorative by default', body: <>Without <code>label</code> the icon is <code>aria-hidden</code>: the usual case next to text or in a named control.</> },
      { title: 'With label', body: <><code>role="img"</code> and <code>aria-label</code>.</> },
      {
        title: 'Grade in dark theme',
        body: 'Each included icon carries two strokes and the CSS paints the lighter grade (-25) on dark color schemes, as Material asks, to compensate the visual bleed of a light stroke on a dark background. No JavaScript, and it follows a nested data-theme.',
      },
    ],
  },
  decisions: [
    {
      text: 'Icon is a universal atom; a bounded set of Material Symbols (Outlined, weight 400, 24 px optical size) is generated as components from a pinned commit, with the Apache 2.0 license next to them.',
      adrs: [6],
    },
    { text: <>A missing icon is added to <code>icons/icons.json</code> and regenerated, or used from another source inside <code>Icon</code>.</>, adrs: [6] },
  ],
  testBench: TestBench,
}

export function IconsPage() {
  return <ComponentPage doc={iconsDoc} />
}
