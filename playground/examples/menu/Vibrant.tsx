import { IconButton, Menu, MenuContent, MenuItem, MenuItemLeading, MenuTrigger, RefreshIcon, SettingsIcon, StarIcon } from '@matekit/react'

// `color="vibrant"`: tertiary-container menu, selected items in tertiary.
export default function Vibrant() {
  return (
    <Menu>
      <MenuTrigger>
        <IconButton variant="tonal" label="Settings">
          <SettingsIcon />
        </IconButton>
      </MenuTrigger>
      <MenuContent color="vibrant">
        <MenuItem>
          <MenuItemLeading><RefreshIcon /></MenuItemLeading>
          Refresh
        </MenuItem>
        <MenuItem type="checkbox" selected>
          <MenuItemLeading><StarIcon filled /></MenuItemLeading>
          Starred only
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
