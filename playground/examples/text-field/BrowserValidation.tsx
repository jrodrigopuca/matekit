import { Button, Stack, TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting } from '@matekit/react'

// The browser validates `required` and `type="email"`; on submit the error shows in the field, not in a bubble.
export default function BrowserValidation() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack gap={200} align="start">
        <TextField variant="outlined">
          <TextFieldLabel>Name</TextFieldLabel>
          <TextFieldInput name="name" autoComplete="name" required />
        </TextField>
        <TextField variant="outlined">
          <TextFieldLabel>Email</TextFieldLabel>
          <TextFieldInput type="email" name="email" autoComplete="email" required />
          <TextFieldSupporting>We reply to this address</TextFieldSupporting>
        </TextField>
        <Stack direction="row" gap={200}>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="text">
            Reset
          </Button>
        </Stack>
      </Stack>
    </form>
  )
}
