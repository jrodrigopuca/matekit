import { useState } from 'react'
import { BookmarkIcon, Button, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, MoreVertIcon, StarIcon, Toolbar } from '@matekit/react'

// Children are the components you already use: toggle IconButtons, Buttons and a Menu for what
// doesn't fit (up to five actions, the rest in a "More actions" menu). `aria-disabled` keeps a
// button as a stop, so it can be discovered.
export default function TogglesAndMore() {
  const [starred, setStarred] = useState(true)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  return (
    <Toolbar label="Gallery" color="vibrant">
      <IconButton label="Star" selected={starred} onClick={() => setStarred(!starred)}>
        <StarIcon filled={starred} />
      </IconButton>
      <IconButton label="Save" aria-disabled><BookmarkIcon /></IconButton>
      <Button selected={view === 'grid'} onClick={() => setView('grid')}>Grid</Button>
      <Button selected={view === 'list'} onClick={() => setView('list')}>List</Button>
      <Menu>
        <MenuTrigger>
          <IconButton label="More actions"><MoreVertIcon /></IconButton>
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Download</MenuItem>
          <MenuItem>Settings</MenuItem>
        </MenuContent>
      </Menu>
    </Toolbar>
  )
}
