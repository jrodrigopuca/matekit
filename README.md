# @matekit/react

React components for **Material 3 Expressive**, the current version of Google's design system:
accessible, themeable with plain CSS, and ready for React Server Components.

- **Faithful to the spec.** Measurements, colors and motion come from the official Material 3 Design
  Kit and Jetpack Compose, including Expressive shapes, sizes and spring motion.
- **Native elements first.** `<button>`, `<input>`, `<dialog>` and the Popover API, with WAI-ARIA APG
  keyboard behavior. Tested with axe and custom contrast checks in Chrome, Firefox and Safari (WebKit).
- **Server Components ready.** Components without state or events are universal and render on the
  server with no JavaScript; interactive ones are marked `'use client'`.
- **Themes in CSS.** Light and dark, optional palettes and three contrast levels, all as CSS custom
  properties inside `@layer`, so your own styles always win.
- **No runtime dependencies.** Only React 19 as a peer.

Documentation, live examples and the full API: **https://jrodrigopuca.github.io/matekit/**

Demo app: **[mk-mail](https://jrodrigopuca.github.io/mk-mail/)**, an email, chat and reading app (a web port of
Compose's Reply sample) built with Next.js and this package, which installs it from npm like any project. Its source,
and the notes on what it found in the library, are at [github.com/jrodrigopuca/mk-mail](https://github.com/jrodrigopuca/mk-mail).

> **Status:** 0.x. The API can still change between minor versions; see [CHANGELOG.md](CHANGELOG.md).

## Install

```sh
pnpm add @matekit/react
# or: npm install @matekit/react
```

**Requirements:**

- **Node.js 26 or later.** The package declares `engines: { node: ">=26" }`: the server render and the build tools run
  on Node, and the date picker uses `Temporal`, which Node has from version 26. With `engine-strict`, installing on an
  older Node fails.
- **React 19:** `react` and `react-dom` as peers.

## Usage

Import the stylesheet once, at the root of your app:

```ts
import '@matekit/react/styles.css'
```

Then use the components:

```tsx
import { Button, AddIcon, TextField, TextFieldLabel, TextFieldInput } from '@matekit/react'

export function CreateForm() {
  return (
    <form>
      <TextField>
        <TextFieldLabel>Name</TextFieldLabel>
        <TextFieldInput name="name" />
      </TextField>
      <Button type="submit">
        <AddIcon />
        Create
      </Button>
    </form>
  )
}
```

Components with several pieces are composed from flat-named parts (`DialogHeadline`,
`TextFieldLabel`) instead of content props.

### Stylesheets

| Import | What it contains |
|---|---|
| `@matekit/react/styles.css` | Tokens, every component and the Roboto Flex font (required, or the next one) |
| `@matekit/react/styles-no-fonts.css` | The same without the font, for apps that set another typeface |
| `@matekit/react/palettes/<name>.css` | Optional palette: `green`, `blue`, `orange`, or `index` for all of them |
| `@matekit/react/shapes.css` | Optional: the 35 Expressive shapes used by the `Shape` component |

The stylesheets are plain CSS. Any bundler that handles CSS imports works (Vite, webpack, Next.js,
Parcel…); without a bundler, link `node_modules/@matekit/react/dist/styles.css` and keep the
`dist/fonts/` folder next to it. The font is hosted in the package: no requests to third parties.

### Theme, palette and contrast

Set attributes on `<html>` or on any element; everything inside follows:

```html
<html data-theme="dark" data-palette="green" data-contrast="medium">
```

- `data-theme="light" | "dark"`: without it, the system preference applies.
- `data-palette`: needs the matching palette stylesheet.
- `data-contrast="standard" | "medium" | "high"`: without it, `prefers-contrast: more` selects high.

To use another font, set `--md-ref-typeface-brand` and `--md-ref-typeface-plain` and import
`styles-no-fonts.css` instead of `styles.css`.

## Server Components and SSR

The package is ESM, compiled file by file, so each module keeps its own directive:

- **Universal** components (Button, Card, List, NavigationBar, TopAppBar, the icons…) have no
  `'use client'`. Imported from a Server Component they render on the server and ship no JavaScript.
- **Client** components (Dialog, Menu, TextField, Tabs, Select…) start with `'use client'`, so a
  Server Component can still render them and pass them props and children.

Each component page in the documentation says which one it is.

Development warnings read `process.env.NODE_ENV`, which your bundler replaces as it does for React;
in a production build they are removed.

## Browser support

matekit relies on modern platform features (`light-dark()`, the Popover API, `<dialog>`, CSS anchor
positioning with a JavaScript fallback, `@starting-style`). It targets current versions of Chrome,
Edge, Firefox and Safari, and its tests run on the three engines.

The date picker calendar (`DatePicker` and `DateInputCalendar`) and the functions `dateValueToPlainDate` and
`dateValueToTimestamp` use `Temporal`: the native one or, in a browser without it (before Chrome and Edge 144, Firefox 139
or Safari 27.3), the one of [`temporalito`](https://github.com/jrodrigopuca/temporalito), the only dependency of matekit. An
app that does not use them does not download it; one that does, downloads about 23 kB gzip.

If all the browsers you support have `Temporal`, leave it out with the `temporal-native` condition. In Vite:

```js
import { defaultClientConditions, defineConfig } from 'vite'

export default defineConfig({
  resolve: { conditions: ['temporal-native', ...defaultClientConditions] },
})
```

matekit does not define `globalThis.Temporal`. To use `Temporal` in your own code in those browsers too, add `temporalito`
to your app and import it from there.

TypeScript gets the types of `Temporal` from the package: importing `@matekit/react` adds them to your project, so
`Temporal` and the return type of `dateValueToPlainDate` work without adding `esnext.temporal` to your `tsconfig.json`.

## License

[Apache-2.0](LICENSE). The package includes third-party content: the Roboto Flex font (SIL Open Font
License 1.1, shipped in `dist/fonts/roboto-flex/OFL.txt`), Material Symbols icon outlines
(Apache-2.0) and code ported from AndroidX (Apache-2.0). See [NOTICE](NOTICE).

matekit is an independent project, not affiliated with or endorsed by Google. Material Design is a
design system by Google.
