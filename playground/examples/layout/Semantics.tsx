import { Stack } from '@matekit/react'

// render swaps the <div> for an element with meaning: a list, a <nav>, a <fieldset>. The
// Stack's class and layout are added to it; its own props win.
export default function Semantics() {
  return (
    <Stack render={<ul style={{ margin: 0, padding: 0, listStyle: 'none' }} />} direction="row" gap={100} wrap>
      {['Beach', 'Family', 'Trips', 'Food'].map((tag) => (
        <li
          key={tag}
          style={{
            padding: '4px 12px',
            borderRadius: 8,
            background: 'var(--md-sys-color-secondary-container)',
            color: 'var(--md-sys-color-on-secondary-container)',
          }}
        >
          {tag}
        </li>
      ))}
    </Stack>
  )
}
