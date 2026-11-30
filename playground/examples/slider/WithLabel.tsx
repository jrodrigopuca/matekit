import { RangeSlider, RangeSliderEnd, RangeSliderLabel, RangeSliderStart, Slider, SliderLabel, Stack } from '@matekit/react'

// A visible label above the control names it, like TextFieldLabel. While dragging, the value
// indicator covers it for a moment.
export default function WithLabel() {
  return (
    <Stack gap={400} style={{ inlineSize: '100%', maxInlineSize: 320 }}>
      <Slider defaultValue={70}>
        <SliderLabel>Text size</SliderLabel>
      </Slider>
      <RangeSlider defaultValue={[9, 17]} min={0} max={24}>
        <RangeSliderLabel>Quiet hours</RangeSliderLabel>
        <RangeSliderStart label="Start hour" name="from" />
        <RangeSliderEnd label="End hour" name="to" />
      </RangeSlider>
    </Stack>
  )
}
