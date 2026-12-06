import { useState } from 'react'
import { RadioButton, RadioGroup, RadioGroupLabel, Slider, SliderLabel, Stack, Switch } from '@matekit/react'

type Plan = 'monthly' | 'yearly'

// Switch is one native checkbox: onChange, read `e.target.checked`. RadioGroup builds its value from
// several radios: onValueChange(value, event), typed as Plan without a cast. Slider has both.
export default function ChangeEvents() {
  const [plan, setPlan] = useState<Plan>('monthly')
  const [renew, setRenew] = useState(true)
  const [seats, setSeats] = useState(3)
  return (
    <Stack gap={200} align="start">
      <RadioGroup value={plan} onValueChange={(value) => setPlan(value)}>
        <RadioGroupLabel>Billing</RadioGroupLabel>
        <RadioButton value="monthly">Monthly</RadioButton>
        <RadioButton value="yearly">Yearly</RadioButton>
      </RadioGroup>
      <Switch checked={renew} onChange={(e) => setRenew(e.target.checked)}>
        Renew automatically
      </Switch>
      <Slider min={1} max={10} value={seats} onValueChange={(value) => setSeats(value)} style={{ inlineSize: 'min(100%, 320px)' }}>
        <SliderLabel>Seats</SliderLabel>
      </Slider>
      <output>{`${seats} seats, ${plan}, ${renew ? 'renews' : 'ends at the end of the term'}`}</output>
    </Stack>
  )
}
