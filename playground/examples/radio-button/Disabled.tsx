import { RadioButton, RadioGroup, RadioGroupLabel, Stack } from '@matekit/react'

// `disabled` on the group disables every option; on a radio, only that one (the arrows skip it).
export default function Disabled() {
  return (
    <Stack direction="row" gap={400} wrap>
      <RadioGroup defaultValue="monthly" disabled>
        <RadioGroupLabel>Billing</RadioGroupLabel>
        <RadioButton value="monthly">Monthly</RadioButton>
        <RadioButton value="yearly">Yearly</RadioButton>
      </RadioGroup>
      <RadioGroup defaultValue="standard">
        <RadioGroupLabel>Shipping</RadioGroupLabel>
        <RadioButton value="standard">Standard</RadioButton>
        <RadioButton value="express" disabled>Express (sold out)</RadioButton>
        <RadioButton value="pickup">Pick up</RadioButton>
      </RadioGroup>
    </Stack>
  )
}
