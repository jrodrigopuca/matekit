import { useState, type FormEvent } from 'react'
import { Button, Stack, TimeInput, TimeInputLabel, TimeInputSupporting } from '@matekit/react'

// `name` submits "HH:mm"; `required` is validated by the browser and its message shows in the field; reset clears it.
export default function InAForm() {
  const [sent, setSent] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <TimeInput name="pickup" required hourCycle={24}>
          <TimeInputLabel>Pickup time</TimeInputLabel>
          <TimeInputSupporting>We hold the car for 15 minutes</TimeInputSupporting>
        </TimeInput>
        <Stack direction="row" gap={100}>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="text">Reset</Button>
        </Stack>
        <output>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
