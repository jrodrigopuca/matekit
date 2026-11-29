import { useState } from 'react'
import { Stack, Switch } from '@matekit/react'

// The native `checked` and `onChange`: read `event.target.checked`.
export default function Controlled() {
  const [on, setOn] = useState(false)
  return (
    <Stack gap={100} align="start">
      <Switch checked={on} onChange={(e) => setOn(e.target.checked)}>
        Dark mode
      </Switch>
      <output>Dark mode is {on ? 'on' : 'off'}</output>
    </Stack>
  )
}
