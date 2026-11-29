import { Slider } from '@matekit/react'

// The active track goes from the center to the value: for a value around zero.
export default function Centered() {
  return (
    <Slider
      label="Balance"
      centered
      min={-50}
      max={50}
      defaultValue={-20}
      style={{ inlineSize: '100%', maxInlineSize: 320, paddingBlockStart: 48 }}
    />
  )
}
