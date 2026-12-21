# matekit diagnostics: warnings and errors

Every warning matekit writes to the console and every error it throws, by code. Each message links
to its entry here. Decision record (in Spanish):
[ADR-0028](adr/0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md). Implementation:
[`src/internal/diagnostics.ts`](../src/internal/diagnostics.ts).

All of them share one shape:

```text
[matekit] <Component>: <what happened>. Fix: <how to fix it>. (<CODE>)
```

plus a structured object `{ component, code, docs, ...details }`: the second argument of
`console.warn` for a warning, `error.details` for an error. `docs` is the link to the entry in this
catalog.

- **Error** (`MatekitError`, always thrown, in production too): a usage that cannot work. Detect it
  with `error instanceof MatekitError` or, if the app may bundle two copies of the package, with
  `error.name === 'MatekitError'` and `error.code`. `MatekitError`, `MatekitErrorCode` and
  `MatekitWarningCode` are exported from `@matekit/react`.
- **Warning** (`console.warn`, development only, once): a usage that works but is wrong
  (accessibility, an ignored request). Development is detected through `process.env.NODE_ENV`, like
  React does: bundlers replace it, and production builds drop the warnings.

Codes name the cause, not the component, unless the cause exists in a single component. The
component that triggered it is in the message and in `component`. A published code is never renamed.
`tests/diagnostics.test.ts` checks that every code used in `src/` has an entry here, and the other
way around.

| Code | Kind | Components |
|---|---|---|
| [`MK_PART_OUTSIDE_PARENT`](#mk_part_outside_parent) | error | parts of Dialog, Menu, Tabs, TextField, Search, Select, TimeInput, TimeScroll, DateInput, SideSheet, BottomSheet, ModalNavigationRail, NavigationRail, RichTooltip, RangeSlider and ButtonGroup; usePaneScaffold |
| [`MK_RENDER_NOT_ELEMENT`](#mk_render_not_element) | error | every component with `render` |
| [`MK_TRIGGER_NOT_ELEMENT`](#mk_trigger_not_element) | error | Tooltip, RichTooltipTrigger, MenuTrigger |
| [`MK_TOOLTIP_NO_TEXT`](#mk_tooltip_no_text) | error | Tooltip |
| [`MK_SNACKBAR_HOST_MISSING`](#mk_snackbar_host_missing) | error | useSnackbar |
| [`MK_SNACKBAR_DURATION_INVALID`](#mk_snackbar_duration_invalid) | error | Snackbar (`createSnackbarQueue().show`) |
| [`MK_INTERNAL_INVARIANT`](#mk_internal_invariant) | error (matekit bug) | BottomSheet, ModalNavigationRail |
| [`MK_TEMPORAL_UNAVAILABLE`](#mk_temporal_unavailable) | error | DatePicker, DatePickerHeadline, `dateValueToPlainDate`, `dateValueToTimestamp` |
| [`MK_TAB_UNNAMED`](#mk_tab_unnamed) | warning | Tab, TabLink |
| [`MK_TOOLBAR_EXPAND_IGNORED`](#mk_toolbar_expand_ignored) | warning | ToolbarLayout |
| [`MK_NAVIGATION_TOO_MANY_DESTINATIONS`](#mk_navigation_too_many_destinations) | warning | NavigationBar, NavigationRail (collapsed), NavigationSuite |
| [`MK_PANE_NOT_IN_VARIANT`](#mk_pane_not_in_variant) | warning | PaneScaffold |
| [`MK_BUTTON_GROUP_FOREIGN_CHILD`](#mk_button_group_foreign_child) | warning | ButtonGroup (connected) |
| [`MK_SURFACE_UNNAMED`](#mk_surface_unnamed) | warning | Dialog, BottomSheet (modal), SideSheet (modal), ModalNavigationRail |
| [`MK_FIELD_UNNAMED`](#mk_field_unnamed) | warning | TextFieldInput, TextFieldTextarea, Select |
| [`MK_TAB_LABEL_TRUNCATED`](#mk_tab_label_truncated) | warning | TabList, TabNav (`layout="fixed"`) |
| [`MK_OPTION_TEXT_UNRESOLVED`](#mk_option_text_unresolved) | warning | Select |
| [`MK_MENU_ITEM_OUTSIDE_GROUP`](#mk_menu_item_outside_group) | warning | MenuContent |
| [`MK_TIME_VALUE_INVALID`](#mk_time_value_invalid) | warning | TimeInput, TimeScroll |
| [`MK_PART_MISPLACED`](#mk_part_misplaced) | warning | DialogSupporting |
| [`MK_DATE_VALUE_INVALID`](#mk_date_value_invalid) | warning | DatePicker, DateInput |

## MK_PART_OUTSIDE_PARENT

- **Kind:** error.
- **Components:** the parts that read their component state from context: `DialogHeadline` and
  `DialogSupporting` (Dialog); `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuGroup` and `MenuSub` (Menu), `MenuSub` (outside a `MenuContent` or `MenuSubContent`), `MenuGroupLabel` (outside a `MenuGroup`), `MenuItemSupporting` (outside a `MenuItem`), and `MenuSubTrigger` and `MenuSubContent` (outside a `MenuSub`; inside a `MenuSubContent`, a nested trigger needs its own `MenuSub`); `TabList`, `Tab` and
  `TabPanel` (Tabs); `TextFieldInput`, `TextFieldLabel` and `TextFieldSupporting` (TextField);
  `SearchBar`, `SearchView` and `SearchSuggestion` (Search), `SearchSuggestionGroupLabel` (outside a `SearchSuggestionGroup`); `SelectLabel`, `SelectSupporting`, `SelectContent`, `SelectOption` and `SelectGroup` (Select), `SelectGroupLabel` (outside a `SelectGroup`); `TimeInputLabel` and `TimeInputSupporting` (TimeInput); `DateInputLabel` and `DateInputSupporting` (DateInput); `TimeScrollLabel` and `TimeScrollSupporting` (TimeScroll); `SideSheetTitle` and `SideSheetClose`; `ModalNavigationRailClose`; `NavigationRailSectionLabel` (outside a `NavigationRailSection`);
  `BottomSheetTitle` and `BottomSheetHandle`; `RichTooltipTrigger`, `RichTooltipContent`,
  `RichTooltipSubhead`, `RichTooltipSupporting` and `RichTooltipActions`; `RangeSliderStart` and
  `RangeSliderEnd`; `ButtonGroupItem` and `ButtonGroupIconItem`; and the `usePaneScaffold()` hook (called outside a
  `PaneScaffold`).
- **Details:** `parent`, the missing component.
- **Cause:** the part was rendered outside its component, often because it lives in another
  component that is not rendered inside it. For `usePaneScaffold()`, the component that calls it is not a
  descendant of a `PaneScaffold` (a top bar or a dialog rendered next to the scaffold, not inside a `Pane`).
- **Fix:** render it inside the component; for the hook, call it from a component rendered inside the
  `PaneScaffold` (any depth).

```tsx
// Throws: [matekit] DialogHeadline: was rendered outside a <Dialog>; … (MK_PART_OUTSIDE_PARENT)
<DialogHeadline>Delete</DialogHeadline>

// Fixed
<Dialog open={open} onClose={close}>
  <DialogHeadline>Delete</DialogHeadline>
</Dialog>
```

- **Related:** [ADR-0002](adr/0002-api-por-composicion-con-capas-atomicas.md) (flat-named parts that
  share state through context); [ADR-0053](adr/0053-pane-scaffold-publica-cuantos-paneles-muestra-variable-css-hook-y-compactlayout-none-con-dos-paneles.md)
  (`usePaneScaffold`).

## MK_RENDER_NOT_ELEMENT

- **Kind:** error.
- **Components:** the ones that accept `render`: `Interactive`, `Button`, `IconButton`, `Fab`,
  `ExtendedFab`, `CardPrimaryAction`, `ListItemAction`, the chips, `NavigationBarItem`,
  `NavigationRailItem`, `NavigationSuiteItem`, `TabLink`, and the layout components `Stack`, `Group` and `TopAppBar`.
- **Details:** `received`, the `typeof` of what was passed.
- **Cause:** `render` got the component itself (`render={Link}`), a string (`render="ul"`) or a
  function instead of an element.
- **Fix:** pass an element: `render={<Link href="/" />}` for interactive components, `render={<ul />}`
  for layout ones. matekit merges its props, classes and `ref` into it.

```tsx
// Throws: [matekit] Button: `render` received something that is not a React element. … (MK_RENDER_NOT_ELEMENT)
<Button render={Link}>Home</Button>

// Fixed
<Button render={<Link href="/" />}>Home</Button>
```

- **Related:** [ADR-0010](adr/0010-enlaces-y-enrutadores-con-render.md),
  [ADR-0020](adr/0020-interactive-primitiva-publica.md) (the `render` contract),
  [ADR-0017](adr/0017-stack-y-group.md) (Stack and Group).

## MK_TRIGGER_NOT_ELEMENT

- **Kind:** error.
- **Components:** `Tooltip`, `RichTooltipTrigger`, `MenuTrigger`.
- **Details:** `received`, the `typeof` of the children (`'array'` for several children).
- **Cause:** the component wraps its child without adding elements (it passes props, `ref` and ids
  to it), so it needs exactly one React element. Several children, text, a number or nothing cannot
  work.
- **Fix:** pass one element that accepts a `ref`, such as an `IconButton` or a `Button`. If the child is already one
  element and comes from a Server Component, update to 0.7.1: earlier versions rejected it when React delivered it lazily.

```tsx
// Throws: [matekit] MenuTrigger: expects a single element child to act as the trigger. … (MK_TRIGGER_NOT_ELEMENT)
<MenuTrigger><IconButton label="More"><MoreVertIcon /></IconButton><span /></MenuTrigger>

// Fixed
<MenuTrigger>
  <IconButton label="More"><MoreVertIcon /></IconButton>
</MenuTrigger>
```

- **Related:** [ADR-0021](adr/0021-tooltip-nombre-descripcion-y-rich-con-acciones.md) (a Tooltip
  wraps its trigger), [ADR-0007](adr/0007-menu-popover-y-anchor-positioning.md) (Menu).

## MK_TOOLTIP_NO_TEXT

- **Kind:** error.
- **Components:** `Tooltip`.
- **Cause:** without `text`, the Tooltip shows the trigger name, but the trigger has no `label`,
  `aria-label` or text of its own: there is nothing to show, and the button has no accessible name
  either.
- **Fix:** pass `text` or give the trigger a name.

```tsx
// Throws: [matekit] Tooltip: without `text` it shows the trigger name, … (MK_TOOLTIP_NO_TEXT)
<Tooltip><button><EditIcon /></button></Tooltip>

// Fixed (the button name is the tooltip text)
<Tooltip><IconButton label="Edit"><EditIcon /></IconButton></Tooltip>
```

- **Related:** [ADR-0021](adr/0021-tooltip-nombre-descripcion-y-rich-con-acciones.md) (name or
  description depending on `text`).

## MK_SNACKBAR_HOST_MISSING

- **Kind:** error.
- **Components:** `useSnackbar`.
- **Cause:** `useSnackbar()` reads the queue of the nearest `SnackbarHost` from context, and there is
  none above the component.
- **Fix:** wrap the app (or the section) in `<SnackbarHost>`. If the host lives in another branch of
  the tree, create the queue with `createSnackbarQueue()`, pass it to the host with `queue` and use
  it directly.

```tsx
// Throws: [matekit] useSnackbar: found no <SnackbarHost> wrapping the component. … (MK_SNACKBAR_HOST_MISSING)
function Save() {
  const snackbar = useSnackbar()
  …
}
<Save />

// Fixed
<SnackbarHost>
  <Save />
</SnackbarHost>
```

- **Related:** [ADR-0022](adr/0022-snackbar-cola-creada-por-la-app-host-y-region-viva.md).

## MK_SNACKBAR_DURATION_INVALID

- **Kind:** error (thrown by `show`, when it is called).
- **Components:** the queue from `createSnackbarQueue()` (`show`).
- **Details:** `duration`, the value received.
- **Cause:** a numeric `duration` that is zero, negative or `NaN`.
- **Fix:** positive milliseconds, or `'short'` (4 s), `'long'` (10 s) or `'indefinite'`.

```ts
// Throws: [matekit] Snackbar: `duration` in milliseconds must be a positive number. … (MK_SNACKBAR_DURATION_INVALID)
queue.show({ message: 'Saved', duration: 0 })

// Fixed
queue.show({ message: 'Saved', duration: 'short' })
```

- **Related:** [ADR-0022](adr/0022-snackbar-cola-creada-por-la-app-host-y-region-viva.md) and the
  JSDoc of `SnackbarDuration` (`src/organisms/Snackbar/snackbar-queue.ts`).

## MK_INTERNAL_INVARIANT

- **Kind:** error, a matekit bug rather than a usage problem.
- **Components:** `BottomSheet` and `ModalNavigationRail` (`computeTarget`, the decision taken when a
  drag ends).
- **Details:** `where`, the internal function that detected it.
- **Cause:** a condition matekit's own code guarantees did not hold (the BottomSheet and the modal rail
  always build at least their hidden anchor). No usage triggers it on purpose.
- **Fix:** nothing to change in the app: report it with steps to reproduce, the browser and the
  version.
- **Related:** [ADR-0025](adr/0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md)
  and [ADR-0028](adr/0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md) (why an
  internal failure is a `MatekitError` too).

## MK_TEMPORAL_UNAVAILABLE

- **Kind:** error.
- **Components:** `DatePicker` and `DatePickerHeadline` (once the page has hydrated: the server render does not use
  it), and the functions `dateValueToPlainDate` and `dateValueToTimestamp`.
- **Cause:** the date picker does its date arithmetic with `Temporal`, and the JavaScript engine has none: a browser
  older than Chrome or Edge 144, Firefox 139 or Safari 27.3, or Node older than 26.
- **Fix:** update the browser (or Node). If the app has to support those browsers, load a Temporal polyfill that
  defines `globalThis.Temporal` before the date picker renders. `parseDateValue` and `dateValueToDate` do not need
  `Temporal`.
- **Related:** [ADR-0052](adr/0052-date-picker-calendario-con-grilla-apg-valor-yyyy-mm-dd-entrada-de-texto-con-mascara-e-intl-despues-de-hidratar.md)
  (the owner chose `Temporal` and accepted this risk) and the README, § Browser support.

```tsx
// Throws in a browser without Temporal: [matekit] DatePicker: this JavaScript engine has no Temporal, … (MK_TEMPORAL_UNAVAILABLE)
<DatePicker aria-label="Delivery date" />
```

## MK_TAB_UNNAMED

- **Kind:** warning (development only, once per component: `Tab` and `TabLink` separately).
- **Components:** `Tab`, `TabLink`.
- **Cause:** a tab without a visible label (icon only) has no accessible name: a screen reader
  announces just "tab". The types cannot require it, because the children do not say whether they
  are an icon or text.
- **Fix:** `aria-label` or `aria-labelledby`. If the label is a component of your own, wrap it in
  `<TabLabel>` so matekit recognizes it as text.

```tsx
// Warns: [matekit] Tab: a tab without a visible label (icon only) has no accessible name. … (MK_TAB_UNNAMED)
<Tab value="home"><HomeIcon /></Tab>

// Fixed
<Tab value="home" aria-label="Home"><HomeIcon /></Tab>
```

- **Related:** [ADR-0023](adr/0023-tabs-pestanas-apg-enlaces-indicador-flip-y-foco-itinerante-compartido.md).

## MK_TOOLBAR_EXPAND_IGNORED

- **Kind:** warning (development only, once per mounted `ToolbarLayout`).
- **Components:** a controlled `ToolbarLayout` (`expanded`).
- **Details:** `expanded` (`false`) and `reason` (`'focus'`).
- **Cause:** with the toolbar collapsed, keyboard focus reached the FAB and requested expanding it
  (`onExpandedChange(true, 'focus')`), but the app did not update `expanded`. The collapsed toolbar
  is inert: its buttons cannot be reached with the keyboard.
- **Fix:** accept the request in `onExpandedChange`, at least for `reason` `'focus'`.

```tsx
// Warns: [matekit] ToolbarLayout: keyboard focus reached the FAB and requested expanding the toolbar … (MK_TOOLBAR_EXPAND_IGNORED)
<ToolbarLayout expanded={false} onExpandedChange={() => {}}>…</ToolbarLayout>

// Fixed
<ToolbarLayout expanded={expanded} onExpandedChange={(next) => setExpanded(next)}>…</ToolbarLayout>
```

- **Related:** [ADR-0027](adr/0027-toolbar-apg-con-foco-itinerante-colores-por-variables-fab-en-toolbarlayout-y-ocultar-con-el-inset-del-sticky.md)
  and the JSDoc of `ToolbarLayout` (`src/organisms/Toolbar/ToolbarLayout.tsx`).

## MK_NAVIGATION_TOO_MANY_DESTINATIONS

- **Kind:** warning (development only, once per component).
- **Components:** `NavigationBar` (more than 5), `NavigationSuite` (more than 5, since it is shown as a
  navigation bar in compact windows; more than 7 with `layout="rail"`), collapsed `NavigationRail`
  (more than 7, counting the destinations inside `NavigationRailSection`s too). The expanded rail and
  `ModalNavigationRail` never warn: their destinations scroll.
- **Details:** `count`, the destinations found, and `max`, the limit for that case. The message says
  which case it was (the component, and "while collapsed" or `layout="rail"`).
- **Cause:** Material recommends 3 to 5 destinations in a navigation bar and 3 to 7 in a navigation
  rail ([navigation bar](https://m3.material.io/components/navigation-bar/guidelines),
  [navigation rail](https://m3.material.io/components/navigation-rail/guidelines)): more make each
  target narrow or the rail taller than the window, and harder to scan. matekit does not warn below
  3: Material suggests tabs there, but one or two destinations work and have no fix inside the
  component.
- **Fix:** keep at most the limit; move the rest to a `ModalNavigationRail` opened from a menu button,
  or to a `Menu` of more options.
- **Limits** (the same in every window; window classes as in `WINDOW_WIDTH`: compact below 600 px,
  medium 600 to 839, wide 840 or more):

| Component and presentation | Compact | Medium | Wide | Beyond the limit |
|---|---|---|---|---|
| `NavigationBar` (vertical or horizontal items) | 5 | 5 | 5 | Warns; items share the width and shrink down to 24 px each (labels truncated, full accessible name), never overflowing the page |
| `NavigationSuite`, `layout="auto"` (a bar in compact width or compact height, a collapsed rail otherwise) | 5 | 5 | 5 | Warns; as a bar, shrinks like `NavigationBar`; as a rail, scrolls vertically |
| `NavigationSuite`, `layout="bar"` | 5 | 5 | 5 | Warns; shrinks like `NavigationBar` |
| `NavigationSuite`, `layout="rail"` | 7 | 7 | 7 | Warns; scrolls vertically |
| `NavigationRail`, collapsed | 7 | 7 | 7 | Warns; scrolls vertically |
| `NavigationRail`, expanded | no limit | no limit | no limit | Scrolls vertically; never warns |
| `ModalNavigationRail` | no limit | no limit | no limit | Scrolls vertically; never warns |

  The limit does not change with the window on purpose: the same destinations must work when the
  window shrinks (a suite becomes a bar; an app may swap a rail for a bar). matekit never throws and
  never hides destinations: past the limit the navigation still fits, it just gets cramped. There is
  no built-in "More" item: it is not a Material pattern.
- **Limit:** the count runs during render, on the React children (the components stay universal, with
  no client code): it sees the destination items passed directly, in arrays (`map`), in fragments, and
  each wrapped alone in another element (a `Tooltip`). It does not see destinations rendered by
  another component of yours (`<MyDestinations />`), so it may stay silent there.

```tsx
// Warns: [matekit] NavigationBar: has more destinations than Material recommends, at most 5 … (MK_NAVIGATION_TOO_MANY_DESTINATIONS)
<NavigationBar>
  {sections.map((s) => <NavigationBarItem key={s.id} href={s.href}>…</NavigationBarItem>)} {/* 6 */}
</NavigationBar>

// Fixed: four destinations and "More" opens the rest in a ModalNavigationRail
<NavigationBar>
  {sections.slice(0, 4).map((s) => <NavigationBarItem key={s.id} href={s.href}>…</NavigationBarItem>)}
  <NavigationBarItem onClick={() => setMoreOpen(true)} aria-haspopup="dialog">…</NavigationBarItem>
</NavigationBar>
<ModalNavigationRail open={moreOpen} onClose={() => setMoreOpen(false)}>…</ModalNavigationRail>
```

- **Related:** [ADR-0029](adr/0029-navigation-suite-con-una-sola-estructura-y-media-queries-y-navigation-rail-modal.md)
  (update of 2026-11-27) and the JSDoc of `NavigationBar`, `NavigationRail` and `NavigationSuite`.

## MK_PANE_NOT_IN_VARIANT

- **Kind:** warning (development only, once per pane name and variant).
- **Components:** `PaneScaffold`.
- **Details:** `name`, the pane name found; `variant`, the scaffold variant; `valid`, the pane names of
  that variant.
- **Cause:** a `Pane` has a name of the other variant (`main` or `supporting` inside the default
  `variant="list-detail"`, or `list` or `detail` inside `variant="supporting"`). The scaffold only
  places and shows the panes of its variant, so that pane is never visible in any window.
- **Fix:** use a pane name of the variant (`list`, `detail`, `extra`; or `main`, `supporting`,
  `extra`), or change `variant`.
- **Limit:** the check runs during render on the React children (the scaffold stays universal): it
  sees the panes passed directly, in arrays and in fragments, not the ones rendered by another
  component of yours.

```tsx
// Warns: [matekit] PaneScaffold: has a <Pane name="supporting">, which is not a pane of variant="list-detail" … (MK_PANE_NOT_IN_VARIANT)
<PaneScaffold pane="list">
  <Pane name="list">…</Pane>
  <Pane name="supporting">…</Pane>
</PaneScaffold>

// Fixed: a list and its detail…
<PaneScaffold pane="list">
  <Pane name="list">…</Pane>
  <Pane name="detail">…</Pane>
</PaneScaffold>

// …or content with a supporting pane
<PaneScaffold variant="supporting" pane="main">
  <Pane name="main">…</Pane>
  <Pane name="supporting">…</Pane>
</PaneScaffold>
```

- **Related:** [ADR-0030](adr/0030-scaffold-de-paneles-con-una-grilla-por-media-queries-paneles-montados-y-bottom-sheet-standard.md)
  and the JSDoc of `PaneScaffold` and `Pane`.

## MK_BUTTON_GROUP_FOREIGN_CHILD

- **Kind:** warning (development only, once per group).
- **Components:** `ButtonGroup` with `variant="connected"`.
- **Details:** `tags`, the tag names of the direct children that are not a `Button` or `IconButton`.
- **Cause:** a direct child of the connected group is not a matekit button (usually a wrapper
  `<span>` or `<div>` from another component). The shape by position (round outer corners, small
  inner corners, round when selected) is applied to the group's direct children, so it lands on the
  wrapper and the button inside keeps its own shape.
- **Fix:** render `Button`, `IconButton`, `ButtonGroupItem` or `ButtonGroupIconItem` as the direct
  children. A `Tooltip` around them is fine: it adds no element. Move other wrappers outside the
  group.
- **Limit:** the check runs on the DOM after rendering, so it also sees what your own components
  render; a plain `<button>` without matekit classes counts as foreign too (it still gets the shape,
  but not the colors or the state shapes).
- **Related:** [ADR-0031](adr/0031-button-group-toolbar-con-foco-itinerante-seleccion-por-contexto-forma-sobre-group-y-ensanche-medido.md)
  and [ADR-0017](adr/0017-stack-y-group.md) (the corner contract of `Group`).

```tsx
// Warns: [matekit] ButtonGroup: a connected group has a child that is not a Button or IconButton … (MK_BUTTON_GROUP_FOREIGN_CHILD)
<ButtonGroup variant="connected" label="View">
  <span><Button>Day</Button></span>
  <Button>Week</Button>
</ButtonGroup>

// Fixed: the buttons are the direct children.
<ButtonGroup variant="connected" label="View">
  <Button>Day</Button>
  <Button>Week</Button>
</ButtonGroup>
```

## MK_SURFACE_UNNAMED

- **Kind:** warning (development only, once per mounted component).
- **Components:** `Dialog`, modal `BottomSheet`, modal `SideSheet`, `ModalNavigationRail`. The
  standard sheets (`modal={false}`) never warn: they are `<aside>` regions, which may go unnamed.
- **Cause:** the surface opened without an accessible name: no title part (`DialogHeadline`,
  `BottomSheetTitle`, `SideSheetTitle`), no `aria-label`, and no `aria-labelledby` pointing at an
  element with text (`ModalNavigationRail` has a default name, so it only warns with `label=""` or a
  dangling `aria-labelledby`). A screen reader announces just "dialog" when focus moves in, and the
  user has to explore it to learn what it is for.
- **Fix:** add the title part, or pass `aria-label` or `aria-labelledby`.
- **Limit:** measured on the DOM one frame after the surface opens (so a title part that registers its
  id, or one rendered only while open, counts), and only while open: a closed surface is not exposed.
  It checks that some name exists, not that it is a good one.

```tsx
// Warns: [matekit] Dialog: opened without an accessible name, so a screen reader announces only "dialog". … (MK_SURFACE_UNNAMED)
<Dialog open={open} onClose={close}>
  <DialogContent>…</DialogContent>
</Dialog>

// Fixed: a visible headline…
<Dialog open={open} onClose={close}>
  <DialogHeadline>Delete file?</DialogHeadline>
  <DialogContent>…</DialogContent>
</Dialog>

// …or a name without one
<Dialog open={open} onClose={close} aria-label="Delete file">…</Dialog>
```

- **Related:** [ADR-0035](adr/0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md)
  (the name and description model of the modal surfaces) and
  [ADR-0025](adr/0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md)
  (the shared modal base, where the check lives).

## MK_FIELD_UNNAMED

- **Kind:** warning (development only, once per mounted field).
- **Components:** `TextFieldInput`, `TextFieldTextarea`, `Select`.
- **Cause:** the `<input>`, `<textarea>` or the select's combobox has no accessible name: no
  `TextFieldLabel` in its `TextField` (no `SelectLabel` in the `Select`), no `<label>` of your own associated with it, no `aria-label`, and no `aria-labelledby`
  pointing at an element with text. A screen reader announces only the role ("edit text"). A
  `placeholder` does not count: it disappears as soon as the user types and is not a label
  ([WCAG 3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions)).
- **Fix:** add a `TextFieldLabel` (or a `SelectLabel`); for a field without a visible label (a
  search box in a toolbar), pass `aria-label` or `aria-labelledby` to the input or the `Select`.
- **Limit:** measured on the DOM one frame after the field mounts; a name removed later is not
  detected.

```tsx
// Warns: [matekit] TextFieldInput: the field has no accessible name, … (MK_FIELD_UNNAMED)
<TextField>
  <TextFieldInput placeholder="Email" />
</TextField>

// Fixed
<TextField>
  <TextFieldLabel>Email</TextFieldLabel>
  <TextFieldInput />
</TextField>
```

- **Related:** [ADR-0035](adr/0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md), [ADR-0036](adr/0036-select-combobox-apg-de-solo-lectura-con-la-caja-del-textfield-la-lista-del-menu-y-select-nativo-oculto.md)
  (why fields have their own code) and the JSDoc of `TextFieldInput`.

## MK_TAB_LABEL_TRUNCATED

- **Kind:** warning (development only, once per tab bar).
- **Components:** `TabList` and `TabNav` with `layout="fixed"` (the default).
- **Details:** `labels`, the text of the clipped labels; `width`, the bar width in px when measured.
- **Cause:** fixed tabs share the bar width equally, and a label that does not fit is cut off with an
  ellipsis. The accessible name stays complete, but sighted users cannot read the tab (six tabs in
  320 px read "I…", "F…", "B…").
- **Fix:** `layout="scrollable"` (each tab as wide as its label, the bar scrolls), or shorter labels or
  fewer tabs. Material suggests scrollable tabs for more than four tabs or long labels.
- **Limit:** measured in the browser one frame after the bar's size changes (the first layout, a window
  resize) and after web fonts load: a label counts as clipped when its content is more than 1 px wider
  than its box (`scrollWidth` against `clientWidth`). A hidden bar is not measured.

```tsx
// Warns: [matekit] TabList: with layout="fixed", some tab labels do not fit and are cut off … (MK_TAB_LABEL_TRUNCATED)
<TabList aria-label="Sections">
  {sections.map((s) => <Tab key={s.id} value={s.id}>{s.label}</Tab>)} {/* six long labels */}
</TabList>

// Fixed
<TabList layout="scrollable" aria-label="Sections">…</TabList>
```

- **Related:** [ADR-0023](adr/0023-tabs-pestanas-apg-enlaces-indicador-flip-y-foco-itinerante-compartido.md)
  (update of 2026-11-28) and the JSDoc of `layout`.

## MK_OPTION_TEXT_UNRESOLVED

- **Kind:** warning (development only, once per mounted select).
- **Components:** `Select`.
- **Details:** `value`, the chosen value.
- **Cause:** the `Select` shows the chosen option's text in the field, and works it out during render
  from its children so that it is already in the server HTML: a `SelectOption` written directly inside
  `SelectContent` or a `SelectGroup` (through fragments), with plain-text children (strings and
  numbers) or a `textValue`. The chosen option is wrapped in a component of your own, or its children
  contain elements and it has no `textValue`, so the text is read from the DOM after mounting: the
  server HTML (and the first paint before hydration) shows an empty field, with the floating label at
  rest.
- **Fix:** give the option a `textValue` (`<SelectOption value="ar" textValue="Argentina"><Flag /> Argentina</SelectOption>`),
  or plain-text children; write the `SelectOption` itself inside `SelectContent` or a `SelectGroup`
  (map your data to `SelectOption` elements instead of wrapping it in your own component).
- **Limit:** checked only for the chosen option, when the value changes.

```tsx
// Warns: [matekit] Select: the chosen option's text could not be read from its props, … (MK_OPTION_TEXT_UNRESOLVED)
<SelectOption value="ar"><Flag /> Argentina</SelectOption>

// Fixed
<SelectOption value="ar" textValue="Argentina"><Flag /> Argentina</SelectOption>
```

- **Related:** [ADR-0036](adr/0036-select-combobox-apg-de-solo-lectura-con-la-caja-del-textfield-la-lista-del-menu-y-select-nativo-oculto.md)

## MK_MENU_ITEM_OUTSIDE_GROUP

- **Kind:** warning (development only, once per menu).
- **Components:** `MenuContent` with at least one `MenuGroup` as a direct child.
- **Details:** `elements`, the role (or the tag name, if it has none) of each direct child that is not
  a `MenuGroup`: `menuitem`, `separator`, `div`, …
- **Cause:** with groups, `MenuContent` stops painting its background, shadow and corners, and each
  `MenuGroup` is a surface of its own. A `MenuItem`, `MenuDivider` or any other element written
  directly inside `MenuContent`, next to the groups, sits on no surface: it is drawn over the page,
  transparent.
- **Fix:** put every item inside a `MenuGroup` (a group can hold a single item). Groups are already
  separated by a 2 px gap, so a `MenuDivider` between two groups is not needed; inside a group, it is
  fine.
- **Limit:** the check runs on the DOM after rendering, so it also sees what your own components
  render; it looks only at the direct children of `MenuContent`, the same ones that decide the
  grouped look (`MenuGroup` wrapped in an element of your own does not count as a group).
- **Related:** [ADR-0039](adr/0039-grupos-del-menu-como-superficies-etiqueta-de-seccion-texto-de-apoyo-y-formas-por-posicion.md)
  and the JSDoc of `MenuGroup`.

```tsx
// Warns: [matekit] MenuContent: a menu with MenuGroup children also has a direct child outside any group … (MK_MENU_ITEM_OUTSIDE_GROUP)
<MenuContent>
  <MenuGroup>
    <MenuItem>Cut</MenuItem>
  </MenuGroup>
  <MenuItem>Settings</MenuItem>
</MenuContent>

// Fixed: every item is in a group.
<MenuContent>
  <MenuGroup>
    <MenuItem>Cut</MenuItem>
  </MenuGroup>
  <MenuGroup>
    <MenuItem>Settings</MenuItem>
  </MenuGroup>
</MenuContent>
```

## MK_TIME_VALUE_INVALID

- **Kind:** warning (development only, once per mounted time input or time scroll).
- **Components:** `TimeInput` and `TimeScroll` (they share the value).
- **Details:** `value`, the text that was passed.
- **Cause:** the `value` (or `defaultValue`) of a `TimeInput` or `TimeScroll` is the value of a native
  `<input type="time">` without seconds: `"HH:mm"` on the 24-hour clock, with two-digit hours and
  minutes, or `''` for no time. The text passed is something else (`"7:05"`, `"19:30:00"`, `"7 PM"`,
  `"24:00"`), so the fields (or wheels) show no time and the form submits an empty value.
- **Fix:** pass the time as `"HH:mm"` (`value="07:05"`, `value="19:30"`), whatever the `hourCycle`:
  the 12-hour clock is only how it is shown. Build it with `` `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` ``
  or take it from a native `<input type="time">`.
- **Related:** [ADR-0042](adr/0042-time-picker-entrada-por-teclado-valor-hh-mm-spinbuttons-de-texto-e-input-oculto.md), [ADR-0043](adr/0043-time-picker-rueda-scrollfield-spinbutton-con-scroll-snapping-y-timescroll-con-el-valor-de-timeinput.md) and the JSDoc of `value`.

```tsx
// Warns: [matekit] TimeInput: the value is not a time on the 24-hour clock in "HH:mm" format, … (MK_TIME_VALUE_INVALID)
<TimeInput value="7:05 PM" />

// Fixed
<TimeInput value="19:05" hourCycle={12} />
```

## MK_PART_MISPLACED

- **Kind:** warning (development only, once per mounted part).
- **Components:** `DialogSupporting`, `CarouselItem`.
- **Details:** `container`, the part it belongs in (`DialogContent`, `Carousel`); for `CarouselItem`, also `count`.
- **Cause:** the part is inside its component, so it works (no `MK_PART_OUTSIDE_PARENT`), but not inside the part that
  lays it out. `DialogSupporting` written directly in the `Dialog`, next to `DialogHeadline`, gets none of the 24 px
  side margins of `DialogContent`: the text touches the dialog's edges, and it does not scroll with the content. It is
  an easy slip because `DialogHeadline` does go directly in the `Dialog`.
- **Fix:** move it into `DialogContent` (first, before a list or a form). It stays the dialog's description either way.
- **`CarouselItem`:** the carousel sorts its children while rendering, so a `CarouselItem` rendered by one of your
  components (`<FeaturedItem>` that returns a `CarouselItem`) is not recognized: it lands before the row, does not
  scroll or snap, and gets no "n of N" name. Fix: pass the `CarouselItem` elements as direct children of `Carousel` (an
  array from `map` or a fragment is fine) and put your component inside each one.
- **Limit:** the check runs on the DOM after rendering, so it also sees what your own components render: any
  `DialogContent` ancestor counts, at any depth (inside a `<form>`, for example).
- **Related:** [ADR-0035](adr/0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md) and the JSDoc of
  `DialogSupporting`.

```tsx
// Warns: [matekit] DialogSupporting: is not inside <DialogContent>, … (MK_PART_MISPLACED)
<Dialog open={open} onClose={close}>
  <DialogHeadline>Discard draft?</DialogHeadline>
  <DialogSupporting>Your changes will be lost.</DialogSupporting>
</Dialog>

// Fixed
<Dialog open={open} onClose={close}>
  <DialogHeadline>Discard draft?</DialogHeadline>
  <DialogContent>
    <DialogSupporting>Your changes will be lost.</DialogSupporting>
  </DialogContent>
</Dialog>
```

## MK_REGION_UNNAMED

- **Kind:** warning (development only, once per mounted component).
- **Components:** `Carousel`.
- **Cause:** the carousel has no accessible name: no `label`, no `aria-label`, and no `aria-labelledby` pointing at an
  element with text. It is a region (`<section>` with `aria-roledescription="carousel"`), and an unnamed region is
  announced as just "carousel", with nothing to tell two carousels apart; without a name, a `<section>` is not even a
  region for assistive technology.
- **Fix:** pass `aria-labelledby` with the id of the visible heading of the carousel (`<h2 id="featured">Featured</h2>`
  inside or next to it), or `label="Featured"`. Leave the word "carousel" out of the name: screen readers already say it.
- **Limit:** the check runs on the DOM after rendering, so a heading rendered later by your own effect may warn once.
- **Related:** [ADR-0051](adr/0051-carousel-mascaras-por-keylines-sobre-una-linea-de-tiempo-de-desplazamiento-snapping-de-css-y-parte-cliente-aislada.md)
  and the APG Carousel pattern.

## MK_DATE_VALUE_INVALID

- **Kind:** warning (development only, once per mounted date picker).
- **Components:** `DatePicker` and `DateInput` (they share the value and the limits).
- **Details:** `prop`, the prop (`value`, `min`, `max`, `today`, and in `DatePicker` `month` or `defaultMonth`), and `value`, the text
  that was passed.
- **Cause:** date props are the value of a native `<input type="date">`: `"YYYY-MM-DD"` with a four-digit year and
  two-digit month and day, and a real date (`"2026-02-30"` is not); `month` and `defaultMonth` are `"YYYY-MM"`. The
  text passed is something else (`"2026-2-3"`, `"12/02/2026"`, an ISO date with time), so it is ignored: no day is
  chosen for `value`, and `min`, `max` and `today` fall back to their defaults.
- **Fix:** pass `"YYYY-MM-DD"` (`value="2026-12-02"`), or `""` for no date. From a `Temporal.PlainDate`, pass
  `plainDate.toString()`; to read the value, use `parseDateValue` or `dateValueToPlainDate`.
- **Related:** [ADR-0052](adr/0052-date-picker-calendario-con-grilla-apg-valor-yyyy-mm-dd-entrada-de-texto-con-mascara-e-intl-despues-de-hidratar.md)
  and the JSDoc of `value`.

```tsx
// Warns: [matekit] DatePicker: a date prop is not a date in "YYYY-MM-DD" format … (MK_DATE_VALUE_INVALID)
<DatePicker value="12/02/2026" />

// Fixed
<DatePicker value="2026-12-02" />
```
