import { Menu, MenuContent, MenuItem, SplitButton, SplitButtonAction, SplitButtonTrigger, Stack } from '@matekit/react'

// `disabled` on SplitButton disables both parts; each part also takes its own `disabled`.
export default function Disabled() {
  return (
    <Stack direction="row" gap={200} wrap align="center">
      <SplitButton disabled>
        <SplitButtonAction>Publish</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label="More publish options" />
          <MenuContent>
            <MenuItem>Publish later</MenuItem>
          </MenuContent>
        </Menu>
      </SplitButton>
      <SplitButton variant="outlined">
        <SplitButtonAction disabled>Publish</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label="More publish options" />
          <MenuContent>
            <MenuItem>Publish later</MenuItem>
          </MenuContent>
        </Menu>
      </SplitButton>
    </Stack>
  )
}
