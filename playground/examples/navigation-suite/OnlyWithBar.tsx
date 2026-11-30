import { Stack } from '@matekit/react'

// Anything can follow the suite's resolved form without repeating its media query: while a
// NavigationSuite is on the page, :root has --mk-navigation-suite-layout (bar or rail) and
// --mk-navigation-suite-bottom-inset. This card reads them with a style query and with calc().
const css = `
.only-with-bar { display: none }
@container style(--mk-navigation-suite-layout: bar) { .only-with-bar { display: block } }
.above-the-bar { padding-block-end: var(--mk-navigation-suite-bottom-inset, 0px) }
`

export default function OnlyWithBar() {
  return (
    <Stack gap={100}>
      <style>{css}</style>
      <p style={{ margin: 0 }}>
        The suite on this page is a <strong className="only-with-bar">bar</strong>
        <span className="only-with-bar"> (this text shows only with the bar)</span>.
      </p>
      <p className="above-the-bar" style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>
        This paragraph pads its end by what the bar takes at the bottom.
      </p>
    </Stack>
  )
}
