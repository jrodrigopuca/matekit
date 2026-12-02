import { useState } from 'react'
import { List, ListItem, ListItemAction, ListItemCheckbox, ListItemHeadline, ListItemLeading, ListItemOverline, ListItemSupporting, Stack } from '@matekit/react'

const EMAILS = [
  { id: 1, from: 'Ali', initials: 'AC', subject: 'Brunch this weekend?', preview: "I'll be in your neighborhood doing errands…" },
  { id: 2, from: 'Sandra', initials: 'SA', subject: 'Summer BBQ', preview: 'Wish I could come, but I am out of town this…' },
  { id: 3, from: 'Trevor', initials: 'TH', subject: 'Oui oui', preview: 'Do you have Paris recommendations? Have you ever…' },
]

// Reply's inbox: the avatar is a checkbox that selects the email, and the rest of the row is the
// link that opens it. Checked, the row looks selected (primary container); the open email is
// `current` (secondary container). The count is text the app shows.
export default function MultiSelect() {
  const [selected, setSelected] = useState(new Set([2]))
  const toggle = (id: number) =>
    setSelected((s) => {
      const next = new Set(s)
      if (!next.delete(id)) next.add(id)
      return next
    })
  return (
    <Stack gap={100} style={{ inlineSize: 'min(100%, 400px)' }}>
      <p role="status" style={{ margin: 0, color: 'var(--md-sys-color-primary)' }}>{selected.size} selected</p>
      <List variant="segmented" aria-label="Emails">
        {EMAILS.map((m) => (
          <ListItem key={m.id} align="top">
            <ListItemLeading variant="avatar">
              <ListItemCheckbox label={`Select "${m.subject}"`} checked={selected.has(m.id)} onChange={() => toggle(m.id)}>
                {m.initials}
              </ListItemCheckbox>
            </ListItemLeading>
            <ListItemOverline>{m.from} · 10 min ago</ListItemOverline>
            <ListItemHeadline><ListItemAction href={`#list/email-${m.id}`} current={m.id === 1}>{m.subject}</ListItemAction></ListItemHeadline>
            <ListItemSupporting>{m.preview}</ListItemSupporting>
          </ListItem>
        ))}
      </List>
    </Stack>
  )
}
