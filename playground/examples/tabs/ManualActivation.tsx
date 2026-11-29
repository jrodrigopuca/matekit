import { useState } from 'react'
import { Stack, Tab, TabList, TabPanel, Tabs } from '@matekit/react'

// `activation="manual"`: the arrows only move focus and Enter or Space select,
// for panels that are slow to show. Controlled with `value` and `onValueChange(value, event)`.
export default function ManualActivation() {
  const [value, setValue] = useState('day')
  const [how, setHow] = useState('')
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 420px)' }}>
      <Tabs
        value={value}
        activation="manual"
        onValueChange={(next, event) => {
          setValue(next)
          setHow(event.type)
        }}
      >
        <TabList aria-label="Report">
          <Tab value="day">Day</Tab>
          <Tab value="week">Week</Tab>
          <Tab value="month">Month</Tab>
        </TabList>
        <TabPanel value="day" style={{ padding: 16 }}>Today's report.</TabPanel>
        <TabPanel value="week" style={{ padding: 16 }}>This week's report.</TabPanel>
        <TabPanel value="month" unmount style={{ padding: 16 }}>Heavy chart, unmounted while hidden.</TabPanel>
      </Tabs>
      <p>Selected: {value}{how && ` (by ${how})`}</p>
    </Stack>
  )
}
