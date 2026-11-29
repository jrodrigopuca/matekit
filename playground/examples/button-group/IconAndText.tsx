import { useState } from 'react'
import { ButtonGroup, ButtonGroupItem, HomeIcon, SearchIcon } from '@matekit/react'

// An icon before the text, like in a Button. Without `required`, pressing the chosen one clears it.
export default function IconAndText() {
  const [place, setPlace] = useState<string | null>('home')
  return (
    <ButtonGroup variant="connected" label="Place" selectionMode="single" value={place} onValueChange={setPlace}>
      <ButtonGroupItem value="home">
        <HomeIcon filled={place === 'home'} />
        Home
      </ButtonGroupItem>
      <ButtonGroupItem value="search">
        <SearchIcon />
        Search
      </ButtonGroupItem>
    </ButtonGroup>
  )
}
