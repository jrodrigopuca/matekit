import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button, Stack, TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting } from '@matekit/react'

const TAKEN = ['ana', 'admin', 'mate']

// The browser checks `required`; only the server knows that a name is taken. That answer is your
// `error`, and the focus is yours to move: matekit moves it for the browser's checks. Try "mate".
export default function ServerError() {
  const input = useRef<HTMLInputElement>(null)
  const [taken, setTaken] = useState(false)
  const [saved, setSaved] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get('username'))
    await new Promise((resolve) => setTimeout(resolve, 300)) // the server
    if (TAKEN.includes(name.toLowerCase())) {
      // The message first, so a screen reader reads it as the description when focus arrives.
      flushSync(() => setTaken(true))
      input.current?.focus()
    } else setSaved(`Saved: ${name}`)
  }
  return (
    <form onSubmit={submit}>
      <Stack gap={200} align="start">
        <TextField variant="outlined" error={taken}>
          <TextFieldLabel>Username</TextFieldLabel>
          <TextFieldInput ref={input} name="username" autoComplete="username" required onChange={() => { setTaken(false); setSaved('') }} />
          <TextFieldSupporting>{taken ? 'That name is taken: try another one' : 'Letters and numbers'}</TextFieldSupporting>
        </TextField>
        <Button type="submit">Save</Button>
        <output>{saved}</output>
      </Stack>
    </form>
  )
}
