import { Stack, Switch } from '@matekit/react'

// Native `disabled`: out of the Tab order, ignores clicks and keys.
export default function Disabled() {
  return (
    <Stack gap={100}>
      <Switch disabled defaultChecked>
        Location (managed by your organization)
      </Switch>
      <Switch disabled icons>
        Bluetooth
      </Switch>
    </Stack>
  )
}
