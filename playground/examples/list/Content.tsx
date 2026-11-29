import { List, ListItem, ListItemHeadline, ListItemLeading, ListItemSupporting, ListItemTrailing } from '@matekit/react'

// Not interactive: the parts are plain text. Initials in an avatar are decorative.
export default function Content() {
  return (
    <List aria-label="Contacts" dividers style={{ inlineSize: 'min(100%, 360px)' }}>
      <ListItem>
        <ListItemLeading variant="avatar">
          <span aria-hidden="true">LP</span>
        </ListItemLeading>
        <ListItemHeadline>Lucía Pérez</ListItemHeadline>
        <ListItemSupporting>lucia@example.com</ListItemSupporting>
      </ListItem>
      <ListItem>
        <ListItemLeading variant="avatar">
          <span aria-hidden="true">MG</span>
        </ListItemLeading>
        <ListItemHeadline>Martín Gómez</ListItemHeadline>
        <ListItemSupporting>martin@example.com</ListItemSupporting>
        <ListItemTrailing>Admin</ListItemTrailing>
      </ListItem>
    </List>
  )
}
