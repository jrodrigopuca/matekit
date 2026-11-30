import { Stack, TimeScroll, TimeScrollLabel } from '@matekit/react'

// `hourCycle` and `locale` work as in TimeInput. Without a value, the wheels rest on their
// first number, not highlighted, and the form value is '' until a wheel moves.
export default function ScrollHourCycle() {
  return (
    <Stack gap={400} align="start">
      <TimeScroll defaultValue="18:45" hourCycle={24}>
        <TimeScrollLabel>24-hour clock</TimeScrollLabel>
      </TimeScroll>
      <TimeScroll defaultValue="18:45" hourCycle={12}>
        <TimeScrollLabel>12-hour clock</TimeScrollLabel>
      </TimeScroll>
      <TimeScroll hourCycle={24}>
        <TimeScrollLabel>No time yet</TimeScrollLabel>
      </TimeScroll>
    </Stack>
  )
}
