import { AddIcon, EditIcon, FabMenu, FabMenuContent, FabMenuItem, FabMenuTrigger, Stack, type FabMenuColor } from '@matekit/react'

// Named after the closed FAB's color; open, the close button takes the stronger tone.
const COLORS: FabMenuColor[] = ['primary-container', 'secondary-container', 'tertiary-container']

export default function Colors() {
  return (
    <Stack direction="row" gap={400} wrap align="center">
      {COLORS.map((color) => (
        <FabMenu key={color} color={color}>
          <FabMenuTrigger label={`Create (${color})`}>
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
