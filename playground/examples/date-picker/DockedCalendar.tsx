import { useState } from 'react'
import { DateInput, DateInputCalendar, DateInputLabel, DateInputSupporting } from '@matekit/react'

// Type the date, or open the calendar below the field from the button at its end. The calendar edits a draft:
// OK puts it in the field, Cancel, Escape or a click outside leave the field as it was. In a compact window
// (a phone) the same button opens the modal date picker.
export default function DockedCalendar() {
  const [date, setDate] = useState('')
  return (
    <DateInput name="start" value={date} onValueChange={setDate} min="2026-01-01">
      <DateInputLabel>Start date</DateInputLabel>
      <DateInputCalendar />
      <DateInputSupporting>Value: {date || 'none'}</DateInputSupporting>
    </DateInput>
  )
}
