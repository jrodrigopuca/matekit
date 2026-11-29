import { Button, DeleteIcon, DownloadIcon, EditIcon, Menu, MenuContent, MenuDivider, MenuItem, MenuItemLeading, MenuItemTrailing, MenuTrigger, ShareIcon } from '@matekit/react'

// A shortcut in MenuItemTrailing is part of the item's name; also add `aria-keyshortcuts`.
export default function IconsAndShortcuts() {
  return (
    <Menu>
      <MenuTrigger>
        <Button variant="outlined">File</Button>
      </MenuTrigger>
      <MenuContent>
        <MenuItem aria-keyshortcuts="Control+E">
          <MenuItemLeading><EditIcon /></MenuItemLeading>
          Edit
          <MenuItemTrailing>Ctrl+E</MenuItemTrailing>
        </MenuItem>
        <MenuItem disabled>
          <MenuItemLeading><ShareIcon /></MenuItemLeading>
          Share
        </MenuItem>
        <MenuItem>
          <MenuItemLeading><DownloadIcon /></MenuItemLeading>
          Download
        </MenuItem>
        <MenuDivider />
        <MenuItem>
          <MenuItemLeading><DeleteIcon /></MenuItemLeading>
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
