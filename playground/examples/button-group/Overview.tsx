import { useState } from 'react'
import { ButtonGroup, ButtonGroupItem } from '@matekit/react'

type CalendarView = 'day' | 'week' | 'month'

// Connected segments with single selection; `required` keeps one always chosen, so
// `onValueChange` receives a `CalendarView` (never `null`) and the setter fits as is.
export default function Overview() {
  const [view, setView] = useState<CalendarView>('week')
  return (
    <ButtonGroup variant="connected" label="Calendar view" selectionMode="single" required value={view} onValueChange={setView}>
      <ButtonGroupItem value="day">Day</ButtonGroupItem>
      <ButtonGroupItem value="week">Week</ButtonGroupItem>
      <ButtonGroupItem value="month">Month</ButtonGroupItem>
    </ButtonGroup>
  )
}
