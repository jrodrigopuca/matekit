import { Shape, SHAPES } from '@matekit/react'

// SHAPES lists the 35 shapes in the kit's order, with the name the `shape` prop takes.
export default function AllShapes() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 16, inlineSize: '100%' }}>
      {SHAPES.map((s) => (
        <figure key={s.name} style={{ display: 'grid', justifyItems: 'center', gap: 8, margin: 0 }}>
          <Shape shape={s.name} style={{ width: 56, height: 56, background: 'var(--md-sys-color-primary)' }} />
          <figcaption style={{ textAlign: 'center', overflowWrap: 'anywhere' }}>
            <code>{s.name}</code>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
