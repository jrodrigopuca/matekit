import { useState } from 'react'
import { Button, CheckIcon, VisuallyHidden } from '@matekit/react'

// When the text has to change (Join → Joined), keep the visible text first in the name (WCAG 2.5.3:
// a voice user says what they see) and add what it refers to with VisuallyHidden, not aria-label,
// which would replace the visible text and have to change with it. Read: "Joined Mate lovers,
// toggle button, pressed".
export default function ToggleWithChangingText() {
  const [joined, setJoined] = useState(false)
  return (
    <Button variant="tonal" selected={joined} onClick={() => setJoined(!joined)}>
      {joined && <CheckIcon />}
      {joined ? 'Joined' : 'Join'}
      <VisuallyHidden> Mate lovers</VisuallyHidden>
    </Button>
  )
}
