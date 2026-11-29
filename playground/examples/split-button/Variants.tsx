import { Menu, MenuContent, MenuItem, SplitButton, SplitButtonAction, SplitButtonTrigger, Stack } from '@matekit/react'

const VARIANTS = ['filled', 'tonal', 'elevated', 'outlined'] as const

// The Button styles except `text`; `variant` styles both parts.
export default function Variants() {
  return (
    <Stack direction="row" gap={200} wrap align="center">
      {VARIANTS.map((variant) => (
        <SplitButton key={variant} variant={variant}>
          <SplitButtonAction>Save</SplitButtonAction>
          <Menu>
            <SplitButtonTrigger label="More save options" />
            <MenuContent>
              <MenuItem>Save as</MenuItem>
              <MenuItem>Save a copy</MenuItem>
            </MenuContent>
          </Menu>
        </SplitButton>
      ))}
    </Stack>
  )
}
