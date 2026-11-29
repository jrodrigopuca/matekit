import { Button, Stack } from '@matekit/react'

// A column with a step of the spacing scale between children: gap={200} is 16 px.
export default function Overview() {
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 320px)' }}>
      <strong>Delete this album?</strong>
      <p style={{ margin: 0 }}>Its 24 photos stay in your library.</p>
      <Stack direction="row" gap={100} justify="end">
        <Button variant="text">Cancel</Button>
        <Button>Delete</Button>
      </Stack>
    </Stack>
  )
}
