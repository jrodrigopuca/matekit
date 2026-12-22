import { useState } from 'react'
import { IconButton, List, ListItem, ListItemAction, ListItemCheckbox, ListItemHeadline, ListItemLeading, ListItemSupporting, ListItemTrailing, StarIcon } from '@matekit/react'

const EMAILS = [
  { id: 1, from: 'Ali', initials: 'AC', subject: 'Brunch this weekend?' },
  { id: 2, from: 'Sandra', initials: 'SA', subject: 'Summer BBQ' },
  { id: 3, from: 'Trevor', initials: 'TH', subject: 'Oui oui' },
]

// Focus a row and use the arrow keys: up and down keep the column (from star to star), left and right
// go through the checkbox, the link and the star.
export default function ArrowKeys() {
  const [starred, setStarred] = useState<number[]>([2])
  const toggle = (id: number) => setStarred((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return (
    <List arrowKeys variant="segmented" aria-label="Inbox" style={{ inlineSize: 'min(100%, 400px)' }}>
      {EMAILS.map((m) => (
        <ListItem key={m.id}>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label={`Select "${m.subject}"`}>{m.initials}</ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#list/arrow-keys">{m.subject}</ListItemAction></ListItemHeadline>
          <ListItemSupporting>{m.from}</ListItemSupporting>
          <ListItemTrailing>
            <IconButton label={`Star "${m.subject}"`} selected={starred.includes(m.id)} onClick={() => toggle(m.id)}>
              <StarIcon filled={starred.includes(m.id)} />
            </IconButton>
          </ListItemTrailing>
        </ListItem>
      ))}
    </List>
  )
}
