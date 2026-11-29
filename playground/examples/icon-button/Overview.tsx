import { useState } from 'react'
import { IconButton, SearchIcon, ShareIcon, StarIcon, Stack } from '@matekit/react'

// `label` is required: it is the name screen readers announce, since there is no visible text.
export default function Overview() {
  const [favorite, setFavorite] = useState(false)
  return (
    <Stack direction="row" gap={100} align="center">
      <IconButton label="Search">
        <SearchIcon />
      </IconButton>
      <IconButton variant="tonal" label="Share">
        <ShareIcon />
      </IconButton>
      <IconButton variant="filled" label="Favorite" selected={favorite} onClick={() => setFavorite(!favorite)}>
        <StarIcon filled={favorite} />
      </IconButton>
    </Stack>
  )
}
