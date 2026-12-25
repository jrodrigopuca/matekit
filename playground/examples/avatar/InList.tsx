import { Avatar, List, ListItem, ListItemHeadline, ListItemLeading, ListItemSupporting } from '@matekit/react'

const people = [
  { name: 'Ana Ruiz', initials: 'AR', role: 'Design' },
  { name: 'Bruno Díaz', initials: 'BD', role: 'Engineering' },
]

// The name is written in the row, so the avatar stays decorative. It fills the circle of the list.
export default function InList() {
  return (
    <List aria-label="Team" style={{ inlineSize: 'min(100%, 360px)' }}>
      {people.map((p) => (
        <ListItem key={p.name}>
          <ListItemLeading variant="avatar"><Avatar>{p.initials}</Avatar></ListItemLeading>
          <ListItemHeadline>{p.name}</ListItemHeadline>
          <ListItemSupporting>{p.role}</ListItemSupporting>
        </ListItem>
      ))}
    </List>
  )
}
