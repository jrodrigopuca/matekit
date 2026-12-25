import { useState, type FormEvent } from 'react'
import {
  Button, DateInput, DateInputLabel, Select, SelectContent, SelectLabel, SelectOption, Stack,
  TextField, TextFieldInput, TextFieldLabel, TimeInput, TimeInputLabel,
} from '@matekit/react'
import { Temporal } from 'temporalito' // the native Temporal, or a polyfill where there is none

// Each field submits under its `name`; the browser checks `required`, `type="email"` and `min`.
// Send it empty: every field shows its message in place, and the first one gets focus.
export default function BookingForm() {
  const [sent, setSent] = useState('')
  const [today] = useState(() => Temporal.Now.plainDateISO().toString())
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <TextField variant="outlined">
          <TextFieldLabel>Name</TextFieldLabel>
          <TextFieldInput name="name" autoComplete="name" required />
        </TextField>
        <TextField variant="outlined">
          <TextFieldLabel>Email</TextFieldLabel>
          <TextFieldInput type="email" name="email" autoComplete="email" required />
        </TextField>
        <DateInput name="date" required min={today}>
          <DateInputLabel>Date</DateInputLabel>
        </DateInput>
        <TimeInput name="time" required hourCycle={24}>
          <TimeInputLabel>Time</TimeInputLabel>
        </TimeInput>
        <Select variant="outlined" name="guests" required>
          <SelectLabel>Guests</SelectLabel>
          <SelectContent>
            {['1', '2', '3', '4', '5', '6'].map((n) => <SelectOption key={n} value={n}>{n}</SelectOption>)}
          </SelectContent>
        </Select>
        <Stack direction="row" gap={100}>
          <Button type="submit">Book</Button>
          <Button type="reset" variant="text">Reset</Button>
        </Stack>
        <output style={{ overflowWrap: 'anywhere' }}>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
