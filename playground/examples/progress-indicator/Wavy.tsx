import { CircularProgressIndicator, LinearProgressIndicator, Stack } from '@matekit/react'

// The Expressive wave. Determinate, it shows between 10 % and 95 % and flattens outside
// that range; the wavy indicators are a little taller (linear) or bigger (circular).
export default function Wavy() {
  return (
    <Stack gap={300} style={{ inlineSize: 'min(100%, 420px)' }}>
      <LinearProgressIndicator label="Copying files" value={0.6} wavy />
      <LinearProgressIndicator label="Loading" wavy />
      <Stack direction="row" gap={300} align="center">
        <CircularProgressIndicator label="Syncing" value={0.6} wavy />
        <CircularProgressIndicator label="Searching" wavy />
      </Stack>
    </Stack>
  )
}
