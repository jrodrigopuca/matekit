import { Badge, Stack } from '@matekit/react'

// Without children, the small 6 px dot; with a short number, the large one, 16 px tall. Keep
// the number short: past two digits, write "99+".
export default function Sizes() {
  return (
    <Stack direction="row" gap={300} align="center">
      <Badge label="New" />
      <Badge label="3 new notifications">3</Badge>
      <Badge label="More than 99 new notifications">99+</Badge>
    </Stack>
  )
}
