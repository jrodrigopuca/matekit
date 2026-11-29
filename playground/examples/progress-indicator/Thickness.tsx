import { CircularProgressIndicator, LinearProgressIndicator, Stack } from '@matekit/react'

// The kit's two thicknesses: 4 (the default) and 8, for the indicator and the track.
export default function Thickness() {
  return (
    <Stack gap={300} style={{ inlineSize: 'min(100%, 420px)' }}>
      <LinearProgressIndicator label="Thickness 4" value={0.5} />
      <LinearProgressIndicator label="Thickness 8" value={0.5} thickness={8} />
      <Stack direction="row" gap={300} align="center">
        <CircularProgressIndicator label="Thickness 4" value={0.5} />
        <CircularProgressIndicator label="Thickness 8" value={0.5} thickness={8} />
      </Stack>
    </Stack>
  )
}
