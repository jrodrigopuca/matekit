import { useState, type FormEvent } from 'react'
import { Button, IconButton, Stack, TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting, TextFieldTrailing, VisibilityIcon, VisibilityOffIcon } from '@matekit/react'

// Validation on submit, and a toggle button that shows the password.
export default function SignUpForm() {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const tooShort = submitted && password.length < 8
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)
  }
  return (
    <form onSubmit={onSubmit} noValidate>
      <Stack gap={200} align="start">
        <TextField variant="outlined">
          <TextFieldLabel>Email</TextFieldLabel>
          <TextFieldInput type="email" name="email" autoComplete="email" />
        </TextField>
        <TextField variant="outlined" error={tooShort}>
          <TextFieldLabel>Password</TextFieldLabel>
          <TextFieldInput type={show ? 'text' : 'password'} name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <TextFieldTrailing>
            <IconButton label={show ? 'Hide password' : 'Show password'} selected={show} onClick={() => setShow(!show)}>
              {show ? <VisibilityOffIcon /> : <VisibilityIcon />}
            </IconButton>
          </TextFieldTrailing>
          <TextFieldSupporting>{tooShort ? 'Use 8 characters or more' : 'At least 8 characters'}</TextFieldSupporting>
        </TextField>
        <Button type="submit">Create account</Button>
      </Stack>
    </form>
  )
}
