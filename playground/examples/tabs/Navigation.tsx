import { useState } from 'react'
import { Stack, TabLink, TabNav } from '@matekit/react'

const PAGES = ['Profile', 'Security', 'Payments']

// Tabs that change the page are links: TabNav is a <nav> and `current` sets aria-current="page".
// In an app, the router decides `current` and the link navigates (here it only updates state).
export default function Navigation() {
  const [page, setPage] = useState('Profile')
  return (
    <Stack style={{ inlineSize: 'min(100%, 420px)' }}>
      <TabNav aria-label="Account">
        {PAGES.map((p) => (
          <TabLink
            key={p}
            href={`/account/${p.toLowerCase()}`}
            current={page === p}
            onClick={(e) => {
              e.preventDefault()
              setPage(p)
            }}
          >
            {p}
          </TabLink>
        ))}
      </TabNav>
    </Stack>
  )
}
