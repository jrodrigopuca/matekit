import { useState } from 'react'
import { BookmarkIcon, HomeIcon, List, ListItem, ListItemAction, ListItemHeadline, ListItemLeading, ListItemTrailing, StarIcon } from '@matekit/react'

const FOLDERS = [
  { id: 'inbox', text: 'Inbox', count: '24', Icon: HomeIcon },
  { id: 'starred', text: 'Starred', count: '3', Icon: StarIcon },
  { id: 'saved', text: 'Saved', count: '', Icon: BookmarkIcon },
]

// Each item is a link; the open one has `current` (aria-current="page") and looks selected.
export default function Overview() {
  const [current, setCurrent] = useState('inbox')
  return (
    <List aria-label="Folders" style={{ inlineSize: 'min(100%, 360px)' }}>
      {FOLDERS.map(({ id, text, count, Icon }) => (
        <ListItem key={id}>
          <ListItemLeading>
            <Icon filled={current === id} />
          </ListItemLeading>
          <ListItemHeadline>
            <ListItemAction
              href="#list"
              current={current === id}
              onClick={(e) => {
                e.preventDefault()
                setCurrent(id)
              }}
            >
              {text}
            </ListItemAction>
          </ListItemHeadline>
          {count && <ListItemTrailing>{count}</ListItemTrailing>}
        </ListItem>
      ))}
    </List>
  )
}
