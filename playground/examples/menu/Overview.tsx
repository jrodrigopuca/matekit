import { IconButton, Menu, MenuContent, MenuDivider, MenuItem, MenuTrigger, MoreVertIcon } from '@matekit/react'

// MenuTrigger turns its child button into the trigger; choosing an item closes the menu.
export default function Overview() {
  return (
    <Menu>
      <MenuTrigger>
        <IconButton label="More options">
          <MoreVertIcon />
        </IconButton>
      </MenuTrigger>
      <MenuContent>
        <MenuItem>Edit</MenuItem>
        <MenuItem>Share</MenuItem>
        <MenuItem>Download</MenuItem>
        <MenuDivider />
        <MenuItem>Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
}
