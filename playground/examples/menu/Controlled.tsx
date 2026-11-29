import { useState } from 'react'
import { Button, Menu, MenuContent, MenuItem, MenuTrigger, Stack, type MenuOpenChangeReason } from '@matekit/react'

// `open` and `onOpenChange(open, reason)`: controlled, the menu only changes when `open` does.
export default function Controlled() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<MenuOpenChangeReason | null>(null)
  return (
    <Stack gap={200} align="center">
      <Menu
        open={open}
        onOpenChange={(next, why) => {
          setOpen(next)
          setReason(why)
        }}
      >
        <MenuTrigger>
          <Button variant="outlined">Actions</Button>
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
          <MenuItem>Duplicate</MenuItem>
        </MenuContent>
      </Menu>
      <p>
        {open ? 'Open' : 'Closed'}
        {reason && ` (reason: ${reason})`}
      </p>
    </Stack>
  )
}
