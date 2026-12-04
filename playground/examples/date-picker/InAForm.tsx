import { useState, type FormEvent } from 'react'
import { Button, DatePicker, Stack } from '@matekit/react'

// `name` submits "YYYY-MM-DD"; `required` takes part in native validation; reset restores defaultValue.
export default function InAForm() {
  const [sent, setSent] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <DatePicker aria-label="Check-in" name="checkIn" required />
        <Stack direction="row" gap={100}>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="text">Reset</Button>
        </Stack>
        <output>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
