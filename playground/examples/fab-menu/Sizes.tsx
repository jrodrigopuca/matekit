import { AddIcon, EditIcon, FabMenu, FabMenuContent, FabMenuItem, FabMenuTrigger, Stack, type FabSize } from '@matekit/react'

// The closed FAB takes the FAB sizes (56, 80, 96); open, the close button is always 56.
const SIZES: FabSize[] = ['sm', 'md', 'lg']

export default function Sizes() {
  return (
    <Stack direction="row" gap={400} wrap align="end">
      {SIZES.map((size) => (
        <FabMenu key={size}>
          <FabMenuTrigger label={`Create (${size})`} size={size}>
            <AddIcon />
          </FabMenuTrigger>
          <FabMenuContent>
            <FabMenuItem><EditIcon />Note</FabMenuItem>
          </FabMenuContent>
        </FabMenu>
      ))}
    </Stack>
  )
}
