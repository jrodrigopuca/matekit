import { useState } from 'react'
import {
  Badge,
  HomeIcon,
  NavigationBar,
  NavigationBarItem,
  NavigationBarItemIcon,
  NavigationBarItemLabel,
  NavigationRail,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  StarIcon,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { EnumKnob, Knobs, TextKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/badge/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/badge/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

function TryIt() {
  const [content, setContent] = useState('3')
  const [label, setLabel] = useState('3 new')
  const [place, setPlace] = useState<'alone' | 'destination'>('destination')
  const badge = <Badge label={label}>{content || undefined}</Badge>
  const badgeCode = `<Badge label=${JSON.stringify(label)}${content ? `>${content}</Badge>` : ' />'}`
  return (
    <>
      <Knobs>
        <TextKnob label="Content (empty: small)" value={content} onChange={setContent} />
        <TextKnob label="label" value={label} onChange={setLabel} />
        <EnumKnob label="Where" value={place} options={['alone', 'destination'] as const} names={{ alone: 'Alone', destination: 'On a destination' }} onChange={setPlace} />
      </Knobs>
      <TryItStage
        code={
          place === 'alone'
            ? badgeCode
            : `<NavigationBarItem href="/favorites">\n  <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>\n  <NavigationBarItemLabel>Favorites</NavigationBarItemLabel>\n  ${badgeCode}\n</NavigationBarItem>`
        }
      >
        {place === 'alone' ? (
          badge
        ) : (
          <NavigationBar aria-label="Try it" style={{ inlineSize: 'min(100%, 200px)' }}>
            <NavigationBarItem href="#badge/try-it">
              <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
              <NavigationBarItemLabel>Favorites</NavigationBarItemLabel>
              {badge}
            </NavigationBarItem>
          </NavigationBar>
        )}
      </TryItStage>
    </>
  )
}

const CONTENTS = [undefined, '3', '42', '99+'] as const

// Banco de pruebas: las dos insignias en los destinos que las ubican (barra y rail), con 1, 2 y 3
// caracteres; la dirección se cambia en Appearance.
function TestBench() {
  return (
    <>
      <h3>Navigation bar</h3>
      <div id="pg-badge-bar" style={{ maxInlineSize: 480 }}>
        <NavigationBar aria-label="Badges in a bar">
          {CONTENTS.map((c) => (
            <NavigationBarItem key={c ?? 'small'} href="#badge/test-bench">
              <NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon>
              <NavigationBarItemLabel>{c ?? 'Small'}</NavigationBarItemLabel>
              <Badge label={c ? `${c} new` : 'New'}>{c}</Badge>
            </NavigationBarItem>
          ))}
        </NavigationBar>
      </div>
      <h3>Navigation rail</h3>
      <div id="pg-badge-rail" style={{ display: 'flex', blockSize: 360 }}>
        <NavigationRail aria-label="Badges in a rail">
          {CONTENTS.map((c) => (
            <NavigationRailItem key={c ?? 'small'} href="#badge/test-bench">
              <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
              <NavigationRailItemLabel>{c ?? 'Small'}</NavigationRailItemLabel>
              <Badge label={c ? `${c} new` : 'New'}>{c}</Badge>
            </NavigationRailItem>
          ))}
        </NavigationRail>
      </div>
      <p className="site-caption">Switch the direction in Appearance: the badge moves to the other corner of the icon in RTL.</p>
    </>
  )
}

export const badgeDoc: ComponentDoc = {
  components: ['Badge'],
  specUrl: 'https://m3.material.io/components/badges/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Pointing out something new on a navigation destination or a tab: a dot, or a short count.',
      'A count of unread or pending items, up to "99+".',
    ],
    instead: [
      <><a href="#chips">A chip</a> for a status or a category the user can read or act on.</>,
      <><a href="#snackbar">Snackbar</a> to tell what just happened.</>,
    ],
  },
  anatomy: {
    tree: {
      name: 'NavigationBarItem',
      note: 'or NavigationRailItem, Tab, TabLink',
      children: [{ name: 'NavigationBarItemIcon' }, { name: 'NavigationBarItemLabel' }, { name: 'Badge', required: true, note: 'direct child' }],
    },
    note: (
      <p>
        The badge only draws: where it goes is decided by the component that holds it. <code>NavigationBarItem</code>,{' '}
        <code>NavigationRailItem</code>, <code>Tab</code> and <code>TabLink</code> place a direct-child badge on the icon’s
        corner (after the label, in a tab without an icon). Elsewhere it sits inline, and you position it.
      </p>
    ),
  },
  examples: [
    { id: 'sizes', title: 'Small and large', file: ex.Sizes! },
    { id: 'in-tabs', title: 'In a tab', file: ex.InTabs! },
    { id: 'decorative', title: 'Decorative', file: ex.Decorative! },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      {
        title: 'What is announced',
        body: (
          <>
            The visible content is hidden from screen readers; what they hear is <code>label</code>, required by the types so
            the badge is never silent by mistake: a number alone does not say what it counts.
          </>
        ),
      },
      {
        title: 'Part of the name',
        body: 'label goes as hidden text inside the badge, so it is added to the name of the link or button that contains it.',
      },
      { title: 'Decorative', body: <>With <code>label=""</code>, the badge is <code>aria-hidden</code>.</> },
      { title: 'High contrast', body: 'In forced colors it is drawn in system colors, so the small dot does not disappear.' },
    ],
  },
  decisions: [
    { text: 'A molecule, not an atom: it has a meaning of its own and its own text for screen readers.', adrs: [2] },
    { text: 'Universal: no state or events.', adrs: [3] },
  ],
  testBench: TestBench,
}

export function BadgePage() {
  return <ComponentPage doc={badgeDoc} />
}
