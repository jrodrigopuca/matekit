import { TextField, TextFieldLabel, TextFieldSupporting, TextFieldTextarea } from '@matekit/react'

// A native <textarea> in place of the input; it grows with `rows` (2 by default).
export default function Multiline() {
  return (
    <TextField variant="outlined">
      <TextFieldLabel>Comment</TextFieldLabel>
      <TextFieldTextarea rows={3} defaultValue={'First line\nSecond line'} />
      <TextFieldSupporting>Up to 500 characters</TextFieldSupporting>
    </TextField>
  )
}
