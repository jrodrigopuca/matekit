import { BookmarkIcon, HomeIcon, Stack, StarIcon } from '@matekit/react'

// Outside a component they are 24 px; `size` takes px or any CSS length. `filled` is the
// version for an active or selected state, on the icons that have one.
export default function SizeAndFill() {
  return (
    <Stack direction="row" gap={300} align="center" wrap>
      <StarIcon size={20} />
      <StarIcon />
      <StarIcon size={40} />
      <StarIcon size={40} filled />
      <HomeIcon size="2rem" filled />
      <BookmarkIcon size="2rem" filled />
    </Stack>
  )
}
