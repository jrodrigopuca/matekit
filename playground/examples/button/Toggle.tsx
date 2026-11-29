import { useState } from 'react'
import { Button, StarIcon } from '@matekit/react'

// With `selected` it is a toggle button (aria-pressed): selected, it turns square and fills.
export default function Toggle() {
  const [starred, setStarred] = useState(false)
  return (
    <Button variant="outlined" selected={starred} onClick={() => setStarred(!starred)}>
      <StarIcon filled={starred} />
      {starred ? 'Starred' : 'Star'}
    </Button>
  )
}
