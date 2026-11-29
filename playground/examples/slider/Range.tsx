import { useState } from 'react'
import { RangeSlider, RangeSliderEnd, RangeSliderStart, Stack, type RangeSliderValue } from '@matekit/react'

// Two handles that do not cross, each a native range input with its own name.
export default function Range() {
  const [price, setPrice] = useState<RangeSliderValue>([20, 70])
  return (
    <Stack gap={200} style={{ inlineSize: '100%', maxInlineSize: 320, paddingBlockStart: 48 }}>
      <RangeSlider aria-label="Price" value={price} onValueChange={setPrice}>
        <RangeSliderStart label="Minimum price" name="from" />
        <RangeSliderEnd label="Maximum price" name="to" />
      </RangeSlider>
      <output>
        From {price[0]} to {price[1]}
      </output>
    </Stack>
  )
}
