import type { ReactNode } from 'react'
import { RadioButton, RadioGroup, Stack, useRadioGroup } from '@matekit/react'

// useRadioGroup() reads the group's state to compose a custom option.
function PlanOption({ value, children }: { value: string; children: ReactNode }) {
  const group = useRadioGroup()
  const selected = group?.value === value
  return (
    <div
      style={{
        borderRadius: 12,
        paddingInlineEnd: 16,
        background: selected ? 'var(--md-sys-color-surface-container-highest)' : 'transparent',
      }}
    >
      <RadioButton value={value}>{children}</RadioButton>
    </div>
  )
}

export default function CustomOption() {
  return (
    <RadioGroup aria-label="Plan" defaultValue="monthly">
      <Stack gap={100}>
        <PlanOption value="monthly">Monthly</PlanOption>
        <PlanOption value="yearly">Yearly</PlanOption>
      </Stack>
    </RadioGroup>
  )
}
