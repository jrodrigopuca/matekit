import { useState } from 'react'
import {
  BookmarkIcon,
  DeleteIcon,
  EditIcon,
  Menu,
  MenuContent,
  MenuDivider,
  MenuItem,
  MenuItemLeading,
  ShareIcon,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  type SplitButtonSize,
  type SplitButtonVariant,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { EnumKnob, Knobs, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/split-button/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/split-button/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const SIZES: SplitButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const VARIANTS: SplitButtonVariant[] = ['filled', 'tonal', 'elevated', 'outlined']
type Disabled = 'none' | 'all' | 'action' | 'trigger'

function TryIt() {
  const [size, setSize] = useState<SplitButtonSize>('sm')
  const [variant, setVariant] = useState<SplitButtonVariant>('filled')
  const [disabled, setDisabled] = useState<Disabled>('none')
  const [last, setLast] = useState('none')

  const code = [
    ['<SplitButton', variant !== 'filled' && `variant="${variant}"`, size !== 'sm' && `size="${size}"`, disabled === 'all' && 'disabled']
      .filter(Boolean)
      .join(' ') + '>',
    `  <SplitButtonAction${disabled === 'action' ? ' disabled' : ''} onClick={send}><ShareIcon />Send</SplitButtonAction>`,
    '  <Menu>',
    `    <SplitButtonTrigger label="More send options"${disabled === 'trigger' ? ' disabled' : ''} />`,
    '    <MenuContent>…</MenuContent>',
    '  </Menu>',
    '</SplitButton>',
  ].join('\n')

  return (
    <>
      <Knobs>
        <EnumKnob label="Variant" value={variant} options={VARIANTS} onChange={setVariant} />
        <EnumKnob label="Size" value={size} options={SIZES} onChange={setSize} />
        <EnumKnob<Disabled>
          label="Disabled"
          value={disabled}
          options={['none', 'all', 'action', 'trigger']}
          names={{ none: 'None', all: 'Both', action: 'Action', trigger: 'Trigger' }}
          onChange={setDisabled}
        />
      </Knobs>
      <TryItStage code={code} log={<p className="site-caption" aria-live="polite">Last action: {last}</p>}>
        <SplitButton variant={variant} size={size} disabled={disabled === 'all'}>
          <SplitButtonAction disabled={disabled === 'action'} onClick={() => setLast('Send')}>
            <ShareIcon />
            Send
          </SplitButtonAction>
          <Menu>
            <SplitButtonTrigger label="More send options" disabled={disabled === 'trigger'} />
            <MenuContent>
              <MenuItem onSelect={() => setLast('Schedule send')}>
                <MenuItemLeading>
                  <BookmarkIcon />
                </MenuItemLeading>
                Schedule send
              </MenuItem>
              <MenuItem onSelect={() => setLast('Edit before sending')}>
                <MenuItemLeading>
                  <EditIcon />
                </MenuItemLeading>
                Edit before sending
              </MenuItem>
              <MenuDivider />
              <MenuItem onSelect={() => setLast('Discard')}>
                <MenuItemLeading>
                  <DeleteIcon />
                </MenuItemLeading>
                Discard
              </MenuItem>
            </MenuContent>
          </Menu>
        </SplitButton>
      </TryItStage>
    </>
  )
}

// Banco de pruebas: estilos por tamaño y deshabilitado, en inglés. El nombre del disparador es el
// texto por defecto ("More options"), como en la página de antes.
function TestBench() {
  return (
    <>
      <h3>Styles and sizes</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(5, max-content)', alignItems: 'center' }}>
        <span />
        {VARIANTS.map((v) => (
          <span key={v} className="pg-col-head">
            {v}
          </span>
        ))}
        {SIZES.map((s) => (
          <SizeRow key={s} size={s} />
        ))}
      </div>

      <h3>Disabled</h3>
      <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, max-content)', alignItems: 'center' }}>
        <span />
        {['Both', 'Action', 'Trigger'].map((h) => (
          <span key={h} className="pg-col-head">
            {h}
          </span>
        ))}
        {VARIANTS.map((v) => (
          <DisabledRow key={v} variant={v} />
        ))}
      </div>
    </>
  )
}

function Case({ variant, size, disabled = 'none' }: { variant: SplitButtonVariant; size?: SplitButtonSize; disabled?: Disabled }) {
  return (
    <SplitButton variant={variant} size={size} disabled={disabled === 'all'}>
      <SplitButtonAction disabled={disabled === 'action'}>Save</SplitButtonAction>
      <Menu>
        <SplitButtonTrigger disabled={disabled === 'trigger'} />
        <MenuContent>
          <MenuItem>Save as</MenuItem>
          <MenuItem>Save a copy</MenuItem>
        </MenuContent>
      </Menu>
    </SplitButton>
  )
}

function SizeRow({ size }: { size: SplitButtonSize }) {
  return (
    <>
      <span className="pg-row-head">{size}</span>
      {VARIANTS.map((v) => (
        <span key={v}>
          <Case variant={v} size={size} />
        </span>
      ))}
    </>
  )
}

function DisabledRow({ variant }: { variant: SplitButtonVariant }) {
  return (
    <>
      <span className="pg-row-head">{variant}</span>
      {(['all', 'action', 'trigger'] as const).map((d) => (
        <span key={d}>
          <Case variant={variant} disabled={d} />
        </span>
      ))}
    </>
  )
}

export const splitButtonDoc: ComponentDoc = {
  components: ['SplitButton', 'SplitButtonAction', 'SplitButtonTrigger'],
  summary: (
    <p>
      A main action joined to a button with an arrow that opens a menu of related actions. They are two buttons (two Tab
      stops); the menu is matekit's <code>Menu</code>, written around the trigger.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/split-button/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'One action that people take most of the time, with a few variations close at hand (Send, Schedule send).',
      'Saving or exporting with a default and alternatives (Save, Save as, Save a copy).',
    ],
    instead: [
      <><a href="#button">Button</a> when there is a single action with no variations.</>,
      <><a href="#menu">Menu</a> on an icon button when no action is the obvious default.</>,
      <><a href="#button-group">ButtonGroup</a> when the related actions should all be visible.</>,
      <><a href="#fab-menu">FabMenu</a> for the main action of a screen that opens related ones.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'SplitButton',
      required: true,
      children: [
        { name: 'SplitButtonAction', required: true, note: 'the main action' },
        {
          name: 'Menu',
          required: true,
          children: [
            { name: 'SplitButtonTrigger', required: true, note: 'the arrow' },
            { name: 'MenuContent', required: true, children: [{ name: 'MenuItem' }] },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          <code>variant</code>, <code>size</code> and <code>disabled</code> go on <code>SplitButton</code> and reach both
          parts. A part outside its <code>SplitButton</code>, or the trigger outside a <code>Menu</code>, throws{' '}
          <code>MK_PART_OUTSIDE_PARENT</code>.
        </p>
        <p>
          The outer <code>&lt;div&gt;</code> has no role; to group the two buttons for a screen reader, pass{' '}
          <code>role="group"</code> and a name.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'variants', title: 'Variants', description: <p>The Button styles except <code>text</code>, which neither the kit nor Compose has.</p>, file: ex.Variants! },
    {
      id: 'sizes',
      title: 'Sizes',
      description: <p>Material 3 Expressive sizes from 32 to 136 px tall, like the Button. The inner corners grow on hover and press.</p>,
      file: ex.Sizes!,
      stage: 'start',
    },
    { id: 'disabled', title: 'Disabled', file: ex.Disabled! },
    {
      id: 'in-a-toolbar',
      title: 'In a toolbar',
      description: (
        <p>
          In a <a href="#toolbar">Toolbar</a> the two buttons stop being two Tab stops: they join the toolbar's roving
          focus, which gives each run of buttons one stop. Next to a text field (a chat composer), Tab goes from the field to
          the action and the next Tab leaves the toolbar; the menu button is reached with → from the action. That is the
          APG toolbar pattern, not a bug: name the menu button ("More send options") so it is found by arrow.
        </p>
      ),
      file: ex.InAToolbar!,
    },
  ],
  tryIt: TryIt,
  strings: ['splitButton'],
  accessibility: {
    keyboard: {
      rows: [
        { keys: ['Tab'], actions: ['Moves to the action, then to the menu button: two Tab stops. Inside a Toolbar, one: the toolbar\'s roving focus reaches the menu button with →.'] },
        { keys: ['Enter', 'Space'], actions: ['On the action, activates it. On the menu button, opens the menu and focuses the first item.'] },
        { keys: ['↓'], actions: ['On the menu button, opens the menu and focuses the first item.'] },
        { keys: ['↑'], actions: ['On the menu button, opens the menu and focuses the last item.'] },
        { keys: ['Escape'], actions: ['Closes the menu and returns focus to the menu button.'] },
      ],
    },
    notes: [
      {
        title: 'Pattern',
        body: (
          <>
            The menu button is a WAI-ARIA APG menu button: <code>aria-haspopup="menu"</code> and <code>aria-expanded</code>.
            Choosing an item closes the menu and returns focus to it.
          </>
        ),
      },
      {
        title: 'Name',
        body: (
          <>
            The menu button only shows an arrow, so its <code>label</code> is its name. It defaults to "More options"; with
            several split buttons on the screen, name the options ("More send options").
          </>
        ),
      },
      { title: 'Motion', body: 'While open, the menu button becomes fully round and the arrow rotates 180°; with reduced motion, without animation.' },
    ],
  },
  diagnostics: ['MK_PART_OUTSIDE_PARENT'],
  decisions: [
    { text: 'Two buttons with two Tab stops, not a toolbar with arrows: the action is a button and the other one an APG menu button, as in Compose.', adrs: [32] },
    { text: 'Inside a Toolbar its buttons are toolbar items: one Tab stop per run, the menu button by arrow.', adrs: [32, 27] },
    { text: "The menu is matekit's Menu around the trigger, so opening, keyboard and focus are the Menu's.", adrs: [32, 7] },
    { text: 'Style, size and disabled reach both parts by context; the shape is CSS over Group.', adrs: [32, 17] },
  ],
  testBench: TestBench,
}

export function SplitButtonPage() {
  return <ComponentPage doc={splitButtonDoc} />
}
