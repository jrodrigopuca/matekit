import { useState } from 'react'
import {
  DeleteIcon,
  Menu,
  MenuContent,
  MenuItem,
  MenuItemLeading,
  ShareIcon,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  Stack,
} from '@matekit/react'

// The main action plus a Menu of related ones. Name the trigger after its options.
export default function Overview() {
  const [last, setLast] = useState('none')
  return (
    <Stack gap={200} align="center">
      <SplitButton>
        <SplitButtonAction onClick={() => setLast('Send')}>
          <ShareIcon />
          Send
        </SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label="More send options" />
          <MenuContent>
            <MenuItem onSelect={() => setLast('Schedule send')}>Schedule send</MenuItem>
            <MenuItem onSelect={() => setLast('Save draft')}>Save draft</MenuItem>
            <MenuItem onSelect={() => setLast('Discard')}>
              <MenuItemLeading>
                <DeleteIcon />
              </MenuItemLeading>
              Discard
            </MenuItem>
          </MenuContent>
        </Menu>
      </SplitButton>
      <p>Last action: {last}</p>
    </Stack>
  )
}
