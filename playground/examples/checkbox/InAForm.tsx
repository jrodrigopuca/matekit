import { useState, type FormEvent } from 'react'
import { Button, Checkbox, Stack } from '@matekit/react'

// `name`, `value` and `required` work as on a native checkbox: the browser blocks the submit.
export default function InAForm() {
  const [sent, setSent] = useState('')
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(new FormData(e.currentTarget).getAll('topic').join(', ') || 'none')
  }
  return (
    <form onSubmit={onSubmit}>
      <Stack gap={200} align="start">
        <Stack>
          <Checkbox name="topic" value="news">News</Checkbox>
          <Checkbox name="topic" value="offers">Offers</Checkbox>
          <Checkbox name="terms" required>I accept the terms</Checkbox>
        </Stack>
        <Button type="submit">Subscribe</Button>
        {sent && <p>Topics: {sent}</p>}
      </Stack>
    </form>
  )
}
