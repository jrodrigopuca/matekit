import { BookmarkIcon, HomeIcon, Stack, StarIcon, Tab, TabList, TabPanel, Tabs } from '@matekit/react'

// One panel per tab: the tab with the same `value` shows it. The list needs a name.
export default function Overview() {
  return (
    <Stack style={{ inlineSize: 'min(100%, 420px)' }}>
      <Tabs defaultValue="home">
        <TabList aria-label="Library">
          <Tab value="home"><HomeIcon />Home</Tab>
          <Tab value="starred"><StarIcon />Starred</Tab>
          <Tab value="saved"><BookmarkIcon />Saved</Tab>
        </TabList>
        <TabPanel value="home" style={{ padding: 16 }}>
          <p>Recent notes and shared folders.</p>
        </TabPanel>
        <TabPanel value="starred" style={{ padding: 16 }}>
          <p>Notes you starred.</p>
        </TabPanel>
        <TabPanel value="saved" style={{ padding: 16 }}>
          <p>Notes saved for later.</p>
        </TabPanel>
      </Tabs>
    </Stack>
  )
}
