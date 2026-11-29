import { Stack, Tab, TabList, TabPanel, Tabs } from '@matekit/react'

// `secondary` subdivides content that already has a primary bar above it;
// its indicator is as wide as the tab.
export default function Secondary() {
  return (
    <Stack style={{ inlineSize: 'min(100%, 420px)' }}>
      <Tabs defaultValue="overview">
        <TabList variant="secondary" aria-label="Project">
          <Tab value="overview">Overview</Tab>
          <Tab value="specs">Specs</Tab>
          <Tab value="history">History</Tab>
        </TabList>
        <TabPanel value="overview" style={{ padding: 16 }}>Summary of the project.</TabPanel>
        <TabPanel value="specs" style={{ padding: 16 }}>Technical details.</TabPanel>
        <TabPanel value="history" style={{ padding: 16 }}>Changes over time.</TabPanel>
      </Tabs>
    </Stack>
  )
}
