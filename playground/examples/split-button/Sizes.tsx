import { EditIcon, Menu, MenuContent, MenuItem, SplitButton, SplitButtonAction, SplitButtonTrigger, Stack } from '@matekit/react'

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const

// The Button sizes, from 32 to 136 px tall.
export default function Sizes() {
  return (
    <Stack gap={200} align="start">
      {SIZES.map((size) => (
        <SplitButton key={size} variant="tonal" size={size}>
          <SplitButtonAction>
            <EditIcon />
            Edit
          </SplitButtonAction>
          <Menu>
            <SplitButtonTrigger label={`More edit options, ${size}`} />
            <MenuContent>
              <MenuItem>Duplicate</MenuItem>
              <MenuItem>Rename</MenuItem>
            </MenuContent>
          </Menu>
        </SplitButton>
      ))}
    </Stack>
  )
}
