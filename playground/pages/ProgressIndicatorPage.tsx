import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  Button,
  CircularProgressIndicator,
  LinearProgressIndicator,
  type ProgressIndicatorThickness,
} from '@matekit/react'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, EnumKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/progress-indicator/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/progress-indicator/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const VisibleLabel = ex.VisibleLabel!.Component
const VALUES = [0, 0.1, 0.2, 0.5, 0.8, 1] as const
const THICKNESSES: ProgressIndicatorThickness[] = [4, 8]
type Kind = 'linear' | 'circular'

function TryIt() {
  const [kind, setKind] = useState<Kind>('linear')
  const [indeterminate, setIndeterminate] = useState(false)
  const [value, setValue] = useState(0.4)
  const [wavy, setWavy] = useState(false)
  const [thickness, setThickness] = useState<'4' | '8'>('4')
  const name = kind === 'linear' ? 'LinearProgressIndicator' : 'CircularProgressIndicator'
  const props = [
    ' label="Uploading photo"',
    indeterminate ? '' : ` value={${value}}`,
    wavy ? ' wavy' : '',
    thickness === '8' ? ' thickness={8}' : '',
  ].join('')
  const shared = { label: 'Uploading photo', value: indeterminate ? undefined : value, wavy, thickness: Number(thickness) as ProgressIndicatorThickness }
  return (
    <>
      <Knobs>
        <EnumKnob label="Kind" value={kind} options={['linear', 'circular'] as const} onChange={setKind} />
        <BoolKnob label="Indeterminate" value={indeterminate} onChange={setIndeterminate} />
        {!indeterminate && <RangeKnob label="value" value={value} min={0} max={1} step={0.05} onChange={setValue} />}
        <BoolKnob label="wavy" value={wavy} onChange={setWavy} />
        <EnumKnob label="thickness" value={thickness} options={['4', '8'] as const} onChange={setThickness} />
      </Knobs>
      <TryItStage code={`<${name}${props} />`}>
        {kind === 'linear' ? (
          <div style={{ inlineSize: 'min(100%, 320px)' }}>
            <LinearProgressIndicator {...shared} />
          </div>
        ) : (
          <CircularProgressIndicator {...shared} />
        )}
      </TryItStage>
    </>
  )
}

// Pausa (o reanuda) todas las animaciones CSS de los indicadores del banco en `time` ms: son
// animaciones CSS, que se controlan con getAnimations() y currentTime.
function useFreeze(root: RefObject<HTMLElement | null>, paused: boolean, time: number) {
  useEffect(() => {
    for (const animation of root.current?.getAnimations({ subtree: true }) ?? []) {
      if (!(animation instanceof CSSAnimation)) continue
      if (paused) {
        animation.pause()
        animation.currentTime = time
      } else animation.play()
    }
  })
}

// Banco de pruebas: el escenario de antes (saltos de valor, ancho, RTL y congelar en un instante)
// y las matrices de valores y grosores, con sus ids.
function TestBench() {
  const [indeterminate, setIndeterminate] = useState(false)
  const [value, setValue] = useState(0.4)
  const [wavy, setWavy] = useState(true)
  const [thickness, setThickness] = useState<'4' | '8'>('4')
  const [width, setWidth] = useState(320)
  const [rtl, setRtl] = useState(false)
  const [paused, setPaused] = useState(false)
  const [time, setTime] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  useFreeze(root, paused, time)
  const v = indeterminate ? undefined : value
  const t = Number(thickness) as ProgressIndicatorThickness

  return (
    <div ref={root}>
      <h3>Stage</h3>
      <Knobs>
        <BoolKnob label="Indeterminate" value={indeterminate} onChange={setIndeterminate} />
        {!indeterminate && <RangeKnob label="value" value={value} min={0} max={1} step={0.01} onChange={setValue} />}
        <BoolKnob label="wavy" value={wavy} onChange={setWavy} />
        <EnumKnob label="thickness" value={thickness} options={['4', '8'] as const} onChange={setThickness} />
        <RangeKnob label="Linear width" value={width} min={40} max={1200} step={10} unit=" px" onChange={setWidth} />
        <BoolKnob label="RTL" value={rtl} onChange={setRtl} />
        <BoolKnob label="Pause" value={paused} onChange={setPaused} />
        {paused && <RangeKnob label="Time" value={time} min={0} max={6000} step={10} unit=" ms" onChange={setTime} />}
      </Knobs>
      <div className="pg-row" style={{ marginTop: 12 }}>
        <span className="site-caption">Jumps:</span>
        {[0, 0.05, 0.3, 0.6, 0.97, 1].map((x) => (
          <Button key={x} variant="outlined" size="xs" onClick={() => { setIndeterminate(false); setValue(x) }}>
            {x}
          </Button>
        ))}
      </div>
      <div className="pg-stage" id="pg-progress-stage" dir={rtl ? 'rtl' : 'ltr'} style={{ display: 'flex', alignItems: 'center', gap: 32, overflowX: 'auto' }}>
        <div style={{ width, flex: 'none' }}>
          <LinearProgressIndicator label="Linear progress" value={v} wavy={wavy} thickness={t} />
        </div>
        <CircularProgressIndicator label="Circular progress" value={v} wavy={wavy} thickness={t} />
      </div>
      <p className="site-caption">
        The jumps show the value transition (500 ms linear) and how the wave grows past 10 % and flattens from 95 %. Pause
        freezes every animation in the test bench at the chosen time (the indeterminate linear repeats every 1750 ms, the
        circular every 6000 ms).
      </p>

      <div id="pg-progress-labelled">
        <h3>With a visible label</h3>
        <VisibleLabel />
      </div>

      <h3>Linear</h3>
      <div id="pg-progress-linear" className="pg-grid" style={{ gridTemplateColumns: 'auto minmax(120px, 1fr) minmax(120px, 1fr)' }}>
        <span />
        <span className="pg-col-head">Thickness 4</span>
        <span className="pg-col-head">Thickness 8</span>
        {[false, true].flatMap((w) =>
          [...VALUES, undefined].map((x) => [
            <span key={`h${w}${x}`} className="pg-row-head">
              {w ? 'Wave' : 'Flat'} {x === undefined ? 'indeterminate' : `${x * 100} %`}
            </span>,
            ...THICKNESSES.map((th) => (
              <LinearProgressIndicator key={`${w}${x}${th}`} label={`Linear ${x ?? 'indeterminate'}`} value={x} wavy={w} thickness={th} />
            )),
          ]),
        )}
      </div>

      <h3>Circular</h3>
      <div id="pg-progress-circular" className="pg-grid" style={{ gridTemplateColumns: `auto repeat(${VALUES.length + 1}, auto)`, justifyContent: 'start' }}>
        <span />
        {VALUES.map((x) => (
          <span key={x} className="pg-col-head">{x * 100} %</span>
        ))}
        <span className="pg-col-head">Indeterminate</span>
        {[false, true].flatMap((w) =>
          THICKNESSES.map((th) => [
            <span key={`h${w}${th}`} className="pg-row-head">{w ? 'Wave' : 'Flat'} {th}</span>,
            ...[...VALUES, undefined].map((x) => (
              <CircularProgressIndicator key={`${w}${th}${x}`} label={`Circular ${x ?? 'indeterminate'}`} value={x} wavy={w} thickness={th} />
            )),
          ]),
        )}
      </div>
    </div>
  )
}

export const progressIndicatorDoc: ComponentDoc = {
  components: ['LinearProgressIndicator', 'CircularProgressIndicator'],
  summary: (
    <p>
      Show how far a task has gone (determinate, with <code>value</code> from 0 to 1) or that it is running
      (indeterminate). Linear or circular, flat or with the Expressive wave; drawn with SVG and CSS, no JavaScript.
    </p>
  ),
  specUrl: 'https://m3.material.io/components/progress-indicators/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'Uploads, downloads and other work whose progress you can measure (determinate).',
      'Waiting for something without a known end, such as a request (indeterminate).',
      'Linear at the top of a surface or next to an item; circular inside a small area or next to a label.',
    ],
    instead: [
      <><a href="#loading-indicator">LoadingIndicator</a>, the Expressive shape that morphs, for a short wait of a screen or a section.</>,
      <><a href="#snackbar">Snackbar</a> to say that the work has finished.</>,
    ],
  },
  examples: [
    { id: 'indeterminate', title: 'Indeterminate', file: ex.Indeterminate! },
    { id: 'wavy', title: 'Wavy', file: ex.Wavy! },
    { id: 'thickness', title: 'Thickness', file: ex.Thickness! },
    {
      id: 'visible-label',
      title: 'With a visible label',
      description: (
        <p>
          TypeScript requires one of <code>label</code>, <code>aria-labelledby</code> or <code>aria-label</code>: a{' '}
          <code>progressbar</code> needs a name and the indicator has no text of its own.
        </p>
      ),
      file: ex.VisibleLabel!,
    },
    {
      id: 'follows-scroll',
      title: 'Following the scroll (reading progress)',
      description: (
        <p>
          <code>timeline="scroll"</code> on the linear one follows the nearest scrolling container with CSS only (
          <code>animation-timeline: scroll()</code>): no scroll listener and no render per event, and it works from a
          Server Component. It is decorative (<code>aria-hidden</code>, no name). Where the browser has no scroll-driven
          animations it is hidden, or shows the <code>value</code> you pass as a fallback. Under a{' '}
          <a href="#top-app-bar/content-under-the-bar">TopAppBar</a>, stick it at{' '}
          <code>--mk-top-app-bar-collapsed-height</code>.
        </p>
      ),
      file: ex.FollowsScroll!,
      stage: 'start',
    },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      {
        title: 'Role and value',
        body: (
          <>
            <code>role="progressbar"</code>; determinate, with <code>aria-valuenow</code> so screen readers announce the
            percentage. Indeterminate, without a value.
          </>
        ),
      },
      { title: 'Name', body: 'Required by the types: label (becomes aria-label), aria-labelledby or aria-label.' },
      {
        title: 'Following the scroll',
        body: (
          <>
            With <code>timeline="scroll"</code> the value lives in CSS, so <code>aria-valuenow</code> cannot follow it,
            and a <code>progressbar</code> without a value would be announced as busy. The indicator is decorative instead:{' '}
            <code>aria-hidden</code>, no role and no name (the types reject one). The scroll position is already exposed by
            the scrolling container. With reduced motion it keeps following the scroll, which the person drives; the wave
            stays still.
          </>
        ),
      },
      {
        title: 'Reduced motion',
        body: 'The wave does not move, value changes do not animate, the circular one does not spin, and the indeterminate ones stay still, pulsing in opacity.',
      },
      { title: 'Direction', body: 'The linear one follows the text direction: in RTL it advances from right to left.' },
    ],
  },
  decisions: [
    { text: 'Drawn with SVG and CSS (dashes, registered properties and container units): universal, with no JavaScript.', adrs: [13, 3] },
    { text: 'The accessible name is required by the types, like the other indicators.', adrs: [35] },
    { text: <>A linear indicator that follows the scroll is a CSS scroll-driven animation and is decorative (<code>timeline="scroll"</code>).</>, adrs: [13] },
  ],
  testBench: TestBench,
}

export function ProgressIndicatorPage() {
  return <ComponentPage doc={progressIndicatorDoc} />
}
