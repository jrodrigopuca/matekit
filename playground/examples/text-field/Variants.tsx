import { Stack, TextField, TextFieldInput, TextFieldLabel } from '@matekit/react'

// `filled` (the default) has a background and a bottom indicator; `outlined` has a border.
export default function Variants() {
  return (
    <Stack direction="row" gap={300} wrap>
      <TextField>
        <TextFieldLabel>Filled</TextFieldLabel>
        <TextFieldInput defaultValue="Ana" />
      </TextField>
      <TextField variant="outlined">
        <TextFieldLabel>Outlined</TextFieldLabel>
        <TextFieldInput defaultValue="Ana" />
      </TextField>
    </Stack>
  )
}
