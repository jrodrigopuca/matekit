# Changelog

All notable changes to `@matekit/react` are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/) (while in 0.x, a minor version may contain breaking
changes, always listed here).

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

[0.1.0]: https://github.com/jrodrigopuca/matekit/releases/tag/v0.1.0
