import { useEffect, useState, type ReactNode } from 'react'
import {
  AssistChip,
  BookmarkIcon,
  Button,
  ChipGroup,
  DeleteIcon,
  EditIcon,
  FilterChip,
  IconButton,
  InfoIcon,
  RichTooltip,
  RichTooltipActions,
  RichTooltipContent,
  RichTooltipSubhead,
  RichTooltipSupporting,
  RichTooltipTrigger,
  SettingsIcon,
  ShareIcon,
  StarIcon,
  Tooltip,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/tooltip/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/tooltip/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

type Kind = 'plain' | 'rich'

function TryIt() {
  const [kind, setKind] = useState<Kind>('plain')
  const [text, setText] = useState('')
  const [actions, setActions] = useState(false)
  const code =
    kind === 'plain'
      ? `<Tooltip${text ? ` text=${JSON.stringify(text)}` : ''}>\n  <IconButton label="Edit"><EditIcon /></IconButton>\n</Tooltip>`
      : `<RichTooltip>\n  <RichTooltipTrigger><IconButton label="About backups"><InfoIcon /></IconButton></RichTooltipTrigger>\n  <RichTooltipContent>\n    <RichTooltipSubhead>Automatic backups</RichTooltipSubhead>\n    <RichTooltipSupporting>A copy is saved every night.</RichTooltipSupporting>${actions ? '\n    <RichTooltipActions><Button variant="text" size="sm">Configure</Button></RichTooltipActions>' : ''}\n  </RichTooltipContent>\n</RichTooltip>`
  return (
    <>
      <Knobs>
        <EnumKnob label="Kind" value={kind} options={['plain', 'rich'] as const} onChange={setKind} />
        {kind === 'plain' ? (
          <TextKnob label="text (empty: shows the label)" value={text} onChange={setText} />
        ) : (
          <BoolKnob label="Actions" value={actions} onChange={setActions} />
        )}
      </Knobs>
      <TryItStage code={code}>
        {kind === 'plain' ? (
          <Tooltip key={text} text={text || undefined}>
            <IconButton label="Edit"><EditIcon /></IconButton>
          </Tooltip>
        ) : (
          <RichTooltip key={String(actions)}>
            <RichTooltipTrigger>
              <IconButton label="About backups"><InfoIcon /></IconButton>
            </RichTooltipTrigger>
            <RichTooltipContent>
              <RichTooltipSubhead>Automatic backups</RichTooltipSubhead>
              <RichTooltipSupporting>A copy is saved every night.</RichTooltipSupporting>
              {actions && (
                <RichTooltipActions>
                  <Button variant="text" size="sm">Configure</Button>
                </RichTooltipActions>
              )}
            </RichTooltipContent>
          </RichTooltip>
        )}
      </TryItStage>
    </>
  )
}

// Banco de pruebas: los casos de antes, controlados para abrir uno desde la URL
// (#tooltip?open=plain|description|rich|actions), y los botones fijos en las esquinas, que solo se
// dibujan si la URL lo pide (#tooltip?corners): taparían la página de documentación.
type Case = 'plain' | 'description' | 'rich' | 'actions'
const CASES: Case[] = ['plain', 'description', 'rich', 'actions']
const params = () => new URLSearchParams(location.hash.split('?')[1] ?? '')
const urlCase = (): Case | null => {
  const value = params().get('open')
  return CASES.includes(value as Case) ? (value as Case) : null
}
const LONG = ['Weekly deals on kitchen appliances', 'Free shipping nationwide', 'Interest-free installments with selected cards']

function TestBench() {
  const [forced, setForced] = useState<Case | null>(urlCase)
  const [corners, setCorners] = useState(() => params().has('corners'))
  const [log, setLog] = useState<string[]>([])
  useEffect(() => {
    const onHash = () => {
      setForced(urlCase())
      if (params().has('corners')) setCorners(true)
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  const note = (text: string) => setLog((l) => [text, ...l].slice(0, 5))
  // Abierto desde la URL hasta que se cierre una vez; después, no controlado.
  const control = (c: Case) => (forced === c ? { open: true, onOpenChange: (open: boolean) => !open && setForced(null) } : {})

  return (
    <>
      <h3>Plain</h3>
      <div className="pg-row" style={{ alignItems: 'start' }}>
        <Labeled label="Icon bar (the next one shows right away)">
          <div style={{ display: 'flex', gap: 4 }}>
            <Tooltip {...control('plain')}>
              <IconButton label="Edit" onClick={() => note('Edit')}><EditIcon /></IconButton>
            </Tooltip>
            <Tooltip><IconButton label="Share" onClick={() => note('Share')}><ShareIcon /></IconButton></Tooltip>
            <Tooltip><IconButton label="Add to bookmarks" onClick={() => note('Bookmarks')}><BookmarkIcon /></IconButton></Tooltip>
            <Tooltip><IconButton label="Delete" onClick={() => note('Delete')}><DeleteIcon /></IconButton></Tooltip>
          </div>
        </Labeled>
        <Labeled label="Description (aria-describedby)">
          <Tooltip {...control('description')} text="A copy is also saved to the cloud, in the Projects folder">
            <Button variant="tonal" onClick={() => note('Save')}>Save</Button>
          </Tooltip>
        </Labeled>
      </div>

      <h3>Rich</h3>
      <div className="pg-row" style={{ alignItems: 'start' }}>
        <Labeled label="Without actions (a tooltip)">
          <RichTooltip {...control('rich')}>
            <RichTooltipTrigger><IconButton label="About backups"><InfoIcon /></IconButton></RichTooltipTrigger>
            <RichTooltipContent>
              <RichTooltipSubhead>Automatic backups</RichTooltipSubhead>
              <RichTooltipSupporting>A copy of your projects is saved every night. The last 30 days are kept.</RichTooltipSupporting>
            </RichTooltipContent>
          </RichTooltip>
        </Labeled>
        <Labeled label="With actions (non-modal dialog, opens with a click)">
          <RichTooltip {...control('actions')}>
            <RichTooltipTrigger><IconButton variant="tonal" label="Backup settings"><SettingsIcon /></IconButton></RichTooltipTrigger>
            <RichTooltipContent>
              <RichTooltipSubhead>Automatic backups</RichTooltipSubhead>
              <RichTooltipSupporting>A copy is saved every night. You can change the time or turn them off.</RichTooltipSupporting>
              <RichTooltipActions>
                <Button variant="text" size="sm" onClick={() => note('Configure')}>Configure</Button>
                <Button variant="text" size="sm" onClick={() => note('Learn more')}>Learn more</Button>
              </RichTooltipActions>
            </RichTooltipContent>
          </RichTooltip>
        </Labeled>
      </div>

      <h3>Chips with long text</h3>
      <div style={{ maxInlineSize: 260 }}>
        <ChipGroup aria-label="Offers">
          {LONG.map((label) => (
            <Tooltip key={label}>
              <FilterChip>{label}</FilterChip>
            </Tooltip>
          ))}
          <Tooltip>
            <AssistChip onClick={() => note('Featured')}><StarIcon />See all the featured products of the month</AssistChip>
          </Tooltip>
        </ChipGroup>
      </div>
      <p className="site-caption" aria-live="polite">
        Last events: {log.length ? log.join(' · ') : '—'}
      </p>

      <h3>Near the edges</h3>
      <p className="site-caption">
        Four filled buttons fixed at the window corners: at the top the tooltip does not fit above, so it goes below, and it
        shifts so as not to leave the sides. They cover the page while drawn, so only on request:{' '}
        <a href="#tooltip?corners">draw the corner buttons</a>.
      </p>
      {corners &&
        (
          [
            ['Top left corner, with a longer text', { left: 8, top: 8 }],
            ['Top right corner, with a longer text', { right: 8, top: 8 }],
            ['Bottom left corner', { left: 8, bottom: 8 }],
            ['Bottom right corner', { right: 8, bottom: 8 }],
          ] as const
        ).map(([label, at]) => (
          <div key={label} style={{ position: 'fixed', zIndex: 1, ...at }}>
            <Tooltip><IconButton variant="filled" label={label}><InfoIcon /></IconButton></Tooltip>
          </div>
        ))}
    </>
  )
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <span className="site-caption">{label}</span>
      {children}
    </div>
  )
}

export const tooltipDoc: ComponentDoc = {
  components: [
    'Tooltip',
    'RichTooltip',
    'RichTooltipTrigger',
    'RichTooltipContent',
    'RichTooltipSubhead',
    'RichTooltipSupporting',
    'RichTooltipActions',
  ],
  summary: (
    <p>
      A short label or description that appears next to a control on hover, keyboard focus or a long press. The plain one
      is a line of text; the rich one adds a subhead and, optionally, actions.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/tooltips/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Naming icon buttons, whose label is not visible.',
      'Showing the full text of a truncated label, like a long chip.',
      'A short description the control’s name does not give (with text).',
      'A brief explanation with a link or setting next to it (rich, with actions).',
    ],
    instead: [
      'Visible text, when the information is needed to use the control: tooltips are easy to miss and absent on touch until a long press.',
      <><a href="#snackbar">Snackbar</a> to confirm what an action did.</>,
      <><a href="#dialog">Dialog</a> for content that needs a decision.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'RichTooltip',
      note: 'renders no element',
      children: [
        { name: 'RichTooltipTrigger', required: true, note: 'wraps a button' },
        {
          name: 'RichTooltipContent',
          required: true,
          note: 'the popover',
          children: [
            { name: 'RichTooltipSubhead' },
            { name: 'RichTooltipSupporting' },
            { name: 'RichTooltipActions', note: 'turns it into a dialog' },
          ],
        },
      ],
    },
    note: (
      <>
        <p>
          <code>Tooltip</code> has no parts: it wraps its trigger, adds attributes and the <code>ref</code> to it, and renders
          the tooltip (a popover with <code>role="tooltip"</code>) right after it.
        </p>
        <p>
          Both take a single element child that passes <code>ref</code>, <code>style</code> and the <code>aria-*</code>{' '}
          props on (IconButton, Button, the chips, <code>Interactive</code> and native elements do); anything else throws{' '}
          <code>MK_TRIGGER_NOT_ELEMENT</code>. A plain tooltip without <code>text</code> whose trigger has no name throws{' '}
          <code>MK_TOOLTIP_NO_TEXT</code>.
        </p>
      </>
    ),
  },
  examples: [
    { id: 'description', title: 'Description', file: ex.Description! },
    { id: 'with-a-menu', title: 'On a menu button', file: ex.WithMenu! },
    { id: 'truncated-labels', title: 'Truncated labels', file: ex.TruncatedChips! },
    { id: 'rich', title: 'Rich', file: ex.Rich! },
    { id: 'rich-with-actions', title: 'Rich with actions', file: ex.RichWithActions! },
  ],
  tryIt: TryIt,
  accessibility: {
    keyboard: {
      columns: ['Tooltip, rich without actions', 'Rich with actions'],
      rows: [
        { keys: ['Tab'], actions: ['Focus on the trigger shows it; leaving hides it', 'From the trigger, enters the actions'] },
        { keys: ['Enter', 'Space'], actions: ['Activates the trigger and hides it', 'Opens or closes it'] },
        { keys: ['Escape'], actions: ['Hides it without moving focus', 'Closes it and returns focus to the trigger'] },
      ],
    },
    notes: [
      {
        title: 'Name or description',
        body: (
          <>
            Without <code>text</code>, a plain tooltip repeats the trigger’s name and is hidden from screen readers. With{' '}
            <code>text</code>, or a rich tooltip without actions, it is the trigger’s description (
            <code>aria-describedby</code>): don’t repeat the name there.
          </>
        ),
      },
      {
        title: 'Timing',
        body: 'Shows with the pointer after 500 ms (right away if another one is visible); hides 600 ms after the pointer leaves the trigger and the tooltip, so the pointer can move over it. On touch, a long press shows it. Only one at a time.',
      },
      {
        title: 'Links on iPhone',
        body: 'A long press on a link opens the system menu instead of the tooltip. This is expected: that menu is how people open the link in another tab. The link still needs its own accessible name.',
      },
      {
        title: 'With actions',
        body: (
          <>
            A non-modal dialog (<code>role="dialog"</code>, named by the subhead): the trigger gets{' '}
            <code>aria-haspopup="dialog"</code>, <code>aria-expanded</code> and <code>aria-controls</code>. A click outside
            or moving focus elsewhere closes it.
          </>
        ),
      },
      { title: 'No interactive content', body: 'A plain tooltip holds only text: for actions, use the rich one with RichTooltipActions.' },
    ],
  },
  diagnostics: ['MK_TOOLTIP_NO_TEXT', 'MK_TRIGGER_NOT_ELEMENT'],
  decisions: [
    { text: 'Name or description by whether there is text; rich with actions is a non-modal dialog.', adrs: [21] },
    { text: 'A popover in the top layer placed with CSS anchor positioning, with a fallback where it is missing.', adrs: [7, 21] },
    { text: <>Opening uses <code>open</code>, <code>defaultOpen</code> and <code>onOpenChange(open, reason)</code>.</>, adrs: [34] },
  ],
  testBench: TestBench,
  testBenchNote: (
    <>
      Open a case from the URL with <code>#tooltip?open=plain</code> (also <code>description</code>, <code>rich</code> and{' '}
      <code>actions</code>); <code>#tooltip?corners</code> draws the buttons at the window corners.
    </>
  ),
}

export function TooltipPage() {
  return <ComponentPage doc={tooltipDoc} />
}
