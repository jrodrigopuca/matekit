import { Stack, Text, type TextVariant } from '@matekit/react'

// The 15 styles of the Material 3 type scale, with the names of their tokens
// (--md-sys-typescale-<style>-*). Shown as paragraphs, so they do not add headings to this page.
const STYLES: TextVariant[] = [
  'display-large', 'display-medium', 'display-small',
  'headline-large', 'headline-medium', 'headline-small',
  'title-large', 'title-medium', 'title-small',
  'body-large', 'body-medium', 'body-small',
  'label-large', 'label-medium', 'label-small',
]

export default function Scale() {
  return (
    <Stack gap={100} role="group" aria-label="Type scale" tabIndex={0} style={{ inlineSize: '100%', overflowX: 'auto' }}>
      {STYLES.map((variant) => (
        <Text key={variant} variant={variant} render={<p />} style={{ whiteSpace: 'nowrap' }}>
          {variant}
        </Text>
      ))}
    </Stack>
  )
}
