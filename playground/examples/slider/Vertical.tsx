import { RangeSlider, RangeSliderEnd, RangeSliderStart, Slider, Stack } from '@matekit/react'

// Vertical: the minimum at the bottom. Give it a height.
export default function Vertical() {
  return (
    <Stack direction="row" gap={600} align="center" style={{ blockSize: 200, paddingBlockStart: 48 }}>
      <Slider label="Bass" orientation="vertical" defaultValue={60} style={{ blockSize: '100%' }} />
      <Slider label="Treble" orientation="vertical" step={10} ticks defaultValue={30} style={{ blockSize: '100%' }} />
      <RangeSlider orientation="vertical" defaultValue={[30, 70]} style={{ blockSize: '100%' }}>
        <RangeSliderStart label="Low cut" />
        <RangeSliderEnd label="High cut" />
      </RangeSlider>
    </Stack>
  )
}
