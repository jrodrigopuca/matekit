import { useState } from 'react'
import { Stack, TimeInput, TimeInputLabel, TimeInputSupporting } from '@matekit/react'

// `error` is the app's call: here, a time outside opening hours (09:00 to 18:00).
export default function ErrorAndDisabled() {
  const [time, setTime] = useState('20:15')
  const closed = time !== '' && (time < '09:00' || time > '18:00')
  return (
    <Stack gap={400} align="start">
      <TimeInput value={time} onValueChange={setTime} hourCycle={24} error={closed}>
        <TimeInputLabel>Delivery</TimeInputLabel>
        <TimeInputSupporting>{closed ? 'We deliver from 09:00 to 18:00' : 'Between 09:00 and 18:00'}</TimeInputSupporting>
      </TimeInput>
      <TimeInput defaultValue="12:00" hourCycle={12} disabled>
        <TimeInputLabel>Disabled</TimeInputLabel>
      </TimeInput>
    </Stack>
  )
}
