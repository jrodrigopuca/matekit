import { useState } from 'react'
import { Checkbox, CheckboxGroup, CheckboxGroupLabel, CheckboxGroupSupporting } from '@matekit/react'

const accounts = ['Work', 'Home', 'Newsletter']

// The group names the set and describes it; with `error`, every box and the text turn red.
export default function Group() {
  const [on, setOn] = useState<string[]>(['Work'])
  const none = on.length === 0
  const toggle = (account: string, checked: boolean) =>
    setOn((list) => (checked ? [...list, account] : list.filter((a) => a !== account)))
  return (
    <CheckboxGroup error={none}>
      <CheckboxGroupLabel>Accounts that notify</CheckboxGroupLabel>
      {accounts.map((account) => (
        <Checkbox
          key={account}
          name="accounts"
          value={account}
          checked={on.includes(account)}
          onChange={(e) => toggle(account, e.target.checked)}
        >
          {account}
        </Checkbox>
      ))}
      <CheckboxGroupSupporting>{none ? 'Pick at least one account' : 'New mail alerts come from these'}</CheckboxGroupSupporting>
    </CheckboxGroup>
  )
}
