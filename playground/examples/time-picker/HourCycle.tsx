import { Stack, TimeInput, TimeInputLabel } from '@matekit/react'

// `hourCycle` picks the clock; without it, `locale` (or the browser's language) decides.
// The AM/PM names come from Intl for the locale.
export default function HourCycle() {
  return (
    <Stack gap={400} align="start">
      <TimeInput defaultValue="18:45" hourCycle={24}>
        <TimeInputLabel>24-hour clock</TimeInputLabel>
      </TimeInput>
      <TimeInput defaultValue="18:45" hourCycle={12}>
        <TimeInputLabel>12-hour clock</TimeInputLabel>
      </TimeInput>
      <TimeInput defaultValue="18:45" locale="es-MX" hourCycle={12} hourLabel="Hora" minuteLabel="Minuto" periodLabel="a. m. o p. m.">
        <TimeInputLabel>Spanish (Mexico), 12-hour</TimeInputLabel>
      </TimeInput>
    </Stack>
  )
}
