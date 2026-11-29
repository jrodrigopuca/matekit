import { Button, SnackbarHost, Stack, useSnackbar } from '@matekit/react'

// short is 4 s and long 10 s; indefinite stays until it is dismissed, so it gets a close
// button by default. The timer pauses with the pointer over it or focus inside it.
export default function Durations() {
  return (
    <SnackbarHost>
      <Buttons />
    </SnackbarHost>
  )
}

function Buttons() {
  const snackbar = useSnackbar()
  return (
    <Stack direction="row" gap={100} wrap>
      <Button variant="outlined" onClick={() => void snackbar.show({ message: 'Draft saved', duration: 'short' })}>
        Short
      </Button>
      <Button variant="outlined" onClick={() => void snackbar.show({ message: 'Sync paused', duration: 'long' })}>
        Long
      </Button>
      <Button
        variant="outlined"
        onClick={() => void snackbar.show({ message: 'You are offline', duration: 'indefinite' })}
      >
        Indefinite
      </Button>
    </Stack>
  )
}
