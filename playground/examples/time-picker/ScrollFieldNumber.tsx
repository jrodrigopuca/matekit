import { useState } from 'react'
import { ScrollField, Stack } from '@matekit/react'

// ScrollField on its own: any range of integers, with its own text for each number and
// for the screen reader. Arrows do not wrap unless `wrap` is set.
export default function ScrollFieldNumber() {
  const [guests, setGuests] = useState(2)
  return (
    <Stack direction="row" gap={300} align="center">
      <ScrollField
        label="Guests"
        min={1}
        max={12}
        value={guests}
        onValueChange={setGuests}
        formatValue={String}
        formatValueText={(n) => (n === 1 ? '1 guest' : `${n} guests`)}
      />
      <span>{guests === 1 ? '1 guest' : `${guests} guests`}</span>
    </Stack>
  )
}
