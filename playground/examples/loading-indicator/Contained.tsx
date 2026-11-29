import { LoadingIndicator, Stack } from '@matekit/react'

// With a container: a primary-container circle with the shape in on-primary-container.
export default function Contained() {
  return (
    <Stack direction="row" gap={400} align="center">
      <LoadingIndicator label="Loading" />
      <LoadingIndicator contained label="Refreshing" />
    </Stack>
  )
}
