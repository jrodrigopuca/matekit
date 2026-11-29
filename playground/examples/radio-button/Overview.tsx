import { RadioButton, RadioGroup, RadioGroupLabel } from '@matekit/react'

// The group gives its radios a name and holds the chosen value.
export default function Overview() {
  return (
    <RadioGroup defaultValue="home">
      <RadioGroupLabel>Delivery</RadioGroupLabel>
      <RadioButton value="pickup">Pick up in store</RadioButton>
      <RadioButton value="home">Home delivery</RadioButton>
      <RadioButton value="mail">By mail</RadioButton>
    </RadioGroup>
  )
}
