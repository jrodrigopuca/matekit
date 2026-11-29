import { Stack, Tab, TabList, Tabs } from '@matekit/react'

const SECTIONS = ['Latest', 'Politics', 'Economy', 'Sports', 'Culture', 'Shows', 'Technology', 'Science', 'Health', 'Travel']

// More than four tabs or long labels: `scrollable`. Each tab is as wide as its label,
// the bar scrolls sideways and brings the selected tab into view.
export default function Scrollable() {
  return (
    <Stack style={{ inlineSize: '100%' }}>
      <Tabs defaultValue="Latest">
        <TabList layout="scrollable" aria-label="Newspaper sections">
          {SECTIONS.map((s) => (
            <Tab key={s} value={s}>{s}</Tab>
          ))}
        </TabList>
      </Tabs>
    </Stack>
  )
}
