import { LoadingIndicator, Stack } from '@matekit/react'

// 48 × 48 by default; set another size with width and height and the shape scales.
export default function Sizes() {
  return (
    <Stack direction="row" gap={300} align="center" wrap>
      <LoadingIndicator label="Loading" style={{ width: 24, height: 24 }} />
      <LoadingIndicator label="Loading" />
      <LoadingIndicator contained label="Loading" style={{ width: 96, height: 96 }} />
    </Stack>
  )
}
