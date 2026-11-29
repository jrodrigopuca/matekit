import { ICONS } from '@matekit/react'

// ICONS lists the included icons, a small set of Material Symbols (Outlined), by group.
// The component is the symbol's name in PascalCase plus Icon: more_vert is MoreVertIcon.
const GROUPS = [...new Set(ICONS.map((i) => i.group))]
const componentName = (name: string) => name.replace(/(^|_)(\w)/g, (_, __, c: string) => c.toUpperCase()) + 'Icon'

export default function Catalog() {
  return (
    <div style={{ display: 'grid', gap: 24, inlineSize: '100%' }}>
      {GROUPS.map((group) => (
        <section key={group} aria-label={group}>
          <strong>{group}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 16, marginTop: 8 }}>
            {ICONS.filter((i) => i.group === group).map(({ name, component: Glyph }) => (
              <span key={name} style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
                <Glyph />
                <code style={{ overflowWrap: 'anywhere', textAlign: 'center' }}>{componentName(name)}</code>
              </span>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
