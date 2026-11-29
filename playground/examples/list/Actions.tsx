import { useState } from 'react'
import { DeleteIcon, EditIcon, IconButton, List, ListItem, ListItemAction, ListItemHeadline, ListItemLeading, ListItemSupporting, ListItemTrailing, MoreVertIcon, ShareIcon, Stack } from '@matekit/react'

// Without href, ListItemAction is a <button> (the only form that takes `disabled`).
// A trailing IconButton sits on top of the item's area and is focused on its own.
export default function Actions() {
  const [last, setLast] = useState('—')
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 360px)' }}>
      <List aria-label="File actions">
        <ListItem>
          <ListItemLeading><EditIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction onClick={() => setLast('Edit')}>Edit</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem>
          <ListItemLeading><ShareIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction onClick={() => setLast('Share')}>Share</ListItemAction></ListItemHeadline>
          <ListItemTrailing>
            <IconButton label="Sharing options" size="sm" onClick={() => setLast('Sharing options')}><MoreVertIcon /></IconButton>
          </ListItemTrailing>
        </ListItem>
        <ListItem>
          <ListItemLeading><DeleteIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction disabled>Delete</ListItemAction></ListItemHeadline>
          <ListItemSupporting>You don't have permission</ListItemSupporting>
        </ListItem>
      </List>
      <p style={{ margin: 0 }}>Last action: {last}</p>
    </Stack>
  )
}
