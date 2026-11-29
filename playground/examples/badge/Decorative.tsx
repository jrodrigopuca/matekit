import { Badge, Stack } from '@matekit/react'

// With label="" the badge is decorative (aria-hidden): use it when the text next to it
// already says what the badge shows.
export default function Decorative() {
  return (
    <Stack direction="row" gap={100} align="center">
      <span>Updates available</span>
      <Badge label="" />
    </Stack>
  )
}
