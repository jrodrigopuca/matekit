import { Stack, Text } from '@matekit/react'

// The style picks a default element (display h1, headline h2, title h3, body p, label span). The
// heading level is about the page, not the size: correct it with level, or use render for a title
// style that is not a heading at all.
export default function Levels() {
  return (
    <Stack gap={100}>
      <Text variant="headline-small" level={4}>
        A headline-small style as an h4
      </Text>
      <Text variant="title-medium" render={<p />}>
        A title-medium style that is not a heading
      </Text>
      <Text variant="body-large" level={5}>
        A body-large heading, for a quiet section title
      </Text>
    </Stack>
  )
}
