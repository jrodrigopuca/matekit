import { Avatar, Stack } from '@matekit/react'

export default function Sizes() {
  return (
    <Stack direction="row" gap={200} align="center">
      <Avatar size={24} label="Ana Ruiz, 24">AR</Avatar>
      <Avatar size={32} label="Ana Ruiz, 32">AR</Avatar>
      <Avatar label="Ana Ruiz, 40">AR</Avatar>
    </Stack>
  )
}
