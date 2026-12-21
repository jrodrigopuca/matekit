import { Stack, Text } from '@matekit/react'

// A screen without a top app bar: the page title, a section and a paragraph. On your page the title
// would be the <h1> and the section an <h2>; here they sit under
// this page's own headings, so level moves them down. The section uses title-medium because the
// adaptive title can go down to title-large.
export default function Overview() {
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 560px)' }}>
      <Text variant="display-small" level={4} adaptive>
        Good morning
      </Text>
      <Stack gap={100}>
        <Text variant="title-medium" level={5}>
          Today
        </Text>
        <Text variant="body-large">Three meetings and a dentist appointment. Your first meeting starts at 9:30.</Text>
        <Text variant="body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Updated a minute ago
        </Text>
      </Stack>
    </Stack>
  )
}
