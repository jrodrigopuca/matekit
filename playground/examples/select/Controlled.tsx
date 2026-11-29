import { useState } from 'react'
import { Select, SelectContent, SelectLabel, SelectOption, SelectSupporting } from '@matekit/react'

// `value` and `onValueChange(value, event)`; `''` means no option chosen.
export default function Controlled() {
  const [size, setSize] = useState('')
  return (
    <Select variant="outlined" value={size} onValueChange={setSize}>
      <SelectLabel>Size</SelectLabel>
      <SelectContent>
        <SelectOption value="s">Small</SelectOption>
        <SelectOption value="m">Medium</SelectOption>
        <SelectOption value="l">Large</SelectOption>
      </SelectContent>
      <SelectSupporting>{size ? `Chosen: ${size}` : 'Nothing chosen yet'}</SelectSupporting>
    </Select>
  )
}
