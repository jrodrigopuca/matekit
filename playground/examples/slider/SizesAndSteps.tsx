import { Slider, Stack } from '@matekit/react'

// Five Material 3 Expressive sizes (track of 16 to 96). `ticks` draws a dot at every step.
export default function SizesAndSteps() {
  return (
    <Stack gap={400} style={{ inlineSize: '100%', maxInlineSize: 320, paddingBlockStart: 48 }}>
      <Slider label="Brightness" size="xs" defaultValue={30} />
      <Slider label="Contrast" size="md" defaultValue={60} />
      <Slider label="Rating" step={10} ticks defaultValue={50} />
    </Stack>
  )
}
