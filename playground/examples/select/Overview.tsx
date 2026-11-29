import { Select, SelectContent, SelectLabel, SelectOption, SelectSupporting } from '@matekit/react'

export default function Overview() {
  return (
    <Select variant="outlined" defaultValue="billing">
      <SelectLabel>Subject</SelectLabel>
      <SelectContent>
        <SelectOption value="general">General question</SelectOption>
        <SelectOption value="billing">Billing</SelectOption>
        <SelectOption value="support">Technical support</SelectOption>
        <SelectOption value="sales">Sales</SelectOption>
      </SelectContent>
      <SelectSupporting>We answer within 48 hours</SelectSupporting>
    </Select>
  )
}
