import { CircularProgressIndicator, LinearProgressIndicator, Stack } from '@matekit/react'

// Without `value` the indicator is indeterminate: it moves on its own. With reduced motion
// it stays still and pulses in opacity.
export default function Indeterminate() {
  return (
    <Stack direction="row" gap={400} align="center" style={{ inlineSize: 'min(100%, 420px)' }}>
      <div style={{ flex: 1, minInlineSize: 0 }}>
        <LinearProgressIndicator label="Loading" />
      </div>
      <CircularProgressIndicator label="Refreshing" />
    </Stack>
  )
}
