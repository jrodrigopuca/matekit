import { Button, Tooltip } from '@matekit/react'

// With `text`, the tooltip becomes the button's description (aria-describedby), announced
// after its name. Say something the name doesn't.
export default function Description() {
  return (
    <Tooltip text="A copy is also saved to the cloud, in the Projects folder">
      <Button variant="tonal">Save</Button>
    </Tooltip>
  )
}
