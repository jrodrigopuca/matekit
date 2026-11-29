import { useState } from 'react'
import { Button, CheckIcon, Menu, MenuContent, MenuDivider, MenuItem, MenuItemLeading, MenuTrigger } from '@matekit/react'

const SORTS = { name: 'Name', date: 'Date', size: 'Size' }
type Sort = keyof typeof SORTS

// `type="radio"` picks one of several; `type="checkbox"` toggles. preventDefault() keeps it open.
export default function SelectableItems() {
  const [sort, setSort] = useState<Sort>('name')
  const [hidden, setHidden] = useState(false)
  return (
    <Menu>
      <MenuTrigger>
        <Button variant="tonal">Sort: {SORTS[sort]}</Button>
      </MenuTrigger>
      <MenuContent>
        {(Object.keys(SORTS) as Sort[]).map((s) => (
          <MenuItem key={s} type="radio" selected={sort === s} onSelect={() => setSort(s)}>
            <MenuItemLeading>{sort === s ? <CheckIcon /> : null}</MenuItemLeading>
            {SORTS[s]}
          </MenuItem>
        ))}
        <MenuDivider />
        <MenuItem
          type="checkbox"
          selected={hidden}
          onSelect={(e) => {
            e.preventDefault()
            setHidden(!hidden)
          }}
        >
          <MenuItemLeading>{hidden ? <CheckIcon /> : null}</MenuItemLeading>
          Show hidden files
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
