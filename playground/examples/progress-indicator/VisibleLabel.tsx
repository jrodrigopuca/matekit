import { useId } from 'react'
import { CircularProgressIndicator, LinearProgressIndicator, Stack } from '@matekit/react'

// With a visible label, name the indicator with aria-labelledby instead of `label`. Only the
// file name: the percentage is already announced from aria-valuenow.
export default function VisibleLabel() {
  const file = useId()
  const sync = useId()
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 360px)' }}>
      <Stack direction="row" justify="between">
        <span id={file}>holidays-2026.zip</span>
        <span aria-hidden="true">72 %</span>
      </Stack>
      <LinearProgressIndicator aria-labelledby={file} value={0.72} />
      <Stack direction="row" gap={150} align="center">
        <CircularProgressIndicator aria-labelledby={sync} />
        <span id={sync}>Syncing contacts</span>
      </Stack>
    </Stack>
  )
}
