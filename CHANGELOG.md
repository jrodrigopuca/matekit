# Changelog

All notable changes to `@matekit/react` are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/) (while in 0.x, a minor version may contain breaking
changes, always listed here).

## [0.1.1] - Unreleased

Fixes for four problems found by building an app with 0.1.0 and testing it on a phone. No API changes.

### Fixed

- **`Search`: focus order.** `SearchBar` now renders its parts in the order they are seen: start
  (`SearchBarLeading`), the input, the clear button, end (`SearchBarTrailing`). Before, both parts came
  before the `<input>` in the DOM, so Tab and screen readers reached a button in `SearchBarTrailing`
  (an account avatar, a voice button) before the field (WCAG 2.4.3). The order no longer depends on how
  you write the parts, also in server-rendered HTML. Parts must be direct children of `SearchBar` (or
  inside a fragment); a part wrapped in a component of your own keeps the 0.1.0 order.
- **`PaneScaffold`: no empty column with a single pane.** From 840 px wide, a `variant="supporting"`
  scaffold with only `<Pane name="main">`, or a `list-detail` scaffold with only one pane, reserved the
  missing pane's column (360 px, or 412 px from 1200 px) and left it empty. Only the panes that exist take
  room now: a single pane fills the width, and the detail (or main) pane with the extra one and no list
  (or supporting) pane shows those two. If you overrode the scaffold's private grid variable to work
  around this, remove that override.
- **`PaneScaffold`: a visible `main` landmark on phones.** The documented recipe (`render={<main />}` on
  the detail pane) left a phone showing the list with no visible `main` landmark, because the hidden
  detail is out of the accessibility tree. The recipe is now: make each pane a named `<section>` with
  `render`, and set `role="main"` on the pane that is the scaffold's `pane`
  (`role={pane === 'list' ? 'main' : undefined}`). There is always exactly one visible `main`, and the
  `NavigationSuite` stays outside it. Change the `role`, not the `render` element, so the pane keeps its
  state and scroll position. Updated in the `PaneScaffold` and `Pane` JSDoc and the documentation site.
- **`Search`: full screen on a phone in landscape.** `view="auto"` chose only by the window width, so a
  phone in landscape (about 844 × 390) got the docked list, and with the on-screen keyboard open it was
  left a thin strip. It now goes full screen in a short window too (under 480 px tall), the same rule as
  `Dialog view="auto"` and `NavigationSuite`.

## [0.1.0] - 2026-11-30

First public release: React 19 components for Material 3 Expressive, as an ESM package with
TypeScript declarations, plain CSS and a self-hosted font.

### Foundations

- Design tokens as CSS custom properties: color (light and dark with `light-dark()`), typography,
  shape, elevation, state layers, spring motion and spacing (`--md-sys-*`), inside `@layer matekit.*`.
- Optional palettes (green, blue, orange) and three contrast levels (standard, medium, high), selected
  with `data-palette`, `data-contrast` and `data-theme` on any element.
- Roboto Flex hosted in the package (six variable subsets) with a metric-adjusted fallback;
  `styles-no-fonts.css` for apps that use another typeface.
- Layout primitives: `Stack` and `Group` (connected blocks with per-position corners), `Divider`.
- `Interactive`, the public link/button/`render` primitive, and the `StateLayer`, `FocusRing` and
  `Ripple` atoms for building your own controls.
- `Icon` and 36 Material Symbols icon components, with automatic grade -25 in dark theme.
- `Shape` with the 35 Expressive decorative shapes (optional `shapes.css`).
- `SPACE`, `WINDOW_WIDTH` and `WINDOW_HEIGHT` constants.

### Actions

- `Button` (five variants, sizes XS–XL, toggle, shape morphing), `IconButton`, `Fab` and `ExtendedFab`.
- `ButtonGroup` (standard and connected), `SplitButton` and `FabMenu`.
- `Menu` with groups, section labels, supporting text and submenus; `Toolbar` (docked and floating)
  and `ToolbarLayout`.

### Inputs

- `TextField` (filled and outlined, multiline), `Select`, `Checkbox`, `RadioGroup` and
  `RadioButton`, `Switch`, `Slider` and `RangeSlider`.
- Chips: `AssistChip`, `FilterChip`, `InputChip`, `SuggestionChip` and `ChipGroup`.
- Time pickers: `TimeInput` (keyboard entry), `TimeScroll` (wheel, on the generic `ScrollField`) and
  `TimePickerDialog`.

### Navigation

- `NavigationBar`, `NavigationRail` (collapsed, expanded, sections), `ModalNavigationRail` and
  `NavigationSuite`, which switches between bar and rail by window size.
- `Tabs` (primary and secondary, fixed and scrollable) and `TabNav`/`TabLink` for page navigation.
- `TopAppBar` (small, medium and large flexible, scroll-driven color and collapse) and `Search`
  (search bar and docked or full-screen search view).

### Containment

- `Card`, `List` (content, actions, selection and accordion), `Dialog` (basic and full-screen),
  `BottomSheet` (modal and standard), `SideSheet` and `PaneScaffold` (list-detail and supporting
  pane layouts).

### Feedback

- `Snackbar` with `createSnackbarQueue` and `SnackbarHost`, `Tooltip` and `RichTooltip`, `Badge`,
  `LoadingIndicator`, `LinearProgressIndicator` and `CircularProgressIndicator` (flat and wavy).

### Platform

- Universal components (no `'use client'`) render in React Server Components; interactive ones are
  marked `'use client'` per module.
- Every built-in text has a prop to change it; `defaultStrings` and `MatekitStrings` to translate them
  all.
- Diagnostics with stable codes: `MatekitError` and the `MatekitErrorCode`/`MatekitWarningCode` types;
  development warnings are removed in production builds.

[0.1.1]: https://github.com/jrodrigopuca/matekit/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/jrodrigopuca/matekit/releases/tag/v0.1.0
