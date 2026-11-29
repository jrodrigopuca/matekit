import { CircularProgressIndicator, LinearProgressIndicator, Stack } from '@matekit/react'

// With `value` (0 to 1) the indicator is determinate; `label` is its accessible name.
export default function Overview() {
  return (
    <Stack direction="row" gap={400} align="center" style={{ inlineSize: 'min(100%, 420px)' }}>
      <div style={{ flex: 1, minInlineSize: 0 }}>
        <LinearProgressIndicator label="Uploading photo" value={0.4} />
      </div>
      <CircularProgressIndicator label="Downloading" value={0.6} />
    </Stack>
  )
}
