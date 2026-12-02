import { useState } from 'react'
import { Button, StarIcon } from '@matekit/react'

// With `selected` it is a toggle button (aria-pressed): selected, it turns square and fills. The text
// stays the same: "pressed" already says the state (WAI-ARIA APG; Compose's samples keep the label too).
export default function Toggle() {
  const [starred, setStarred] = useState(false)
  return (
    <Button variant="outlined" selected={starred} onClick={() => setStarred(!starred)}>
      <StarIcon filled={starred} />
      Star
    </Button>
  )
}
