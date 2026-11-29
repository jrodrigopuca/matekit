import { useState } from 'react'
import { List, ListItem, ListItemAction, ListItemHeadline, ListItemLeading, ListItemSupporting, ListItemTrailing, Stack } from '@matekit/react'

const MESSAGES = [
  { id: 'm1', from: 'Ana Rivas', initials: 'AR', when: '10:24', subject: 'Thursday meeting', body: 'Shall we meet on Thursday at 10 to go over the budget?' },
  { id: 'm2', from: 'Martín Gómez', initials: 'MG', when: 'Yesterday', subject: 'Trip photos', body: 'Here is the link to the photos.' },
  { id: 'm3', from: 'Lucía Pérez', initials: 'LP', when: 'Mon', subject: 'November invoice', body: 'The invoice is attached.' },
]

// The list lives in a 360 px pane; the item open in the detail has `current`.
export default function ListDetail() {
  const [open, setOpen] = useState('m1')
  const message = MESSAGES.find((m) => m.id === open)!
  return (
    <Stack direction="row" wrap gap={300} align="start" style={{ inlineSize: '100%' }}>
      <List variant="segmented" aria-label="Messages" style={{ flex: '0 1 360px', minInlineSize: 0 }}>
        {MESSAGES.map((m) => (
          <ListItem key={m.id}>
            <ListItemLeading variant="avatar"><span aria-hidden="true">{m.initials}</span></ListItemLeading>
            <ListItemHeadline>
              <ListItemAction href="#list" current={m.id === open} onClick={(e) => { e.preventDefault(); setOpen(m.id) }}>
                {m.from}
              </ListItemAction>
            </ListItemHeadline>
            <ListItemSupporting>{m.subject}</ListItemSupporting>
            <ListItemTrailing>{m.when}</ListItemTrailing>
          </ListItem>
        ))}
      </List>
      <article style={{ flex: '1 1 240px', minInlineSize: 0 }}>
        <h3 style={{ margin: 0 }}>{message.subject}</h3>
        <p>{message.from} · {message.when}</p>
        <p>{message.body}</p>
      </article>
    </Stack>
  )
}
