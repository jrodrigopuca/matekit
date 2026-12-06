import { useState } from 'react'
import { Button, RadioButton, RadioGroup, RadioGroupLabel, Stack } from '@matekit/react'

type Delivery = 'pickup' | 'home'

// `value` and `onValueChange(value, event)`; `null` means no option chosen. The group takes its
// type from `value`, so `onValueChange` receives a `Delivery`, without a cast.
export default function Controlled() {
  const [delivery, setDelivery] = useState<Delivery | null>('home')
  return (
    <Stack gap={200} align="start">
      <RadioGroup value={delivery} onValueChange={setDelivery}>
        <RadioGroupLabel>Delivery</RadioGroupLabel>
        <RadioButton value="pickup">Pick up in store</RadioButton>
        <RadioButton value="home">Home delivery</RadioButton>
      </RadioGroup>
      <p>Chosen: {delivery ?? 'none'}</p>
      <Button variant="text" onClick={() => setDelivery(null)}>
        Clear
      </Button>
    </Stack>
  )
}
