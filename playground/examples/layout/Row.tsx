import { Button, Stack, TextField, TextFieldInput, TextFieldLabel } from '@matekit/react'

// In a row, `align` is the vertical axis. flex: 1 with minInlineSize: 0 makes a child take the
// leftover space (Compose's weight); `wrap` sends children to the next line when they don't fit.
export default function Row() {
  return (
    <Stack direction="row" gap={150} align="center" wrap style={{ inlineSize: '100%' }}>
      <TextField variant="outlined" style={{ flex: 1, minInlineSize: 0 }}>
        <TextFieldLabel>Search the album</TextFieldLabel>
        <TextFieldInput />
      </TextField>
      <Button variant="tonal">Search</Button>
    </Stack>
  )
}
