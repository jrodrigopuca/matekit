import { IconButton, Menu, MenuContent, MenuItem, MenuTrigger, MoreVertIcon, Tooltip } from '@matekit/react'

// The tooltip renders no element: it passes its props and ref on to the button, so it can
// sit inside MenuTrigger. Pressing the button hides it.
export default function WithMenu() {
  return (
    <Menu>
      <MenuTrigger>
        <Tooltip>
          <IconButton label="More options"><MoreVertIcon /></IconButton>
        </Tooltip>
      </MenuTrigger>
      <MenuContent>
        <MenuItem>Edit</MenuItem>
        <MenuItem>Share</MenuItem>
      </MenuContent>
    </Menu>
  )
}
