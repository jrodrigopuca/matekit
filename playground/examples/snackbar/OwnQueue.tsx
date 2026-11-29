import { useState } from 'react'
import { Button, createSnackbarQueue, SnackbarHost } from '@matekit/react'

// When the code that shows messages lives outside the host, create the queue yourself and
// pass it to the host. Create it inside React (or per request), never at module level: on
// the server it would be shared between requests.
export default function OwnQueue() {
  const [queue] = useState(createSnackbarQueue)
  return (
    <>
      <Button
        variant="tonal"
        onClick={() => {
          for (const n of [1, 2, 3]) void queue.show(`Item ${n} of 3 moved`)
        }}
      >
        Queue three
      </Button>
      <SnackbarHost queue={queue} />
    </>
  )
}
