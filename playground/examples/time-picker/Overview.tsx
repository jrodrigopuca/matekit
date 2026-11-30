import { useState } from 'react'
import { TimeInput, TimeInputLabel, TimeInputSupporting } from '@matekit/react'

// The value is "HH:mm" on the 24-hour clock, like <input type="time">, whatever clock is shown.
export default function Overview() {
  const [time, setTime] = useState('07:30')
  return (
    <TimeInput value={time} onValueChange={setTime} hourCycle={12}>
      <TimeInputLabel>Alarm</TimeInputLabel>
      <TimeInputSupporting>Value: {time || 'none'}</TimeInputSupporting>
    </TimeInput>
  )
}
