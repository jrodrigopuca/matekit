import { useState } from 'react'
import { LoadingIndicator, Slider, Stack } from '@matekit/react'

// With `value` (0 to 1) it is determinate: it goes from the circle to the soft burst shape
// and turns half a revolution as it advances.
export default function Determinate() {
  const [value, setValue] = useState(40)
  return (
    <Stack gap={300} align="center" style={{ inlineSize: 'min(100%, 280px)' }}>
      <Stack direction="row" gap={300}>
        <LoadingIndicator label="Uploading photo" value={value / 100} />
        <LoadingIndicator contained label="Uploading photo" value={value / 100} />
      </Stack>
      <Slider label="Progress" value={value} onValueChange={setValue} style={{ inlineSize: '100%' }} />
    </Stack>
  )
}
