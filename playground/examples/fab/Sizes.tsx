import { AddIcon, ExtendedFab, Fab, Stack } from '@matekit/react'

// sm 56, md 80 and lg 96 px tall: the same sizes for both components.
export default function Sizes() {
  return (
    <Stack gap={300}>
      <Stack direction="row" gap={300} wrap align="center">
        <Fab label="New" size="sm"><AddIcon /></Fab>
        <Fab label="New" size="md"><AddIcon /></Fab>
        <Fab label="New" size="lg"><AddIcon /></Fab>
      </Stack>
      <Stack direction="row" gap={300} wrap align="center">
        <ExtendedFab size="sm"><AddIcon />New</ExtendedFab>
        <ExtendedFab size="md"><AddIcon />New</ExtendedFab>
        <ExtendedFab size="lg"><AddIcon />New</ExtendedFab>
      </Stack>
    </Stack>
  )
}
