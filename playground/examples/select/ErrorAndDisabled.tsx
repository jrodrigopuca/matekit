import { Select, SelectContent, SelectLabel, SelectOption, SelectSupporting, Stack } from '@matekit/react'

// `error` sets the colors and aria-invalid: put the message in SelectSupporting.
export default function ErrorAndDisabled() {
  const options = (
    <SelectContent>
      <SelectOption value="ar">Argentina</SelectOption>
      <SelectOption value="uy">Uruguay</SelectOption>
      <SelectOption value="cl" disabled>
        Chile (unavailable)
      </SelectOption>
    </SelectContent>
  )
  return (
    <Stack direction="row" gap={300} wrap>
      <Select variant="outlined" error>
        <SelectLabel>Country</SelectLabel>
        {options}
        <SelectSupporting>Choose a country to continue</SelectSupporting>
      </Select>
      <Select variant="outlined" defaultValue="uy" disabled>
        <SelectLabel>Country</SelectLabel>
        {options}
      </Select>
    </Stack>
  )
}
