import { Stack, WarningIcon } from '@matekit/react'

// An icon that carries meaning on its own needs `label`: it becomes an image with that name.
// The color is the text color, so set `color` on it or on its container.
export default function Meaningful() {
  return (
    <Stack direction="row" gap={100} align="center" style={{ color: 'var(--md-sys-color-error)' }}>
      <WarningIcon label="Warning" />
      <span>The card expires this month</span>
    </Stack>
  )
}
