import { Button, Stack, StarIcon } from '@matekit/react'

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const

export default function SizesAndShape() {
  return (
    <Stack gap={200}>
      <Stack direction="row" gap={150} wrap align="center">
        {sizes.map((size) => (
          <Button key={size} size={size}>
            <StarIcon />
            {size}
          </Button>
        ))}
      </Stack>
      <Stack direction="row" gap={150} wrap align="center">
        <Button shape="square">Square</Button>
        <Button shape="square" variant="tonal" size="md">
          Square md
        </Button>
      </Stack>
    </Stack>
  )
}
