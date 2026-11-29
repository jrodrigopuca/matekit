import { Badge, Tab, TabList, TabPanel, Tabs } from '@matekit/react'

// In a tab, the badge goes after the label; it joins the tab's accessible name
// ("Inbox 12 unread").
export default function InTabs() {
  return (
    <Tabs defaultValue="inbox" style={{ inlineSize: 'min(100%, 360px)' }}>
      <TabList aria-label="Mail">
        <Tab value="inbox">
          Inbox
          <Badge label="12 unread">12</Badge>
        </Tab>
        <Tab value="sent">Sent</Tab>
      </TabList>
      <TabPanel value="inbox">12 unread messages.</TabPanel>
      <TabPanel value="sent">Nothing new.</TabPanel>
    </Tabs>
  )
}
