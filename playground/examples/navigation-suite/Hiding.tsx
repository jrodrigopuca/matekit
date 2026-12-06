import { useState } from 'react'
import { HomeIcon, NavigationSuite, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, StarIcon, Stack, Switch } from '@matekit/react'

const frame = { display: 'flex', minHeight: 200, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16, overflow: 'hidden' }

// A conversation on a phone needs the whole height (the on-screen keyboard takes half of it):
// `compactLayout="none"` hides the suite where `auto` would show the bar, keeps the bar in a short
// window that fits two panes (840 px wide or more) and the rail in wider ones, with CSS only. `layout="none"` hides it in every window (a full-screen task). Hidden, it
// leaves the accessibility tree and the Tab order. Resize the window to see both.
export default function Hiding() {
  const [conversation, setConversation] = useState(false)
  return (
    <Stack gap={200} style={{ inlineSize: '100%' }}>
      <Switch checked={conversation} onChange={(e) => setConversation(e.target.checked)}>In a conversation</Switch>
      <div style={{ ...frame, alignItems: 'flex-end' }}>
        <NavigationSuite aria-label="Example" compactLayout={conversation ? 'none' : 'bar'} style={{ flex: 1 }}>
          <NavigationSuiteItem current>
            <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
            <NavigationSuiteItemLabel>Chats</NavigationSuiteItemLabel>
          </NavigationSuiteItem>
          <NavigationSuiteItem>
            <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
            <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
          </NavigationSuiteItem>
        </NavigationSuite>
      </div>
    </Stack>
  )
}
