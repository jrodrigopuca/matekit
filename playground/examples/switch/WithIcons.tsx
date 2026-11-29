import { Stack, Switch } from '@matekit/react'

// `icons` shows a check mark on the handle when on and a cross when off.
export default function WithIcons() {
  return (
    <Stack gap={100}>
      <Switch icons defaultChecked>
        Notifications
      </Switch>
      <Switch icons>Sounds</Switch>
    </Stack>
  )
}
