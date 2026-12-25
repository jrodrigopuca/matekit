// Páginas del sitio, en orden: grupos por tarea (D4) y, dentro de cada grupo, un orden conceptual (el
// principal primero, las variantes después) que arman "anterior y siguiente". La capa de src/ queda a
// la vista como insignia en cada página. El id es el de la URL (#button, #dialog?open=basic): no
// cambiarlo, lo usan capturas y notas. Introduction no tiene hash (la raíz).
import type { ComponentType } from 'react'
import { apiOf } from './site/api.ts'
import { sectionsOf, type ComponentDoc } from './site/ComponentPage.tsx'
import { apiSectionId, hasOwnProps } from './site/ApiReference.tsx'
import type { SearchEntry } from './site/search-index.ts'
import type { TocEntry } from './site/Toc.tsx'
import { IntroductionPage, introductionToc } from './pages/IntroductionPage.tsx'
import { LocalizationPage, localizationToc } from './pages/LocalizationPage.tsx'
import { FormsPage, formsToc } from './pages/FormsPage.tsx'
import { ButtonPage, buttonDoc } from './pages/ButtonPage.tsx'
import { SelectPage, selectDoc } from './pages/SelectPage.tsx'
import { TimePickerPage, timePickerDoc } from './pages/TimePickerPage.tsx'
import { DialogPage, dialogDoc } from './pages/DialogPage.tsx'
import { CardPage, cardDoc } from './pages/CardPage.tsx'
import { CarouselPage, carouselDoc } from './pages/CarouselPage.tsx'
import { DatePickerPage, datePickerDoc } from './pages/DatePickerPage.tsx'
import { CheckboxPage, checkboxDoc } from './pages/CheckboxPage.tsx'
import { ChipsPage, chipsDoc } from './pages/ChipsPage.tsx'
import { SheetsPage, sheetsDoc } from './pages/SheetsPage.tsx'
import { DividerPage, dividerDoc } from './pages/DividerPage.tsx'
import { ExamplesPage, examplesToc } from './pages/ExamplesPage.tsx'
import { FabPage, fabDoc } from './pages/FabPage.tsx'
import { FabMenuPage, fabMenuDoc } from './pages/FabMenuPage.tsx'
import { IconButtonPage, iconButtonDoc } from './pages/IconButtonPage.tsx'
import { IconsPage, iconsDoc } from './pages/IconsPage.tsx'
import { InteractivePage, interactiveDoc } from './pages/InteractivePage.tsx'
import { VisuallyHiddenPage, visuallyHiddenDoc } from './pages/VisuallyHiddenPage.tsx'
import { TextPage, textDoc } from './pages/TextPage.tsx'
import { LayoutPage, layoutDoc } from './pages/LayoutPage.tsx'
import { ListPage, listDoc } from './pages/ListPage.tsx'
import { LoadingIndicatorPage, loadingIndicatorDoc } from './pages/LoadingIndicatorPage.tsx'
import { MenuPage, menuDoc } from './pages/MenuPage.tsx'
import { NavigationBarPage, navigationBarDoc } from './pages/NavigationBarPage.tsx'
import { NavigationRailPage, navigationRailDoc } from './pages/NavigationRailPage.tsx'
import { NavigationSuitePage, navigationSuiteDoc } from './pages/NavigationSuitePage.tsx'
import { PaneScaffoldPage, paneScaffoldDoc } from './pages/PaneScaffoldPage.tsx'
import { ProgressIndicatorPage, progressIndicatorDoc } from './pages/ProgressIndicatorPage.tsx'
import { RadioButtonPage, radioButtonDoc } from './pages/RadioButtonPage.tsx'
import { SearchPage, searchDoc } from './pages/SearchPage.tsx'
import { ShapesPage, shapesDoc } from './pages/ShapesPage.tsx'
import { SliderPage, sliderDoc } from './pages/SliderPage.tsx'
import { SwitchPage, switchDoc } from './pages/SwitchPage.tsx'
import { TabsPage, tabsDoc } from './pages/TabsPage.tsx'
import { TextFieldPage, textFieldDoc } from './pages/TextFieldPage.tsx'
import { SnackbarPage, snackbarDoc } from './pages/SnackbarPage.tsx'
import { TooltipPage, tooltipDoc } from './pages/TooltipPage.tsx'
import { ToolbarPage, toolbarDoc } from './pages/ToolbarPage.tsx'
import { ButtonGroupPage, buttonGroupDoc } from './pages/ButtonGroupPage.tsx'
import { SplitButtonPage, splitButtonDoc } from './pages/SplitButtonPage.tsx'
import { TopAppBarPage, topAppBarDoc } from './pages/TopAppBarPage.tsx'
import { TokensPage, tokensToc } from './pages/TokensPage.tsx'
import { AvatarPage, avatarDoc } from './pages/AvatarPage.tsx'
import { BadgePage, badgeDoc } from './pages/BadgePage.tsx'
import { ThemingPage, themingToc } from './pages/ThemingPage.tsx'
import { ServerComponentsPage, serverComponentsToc } from './pages/ServerComponentsPage.tsx'

export const GROUPS = {
  start: 'Get started',
  foundations: 'Foundations',
  actions: 'Actions',
  inputs: 'Inputs',
  navigation: 'Navigation',
  containment: 'Containment',
  feedback: 'Feedback',
  examples: 'Examples',
} as const
export type GroupId = keyof typeof GROUPS

export interface PageEntry {
  id: string
  label: string
  group: GroupId
  Page: ComponentType
  /** Índice de secciones: el de la plantilla (sectionsOf) o el que exporta la guía. */
  toc: TocEntry[]
  /** Los componentes exportados que documenta (para la búsqueda y su API). */
  components?: string[]
  keywords?: string[]
}

const component = (id: string, label: string, group: GroupId, Page: ComponentType, doc: ComponentDoc, keywords: string[] = []): PageEntry => ({
  id,
  label,
  group,
  Page,
  toc: sectionsOf(doc),
  components: doc.components,
  keywords,
})

const guide = (id: string, label: string, group: GroupId, Page: ComponentType, toc: TocEntry[], keywords: string[] = []): PageEntry => ({
  id,
  label,
  group,
  Page,
  toc,
  keywords,
})

export const PAGES: PageEntry[] = [
  guide('introduction', 'Introduction', 'start', IntroductionPage, introductionToc, ['install', 'start', 'getting started']),
  guide('theming', 'Theming', 'start', ThemingPage, themingToc, ['theme', 'dark mode', 'dark theme', 'palette', 'contrast', 'data-theme', 'data-palette', 'data-contrast', 'data-motion', 'css variables', 'layers', 'font', 'typeface', 'styles-no-fonts']),
  guide('localization', 'Localization', 'start', LocalizationPage, localizationToc, ['strings', 'translation', 'i18n', 'MatekitStrings', 'defaultStrings', 'language']),
  guide('server-components', 'Server Components', 'start', ServerComponentsPage, serverComponentsToc, ['ssr', 'rsc', 'use client', 'universal', 'client', 'next.js', 'app router', 'hydration', 'react router']),
  guide('forms', 'Forms', 'start', FormsPage, formsToc, ['form', 'validation', 'validate', 'error', 'required', 'setCustomValidity', 'reportValidity', 'checkValidity', 'noValidate', 'validationMessage', 'invalid', 'FormData', 'submit', 'reset', 'onChange', 'onValueChange', 'events', 'focus first invalid']),

  guide('tokens', 'Tokens', 'foundations', TokensPage, tokensToc, ['color', 'color roles', 'typography', 'type scale', 'motion', 'springs', 'shape', 'corner', 'elevation', 'state', 'spacing', 'breakpoints', 'window size', 'SPACE', 'WINDOW_WIDTH', 'WINDOW_HEIGHT']),
  component('layout', 'Layout: Stack and Group', 'foundations', LayoutPage, layoutDoc, ['spacing', 'flex', 'row', 'column', 'switcher', 'connected', 'segmented']),
  component('text', 'Text', 'foundations', TextPage, textDoc, ['typography', 'type scale', 'heading', 'title', 'display', 'headline', 'body', 'label', 'adaptive', 'responsive', 'level']),
  component('shapes', 'Shapes', 'foundations', ShapesPage, shapesDoc, ['SHAPES', 'avatar', 'mask', 'expressive shapes', 'shapes.css']),
  component('icons', 'Icons', 'foundations', IconsPage, iconsDoc, ['ICONS', 'material symbols', 'svg', 'filled']),
  component('interactive', 'Interactive', 'foundations', InteractivePage, interactiveDoc, ['link', 'render', 'router', 'StateLayer', 'Ripple', 'FocusRing', 'custom control']),
  component('visually-hidden', 'VisuallyHidden', 'foundations', VisuallyHiddenPage, visuallyHiddenDoc, ['screen reader only', 'sr-only', 'visually hidden', 'skip link', 'hidden heading', 'accessibility']),

  component('button', 'Button', 'actions', ButtonPage, buttonDoc, ['action', 'link']),
  component('icon-button', 'IconButton', 'actions', IconButtonPage, iconButtonDoc, ['icon', 'toggle', 'link']),
  component('button-group', 'ButtonGroup', 'actions', ButtonGroupPage, buttonGroupDoc, ['segmented', 'segmented button', 'toggle group', 'useButtonGroup']),
  component('split-button', 'SplitButton', 'actions', SplitButtonPage, splitButtonDoc, ['dropdown button', 'menu button']),
  component('fab', 'FAB', 'actions', FabPage, fabDoc, ['floating action button', 'extended fab', 'primary action']),
  component('fab-menu', 'FabMenu', 'actions', FabMenuPage, fabMenuDoc, ['fab menu', 'speed dial', 'floating action button']),
  component('menu', 'Menu', 'actions', MenuPage, menuDoc, ['dropdown', 'menu button', 'context menu', 'overflow', 'more options']),
  component('toolbar', 'Toolbar', 'actions', ToolbarPage, toolbarDoc, ['bottom app bar', 'action bar', 'floating toolbar', 'docked toolbar']),

  component('text-field', 'TextField', 'inputs', TextFieldPage, textFieldDoc, ['input', 'textarea', 'form', 'password', 'text input']),
  component('select', 'Select', 'inputs', SelectPage, selectDoc, ['dropdown', 'combobox', 'listbox', 'exposed dropdown menu']),
  component('date-picker', 'Date picker', 'inputs', DatePickerPage, datePickerDoc, ['DatePicker', 'DatePickerDialog', 'DateInputCalendar', 'calendar', 'docked', 'date', 'day', 'month', 'year', 'picker', 'input type date', 'Temporal']),
  component('time-picker', 'Time picker', 'inputs', TimePickerPage, timePickerDoc, ['TimeInput', 'TimeScroll', 'ScrollField', 'TimePickerDialog', 'time', 'clock', 'hour', 'minute', 'AM PM', 'wheel', 'scroll', 'picker', 'input type time']),
  component('checkbox', 'Checkbox', 'inputs', CheckboxPage, checkboxDoc, ['check box', 'indeterminate', 'select all', 'form']),
  component('radio-button', 'RadioButton', 'inputs', RadioButtonPage, radioButtonDoc, ['radio', 'RadioGroup', 'useRadioGroup', 'option', 'choice']),
  component('switch', 'Switch', 'inputs', SwitchPage, switchDoc, ['toggle', 'on off', 'setting']),
  component('slider', 'Slider', 'inputs', SliderPage, sliderDoc, ['range', 'RangeSlider', 'input range', 'volume']),
  component('chips', 'Chips', 'inputs', ChipsPage, chipsDoc, ['chip', 'tag', 'filter', 'AssistChip', 'FilterChip', 'InputChip', 'SuggestionChip', 'token', 'attachments', 'download', 'read-only']),

  component('navigation-suite', 'NavigationSuite', 'navigation', NavigationSuitePage, navigationSuiteDoc, ['adaptive', 'responsive navigation', 'NavigationSuiteScaffold', 'bar or rail', 'window size']),
  component('navigation-bar', 'NavigationBar', 'navigation', NavigationBarPage, navigationBarDoc, ['bottom navigation', 'tab bar', 'bottom bar', 'destinations']),
  component('navigation-rail', 'NavigationRail', 'navigation', NavigationRailPage, navigationRailDoc, ['drawer', 'navigation drawer', 'side navigation', 'ModalNavigationRail', 'wide navigation rail', 'sidebar', 'NavigationRailSection', 'section', 'navigation group']),
  component('tabs', 'Tabs', 'navigation', TabsPage, tabsDoc, ['tab', 'tab bar', 'TabNav', 'TabLink', 'tabpanel', 'segmented views']),
  component('top-app-bar', 'TopAppBar', 'navigation', TopAppBarPage, topAppBarDoc, ['header', 'app bar', 'toolbar', 'title bar', 'collapsing header', 'sticky header']),
  component('search', 'Search', 'navigation', SearchPage, searchDoc, ['search bar', 'search view', 'autocomplete', 'combobox', 'suggestions', 'recent searches']),

  component('card', 'Card', 'containment', CardPage, cardDoc, ['surface', 'tile', 'CardPrimaryAction', 'grid', 'media']),
  component('carousel', 'Carousel', 'containment', CarouselPage, carouselDoc, ['slider', 'gallery', 'multi-browse', 'uncontained', 'keylines', 'CarouselItem', 'slides']),
  component('list', 'List', 'containment', ListPage, listDoc, ['list item', 'ListItem', 'rows', 'settings', 'accordion', 'list detail', 'segmented', 'multi-select', 'multiple selection', 'select rows', 'ListItemCheckbox', 'contextual action bar', 'selection bar', 'bulk actions', 'arrow keys', 'keyboard']),
  component('avatar', 'Avatar', 'containment', AvatarPage, avatarDoc, ['profile picture', 'photo', 'initials', 'monogram', 'user', 'account', 'person']),
  component('dialog', 'Dialog', 'containment', DialogPage, dialogDoc, ['modal', 'alert', 'popup']),
  component('sheets', 'Sheets', 'containment', SheetsPage, sheetsDoc, ['bottom sheet', 'side sheet', 'drawer', 'modal', 'drag', 'BottomSheetHandle', 'form in a sheet', 'SideSheetContent padding']),
  component('divider', 'Divider', 'containment', DividerPage, dividerDoc, ['separator', 'hr', 'line', 'subhead', 'DividerSubhead']),
  component('pane-scaffold', 'PaneScaffold', 'containment', PaneScaffoldPage, paneScaffoldDoc, ['list detail', 'supporting pane', 'two pane', 'adaptive', 'canonical layout', 'layout']),

  component('snackbar', 'Snackbar', 'feedback', SnackbarPage, snackbarDoc, ['toast', 'useSnackbar', 'createSnackbarQueue', 'notification', 'undo']),
  component('tooltip', 'Tooltip', 'feedback', TooltipPage, tooltipDoc, ['RichTooltip', 'hint', 'popover', 'description']),
  component('progress-indicator', 'Progress indicators', 'feedback', ProgressIndicatorPage, progressIndicatorDoc, ['loading', 'progress bar', 'spinner', 'progressbar', 'wavy']),
  component('loading-indicator', 'LoadingIndicator', 'feedback', LoadingIndicatorPage, loadingIndicatorDoc, ['spinner', 'loading', 'busy']),
  component('badge', 'Badge', 'feedback', BadgePage, badgeDoc, ['count', 'notification dot', 'unread']),

  guide('examples', 'Sample screens', 'examples', ExamplesPage, examplesToc, ['examples', 'form', 'sample app', 'contact form', 'chat', 'log', 'live region', 'announce messages']),
]

/** El `href` de una página: Introduction es la raíz (`#`). */
export const hrefOf = (id: string) => (id === 'introduction' ? '#' : `#${id}`)

export const pageOf = (id: string) => PAGES.find((p) => p.id === id)

/** El id de la página que documenta un componente exportado (para enlazarlo desde las guías). */
export const pageOfComponent = (name: string) => PAGES.find((p) => p.components?.includes(name))?.id

/** El índice de búsqueda (D5): páginas, props de sus componentes y secciones. */
export function searchEntries(): SearchEntry[] {
  const target = (id: string, section?: string) => `${id === 'introduction' && !section ? '' : id}${section ? `/${section}` : ''}`
  const pages: SearchEntry[] = PAGES.map((p) => ({
    kind: 'page',
    target: target(p.id),
    title: p.label,
    context: GROUPS[p.group],
    terms: [p.id, ...(p.components ?? []), ...(p.keywords ?? [])],
  }))
  const props: SearchEntry[] = PAGES.flatMap((p) =>
    (p.components ?? []).flatMap((name) => {
      const api = apiOf(name)
      if (!api) return []
      const section = hasOwnProps(api) ? apiSectionId(name) : undefined
      return api.props
        .filter((prop) => prop.name !== 'children' && prop.name !== 'ref')
        .map((prop) => ({
          kind: 'prop' as const,
          target: target(p.id, section),
          title: prop.name,
          context: `${name} › API · ${prop.alias ?? prop.type}`,
          terms: [name],
        }))
    }),
  )
  const sections: SearchEntry[] = PAGES.flatMap((p) =>
    p.toc.map((s) => ({ kind: 'section' as const, target: target(p.id, s.id), title: s.title, context: p.label, terms: [] })),
  )
  return [...pages, ...props, ...sections]
}
