import { useState } from 'react'
import { RadioButton, RadioGroup, RadioGroupLabel, RadioGroupSupporting } from '@matekit/react'

// RadioGroupSupporting describes the group; with `error` it turns the error color, the radios take the
// error look and the group is marked aria-invalid. The app decides when there is an error.
export default function WithError() {
  const [value, setValue] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)
  const error = touched && value === null
  return (
    <RadioGroup name="notify" value={value} onValueChange={setValue} error={error} onBlur={() => setTouched(true)}>
      <RadioGroupLabel>Notifications</RadioGroupLabel>
      <RadioButton value="all">Every post</RadioButton>
      <RadioButton value="highlights">Highlights</RadioButton>
      <RadioButton value="none">Off</RadioButton>
      <RadioGroupSupporting>{error ? 'Pick how often we write to you' : 'You can change it later'}</RadioGroupSupporting>
    </RadioGroup>
  )
}
