import { ComponentPage, type ComponentDoc } from '../site/ComponentPage.tsx'
import { exampleFiles } from '../site/Example.tsx'

const ex = exampleFiles(
  import.meta.glob('../examples/visually-hidden/*.tsx', { eager: true, import: 'default' }),
  import.meta.glob('../examples/visually-hidden/*.tsx', { eager: true, import: 'default', query: '?raw' }),
)

export const visuallyHiddenDoc: ComponentDoc = {
  components: ['VisuallyHidden'],
  summary: (
    <p>
      Content that screen readers read but that is not shown: the heading of a screen whose visible title is a search bar,
      the rest of a short link's name, a skip link. It stays in the accessibility tree and adds no Tab stop.
    </p>
  ),
  overview: ex.Overview!,
  whenToUse: {
    use: [
      'A heading that structures the page for screen readers when the design shows no visible title.',
      'Completing a short visible text ("Download") so the name makes sense out of context.',
      <>A skip link, with <code>revealOnFocus</code>.</>,
    ],
    instead: [
      <>
        <code>label</code> on <a href="#icon-button">IconButton</a>, <a href="#fab">Fab</a> and other components that
        already take an accessible name.
      </>,
      <>
        <code>aria-hidden</code> (or <code>decorative</code> on <a href="#divider">Divider</a>) for the opposite: shown but
        not read.
      </>,
      'Nothing at all for controls: a focusable control that is not visible leaves a sighted keyboard user lost.',
    ],
  },
  anatomy: {
    tree: { name: 'VisuallyHidden', required: true, note: '<span>, or the render element' },
    note: (
      <p>
        A <code>&lt;span&gt;</code> by default, valid inside text, a link or a button. <code>render</code> gives it its
        element (<code>render={'{<h1 id="…" />}'}</code>), as in <a href="#layout">Stack</a>: no wrapper inside the heading.
      </p>
    ),
  },
  examples: [
    {
      id: 'link-context',
      title: 'Completing a link name',
      description: <p>The visible text starts the name, so speech input still finds the link by what it shows.</p>,
      file: ex.LinkContext!,
    },
    {
      id: 'skip-link',
      title: 'Skip link',
      description: (
        <p>
          <code>revealOnFocus</code> shows the content while focus is inside it. Without it, a heading with{' '}
          <code>tabIndex={'{-1}'}</code> that your router focuses after navigating stays hidden, as it should.
        </p>
      ),
      file: ex.SkipLink!,
    },
  ],
  accessibility: {
    notes: [
      {
        title: 'In the tree, out of sight',
        body: (
          <>
            Clipped to 1 × 1 px out of the flow (<code>clip-path</code>), not <code>display: none</code>,{' '}
            <code>visibility: hidden</code> or <code>aria-hidden</code>, which would remove it for screen readers too. The
            text stays on one line so it is read as a phrase.
          </>
        ),
      },
      { title: 'Focus', body: 'It is not focusable; only focusable content inside it is. Do not hide controls with it, except a skip link with revealOnFocus.' },
      { title: 'Label in name', body: 'When it completes a visible label, keep the visible words first in the name (WCAG 2.5.3).' },
    ],
  },
  diagnostics: ['MK_RENDER_NOT_ELEMENT'],
  decisions: [
    { text: 'A universal component with render, not a public class: the rest of the library is components and --mk-* variables.', adrs: [46] },
    { text: 'Shown with focus inside only on request (revealOnFocus), so a heading a router focuses does not pop up.', adrs: [46] },
  ],
}

export function VisuallyHiddenPage() {
  return <ComponentPage doc={visuallyHiddenDoc} />
}
