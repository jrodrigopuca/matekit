import { useState } from 'react'
import { DatePicker, dateValueToPlainDate } from '@matekit/react'
import { Temporal } from 'temporalito' // the native Temporal, or a polyfill where there is none

// Only weekdays in the next 60 days. Weekend days stay reachable with the arrows, marked unavailable.
const isWeekend = (date: string) => (dateValueToPlainDate(date)?.dayOfWeek ?? 0) >= 6

export default function MinMaxAndDisabled() {
  const [date, setDate] = useState('')
  const [today] = useState(() => Temporal.Now.plainDateISO())
  return (
    <DatePicker
      aria-label="Appointment"
      value={date}
      onValueChange={setDate}
      min={today.toString()}
      max={today.add({ days: 60 }).toString()}
      isDateDisabled={isWeekend}
    />
  )
}
