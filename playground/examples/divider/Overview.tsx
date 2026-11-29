import { Divider, Stack } from '@matekit/react'

// An <hr> between two blocks of content: screen readers announce it as a separator.
export default function Overview() {
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 360px)' }}>
      <p style={{ margin: 0 }}>Shipping: 3 to 5 business days.</p>
      <Divider />
      <p style={{ margin: 0 }}>Returns: free within 30 days.</p>
    </Stack>
  )
}
