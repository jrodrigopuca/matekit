import { Divider, Stack } from '@matekit/react'

// In a flex or grid row, the vertical divider stretches to the row's height.
export default function Vertical() {
  return (
    <Stack direction="row" gap={200} align="stretch" style={{ blockSize: 48 }}>
      <span style={{ alignSelf: 'center' }}>Edit</span>
      <Divider orientation="vertical" />
      <span style={{ alignSelf: 'center' }}>View</span>
      <Divider orientation="vertical" inset="both" />
      <span style={{ alignSelf: 'center' }}>Help</span>
    </Stack>
  )
}
