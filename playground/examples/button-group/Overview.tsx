import { useState } from 'react'
import { ButtonGroup, ButtonGroupItem } from '@matekit/react'

// Connected segments with single selection; `required` keeps one always chosen.
export default function Overview() {
  const [view, setView] = useState<string | null>('week')
  return (
    <ButtonGroup variant="connected" label="Calendar view" selectionMode="single" required value={view} onValueChange={setView}>
      <ButtonGroupItem value="day">Day</ButtonGroupItem>
      <ButtonGroupItem value="week">Week</ButtonGroupItem>
      <ButtonGroupItem value="month">Month</ButtonGroupItem>
    </ButtonGroup>
  )
}
