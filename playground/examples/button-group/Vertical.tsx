import { ButtonGroup, ButtonGroupItem } from '@matekit/react'

// In a column, the arrow keys are up and down.
export default function Vertical() {
  return (
    <ButtonGroup
      variant="connected"
      orientation="vertical"
      label="Sort by"
      selectionMode="single"
      defaultValue="name"
      style={{ maxWidth: 200 }}
    >
      <ButtonGroupItem value="name">Name</ButtonGroupItem>
      <ButtonGroupItem value="date">Date</ButtonGroupItem>
      <ButtonGroupItem value="size">Size</ButtonGroupItem>
    </ButtonGroup>
  )
}
