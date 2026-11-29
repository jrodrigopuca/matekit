import { useState } from 'react'
import { Button, LoadingIndicator, Stack } from '@matekit/react'

// It stands in for the content while it loads, and aria-busy tells assistive technology
// that the region is updating. Not inside a button: it replaces the button instead.
export default function ReplacingContent() {
  const [loading, setLoading] = useState(false)
  const load = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 2000)
  }
  return (
    <Stack gap={200} align="center" aria-busy={loading} style={{ minBlockSize: 96 }}>
      {loading ? (
        <LoadingIndicator label="Loading the photos" />
      ) : (
        <>
          <span>12 photos</span>
          <Button variant="tonal" onClick={load}>
            Refresh
          </Button>
        </>
      )}
    </Stack>
  )
}
