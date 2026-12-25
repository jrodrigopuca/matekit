import { Avatar, Stack } from '@matekit/react'

// Any image URL works; this one is drawn here so the example needs no network.
const photo =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#8ecae6"/><circle cx="20" cy="16" r="8" fill="#7f4f24"/><circle cx="20" cy="42" r="16" fill="#d62828"/></svg>')

export default function Overview() {
  return (
    <Stack direction="row" gap={200} align="center">
      <Avatar src={photo} alt="Ana Ruiz" />
      <Avatar label="Bruno Díaz">BD</Avatar>
      <Avatar label="Guest" />
    </Stack>
  )
}
