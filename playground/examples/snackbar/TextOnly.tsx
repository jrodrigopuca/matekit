import { Button, SnackbarHost, useSnackbar } from '@matekit/react'

// A plain string is { message }. Without an action it goes away after 4 s (short).
export default function TextOnly() {
  return (
    <SnackbarHost>
      <SendButton />
    </SnackbarHost>
  )
}

function SendButton() {
  const snackbar = useSnackbar()
  return (
    <Button variant="tonal" onClick={() => void snackbar.show('Message sent')}>
      Send
    </Button>
  )
}
