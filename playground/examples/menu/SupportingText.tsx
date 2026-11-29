import { Button, DownloadIcon, Menu, MenuContent, MenuItem, MenuItemLeading, MenuItemSupporting, MenuTrigger, ShareIcon } from '@matekit/react'

// MenuItemSupporting goes under the label. The label stays the item's name;
// the supporting text is read as its description.
export default function SupportingText() {
  return (
    <Menu>
      <MenuTrigger>
        <Button variant="tonal">Export</Button>
      </MenuTrigger>
      <MenuContent>
        <MenuItem>
          <MenuItemLeading><DownloadIcon /></MenuItemLeading>
          Download
          <MenuItemSupporting>A PDF on this device</MenuItemSupporting>
        </MenuItem>
        <MenuItem>
          <MenuItemLeading><ShareIcon /></MenuItemLeading>
          Share a link
          <MenuItemSupporting>Anyone with the link can view</MenuItemSupporting>
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
