import { useState, type FormEvent } from 'react'
import { Button, Stack, TimeScroll, TimeScrollLabel, TimeScrollSupporting } from '@matekit/react'

// As with TimeInput: `name` submits "HH:mm", `required` stops an empty submit, reset restores defaultValue.
export default function ScrollInAForm() {
  const [sent, setSent] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <TimeScroll name="pickup" required hourCycle={24}>
          <TimeScrollLabel>Pickup time</TimeScrollLabel>
          <TimeScrollSupporting>Required</TimeScrollSupporting>
        </TimeScroll>
        <Stack direction="row" gap={100}>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="text">Reset</Button>
        </Stack>
        <output>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
