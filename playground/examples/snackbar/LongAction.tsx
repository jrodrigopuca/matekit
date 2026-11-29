import { Button, SnackbarHost, useSnackbar } from '@matekit/react'

// A long action text goes below the message, aligned to the end. Whoever writes the
// text decides it: the snackbar does not measure.
export default function LongAction() {
  return (
    <SnackbarHost>
      <UploadButton />
    </SnackbarHost>
  )
}

function UploadButton() {
  const snackbar = useSnackbar()
  const upload = () =>
    void snackbar.show({
      message: 'The photo could not be uploaded because the connection dropped.',
      action: 'Try again now',
      actionOnNewLine: true,
    })
  return <Button onClick={upload}>Upload photo</Button>
}
