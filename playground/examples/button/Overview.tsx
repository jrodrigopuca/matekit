import { AddIcon, Button, Stack } from '@matekit/react'

export default function Overview() {
  return (
    <Stack direction="row" gap={150} wrap align="center">
      <Button>
        <AddIcon />
        Create
      </Button>
      <Button variant="tonal">Save draft</Button>
      <Button variant="text">Cancel</Button>
    </Stack>
  )
}
