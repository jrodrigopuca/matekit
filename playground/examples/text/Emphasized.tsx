import { Stack, Text } from '@matekit/react'

// emphasized uses the kit's heavier weight for the same style (500 instead of 400, or 600 instead of 500).
export default function Emphasized() {
  return (
    <Stack gap={100}>
      <Text variant="headline-medium" render={<p />}>
        Regular headline
      </Text>
      <Text variant="headline-medium" render={<p />} emphasized>
        Emphasized headline
      </Text>
      <Text variant="label-large">Regular label</Text>
      <Text variant="label-large" emphasized>
        Emphasized label
      </Text>
    </Stack>
  )
}
