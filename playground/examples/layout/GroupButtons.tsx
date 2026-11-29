import { Button, Group } from '@matekit/react'

// Button reads the group's corners, so it connects without extra CSS. Group adds no role:
// name the set yourself. For selection, sizes and keyboard, use ButtonGroup instead.
export default function GroupButtons() {
  return (
    <Group role="group" aria-label="Text alignment">
      <Button variant="tonal">Left</Button>
      <Button variant="tonal">Center</Button>
      <Button variant="tonal">Right</Button>
    </Group>
  )
}
