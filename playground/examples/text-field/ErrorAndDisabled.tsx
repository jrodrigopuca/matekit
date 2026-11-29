import { Stack, TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting } from '@matekit/react'

// `error` sets the error colors and aria-invalid; change the supporting text to say what is wrong.
export default function ErrorAndDisabled() {
  return (
    <Stack direction="row" gap={300} wrap align="start">
      <TextField variant="outlined" error>
        <TextFieldLabel>Username</TextFieldLabel>
        <TextFieldInput defaultValue="ana" />
        <TextFieldSupporting>Username not available</TextFieldSupporting>
      </TextField>
      <TextField variant="outlined" disabled>
        <TextFieldLabel>Account ID</TextFieldLabel>
        <TextFieldInput defaultValue="4821" />
        <TextFieldSupporting>Assigned by the system</TextFieldSupporting>
      </TextField>
    </Stack>
  )
}
