# Changelog

All notable changes to `@matekit/react` are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/) (while in 0.x, a minor version may contain breaking
changes, always listed here).

## [0.11.0] - 2026-12-25

A component for people and accounts.

### Added

- **`Avatar`** (ADR-0060): a person in a circle of 24, 32 or 40, with a photo (`src`), one or two initials, or a person icon.
  If the photo fails to load, the initials show, without JavaScript. Decorative unless it has `alt` or `label`. Inside
  `ListItemLeading variant="avatar"`, `ChipAvatar` and the end of a `SearchBar`, it fills the circle they already draw.

## [0.10.1] - 2026-12-25

### Fixed

- **A `DateInput` without its calendar no longer brings `temporalito` in Next.js** (about 23 kB gzip). In 0.10.0, any app
  built with Turbopack that used `DateInput`, `parseDateValue` or `dateValueToDate` downloaded the polyfill, even without a
  calendar; apps built with Vite did not.

## [0.10.0] - 2026-12-24

The date picker calendar works in every browser, also without `Temporal`.

**Behavior to check when updating:** matekit now has one dependency,
[`temporalito`](https://github.com/jrodrigopuca/temporalito) (by the same author, with no dependencies of its own). An app
that uses the calendar downloads about 23 kB gzip more; one that does not, downloads nothing new.

### Changed

- **`DatePicker`, `DateInputCalendar`, `dateValueToPlainDate` and `dateValueToTimestamp` no longer need a browser with
  `Temporal`** (ADR-0052). They use the native one or, where there is none (Safari before 27.3, Chrome before 144, Firefox
  before 139), `temporalito`. Before, opening the calendar there threw an error that could take the whole page down, as it
  did on a real iPhone. No setup is needed: a polyfill loaded only for matekit can be removed. matekit does not define
  `globalThis.Temporal`.
- An app that only targets browsers with `Temporal` can leave the polyfill out with the `temporal-native` condition of
  its bundler (README, § Browser support).

### Deprecated

- **`MK_TEMPORAL_UNAVAILABLE`** is no longer emitted. The code stays in `MatekitErrorCode` and in the catalog.

## [0.9.0] - 2026-12-22

Arrow keys between the rows of a `List` (optional; nothing changes without the new prop).

### Added

- **`List arrowKeys`** (ADR-0018): up and down move focus to the same control of the next row (from star to star), and
  left and right go through the controls of the row, as the arrow keys do in Compose. For long lists whose rows have
  several controls, such as an inbox. Tab still stops at every control, the list is still announced as a list, and
  controls with their own arrow keys (a radio, a text field, a menu trigger) keep them. While focus is in the list, the
  arrows do not scroll the page, except at its ends.

## [0.8.0] - 2026-12-22

Connected button groups fit narrow screens (no API changes).

**Behavior to check when updating:** a connected `ButtonGroup` that does not fit its space is now taller; see Changed.

### Changed

- **A connected `ButtonGroup` moves the segments that do not fit to another row** (ADR-0031), as Compose does in its
  examples. Before, it overflowed: four options such as System, Standard, Medium and High took 322 px, more than a 320 px
  window, and enlarged text made it worse. The outer corners stay on the first and last segments, and the arrow keys
  follow the reading order. Groups that fit look the same, and inside a horizontal `Toolbar` the group stays in one row.
  If your app reduced the padding of the segments or scrolled the group to make it fit, you can remove that.

### Fixed

- **In a vertical connected `ButtonGroup` of size `xs` or `sm`, a tap near the bottom edge of a button activates that
  button.** The invisible touch area of the next one covered it.
- **A quick upward flick with the mouse on the handle of a standard `BottomSheet` expands it.** If the first movement
  already left the sheet, the drag did not start. The sheet also keeps up with the pointer from the start of the drag.
- **`Slider` and `RangeSlider` stay pressed in Safari until the pointer is released.** After a press away from the handle,
  Safari dropped the pressed state right away, so the value indicator disappeared while dragging.

## [0.7.2] - 2026-12-21

Two fixes for interactions that could leave someone stuck (no API changes).

### Fixed

- **`Toolbar`, `ButtonGroup`, `ChipGroup` and `Tabs` stay in keyboard reach when some of their actions are not
  available.** If the group's Tab stop was on an action that cannot take focus (inside an `inert` or `hidden` container,
  or hidden with CSS, for example on a narrow screen), Tab skipped the whole group and the arrow keys got stuck. Those
  actions are now skipped, and the stop is chosen again when they change. `aria-disabled` actions are still reachable.
- **A closing surface no longer stays open if its animation is paused halfway.** When something paused the exit
  animation of a `Dialog`, the page behind stayed blocked. The same applies to the sheets, `Menu`, `Select`, `Search`,
  `Tooltip`, `Snackbar` and `DateInputCalendar`.

## [0.7.1] - 2026-12-21

A fix for components used from Server Components (no API changes).

### Fixed

- **`Tooltip`, `RichTooltipTrigger`, `MenuTrigger` and `render` accept an element that React delivers lazily.** When a
  Server Component renders, for example, `<Tooltip><IconButton … /></Tooltip>`, a client navigation can hand the child
  over wrapped in a `React.lazy` node, depending on how the framework splits the code. React renders it like the element,
  but matekit rejected it with `MK_TRIGGER_NOT_ELEMENT` (or `MK_RENDER_NOT_ELEMENT` for `render`), which took the page
  down; opening the same URL directly worked. Found by mk-mail with Next.js.
- **The current `Pane` keeps its `main` landmark** in that same case; it was left without the role.

## [0.7.0] - 2026-12-21

`Text`, the type scale for the text around the components (ADR-0059).

**Behavior to check when updating** (no API is removed): each `Pane` is now a size container; see Changed.

### Added

- **`Text`** (ADR-0059): text outside the components with one of the 15 styles of the Material 3 type scale, named as
  their tokens (`variant="display-small"`; `body-medium` by default). The style picks the element (`display` an `<h1>`,
  `headline` an `<h2>`, `title` an `<h3>`, `body` a `<p>`, `label` a `<span>`), and `level` sets another heading level.
  `emphasized` uses the heavier weight of the style, and `adaptive` steps `display` and `headline` styles down when the
  nearest container (or the window, if there is none) is narrower than 840 and 600 px. Works in Server Components.

### Changed

- **Each `Pane` of a `PaneScaffold` is now a size container** (`container: mk-pane / inline-size`), so what adapts to its
  container measures the pane. If your app has an `@container` size query **without a name** inside a pane, it now
  measures the pane instead of the whole scaffold: name the container (`@container mk-pane-scaffold (…)`) to keep the
  old behavior.

## [0.6.1] - 2026-12-06

Two fixes found when mk-mail used `DateInputCalendar` (no API changes).

### Fixed

- **Closing a modal dialog nested in another one no longer asks the outer one to close.** React passes a `<dialog>`'s
  `close` event up the component tree, so closing, for example, the modal date picker of a `DateInputCalendar` inside a
  form in a `Dialog` called the outer `Dialog`'s `onClose` with `native`; an app that clears its form there lost the
  chosen date. Found by mk-mail. Applies to `Dialog`, `DatePickerDialog`, `TimePickerDialog`, the modal sheets and
  `ModalNavigationRail`.
- **`DateInputCalendar` does not carry a date it cannot select into the calendar.** A date typed in the field outside
  `min`–`max` (or rejected by `isDateDisabled`) used to start the draft: the modal's header showed it and the calendar
  opened on a month with no day to choose. Now the calendar opens on today's month with no date chosen.

## [0.6.0] - 2026-12-06

The kit's docked date picker (ADR-0058): `DatePicker variant="docked"` and `DateInputCalendar`, the calendar right below
the date field on desktop, with the modal dialog in compact windows. Also `MarkEmailUnreadIcon` and documentation found by
mk-mail.

**Type changes to check when updating** (no API is removed):

- `DateInputChangeEvent` adds `MouseEvent<HTMLButtonElement>` (OK in a `DateInputCalendar`).
- `DatePickerMonthChangeReason` adds `'previous-year'`, `'next-year'` and `'month'`: an exhaustive `switch` needs the
  new cases.

### Added

- **`DatePicker variant="docked"`** (ADR-0058, first delivery): the calendar of the kit's docked date picker, a desktop
  pattern, on its own card (360 px, 16 px corners, Surface Container High, no shadow, no header). A 64 px selection row
  holds a month selector at the start and a year selector at the end, each with its previous and next buttons and a menu
  button (`aria-expanded`) that opens a scrolling list of months or years. The lists are APG listboxes (one Tab stop,
  arrow keys, Home, End, Enter, Space, type to jump; Escape goes back to the days); the shown month or year has a
  `check` and an 8 % layer, and months outside `min`–`max`, or with no day `isDateDisabled` lets through, are
  disabled. Five new default strings, each with its prop: `previousYearLabel`, `nextYearLabel`, `monthsLabel`,
  `formatMonthMenuLabel` and `formatYearMenuLabel`; month names come from `Intl`. `variant="modal"` is the default and
  does not change.
- **`DateInputCalendar`** (ADR-0058, second delivery): a part of `DateInput` that puts the calendar button
  (`calendar_today`, in the 48 px place of `DateInputTrailing`, after the input in the DOM whatever order it is written
  in) at the end of the field and opens the docked calendar right below it, aligned with its start, 7 px under the
  supporting text (above the field when there is no room below). The layer is a non-modal `role="dialog"` popover named
  by the field's label, anchored like `Menu` (CSS anchor positioning, with the JavaScript fallback); it is the card
  (360 px, 16 px corners, Surface Container High, no shadow) with the docked `DatePicker` and a 56 px row of Cancel and
  OK in the day view. Choosing a day changes a draft: OK puts it in the field through the `DateInput`'s
  `onValueChange` (with the click event) and closes; Cancel, Escape or a click outside close without changing the date.
  Focus goes to the chosen day (or today) on opening and back to the button on closing, unless Tab or a click took it
  to another control. The field's `min`, `max`, `isDateDisabled`, `locale` and `today` apply to the calendar; a
  disabled field disables the button. In a compact window (less than 600 px wide or 480 px tall, the breakpoints of
  `Dialog view="auto"`) the same button opens a modal `DatePickerDialog` with the header, the modal calendar, Cancel and
  OK. `open`, `defaultOpen` and `onOpenChange(open, reason)`, with `DateInputCalendarOpenChangeReason` (`trigger`,
  `confirm`, `cancel`, `escape`, `outside`, `focus-out`, `scrim`, `native`). Four new default strings, each with its
  prop: `label` ("Choose from calendar"), `cancelLabel`, `confirmLabel` and `headline` ("Select date"), in
  `defaultStrings.dateInputCalendar`.
- **`DateInputChangeEvent`** adds `MouseEvent<HTMLButtonElement>`: the click on the OK button of a `DateInputCalendar`.
  A handler typed with only the old events needs the new one. The label of every `DateInput` now has an `id` (it names
  the calendar).
- **`DatePickerMonthChangeReason`** adds `'previous-year'`, `'next-year'` and `'month'`, the reasons from the docked
  calendar. A `switch` over the reasons that checks every case needs the three new ones.
- **`MarkEmailUnreadIcon`**, the pair of `MarkEmailReadIcon` (Material Symbols Outlined, with its filled version and the
  -25 grade in dark theme). Found by mk-mail: its selection bar switches to "Mark as unread" when every selected thread is
  read.

### Documentation

- **List, "Acting on the selection":** with the focus on an action that has a `Tooltip`, the first Escape closes the
  tooltip (WCAG 1.4.13) and the second one clears the selection.
- **Carousel, hero with few items:** in a wide row the items keep their size and the rest of the row stays empty, as
  in Compose; to fill it, show more items or pass a larger `itemSize`.
- **Chips, "Attachments as rows":** inside `CardContent` or the content of a `ListItemDetails`, the rows add their own
  16 px; pull the list out by that amount on the sides that double.

## [0.5.0] - 2026-12-06

What mk-mail's UX/UI review asked for (plan M47): the `PaneScaffold` tells what it shows (ADR-0053) and makes the current
pane the `main` landmark (ADR-0057), browser validation errors show in the field (ADR-0054), selection components return
the app's own type (ADR-0055), `DateInputTrailing` (ADR-0056), the `Carousel` hides its buttons when everything fits,
five icons, a Forms guide and new recipes, plus small fixes.

**Behavior changes to check when updating** (no API is removed; see Changed):

- Fields no longer show the browser's validation bubble: the error is shown in the field.
- The current `Pane` gets `role="main"` by itself. An app with its own `<main>` around the scaffold adds
  `mainLandmark={false}`.
- `compactLayout="none"` keeps the navigation bar in a short window of 840 px or wider.

### Added

- **Five icons:** `ArchiveIcon`, `MarkEmailReadIcon`, `PersonAddIcon`, `GroupAddIcon` and `EventIcon` (Material Symbols
  Outlined, with their filled versions and the -25 grade in dark theme, like the rest). Found by mk-mail's UX review:
  archiving used `DeleteIcon`, and "Invite people", "New group" and "New event" had no fitting icon.
- **`Carousel` tells whether there is something to scroll:** once measured, the root has `data-scrollable` while the
  row can scroll, and not when every item is in view, so an app can hide its own controls. `CarouselPrevious` and
  `CarouselNext` now hide themselves in that case instead of staying disabled (in a row that scrolls they still show,
  with `aria-disabled` at the ends); if one had focus, focus moves to the row. In the server HTML they show until the
  client measures. Found by mk-mail's UX review (three items fitting at 1440 px with two disabled arrows).
- **`PaneScaffold` publishes how many panes it shows** (ADR-0053), so an app no longer repeats its 840 and 1200 px
  breakpoints. `--mk-pane-scaffold-panes` (`1`, `2` or `3`) is set by the same container queries that lay out the
  panes, on everything inside the scaffold: read it with a style query, `@container not
  style(--mk-pane-scaffold-panes: 1) { .back { display: none } }`. It counts the panes shown, not the ones that fit (a
  single `Pane` is `1` at any width), and it is CSS, so it is already right in the server HTML. The container query on
  `mk-pane-scaffold` still works.
- **`usePaneScaffold()`** and its type `PaneScaffoldState`: from any descendant of a `PaneScaffold`, `{ panes,
  isShown(name) }`, read from the scaffold's CSS and updated when its width or `pane` changes, or `null` on the server,
  during hydration and before the first measure. For app logic such as marking a list row `current` only while its
  detail is on screen (Compose's per-pane `PaneAdaptedValue`). Outside a scaffold it throws `MK_PART_OUTSIDE_PARENT`.
  The scaffold gains a small client part for it (like `TopAppBar`) and still renders from a Server Component.
- **Typed values in the selection components** (ADR-0055): `RadioGroup`, `ButtonGroup`, `ChipGroup`, `Tabs` and `Select`
  are generic in the type of the value, `T extends string`, so `onValueChange` receives your app's union instead of
  `string` and the `as` casts go away. `T` comes from `value` (or from an annotated `onValueChange`), never from
  `defaultValue`. `onValueChange` receives `T` (`T | null` in single selection, `T[]` in multiple). In a single-selection
  `ButtonGroup`, `required` narrows it: with `required` it receives `T`, never `null`, so a `useState` setter fits as is:
  `<ButtonGroup selectionMode="single" required value={view} onValueChange={setView}>`. The props types
  (`RadioGroupProps<T>`, `ButtonGroupProps<T, R>`, `ChipGroupProps<T>`, `TabsProps<T>`, `SelectProps<T>`) take the same
  parameter. The items (`RadioButton`, `ButtonGroupItem`, `FilterChip`, `Tab`, `SelectOption`) keep `value: string`, which
  has to be one of the values of `T`; `useRadioGroup()`, `useButtonGroup()` and `useChipGroup()` still give `string`.
  **Existing code does not change:** without `value` or an annotation, `T` is `string`, as before, and
  `<Tabs defaultValue="inbox" onValueChange={(v) => v === 'sent'}>` still compiles. Found by mk-mail, which had six casts.
- **`DateInputTrailing`** (ADR-0056), and its type `DateInputTrailingProps`: an icon or icon button at the end of a
  `DateInput`, in the same 48 × 48 place as `TextFieldTrailing` (the field stays 280 wide; the text area gets
  narrower). It goes right after the input in the DOM and in Tab order, whatever order you write the parts in, and an
  icon or a standard `IconButton` takes the error color with the field: an invalid date, the browser's message after a
  failed submission, or your own `error`. It is universal, like `TextFieldTrailing`. There is no ready-made calendar
  button: put an `IconButton` with `TodayIcon` in it that opens a `DatePickerDialog` (example "With a calendar button"
  on the Date picker page), and pass `disabled` to the button when the field is disabled. Found by mk-mail, which put
  the button next to the field in a row of its own.
- **`PaneScaffold mainLandmark`** (ADR-0057), `true` by default: whether the current pane is the page's `main`
  landmark (see Changed). Set `mainLandmark={false}` when your app already has its own `<main>` around the scaffold,
  since a page has only one; then name the panes' landmarks yourself.

### Changed

- **The current `Pane` of a `PaneScaffold` is the `main` landmark on its own** (ADR-0057). The pane that is the
  scaffold's `pane` gets `role="main"`, so there is always exactly one visible `main` (on a phone, whichever pane is on
  screen) without the app computing it per pane. It works when the panes are drawn by components of their own (a
  Next.js page inside a layout), it is already in the server HTML, and changing `pane` moves the attribute without
  mounting the pane again. Give each pane a named `<section>` with `render` and the others stay named regions.
  **Existing code does not change:** a `role` of your own on a `Pane` wins, so the recipe from 0.1.1
  (`role={pane === 'list' ? 'main' : undefined}`) and a single-pane screen with `role="main"` or `render={<main />}`
  work as before, and a `render` element that is already a landmark (`<main>`, `<nav>`, `<aside>`) keeps it. If your
  app wraps the scaffold in its own `<main>`, add `mainLandmark={false}`, or the page gets a second `main`. `Pane`
  stays universal: its element is drawn by a small client part that reads the scaffold, and its content renders
  where you write it (on the server from a Server Component). Found by mk-mail, which passed an `isCurrent` down to
  four panes.

- **`NavigationSuite compactLayout="none"` keeps the bar in a short window that fits two panes.** It used to hide
  the suite in every compact window, `(width < 37.5rem), (height < 30rem)`; now the short case only counts under
  840 px wide: `(width < 37.5rem), (height < 30rem) and (width < 52.5rem)`. A phone in landscape (844 × 390) shows two
  panes, so there is no full-screen view there: the bar shows, with `--mk-navigation-suite-layout: bar` and its insets,
  and a `PaneScaffold` lays its panes out above it. Under 840 (a phone upright, or a 700 × 390 window) nothing changes.
  It is decided by the window, not by the scaffold's width. Found by mk-mail's UX review: a conversation in landscape
  showed two panes with no bar, no rail and no back button.
- **Browser validation errors show in the field, not in the browser's bubble** (ADR-0054, as in material-web), in
  `TextFieldInput`, `TextFieldTextarea`, `DateInput`, `TimeInput`, `Select`, `TimeScroll` and `DatePicker` (the
  calendar has no error look in the kit or Compose: it shows the message in a line below the grid, announced on the
  focused day). When a form submission (or
  `reportValidity()`) finds one of them invalid (`required` with no value, `type="email"`, `pattern`, `minLength`,
  `setCustomValidity`…), the bubble no longer appears: the field takes the error colors and `aria-invalid`, its
  supporting text shows the browser's `validationMessage` (in a supporting line of its own when there is no
  supporting part), and the first invalid field of the form gets focus, which no browser does once the bubble is
  cancelled. From then on the field is checked again as it changes: once valid, the error goes away; still invalid,
  the message updates. `form.reset()` clears it, and nothing is marked before the first submission (`checkValidity()`
  does not mark either). Your `error` prop wins, with your supporting text; `DateInput`'s own messages (invalid, out of
  range or unavailable date) also win. Your `onInvalid` still receives the event. No new prop: forms no longer need
  `noValidate` to avoid the bubble next to the field's error. Found by mk-mail's UX review: the compose and new event
  forms showed the bubble and the date field's error at once.

### Fixed

- **`TopAppBar`: the title lines up with the content when the navigation icon is hidden.** Hiding
  `TopAppBarLeading` with `display: none` (the `PaneScaffold` recipe that removes the back button in a wide window) or
  `hidden` left the title and subtitle 8 px from the edge instead of 16, out of line with the pane's content. The title
  now follows the icon that is actually shown, like Compose: 56 px with it, 16 px without it. Found by mk-mail.
- **`Tabs` and `TabNav` in a `PaneScaffold` pane with a surface:** the tab row kept the `surface` color and painted a
  band across the pane (`surface-container-lowest` from 600 px). It now takes the pane's color, as the `TopAppBar`
  already did (Compose's `containerColor` on `TabRow`); alone, it stays on `surface`. Found by mk-mail's UX review.
- **`CarouselItemText` with its own padding:** the text's maximum width did not count the padding an app adds (for a
  panel behind the text), so a long title ran 8 px past the item and was cut. It now uses `box-sizing: border-box`.
  Found by mk-mail's UX review.

### Documentation

- **New guide: Forms** (`#forms`): matekit fields together in a `<form>` (`TextField`, `DateInput`, `TimeInput` and
  `Select`), browser validation shown in the field (ADR-0054), focus on the first invalid field, your own message with
  `setCustomValidity` (also through `inputRef` on hidden controls), manual validation with `error` (and moving focus
  yourself), and why native controls take `onChange` while components that build their value call
  `onValueChange(value, event)`.
- **List: "Acting on the selection"**, a contextual `TopAppBar` for selected rows (clear, count, actions), a status that
  is always in the page, Escape, and where focus goes.
- **Chips: "Attachments as rows"**, what is tappable (a row that is a download link) and what is not (text, never shaped
  like a chip).
- **Sheets: "A form in a side sheet"**: `SideSheetContent` has no padding (24 px lines it up with the actions), and the
  submit button in `SideSheetActions` uses `form`.
- **JSDoc:** `SideSheetContent` (padding and the `form` attribute), `DateInput` `inputRef` (the field owns its custom
  validity), `ListItemCheckbox` (a status that stays in the page, actions in the bar).
- **Requirements:** the README and the Introduction guide list Node.js 26 or later and React 19.
- **`outline` is not a text color.** The theming rule listed it with the content colors; the palettes only guarantee
  3:1 for it (4.33:1 over `surface` in the worst case found). Text goes in `on-surface`, `on-surface-variant` or
  `primary`, which are now all guaranteed 4.5:1 over every surface; `outline` is for borders, icons and large text.

## [0.4.1] - 2026-12-05

### Fixed

- **The types of `Temporal` come with the package.** An app whose `tsconfig.json` has a `lib` up to `es2023` (the
  default in Next.js) failed with `Cannot find name 'Temporal'` when using it, and with `skipLibCheck` the
  `Temporal.PlainDate` returned by `dateValueToPlainDate` was left unresolved without an error. The package's types now
  reference the `esnext.temporal` library, so importing `@matekit/react` is enough. Found by mk-mail.

## [0.4.0] - 2026-12-04

The Carousel (plan item 29, ADR-0051): the multi-browse, uncontained, hero and center-aligned hero layouts. Full screen
comes later. The date picker (plan item 28a, ADR-0052): the calendar, the text input and the modal dialog with both modes.

**Breaking: Node.js 26 or later.** The package's `engines` moves from `>=22.12` to `>=26` (ADR-0044): the date picker
computes dates with `Temporal`, which Node has from version 26, so server rendering can use it too. Installing with
`engine-strict` on Node 22 or 24 fails; nothing else in the API changes.

**Browser requirement of the date picker:** `DatePicker` and `DatePickerHeadline` need `Temporal` (Chrome and Edge 144,
Firefox 139, Safari 27.3 or later). Without it they throw a `MatekitError` with code `MK_TEMPORAL_UNAVAILABLE` once the
page hydrates; `DateInput` and the rest of the library do not use it. See the README, § Browser support.

### Added

- **`Carousel`, `CarouselItem`, `CarouselItemText`, `CarouselPrevious` and `CarouselNext`:** a Material 3 carousel.
  `layout="multi-browse"` (the default) keeps every item at the large width and, as the row scrolls, clips each one
  from both sides and slides it next to its neighbors with the keylines algorithm ported from Jetpack Compose (186 /
  122 / 56 px on a 412 px phone); the animation runs on a `ScrollTimeline` of the row, with no work per frame, and it
  snaps one item at a time. `layout="uncontained"` is a row of equal items (154 px) that runs past the end edge, with
  no masks and no snapping. `itemSize`, `minSmallItemSize` and `maxSmallItemSize` tune the sizes;
  `--mk-carousel-item-height` the height (205 px). `Carousel` and `CarouselItem` render on the server (the row shows
  every item at full size until the client part applies the masks); a small client part adds one Tab stop for the
  items' actions, the arrow keys, Home and End (mirrored in right to left), keyboard focus that scrolls the item to its
  place, and mouse dragging that snaps to the nearest item or, when flung, the next one. The carousel is a named
  region ("carousel"), each item a group ("slide") named by its `aria-label` or "n of N"; clipped items stay in the
  accessibility tree. `CarouselItemText` stays pinned to the visible edge and shows only on the large item.
  `CarouselPrevious` and `CarouselNext` go anywhere inside the carousel and stay focusable with `aria-disabled` at the
  ends. Reduced motion makes the scrolls the carousel starts instant (the masks keep following your scroll). New
  types `CarouselProps`, `CarouselLayout`, `CarouselItemProps`, `CarouselItemTextProps` and `CarouselButtonProps`; new
  default strings `carousel` (`roleDescription`, `itemRoleDescription`, `formatItemLabel`, `previousLabel`,
  `nextLabel`) in `MatekitStrings`.
- **`Carousel layout="hero"` and `layout="center-aligned-hero"`:** a large item (316 px by default) with a small one
  after it, or a large item (252 px) in the middle with a small one on each side (56 + 252 + 56 on a 412 px phone).
  The first and last items become large at the ends of the row, and a center-aligned carousel with fewer than 3 items
  is aligned to the start, as in Compose. Both snap one item at a time; keys, buttons, dragging and right to left work
  as in multi-browse. `minSmallItemSize` and `maxSmallItemSize` apply to them too.
- **`MK_REGION_UNNAMED`** (development warning): a `Carousel` without an accessible name. `MK_PART_MISPLACED` also
  covers a `CarouselItem` rendered inside another component (it is not recognized as an item). See
  `docs/diagnostics.md`.
- **`DatePicker`:** the Material 3 date picker calendar (the modal date picker's day view): a month grid of 6 weeks, a
  month and year button that opens a year grid (three per row), and the previous and next month buttons. The value is
  `"YYYY-MM-DD"` or `''`, the text of `<input type="date">` (`value`, `defaultValue`, `onValueChange(value, event)`);
  `month`, `defaultMonth` and `onMonthChange(month, reason)` control the visible month (`"YYYY-MM"`); `min` and `max`
  (1900–2100 by default) bound it and `isDateDisabled` marks days that cannot be chosen (they stay reachable with the
  arrow keys, with `aria-disabled`); `firstDayOfWeek` overrides the locale's first day (`Intl.Locale` week info);
  `locale` sets the month and day names (Gregorian calendar, digits 0–9); `today` fixes the outlined day. Keyboard of
  the WAI-ARIA APG date grid: one Tab stop, arrows by day and week (mirrored right to left), Home and End by week, Page
  Up and Page Down by month and, with Shift, by year; Escape closes the year view. Each day is named by its full date,
  today has `aria-current="date"`, the chosen day `aria-selected`, and a month changed with the buttons or the year view
  is announced in a polite live region. `name`, `required`, `form` and `form.reset()` work through a hidden input, as
  in `TimeInput`. Server HTML is the frame of the calendar at its final height; the locale texts and today are written
  once the page hydrates, so they never mismatch. New types `DatePickerProps`, `DatePickerChangeEvent`,
  `DatePickerMonthChangeReason` and `DayOfWeek`.
- **`DatePickerDialog`, `DatePickerHeader` and `DatePickerHeadline`:** the modal date picker (360 px): the `Dialog`
  parts plus a 120 px header with the title (`DialogHeadline`, Label Large), the chosen date (`DatePickerHeadline`,
  Headline Large, `"Wed, Dec 2"` by default, `formatHeadline` to change it) and room for an icon button. Focus starts on
  the chosen day, or today. At 320 px the calendar cells shrink to fit.
- **`parseDateValue`, `dateValueToDate`, `dateValueToPlainDate` and `dateValueToTimestamp`:** conversion functions for
  the date value, so it can stay `"YYYY-MM-DD"` in state and forms: its parts, a `Date` at local midnight, a
  `Temporal.PlainDate`, and the instant the day starts in a time zone you name. The first two need no `Temporal`.
  New type `DateParts`.
- **`DateInput`, `DateInputLabel` and `DateInputSupporting`:** the date picker's text mode, an outlined text field
  (280 px) labeled "Date" by default, with the locale's format (`mm/dd/yyyy`, `dd/mm/yyyy`…) as a hint. Typing is
  flexible: day, month and year in the locale's order separated by `/`, `-`, `.` or spaces, or 8 digits in a row; a
  pasted or autofilled ISO date works in any locale; a two-digit year is read from 80 years before to 19 after the
  current year (`26` is 2026, `85` is 1985), or in the other century when only that one fits `min`–`max`. Leaving the
  field (or Enter) rewrites the full date. Separators are never inserted while typing, so the caret, input methods and
  autofill behave as in any field. The value is `"YYYY-MM-DD"`, shared with `DatePicker` (same `min`, `max`,
  `isDateDisabled`, `today` and `locale`); a date that does not exist, is out of range or is unavailable shows its
  message (`formatInvalidDate`, `formatOutOfRange`, `formatDisabledDate`) and blocks the form, and the app's `error`
  wins. `name`, `required` and `form.reset()` work through a hidden input. With `locale`, server HTML already has the
  format. Inside a `DatePickerDialog` it takes the kit's text-mode layout (328 px wide, the field with 24 px at the sides); the app composes
  the mode switch (`edit` / `today`). `DateInput` does not need `Temporal`. New types `DateInputProps`,
  `DateInputChangeEvent`, `DateInputLabelProps` and `DateInputSupportingProps`; new default strings `dateInput`.
- **`TodayIcon`** (`today`), the icon of the date picker's switch back to the calendar.
- **`MK_DATE_VALUE_INVALID`** (development warning): a date prop of `DatePicker` that is not `"YYYY-MM-DD"` (or
  `"YYYY-MM"` for the month). **`MK_TEMPORAL_UNAVAILABLE`** (error): the date picker in an engine without `Temporal`.
  New default strings `datePicker` (`previousMonthLabel`, `nextMonthLabel`, `yearsLabel`) and `datePickerHeadline`
  (`placeholder`).

## [0.3.0] - 2026-12-02

Fixes and accessibility found by building an app with 0.2.0 (a port of Compose's Reply), first batch. Visual and
layout changes, listed under Changed: a list item selected with a leading checkbox is now `primary-container`; a
`TextField` in a horizontal `Toolbar` takes the free space; panes of a `PaneScaffold` end with room for the bar's FAB;
a `FabMenu` in a rail header opens below the FAB; and a full-screen `Dialog` in a very short window hides its header
while scrolling.

**Breaking (small, visual only; no API is removed or renamed):** a list item checked with `ListItemCheckbox` (or a
`Checkbox` in `ListItemLeading`) changes from `secondary-container` to `primary-container`, and CSS that expected the
old color needs updating. Panes of a `PaneScaffold` with a `NavigationSuiteBarFab` scroll 88 px further (more with a
larger FAB): bottom padding an app added by hand to clear the FAB is now counted twice and should go.

Second batch, API and docs: `RadioGroup` gets error and supporting text, the `TopAppBar` publishes its collapsed
height, `LinearProgressIndicator` can follow the scroll with CSS alone, the native `hidden` attribute now works on
every component, and new recipes (split button in a toolbar, supporting pane on a phone, a toggle whose text changes).

**Breaking (small), second batch:** matekit's CSS gains a last cascade layer, `matekit.hidden`; an app that lists
matekit's layers in its own `@layer` statement should add it after `matekit.components`. A `hidden` attribute on any
component now hides it (`display: none`) where before it was ignored; on `Checkbox`, `RadioButton`, `Switch` and
`Slider` it moves from the inner `<input>` to the root. `useRadioGroup()` returns one more key, `error`.

### Added

- **`RadioGroup` error and supporting text (`RadioGroupSupporting`):** like `CheckboxGroup`. `error` on the group
  puts `aria-invalid` on the radiogroup (where ARIA 1.2 allows it), gives every `RadioButton` inside an error look
  (ring, dot, state layer and ripple in `error`; disabled wins) and turns `RadioGroupSupporting` the error color.
  `RadioGroupSupporting` goes last and becomes the group's description (`aria-describedby`). `useRadioGroup()` also
  returns `error`. The kit has no radio error state: the look follows the kit's checkbox error.
- **`--mk-top-app-bar-collapsed-height`:** published on the bar's parent (the scrolling container), so a sibling can
  stick right under the bar: `position: sticky; inset-block-start: var(--mk-top-app-bar-collapsed-height, 0px)`. It is
  `64px` for a small `pinned` bar and for a medium or large one that collapses, `0px` for a bar that leaves (small
  with `exit-until-collapsed` or `enter-always`, and `none`); a medium or large `pinned` bar publishes nothing.
- **`LinearProgressIndicator timeline="scroll"`:** follows the scroll of the nearest scrolling ancestor with CSS only
  (`animation-timeline: scroll()`), with no scroll listener or re-render: a reading progress that renders from a
  Server Component. It is decorative (`aria-hidden`, no role, and the types reject a name), keeps following the scroll
  with reduced motion (the wave stays still), and where the browser has no scroll-driven animations it shows the
  `value` you pass as a fallback, or hides. New type `LinearProgressIndicatorTimeline`.
- **Docs:** "Supporting and error text" (RadioButton), "Content under the bar" (TopAppBar), "Following the scroll"
  (Progress indicators), "A stronger title in the content" (Card: the content headline stays Body Large, as in the
  kit, and the example sets the title typescale tokens), "In a toolbar" (SplitButton: one Tab stop per run, the menu
  button by arrow), "Toggle whose text changes" (Button: keep the visible text first in the name, add context with
  `VisuallyHidden`), "Reaching the supporting pane on a phone" (PaneScaffold: a URL per pane, or a history entry), and
  "Hiding a component" (Introduction).
- **`--mk-navigation-suite-fab-inset`:** while a `NavigationSuite` is on the page, `:root` also gets the room to leave
  above the bar so the end of the content is not under the `NavigationSuiteBarFab`: the FAB plus 16 px below and above
  it (88 px for a 56 px FAB, 112 and 128 for the larger ones), `0px` without a bar FAB, as a rail or hidden. Outside a
  `PaneScaffold`, add it to your scrolling content: `padding-block-end: var(--mk-navigation-suite-fab-inset, 0px)`.
- **`MK_PART_MISPLACED`** (development warning): `DialogSupporting` written outside `DialogContent` (for example
  directly in the `Dialog`, next to `DialogHeadline`) has no side margins and does not scroll with the content; matekit
  now warns once per instance. See `docs/diagnostics.md`.
- **Docs:** a "In a navigation rail" example on the FabMenu page; the "Selecting rows that are links" example shows the
  open email next to the selected ones.

### Changed

- **The native `hidden` attribute hides any component.** The browser's `[hidden] { display: none }` lost to the
  `display` that almost every component sets on its root, so `hidden` did nothing. A rule in a new last layer,
  `matekit.hidden`, now wins over it for any element with an `mk-` class, except `hidden="until-found"` (left to the
  browser for find-in-page, as `TabPanel findable` uses it); your unlayered CSS still wins. `Checkbox`, `RadioButton`,
  `Switch` and `Slider` pass `hidden` to their root (the `<label>` or the container), like `className` and `style`.
  Conditional rendering is still the usual way; `hidden` keeps a component mounted, or hides it with CSS alone.
- **Toolbar docs:** the "With a text field" example uses a `SplitButton` for Send and its options.
- **List: selected and current items look different.** A row checked with the leading checkbox (`ListItemCheckbox`, or
  a `Checkbox` in `ListItemLeading`) is now `primary-container` with `on-primary-container` content, as the selected
  emails in Compose's Reply; the current row (`ListItemAction current`, the open email) keeps the kit's
  `secondary-container`; a row that is both looks selected. The checked plain `Checkbox` in the leading slot turns
  `on-primary-container` (its `primary` box does not reach 3:1 on `primary-container` at medium and high contrast).
  What identifies a selected row is its check (3:1 in every palette, contrast level and theme): the container roles
  share a tone, and in some palettes (orange, light, standard contrast) both are the same color. Selection rows whose
  control wraps the text (a trailing checkbox or radio) keep `secondary-container`.
- **Toolbar: a text field fills the row.** In a horizontal `Toolbar`, a `TextField` takes the free space (it grows from
  its 280 px and shrinks before overflowing), so a docked composer has no gaps around the field; `style={{ flex: 1,
  minWidth: 0 }}` is no longer needed. A floating toolbar keeps the field at 280 px; a vertical one does not stretch it.
- **PaneScaffold reserves the bar's FAB.** With a `NavigationSuiteBarFab` showing, each pane ends with
  `--mk-navigation-suite-fab-inset` of room, so scrolled to the end its content is not under the FAB.
- **FabMenu in a rail header.** In `NavigationRailHeader`, or `NavigationSuiteHeader` while the suite is a rail, the
  column opens below the FAB (the FAB is at the top, with no room above), aligned to its start edge, with the items
  growing from the start edge and staggered from the FAB down (Compose's `horizontalAlignment = Start`). Open at `md` or
  `lg`, the close button stays at the top start. The DOM and arrow-key order are unchanged.
- **Full-screen Dialog in a very short window.** Under 15rem (240 px) of height, such as a phone in landscape with the
  on-screen keyboard open, the `DialogHeader` of a `full-screen` (or `auto`) dialog lies over the content and slides away
  as the content scrolls down, coming back as it scrolls up or when focus enters it, like a `TopAppBar` with
  `scrollBehavior="enter-always"`. Whatever the browser scrolls into view lands below it. Taller windows are unchanged.

### Fixed

- **ListItemCheckbox:** leading content with `position` (and even a `z-index`), such as initials and a photo stacked
  with `position: absolute`, painted over the check of a checked item; the check now has its own stacking.
- **TextField and Select (outlined):** when the browser brought a focused outlined field to the top edge of a scrolling
  container (a dialog shrinking with the on-screen keyboard, `scrollIntoView`), its floating label, which sticks out
  8 px above the border, was cut off. The control now has an 8 px `scroll-margin-block-start`, in any container.

## [0.2.0] - 2026-11-30

API additions and accessibility fixes found by building an app with 0.1.1 (a port of Compose's Reply). Behavior
changes, listed under Changed: snackbars now rise above a `NavigationSuite` bar by themselves; a text field inside
a `Toolbar` now splits its Tab stops; the unselected tonal toggle button changes color at medium and high
contrast; and a toolbar over the suite's bar no longer adds the bottom safe area.

**Breaking (small):** `NavigationSuiteLayout` gains `'none'` and `--mk-navigation-suite-layout` can be `none`, so an
exhaustive `switch` over the type, or CSS that treats anything but `bar` as the rail, needs the new case. In a
`Toolbar` with a text field there are now several Tab stops (see Changed). `Button`'s `color` prop now only
accepts `ButtonColor` (`'default'` or `'error'`) instead of the obsolete HTML `color` attribute, and
`SnackbarActionProps` no longer accepts `color`. With a `SliderLabel` or `RangeSliderLabel`, `className` and `style`
(and on `RangeSlider` the container props, `ref` and `role="group"`) move to a new outer element; without a label
the DOM is unchanged.

### Added

- **`ListItemCheckbox`: select list items whose row is a link.** Inside `ListItemLeading`, a native
  checkbox drawn as the leading content (initials, a photo or an icon) that turns into a check when
  checked, like Reply's avatar; the item's `ListItemAction` still opens it. A checked item takes the
  kit's selected look (`secondary-container`, 16 px corners). It needs a name per item (`label`,
  `aria-label` or `aria-labelledby`). A plain `Checkbox` in `ListItemLeading` also selects the item.
  There is no `selected` prop and no `aria-selected`: a list item cannot carry it, and screen readers
  learn the state from the checked checkbox.
- **`NavigationSuite labels="hidden"`** (type `NavigationSuiteLabels`): icons only, like
  `NavigationRail collapsedLabels="hidden"`. The rail draws a 56 × 56 indicator and the bar the 56 × 32
  one centered, also in a short window. Each `NavigationSuiteItemLabel` stays in the page as the
  destination's accessible name.
- **`NavigationSuiteBarFab`:** the screen's FAB while the suite is a bar, 16 px above it at the end
  (Compose's `primaryActionContent`); hidden as a rail, where `NavigationSuiteHeader` holds it.
- **The suite's resolved form in CSS, without repeating its media query.** While a `NavigationSuite` is on
  the page, `:root` has `--mk-navigation-suite-layout` (`bar` or `rail`) and
  `--mk-navigation-suite-bottom-inset` (64 px for the bar, plus the `NavigationSuiteBarFab` and its 16 px
  gap; `0px` as a rail). Use them with `calc()` or a style query:
  `@container style(--mk-navigation-suite-layout: bar) { … }`.
- **Hiding the `NavigationSuite`.** `layout="none"` hides it in every window (Compose's
  `NavigationSuiteType.None`); `compactLayout="none"` (type `NavigationSuiteCompactLayout`) hides it only where
  `layout="auto"` would show the bar (under 600 px wide or 480 px tall) and keeps the rail in wider windows, for a
  screen that needs the whole height on a phone, such as a conversation with the on-screen keyboard open. Still CSS
  only. Hidden, it leaves the accessibility tree and the Tab order, `:root` gets `--mk-navigation-suite-layout: none`
  and `--mk-navigation-suite-bottom-inset: 0px`, and a `PaneScaffold` gives the bottom safe area back to its panes.
  It changes at once, without a transition.
- **`--mk-contrast-level`:** every color scheme (the baseline and each palette) now also sets the contrast level it
  resolved (`standard`, `medium` or `high`), with the same attributes and media query as the colors. Read it with a
  style query, `@container style(--mk-contrast-level: high) { … }`, when a pair of your own needs other roles at a
  higher level; don't set it.
- **Docs:** a Theming recipe to restore a saved theme before the first paint with server HTML or a static export
  (an inline `<head>` script and `suppressHydrationWarning`), and a Chat sample screen with the `role="log"` pattern
  that announces incoming messages without reading back your own. The docs site now applies the stored appearance
  before the first paint (it used to flash the system theme).
- **`VisuallyHidden`:** content that screen readers read but that is not shown (a heading when a search bar
  replaces the title, the rest of a short link's name). A `<span>` by default, any element with `render`;
  `revealOnFocus` shows a skip link while it has focus.

- **Mail and chat icons.** A new `Communication` group in the included set: `InboxIcon`, `MailIcon`, `DraftsIcon`,
  `SendIcon`, `ReplyIcon`, `AttachFileIcon`, `ArticleIcon`, `ChatBubbleIcon`, `GroupIcon`, `PersonIcon` and
  `ScheduleIcon` (47 icons in all), with their filled versions for the current destination (`reply` and
  `attach_file` have none). `Icon` does not take `filled`: it cannot know the filled shape of an SVG of yours; the
  Icons page shows a small component that takes `filled` and picks its path.
- **`Button color="error"`** (type `ButtonColor`): the error color roles for a destructive action in any style:
  filled `error`/`on-error`, tonal `error-container`/`on-error-container`, outlined, elevated and text with `error`
  content (and the outlined border). Material 3 has no destructive button; this one is built only from the scheme's
  error pairs, so it keeps contrast in every palette and level. Toggles keep their colors; disabled looks like any
  disabled button.
- **`Card render`:** render the card as another element for semantics, like `Stack`: `render={<article />}` for a
  message in a thread or a post, `render={<li />}` for a card in a list. The card stays a surface (use
  `CardPrimaryAction` for a link or button card). Its `ref` type widens to `Ref<HTMLDivElement> | Ref<HTMLElement>`.
- **`--mk-list-item-avatar-size`:** another size for `ListItemLeading variant="avatar"` (40 px by default, the
  kit's), set on the list, an item or a `SearchView`, such as 32 px for search suggestions. A `ListItemCheckbox`
  inside follows it (its target is the whole avatar when it is smaller than 40 px).
- **`LoadingIndicator size`** and the inherited **`--mk-loading-indicator-size`**: a number in px or any CSS
  length; the shape scales and keeps the 38/48 proportion (Compose's `Modifier.size`). Defaults to 48 px.
- **`ToolbarDock`:** the sticky container of a docked toolbar and of what goes right above it (suggested replies, a
  "New messages" button), like the content of Compose's `Scaffold` `bottomBar` slot. Put it last in the scrolling
  container with the `Toolbar variant="docked"` as its last child; with `scrollBehavior="exit-always"` the whole
  dock hides.
- **`NavigationBar labels="hidden"`** (type `NavigationBarLabels`): icons only, the 56 × 32 indicator centered in
  the bar with either layout; each label stays as the accessible name (like `NavigationSuite labels="hidden"`).
- **`SliderLabel` and `RangeSliderLabel`:** a visible label above the slider, like `TextFieldLabel`. `SliderLabel`
  is a `<label>` for the native input and names it (it can replace `label`/`aria-label`); `RangeSliderLabel` names
  the group. See the breaking note above for where `className` and `style` go.
- **`CheckboxGroup`, `CheckboxGroupLabel`, `CheckboxGroupSupporting`:** a `<fieldset>` named by its legend and
  described by its supporting text. `error` puts every checkbox inside in error (unless one sets its own) and the
  supporting text in the error color; `disabled` disables them all; `orientation="horizontal"` lays them out in a
  row. Each `Checkbox` keeps its own `checked`, and takes `error` from an enclosing group when it doesn't set one.
- **`TextFieldTextarea maxRows`:** grows with its content from `rows` lines up to `maxRows`, then scrolls. CSS only
  (`field-sizing: content`), so the server HTML already has the right height; a browser without it keeps `rows`.
- **Docs:** dismissing an action snackbar on navigation with `show({ signal })` (one `AbortController` per visit to
  the route); an "Attachments" recipe on the Chips page (`AssistChip` with `href` and `download`: there is no chip
  without an action, Material and Compose define chips as interactive, so a read-only value is plain text or a
  `List`); a text field without a visible label (`aria-label` and a placeholder); and a "Compact rows" recipe on the
  Time picker page (a list item that opens `TimePickerDialog`, or a native time input in a `TextField`) instead of a
  compact `TimeInput`, which Material 3 does not define.

### Changed

- **Snackbars rise above a `NavigationSuite` bar and its `NavigationSuiteBarFab`.** Without
  `--mk-snackbar-offset`, the `SnackbarHost` snackbar now sits 12 px above the bar (or above the bar's
  FAB, which does not move, as in Compose's `Scaffold`) instead of covering them. If you set
  `--mk-snackbar-offset` to the bar's height under the suite's media query, you can remove that rule; if
  you set it unconditionally, it still wins.
- **`Toolbar`: a text field splits the Tab stops.** The buttons before and after a text field (or another control
  that uses the arrow keys: a `Select`, a slider) now get one Tab stop each, so Tab reaches every action of a chat
  composer: attach, the field, send. Before, from the field Tab left the toolbar and the buttons after it were
  reachable only with Shift+Tab and the arrow keys. The arrow keys still move among all the buttons and skip the
  field, which keeps them for its caret. Buttons inside a field (a clear button in `TextFieldTrailing`) now belong to
  the field: they keep their own Tab stop and the arrows skip them.
- **Tonal toggle buttons at medium and high contrast.** Unselected, a tonal toggle `Button` or `IconButton` (the
  default in a connected `ButtonGroup`) now uses `surface-container-highest` with `on-surface-variant` at medium and
  high contrast, instead of `secondary-container`: at those levels it was 1.4–2.5:1 from the selected one
  (`secondary`), with the same white text, so the selected segment was hard to tell apart. Now it is at least 7:1.
  Standard contrast keeps the kit's colors.
- **No double bottom safe area over a `NavigationSuite` bar.** A docked toolbar no longer adds
  `env(safe-area-inset-bottom)` when `--mk-navigation-suite-layout` is `bar` (the bar already does, as in Compose's
  `NavigationSuiteScaffold`), and a floating toolbar keeps 16 px above the bar instead of 16 px plus the inset; beside
  the rail, toolbars don't add the start inset. Inside a `<dialog>` or a popover they still do.
- `NavigationSuiteHeader` JSDoc no longer says Compose leaves the primary action out of the bar: it puts it
  above the bar, which is `NavigationSuiteBarFab`.

### Fixed

- **The native `hidden` attribute hides a `NavigationSuite`** like `layout="none"` (its `display: flex` used to
  win), with `:root` at `none`/`0px` and a `PaneScaffold` laid out as without a suite.
- **Playwright's `click()` on a list item's control.** In a list item whose row is a `Switch`, `Checkbox` or
  `RadioButton`, the pointer over the control now reaches its `<input>`; `click()` used to wait until its timeout on
  "label intercepts pointer events" (no `force: true` needed now). The rest of the row still toggles it.

## [0.1.1] - 2026-11-30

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

[0.11.0]: https://github.com/jrodrigopuca/matekit/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/jrodrigopuca/matekit/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/jrodrigopuca/matekit/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/jrodrigopuca/matekit/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/jrodrigopuca/matekit/compare/v0.7.2...v0.8.0
[0.7.2]: https://github.com/jrodrigopuca/matekit/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/jrodrigopuca/matekit/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/jrodrigopuca/matekit/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/jrodrigopuca/matekit/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/jrodrigopuca/matekit/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/jrodrigopuca/matekit/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/jrodrigopuca/matekit/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/jrodrigopuca/matekit/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/jrodrigopuca/matekit/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/jrodrigopuca/matekit/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/jrodrigopuca/matekit/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/jrodrigopuca/matekit/releases/tag/v0.1.0
