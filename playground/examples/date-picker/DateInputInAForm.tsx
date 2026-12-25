import { useState, type FormEvent } from 'react'
import { Button, DateInput, DateInputLabel, DateInputSupporting, Stack } from '@matekit/react'
import { Temporal } from 'temporalito' // the native Temporal, or a polyfill where there is none

// A birth date: no future dates, so "1/5/30" reads as 1930. Invalid, missing or out-of-range dates stop the form
// and show their message in the field.
export default function DateInputInAForm() {
  const [sent, setSent] = useState('')
  const [today] = useState(() => Temporal.Now.plainDateISO().toString())
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <DateInput name="birthDate" required max={today} autoComplete="bday">
          <DateInputLabel>Birth date</DateInputLabel>
          <DateInputSupporting>As on your ID</DateInputSupporting>
        </DateInput>
        <Stack direction="row" gap={100}>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="text">Reset</Button>
        </Stack>
        <output>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
