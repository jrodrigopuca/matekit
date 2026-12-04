import { useState } from 'react'
import { DateInput, DateInputLabel, DateInputSupporting } from '@matekit/react'

// The text mode on its own: type the date in the locale's order; the value is "YYYY-MM-DD".
export default function DateInputInline() {
  const [date, setDate] = useState('')
  return (
    <DateInput value={date} onValueChange={setDate}>
      <DateInputLabel>Start date</DateInputLabel>
      <DateInputSupporting>Value: {date || 'none'}</DateInputSupporting>
    </DateInput>
  )
}
