import { useState, type FormEvent } from 'react'
import { Button, RadioButton, RadioGroup, RadioGroupLabel, Stack } from '@matekit/react'

// `name` and `required` on the group: the form sends the chosen value.
export default function InAForm() {
  const [sent, setSent] = useState('')
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(String(new FormData(e.currentTarget).get('contact')))
  }
  return (
    <form onSubmit={onSubmit}>
      <Stack gap={200} align="start">
        <RadioGroup name="contact" required>
          <RadioGroupLabel>Contact me by</RadioGroupLabel>
          <RadioButton value="email">Email</RadioButton>
          <RadioButton value="phone">Phone</RadioButton>
        </RadioGroup>
        <Button type="submit">Send</Button>
        {sent && <p>Sent: contact={sent}</p>}
      </Stack>
    </form>
  )
}
