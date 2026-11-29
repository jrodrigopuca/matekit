import { useState, type FormEvent } from 'react'
import { Button, Stack, Switch } from '@matekit/react'

// A native checkbox underneath: with `name`, it submits `value` ("on" by default) only when on.
export default function InAForm() {
  const [sent, setSent] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form onSubmit={submit} onReset={() => setSent('')}>
      <Stack gap={200} align="start">
        <Switch name="newsletter" defaultChecked>
          Send me the newsletter
        </Switch>
        <Switch name="offers" value="yes">
          Send me offers
        </Switch>
        <Stack direction="row" gap={100}>
          <Button type="submit">Save</Button>
          <Button type="reset" variant="text">
            Reset
          </Button>
        </Stack>
        <output>{sent && `FormData: ${sent}`}</output>
      </Stack>
    </form>
  )
}
