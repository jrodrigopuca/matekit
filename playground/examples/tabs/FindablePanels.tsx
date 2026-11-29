import { useState } from 'react'
import { Stack, Tab, TabList, TabPanel, Tabs } from '@matekit/react'

// `findable`: find in page (Ctrl+F or ⌘F) also searches hidden panels. Search for
// "Quinoa" and the browser reveals it: the Grains tab is selected, with the native
// `beforematch` event in `onValueChange`.
export default function FindablePanels() {
  const [how, setHow] = useState('')
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 420px)' }}>
      <Tabs defaultValue="fruit" onValueChange={(next, event) => setHow(`${next}, by ${event.type}`)}>
        <TabList aria-label="Pantry">
          <Tab value="fruit">Fruit</Tab>
          <Tab value="grains">Grains</Tab>
          <Tab value="spices">Spices</Tab>
        </TabList>
        <TabPanel value="fruit" findable style={{ padding: 16 }}>Apple, Banana, Cherry.</TabPanel>
        <TabPanel value="grains" findable style={{ padding: 16 }}>Barley, Oats, Quinoa.</TabPanel>
        <TabPanel value="spices" findable style={{ padding: 16 }}>Cumin, Nutmeg, Saffron.</TabPanel>
      </Tabs>
      <p>{how ? `Selected: ${how}` : 'Search the page for "Quinoa".'}</p>
    </Stack>
  )
}
