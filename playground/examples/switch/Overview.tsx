import { Stack, Switch } from '@matekit/react'

export default function Overview() {
  return (
    <Stack gap={100}>
      <Switch defaultChecked>Wi-Fi</Switch>
      <Switch>Airplane mode</Switch>
    </Stack>
  )
}
