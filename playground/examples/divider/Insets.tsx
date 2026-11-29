import { Divider, Stack } from '@matekit/react'

// Full width, inset at the start (16 px, on the right in RTL) or inset on both sides.
export default function Insets() {
  return (
    <Stack gap={300} style={{ inlineSize: 'min(100%, 320px)' }}>
      <span>Full width</span>
      <Divider />
      <span>inset="start"</span>
      <Divider inset="start" />
      <span>inset="both"</span>
      <Divider inset="both" />
    </Stack>
  )
}
