import { useState } from 'react'
import { DatePicker } from '@matekit/react'

// The calendar of the docked date picker, on its own card: the month and year selectors each have their
// previous and next buttons, and their menu button opens a list of months or years.
export default function DockedVariant() {
  const [date, setDate] = useState('')
  return <DatePicker variant="docked" aria-label="Start date" value={date} onValueChange={setDate} />
}
