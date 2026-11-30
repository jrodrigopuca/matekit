import { useState } from 'react'
import { TimeScroll, TimeScrollLabel, TimeScrollSupporting } from '@matekit/react'

// The wheel mode: same value and props as TimeInput. Scroll a wheel (or use the arrow keys)
// and the number that stops in the middle is chosen.
export default function Scroll() {
  const [time, setTime] = useState('07:30')
  return (
    <TimeScroll value={time} onValueChange={setTime} hourCycle={12}>
      <TimeScrollLabel>Alarm</TimeScrollLabel>
      <TimeScrollSupporting>Value: {time || 'none'}</TimeScrollSupporting>
    </TimeScroll>
  )
}
