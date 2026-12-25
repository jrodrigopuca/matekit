import { Avatar, Stack } from '@matekit/react'

// Neither photo exists: the first shows the initials, the second the person icon.
export default function Fallback() {
  return (
    <Stack direction="row" gap={200} align="center">
      <Avatar src="missing-photo.jpg" alt="Ana Ruiz">AR</Avatar>
      <Avatar src="missing-photo.jpg" alt="Guest" />
    </Stack>
  )
}
