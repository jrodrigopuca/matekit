import { useState } from 'react'
import { BookmarkIcon, ButtonGroup, ButtonGroupIconItem, EditIcon, FavoriteIcon, StarIcon, Tooltip } from '@matekit/react'

const ITEMS = [
  { value: 'edit', label: 'Edit', Icon: EditIcon },
  { value: 'star', label: 'Star', Icon: StarIcon },
  { value: 'save', label: 'Save', Icon: BookmarkIcon },
  { value: 'like', label: 'Like', Icon: FavoriteIcon },
]

// Any number selected; `value` is the list in click order. A Tooltip shows each label.
export default function MultipleSelection() {
  const [chosen, setChosen] = useState<string[]>(['edit'])
  return (
    <ButtonGroup variant="connected" label="Format" selectionMode="multiple" value={chosen} onValueChange={setChosen}>
      {ITEMS.map(({ value, label, Icon }) => (
        <Tooltip key={value}>
          <ButtonGroupIconItem value={value} label={label}>
            <Icon filled={chosen.includes(value)} />
          </ButtonGroupIconItem>
        </Tooltip>
      ))}
    </ButtonGroup>
  )
}
