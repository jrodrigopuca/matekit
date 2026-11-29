import { Stack, TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting } from '@matekit/react'

// Any native input type works. Your own placeholder shows only once the label has floated.
export default function InputTypes() {
  return (
    <Stack direction="row" gap={300} wrap align="start">
      <TextField variant="outlined">
        <TextFieldLabel>Email</TextFieldLabel>
        <TextFieldInput type="email" placeholder="ana@example.com" />
        <TextFieldSupporting>Focus to see the placeholder</TextFieldSupporting>
      </TextField>
      <TextField variant="outlined">
        <TextFieldLabel>Date</TextFieldLabel>
        <TextFieldInput type="date" />
        <TextFieldSupporting>The label stays up</TextFieldSupporting>
      </TextField>
    </Stack>
  )
}
