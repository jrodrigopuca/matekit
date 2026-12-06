import { useRef, useState, type FormEvent } from 'react'
import { Button, Stack, TimeInput, TimeInputLabel, TimeInputSupporting } from '@matekit/react'

// A rule the browser doesn't know: the end comes after the start. setCustomValidity on the hidden
// input (`inputRef`) makes it one more constraint, shown in the field on submit like `required`.
export default function EventTimes() {
  const endInput = useRef<HTMLInputElement>(null)
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('10:00')
  const [saved, setSaved] = useState('')
  // Called from the handlers, before the render, so the field checks again with the new rule.
  const check = (s: string, e: string) => {
    endInput.current?.setCustomValidity(s && e && e <= s ? 'End after the start time' : '')
    setSaved('')
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaved(`Saved: ${start}–${end}`)
  }
  return (
    <form onSubmit={submit}>
      <Stack gap={200} align="start">
        <Stack direction="row" gap={300} wrap>
          <TimeInput name="start" required hourCycle={24} value={start} onValueChange={(v) => { setStart(v); check(v, end) }}>
            <TimeInputLabel>Starts</TimeInputLabel>
          </TimeInput>
          <TimeInput name="end" required hourCycle={24} inputRef={endInput} value={end} onValueChange={(v) => { setEnd(v); check(start, v) }}>
            <TimeInputLabel>Ends</TimeInputLabel>
            <TimeInputSupporting>After the start</TimeInputSupporting>
          </TimeInput>
        </Stack>
        <Button type="submit">Save</Button>
        <output>{saved}</output>
      </Stack>
    </form>
  )
}
