import { useState } from 'react'
import { Slider, Stack } from '@matekit/react'

const percent = new Intl.NumberFormat('en-US', { style: 'percent' })

// `format` writes the value indicator and `aria-valuetext`: a function or an Intl.NumberFormat.
export default function Formatted() {
  const [opacity, setOpacity] = useState(0.5)
  return (
    <Stack gap={200} style={{ inlineSize: '100%', maxInlineSize: 320, paddingBlockStart: 48 }}>
      <Slider label="Opacity" min={0} max={1} step={0.01} value={opacity} onValueChange={setOpacity} format={percent} />
      <output>Opacity: {percent.format(opacity)}</output>
    </Stack>
  )
}
