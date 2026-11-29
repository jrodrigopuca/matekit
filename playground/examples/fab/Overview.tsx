import { EditIcon, ExtendedFab, Fab, Stack } from '@matekit/react'

// The FAB has only an icon, so `label` is required; the extended FAB's text is its name.
export default function Overview() {
  return (
    <Stack direction="row" gap={300} wrap align="center">
      <Fab label="Write">
        <EditIcon />
      </Fab>
      <ExtendedFab>
        <EditIcon />
        Write
      </ExtendedFab>
    </Stack>
  )
}
