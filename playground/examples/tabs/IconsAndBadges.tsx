import { Badge, HomeIcon, SearchIcon, SettingsIcon, Stack, StarIcon, Tab, TabList, Tabs } from '@matekit/react'

// An icon-only tab needs `aria-label`. A Badge goes inside the tab;
// its `label` is added to the tab's name ("Starred, 3 new").
export default function IconsAndBadges() {
  return (
    <Stack style={{ inlineSize: 'min(100%, 420px)' }}>
      <Tabs defaultValue="home">
        <TabList aria-label="Sections">
          <Tab value="home" aria-label="Home"><HomeIcon /></Tab>
          <Tab value="starred" aria-label="Starred">
            <StarIcon />
            <Badge label="3 new">3</Badge>
          </Tab>
          <Tab value="search" aria-label="Search"><SearchIcon /></Tab>
          <Tab value="settings" aria-label="Settings" disabled><SettingsIcon /></Tab>
        </TabList>
      </Tabs>
    </Stack>
  )
}
