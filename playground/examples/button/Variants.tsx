import { Button, Stack } from '@matekit/react'

// From most to least emphasis: one filled action per screen, text for the least important.
export default function Variants() {
  return (
    <Stack direction="row" gap={150} wrap align="center">
      <Button>Filled</Button>
      <Button variant="tonal">Tonal</Button>
      <Button variant="elevated">Elevated</Button>
      <Button variant="outlined">Outlined</Button>
      <Button variant="text">Text</Button>
    </Stack>
  )
}
