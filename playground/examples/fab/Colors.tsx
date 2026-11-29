import { EditIcon, Fab, Stack, type FabColor } from '@matekit/react'

// The three containers are the classic colors; primary, secondary and tertiary are stronger.
const COLORS: FabColor[] = ['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary']

export default function Colors() {
  return (
    <Stack direction="row" gap={300} wrap align="center">
      {COLORS.map((color) => (
        <Fab key={color} label={`Write (${color})`} color={color}>
          <EditIcon />
        </Fab>
      ))}
    </Stack>
  )
}
