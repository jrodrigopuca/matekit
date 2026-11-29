import { Button, OpenInNewIcon, Stack } from '@matekit/react'

// With `href` it is an <a> that looks like a button. With a router, pass its link
// as `render`: <Button render={<Link href="/orders/42" />}>View order</Button>
export default function AsALink() {
  return (
    <Stack direction="row" gap={150} wrap align="center">
      <Button variant="tonal" href="#select">
        Next: Select
      </Button>
      <Button variant="text" href="https://m3.material.io/components/buttons" target="_blank" rel="noreferrer">
        Material 3 guidelines
        <OpenInNewIcon />
      </Button>
    </Stack>
  )
}
