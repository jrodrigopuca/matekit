import { LoadingIndicator, Stack } from '@matekit/react'

// 48 × 48 by default; `size` changes it and the shape scales (it keeps the kit's 38 of 48).
// A 32 px one sits next to a 32 px avatar, as a typing indicator. A container can set
// --mk-loading-indicator-size for every indicator inside.
export default function Sizes() {
  return (
    <Stack direction="row" gap={300} align="center" wrap>
      <LoadingIndicator label="Loading" size={24} />
      <LoadingIndicator contained label="Ana is typing" size={32} />
      <LoadingIndicator label="Loading" />
      <LoadingIndicator contained label="Loading" size={96} />
    </Stack>
  )
}
