import { IconButton, StarIcon, Stack } from '@matekit/react'

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const

// Five heights (32 to 136 px); `width` makes the container narrower or wider than it is tall.
export default function SizesAndWidths() {
  return (
    <Stack gap={200}>
      <Stack direction="row" gap={150} wrap align="center">
        {SIZES.map((size) => (
          <IconButton key={size} variant="tonal" size={size} label={`Star, ${size}`}>
            <StarIcon />
          </IconButton>
        ))}
      </Stack>
      <Stack direction="row" gap={150} wrap align="center">
        <IconButton variant="tonal" size="md" width="narrow" label="Star, narrow">
          <StarIcon />
        </IconButton>
        <IconButton variant="tonal" size="md" label="Star, default width">
          <StarIcon />
        </IconButton>
        <IconButton variant="tonal" size="md" width="wide" label="Star, wide">
          <StarIcon />
        </IconButton>
      </Stack>
    </Stack>
  )
}
