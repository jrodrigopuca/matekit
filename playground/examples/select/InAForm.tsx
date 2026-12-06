import { useState, type FormEvent } from 'react'
import { Button, Select, SelectContent, SelectLabel, SelectOption, SelectSupporting, Stack } from '@matekit/react'

// `name` submits the value; `required` is validated by the browser and its message shows in the field; reset clears it.
export default function InAForm() {
  const [sent, setSent] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <Select variant="outlined" name="priority" required>
          <SelectLabel>Priority</SelectLabel>
          <SelectContent>
            <SelectOption value="low">Low</SelectOption>
            <SelectOption value="normal">Normal</SelectOption>
            <SelectOption value="high">High</SelectOption>
          </SelectContent>
          <SelectSupporting>Sets the order we answer in</SelectSupporting>
        </Select>
        <Stack direction="row" gap={100}>
          <Button type="submit">Send</Button>
          <Button type="reset" variant="text">Reset</Button>
        </Stack>
        <output>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
