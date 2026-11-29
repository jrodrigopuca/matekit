import { RadioButton, RadioGroup } from '@matekit/react'

// `orientation="horizontal"` lays the options in a row; the arrows work the same.
// Without a RadioGroupLabel, name the group with aria-label.
export default function Horizontal() {
  return (
    <RadioGroup aria-label="Size" orientation="horizontal" defaultValue="M">
      {['S', 'M', 'L', 'XL'].map((size) => (
        <RadioButton key={size} value={size}>
          {size}
        </RadioButton>
      ))}
    </RadioGroup>
  )
}
