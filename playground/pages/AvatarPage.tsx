import { useState } from 'react'
import { Avatar, ChipAvatar, ChipLabel, InputChip, List, ListItem, ListItemCheckbox, ListItemHeadline, ListItemLeading, Search, SearchBar, SearchBarTrailing } from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/avatar/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/avatar/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const SIZES = ['24', '32', '40'] as const

function TryIt() {
  const [size, setSize] = useState<(typeof SIZES)[number]>('40')
  const [initials, setInitials] = useState('AR')
  const [label, setLabel] = useState('Ana Ruiz')
  const px = Number(size) as 24 | 32 | 40
  const attrs = `${size === '40' ? '' : ` size={${size}}`}${label ? ` label=${JSON.stringify(label)}` : ''}`
  return (
    <>
      <Knobs>
        <EnumKnob label="size" value={size} options={SIZES} onChange={setSize} />
        <TextKnob label="Initials (empty: person icon)" value={initials} onChange={setInitials} />
        <TextKnob label="label (empty: decorative)" value={label} onChange={setLabel} />
      </Knobs>
      <TryItStage code={`<Avatar${attrs}${initials ? `>${initials}</Avatar>` : ' />'}`}>
        <Avatar size={px} label={label}>{initials}</Avatar>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: contenidos por tamaño y el avatar dentro de los componentes que ya traen el círculo.
function TestBench() {
  return (
    <>
      <h3>Contents and sizes</h3>
      <div id="pg-avatar-matrix" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', gap: 16, alignItems: 'center' }}>
        {['A', 'AR', 'WW', undefined].flatMap((text) =>
          ([24, 32, 40] as const).map((size) => <Avatar key={`${text}-${size}`} size={size}>{text}</Avatar>),
        )}
      </div>
      <h3>Inside other components</h3>
      <div id="pg-avatar-slots" style={{ display: 'grid', gap: 16, maxInlineSize: 360, justifyItems: 'start' }}>
        <List aria-label="People" style={{ inlineSize: '100%' }}>
          <ListItem>
            <ListItemLeading variant="avatar"><Avatar>AR</Avatar></ListItemLeading>
            <ListItemHeadline>In a list</ListItemHeadline>
          </ListItem>
          <ListItem>
            <ListItemLeading variant="avatar">
              <ListItemCheckbox label="Select Bruno Díaz"><Avatar>BD</Avatar></ListItemCheckbox>
            </ListItemLeading>
            <ListItemHeadline>With a checkbox</ListItemHeadline>
          </ListItem>
        </List>
        <InputChip removeOnly onRemove={() => {}}><ChipAvatar><Avatar>AR</Avatar></ChipAvatar><ChipLabel>In a chip</ChipLabel></InputChip>
        <Search>
          <SearchBar aria-label="Search" placeholder="In a search bar">
            <SearchBarTrailing><Avatar>AR</Avatar></SearchBarTrailing>
          </SearchBar>
        </Search>
      </div>
    </>
  )
}

export const avatarDoc: ComponentDoc = {
  components: ['Avatar'],
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A person or an account: the author of a message, a member of a group, the signed-in user.',
      'Next to the written name, or alone with an accessible name.',
    ],
    instead: [
      <><a href="#icons">Icon</a> for something that is not a person or an account.</>,
      <><a href="#shapes">Shape</a> to clip a picture with another shape.</>,
    ],
  },
  anatomy: {
    tree: { name: 'Avatar', required: true, note: 'initials or an icon' },
    note: (
      <p>
        The photo covers the initials. Of a longer text, only the first two characters show: write the initials, not the
        name. Without a photo or children, a person icon.
      </p>
    ),
  },
  examples: [
    { id: 'sizes', title: 'Sizes', file: ex.Sizes! },
    { id: 'fallback', title: 'When the photo fails', file: ex.Fallback! },
    { id: 'in-list', title: 'In a list', file: ex.InList! },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      { title: 'Decorative by default', body: 'Without a name it is hidden from screen readers, so a name written next to it is not read twice.' },
      {
        title: 'With a name',
        body: <><code>alt</code> or <code>label</code> make it an image with that name, also when the photo fails.</>,
      },
      { title: 'Not a control', body: 'To open an account menu, put it inside a button or a link that has the name.' },
      { title: 'High contrast', body: 'In forced colors the circle is drawn with a border.' },
    ],
  },
  decisions: [
    {
      text: 'The photo is a CSS background: an <img> that fails draws its broken-image icon over the initials in Chrome and Safari. In exchange, there is no lazy loading or srcset.',
      adrs: [60],
    },
    { text: 'Universal: the fallback needs no JavaScript.', adrs: [3, 60] },
  ],
  testBench: TestBench,
}

export function AvatarPage() {
  return <ComponentPage doc={avatarDoc} />
}
