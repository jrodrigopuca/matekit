import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { LoadingIndicator } from '@matekit/react'
// Datos internos (no exportados por la librería): los 7 pasos quietos, para compararlos con el kit.
import { CYCLE_MS, STEPS, VIEW_BOX } from '../../src/molecules/LoadingIndicator/loading-indicator-data.ts'
import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'
import { BoolKnob, Knobs, RangeKnob, TryItStage } from '../site/Knobs.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/loading-indicator/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/loading-indicator/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

const STEP_NAMES = ['Soft burst', '9-sided cookie', 'Pentagon', 'Pill', 'Sunny', '4-sided cookie', 'Oval']
const SIZES = [24, 48, 96] as const

function TryIt() {
  const [contained, setContained] = useState(false)
  const [determinate, setDeterminate] = useState(false)
  const [value, setValue] = useState(0.4)
  const [size, setSize] = useState(48)
  const props = [
    contained ? ' contained' : '',
    determinate ? ` value={${value}}` : '',
    ' label="Loading"',
    size === 48 ? '' : ` size={${size}}`,
  ].join('')
  return (
    <>
      <Knobs>
        <BoolKnob label="contained" value={contained} onChange={setContained} />
        <BoolKnob label="Determinate" value={determinate} onChange={setDeterminate} />
        {determinate && <RangeKnob label="value" value={value} min={0} max={1} step={0.05} onChange={setValue} />}
        <RangeKnob label="Size" value={size} min={24} max={160} step={8} unit=" px" onChange={setSize} />
      </Knobs>
      <TryItStage code={`<LoadingIndicator${props} />`}>
        <LoadingIndicator label="Loading" contained={contained} value={determinate ? value : undefined} size={size} />
      </TryItStage>
    </>
  )
}

// Pausa (o reanuda) los indicadores del banco en `time` ms: cada SVG tiene su propio reloj de SMIL,
// que se controla con pauseAnimations() y setCurrentTime().
function useFreeze(root: RefObject<HTMLElement | null>, paused: boolean, time: number) {
  useEffect(() => {
    for (const svg of root.current?.querySelectorAll<SVGSVGElement>('.mk-loading-indicator-svg') ?? []) {
      if (paused) {
        svg.pauseAnimations()
        svg.setCurrentTime(time / 1000)
      } else svg.unpauseAnimations()
    }
  })
}

// Banco de pruebas: el escenario con pausa, la matriz de variantes y tamaños y los 7 pasos quietos,
// con sus ids.
function TestBench() {
  const [contained, setContained] = useState(false)
  const [paused, setPaused] = useState(false)
  const [time, setTime] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  useFreeze(root, paused, time)

  return (
    <div ref={root}>
      <h3>Stage</h3>
      <Knobs>
        <BoolKnob label="contained" value={contained} onChange={setContained} />
        <BoolKnob label="Pause" value={paused} onChange={setPaused} />
        {paused && <RangeKnob label="Time" value={time} min={0} max={CYCLE_MS} step={10} unit=" ms" onChange={setTime} />}
      </Knobs>
      <div className="pg-stage" id="pg-loading-stage" style={{ marginTop: 12 }}>
        <LoadingIndicator label="Loading" contained={contained} size={96} />
      </div>
      <p className="site-caption">
        Pause freezes every indicator in the test bench at the chosen time of the {CYCLE_MS} ms cycle.
      </p>

      <h3>Variants and sizes</h3>
      <div id="pg-loading-matrix" className="pg-grid" style={{ gridTemplateColumns: `auto repeat(${SIZES.length * 2}, auto)`, justifyContent: 'start' }}>
        <span />
        {SIZES.flatMap((s) => [
          <span key={`h${s}`} className="pg-col-head">{s} px</span>,
          <span key={`hc${s}`} className="pg-col-head">{s} px, contained</span>,
        ])}
        <span className="pg-row-head">Indeterminate</span>
        {SIZES.flatMap((s) => [
          <LoadingIndicator key={`i${s}`} label={`Loading ${s}`} size={s} />,
          <LoadingIndicator key={`ic${s}`} contained label={`Loading ${s} contained`} size={s} />,
        ])}
        {[0, 0.5, 1].map((v) => [
          <span key={`r${v}`} className="pg-row-head">Determinate {v}</span>,
          ...SIZES.flatMap((s) => [
            <LoadingIndicator key={`d${v}${s}`} value={v} label={`Progress ${v}`} size={s} />,
            <LoadingIndicator key={`dc${v}${s}`} contained value={v} label={`Progress ${v}`} size={s} />,
          ]),
        ])}
      </div>

      <div id="pg-loading-steps">
        <h3>The 7 steps</h3>
        <p className="site-caption">
          Each shape with the turn it has in the animation while it waits for its morph (without the continuous spin), in a
          48 container scaled to 96, to compare with the kit's "Steps 1 to 7".
        </p>
        {[false, true].map((c) => (
          <div key={String(c)} className="pg-shapes" style={{ '--pg-shape-size': '96px', marginTop: 16 } as CSSProperties}>
            {STEPS.map((d, i) => (
              <figure key={i} className="pg-shape-cell">
                <span className="mk-loading-indicator" data-contained={c ? '' : undefined} style={{ width: 96, height: 96 }}>
                  <svg className="mk-loading-indicator-svg" viewBox={VIEW_BOX} aria-hidden="true">
                    <path d={d} />
                  </svg>
                </span>
                <figcaption>
                  <code>Step {i + 1}</code>
                  <span>{STEP_NAMES[i]}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export const loadingIndicatorDoc: ComponentDoc = {
  components: ['LoadingIndicator'],
  specUrl: 'https://m3.material.io/components/loading-indicator/overview',
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A short wait while a screen, a section or a list loads or refreshes.',
      'Progress you can measure, shown with the same shape (determinate, with value).',
    ],
    instead: [
      <><a href="#progress-indicator">A progress indicator</a> for longer work, such as an upload or a download.</>,
      'Inside a button: put the indicator in place of the button or of the content, not inside it.',
    ],
  },
  examples: [
    { id: 'contained', title: 'Contained', file: ex.Contained! },
    { id: 'determinate', title: 'Determinate', file: ex.Determinate! },
    {
      id: 'sizes',
      title: 'Sizes',
      description: (
        <p>
          48 px by default. <code>size</code> (or <code>--mk-loading-indicator-size</code> on a container) changes it and
          the shape scales, like <code>Modifier.size</code> in Compose; Material has no named sizes.
        </p>
      ),
      file: ex.Sizes!,
    },
    { id: 'replacing-content', title: 'Replacing content', file: ex.ReplacingContent! },
  ],
  tryIt: TryIt,
  accessibility: {
    notes: [
      {
        title: 'Role and name',
        body: (
          <>
            <code>role="progressbar"</code>, named by <code>label</code>, <code>aria-labelledby</code> or{' '}
            <code>aria-label</code> (TypeScript requires one); determinate, with <code>aria-valuenow</code>.
          </>
        ),
      },
      {
        title: 'Reduced motion',
        body: 'The indeterminate one stays still on the first shape, pulsing in opacity (the same activity signal as the progress indicators); the determinate one stays still.',
      },
    ],
  },
  decisions: [
    {
      text: 'The seven shapes and the morphs are computed at build time by a TypeScript port of androidx.graphics.shapes, and play as native SVG animation: no JavaScript, so it is universal.',
      adrs: [11, 3],
    },
    { text: 'The accessible name is required by the types.', adrs: [35] },
    { text: <><code>size</code> sets one public variable and the whole drawing scales with it; there are no named sizes, as in Compose.</>, adrs: [11] },
  ],
  testBench: TestBench,
}

export function LoadingIndicatorPage() {
  return <ComponentPage doc={loadingIndicatorDoc} />
}
