import { InfoIcon, Select, SelectContent, SelectGroup, SelectLabel, SelectLeading, SelectOption } from '@matekit/react'

// Groups label related options; a leading icon goes in SelectLeading.
export default function Groups() {
  return (
    <Select placeholder="Choose one">
      <SelectLeading>
        <InfoIcon />
      </SelectLeading>
      <SelectLabel>Produce</SelectLabel>
      <SelectContent>
        <SelectGroup label="Fruit">
          <SelectOption value="apple">Apple</SelectOption>
          <SelectOption value="pear">Pear</SelectOption>
        </SelectGroup>
        <SelectGroup label="Vegetables">
          <SelectOption value="squash">Squash</SelectOption>
          <SelectOption value="chard">Chard</SelectOption>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
