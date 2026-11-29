import { Group } from '@matekit/react'

// Connected blocks: 2 px apart, large outer corners (16) and small inner ones (4). Children
// without a radius of their own, like these <li>, get it from their position.
const SETTINGS = ['Wi-Fi', 'Bluetooth', 'Display', 'Sound']

export default function GroupList() {
  return (
    <Group
      orientation="vertical"
      render={<ul aria-label="Settings" style={{ margin: 0, padding: 0, listStyle: 'none', inlineSize: 'min(100%, 320px)' }} />}
    >
      {SETTINGS.map((name) => (
        <li
          key={name}
          style={{
            padding: '10px 16px',
            background: 'var(--md-sys-color-surface-container)',
            color: 'var(--md-sys-color-on-surface)',
          }}
        >
          {name}
        </li>
      ))}
    </Group>
  )
}
