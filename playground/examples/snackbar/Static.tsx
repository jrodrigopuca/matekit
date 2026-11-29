import { Snackbar, SnackbarAction, SnackbarClose, SnackbarMessage, Stack } from '@matekit/react'

// The parts alone only draw (no timer, live region or top layer): for a mockup, or a message
// that is part of the page. They are universal, so they render in a Server Component.
export default function Static() {
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 420px)' }}>
      <Snackbar>
        <SnackbarMessage>Photo archived</SnackbarMessage>
        <SnackbarAction>Undo</SnackbarAction>
        <SnackbarClose />
      </Snackbar>
      <Snackbar actionOnNewLine>
        <SnackbarMessage>The photo could not be uploaded because the connection dropped.</SnackbarMessage>
        <SnackbarAction>Try again now</SnackbarAction>
      </Snackbar>
    </Stack>
  )
}
