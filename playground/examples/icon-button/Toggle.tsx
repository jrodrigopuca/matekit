import { useState } from 'react'
import { BookmarkIcon, IconButton, StarIcon, Stack } from '@matekit/react'

// `selected` makes it a toggle (aria-pressed). When selected, round turns square and square turns round.
export default function Toggle() {
  const [starred, setStarred] = useState(true)
  const [saved, setSaved] = useState(false)
  return (
    <Stack direction="row" gap={150} align="center">
      <IconButton variant="filled" label="Star" selected={starred} onClick={() => setStarred(!starred)}>
        <StarIcon filled={starred} />
      </IconButton>
      <IconButton variant="outlined" shape="square" label="Save" selected={saved} onClick={() => setSaved(!saved)}>
        <BookmarkIcon filled={saved} />
      </IconButton>
    </Stack>
  )
}
