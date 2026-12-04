import { useState } from 'react'
import { DatePicker, Stack } from '@matekit/react'

// The value is "YYYY-MM-DD", like <input type="date">: no time, no time zone.
export default function Overview() {
  const [date, setDate] = useState('')
  return (
    <Stack gap={100} align="start">
      <DatePicker aria-label="Delivery date" value={date} onValueChange={setDate} />
      <output>Value: {date || 'none'}</output>
    </Stack>
  )
}
