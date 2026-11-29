import { useState } from 'react'
import { Button, SnackbarHost, Stack, useSnackbar } from '@matekit/react'

// The host goes once around the app (here, around the example); any component inside shows
// messages with useSnackbar(). show() resolves with why the snackbar went away.
export default function Overview() {
  return (
    <SnackbarHost>
      <ArchivePhoto />
    </SnackbarHost>
  )
}

function ArchivePhoto() {
  const snackbar = useSnackbar()
  const [archived, setArchived] = useState(false)
  const archive = async () => {
    setArchived(true)
    const result = await snackbar.show({ message: 'Photo archived', action: 'Undo' })
    if (result === 'action') setArchived(false)
  }
  return (
    <Stack direction="row" gap={200} align="center" wrap>
      <Button onClick={archive} disabled={archived}>
        Archive photo
      </Button>
      <span>{archived ? 'Archived' : 'In the gallery'}</span>
    </Stack>
  )
}
