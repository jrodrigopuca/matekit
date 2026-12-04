import { useState } from 'react'
import { DatePicker, Stack, dateValueToPlainDate, dateValueToTimestamp } from '@matekit/react'

// Keep "YYYY-MM-DD" in state and in the form; convert at the edges, with the time zone in plain sight.
export default function ConvertingTheValue() {
  const [date, setDate] = useState('2026-12-15')
  const plain = dateValueToPlainDate(date)
  return (
    <Stack gap={100} align="start">
      <DatePicker aria-label="Start date" value={date} onValueChange={setDate} />
      <output>
        In 3 months: {plain?.add({ months: 3 }).toString() ?? '—'}
        <br />
        Starts (Buenos Aires): {dateValueToTimestamp(date, 'America/Argentina/Buenos_Aires') ?? '—'} ms
      </output>
    </Stack>
  )
}
