import type { CSSProperties } from 'react'
import { List, ListItem, ListItemHeadline, ListItemLeading, ListItemSupporting } from '@matekit/react'

// The kit's avatar is 40 px. `--mk-list-item-avatar-size` sets another one for the whole list (or
// one item), like the 32 px avatars of Reply's search suggestions.
const people = [
  { initials: 'LP', name: 'Lucía Pérez', email: 'lucia@example.com' },
  { initials: 'MG', name: 'Martín Gómez', email: 'martin@example.com' },
]

export default function AvatarSize() {
  return (
    <List aria-label="Suggested people" style={{ inlineSize: 'min(100%, 360px)', '--mk-list-item-avatar-size': '32px' } as CSSProperties}>
      {people.map((p) => (
        <ListItem key={p.email}>
          <ListItemLeading variant="avatar">
            <span aria-hidden="true">{p.initials}</span>
          </ListItemLeading>
          <ListItemHeadline>{p.name}</ListItemHeadline>
          <ListItemSupporting>{p.email}</ListItemSupporting>
        </ListItem>
      ))}
    </List>
  )
}
