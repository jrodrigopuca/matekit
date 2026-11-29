import { useState } from 'react'
import { Checkbox, Stack } from '@matekit/react'

const FRUITS = ['Apple', 'Banana', 'Orange']

// The parent is indeterminate while only some children are checked.
export default function SelectAll() {
  const [picked, setPicked] = useState<string[]>(['Banana'])
  const all = picked.length === FRUITS.length
  const some = picked.length > 0 && !all
  return (
    <Stack>
      <Checkbox checked={all} indeterminate={some} onChange={() => setPicked(all ? [] : FRUITS)}>
        All fruits
      </Checkbox>
      <Stack style={{ paddingInlineStart: 32 }}>
        {FRUITS.map((fruit) => (
          <Checkbox
            key={fruit}
            checked={picked.includes(fruit)}
            onChange={(e) => setPicked(e.target.checked ? [...picked, fruit] : picked.filter((p) => p !== fruit))}
          >
            {fruit}
          </Checkbox>
        ))}
      </Stack>
    </Stack>
  )
}
