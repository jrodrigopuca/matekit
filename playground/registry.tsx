// Páginas del sitio, en orden: grupos por tarea (D4) y, dentro de cada grupo, un orden conceptual (el
// principal primero, las variantes después) que arman "anterior y siguiente". La capa de src/ queda a
// la vista como insignia en cada página. El id es el de la URL (#button, #dialog?open=basic): no
// cambiarlo, lo usan capturas y notas. Introduction no tiene hash (la raíz).
import type { ComponentType } from 'react'
import { componentsIn, apiOf } from './site/api.ts'
import { sectionsOf, type ComponentDoc } from './site/ComponentPage.tsx'
import { apiSectionId, hasOwnProps } from './site/ApiReference.tsx'
import type { SearchEntry } from './site/search-index.ts'
import type { TocEntry } from './site/Toc.tsx'
import { IntroductionPage, introductionToc } from './pages/IntroductionPage.tsx'
import { LocalizationPage, localizationToc } from './pages/LocalizationPage.tsx'
import { ButtonPage, buttonDoc } from './pages/ButtonPage.tsx'
import { SelectPage, selectDoc } from './pages/SelectPage.tsx'
import { DialogPage, dialogDoc } from './pages/DialogPage.tsx'
import { CardPage, cardDoc } from './pages/CardPage.tsx'
import { CheckboxPage, checkboxDoc } from './pages/CheckboxPage.tsx'
import { ChipsPage, chipsDoc } from './pages/ChipsPage.tsx'
import { SheetsPage, sheetsDoc } from './pages/SheetsPage.tsx'
import { DividerPage, dividerDoc } from './pages/DividerPage.tsx'
import { ExamplesPage } from './pages/ExamplesPage.tsx'
import { FabPage, fabDoc } from './pages/FabPage.tsx'
import { FabMenuPage, fabMenuDoc } from './pages/FabMenuPage.tsx'
import { IconButtonPage, iconButtonDoc } from './pages/IconButtonPage.tsx'
import { IconsPage } from './pages/IconsPage.tsx'
import { InteractivePage } from './pages/InteractivePage.tsx'
import { LayoutPage } from './pages/LayoutPage.tsx'
import { ListPage, listDoc } from './pages/ListPage.tsx'
import { LoadingIndicatorPage } from './pages/LoadingIndicatorPage.tsx'
import { MenuPage, menuDoc } from './pages/MenuPage.tsx'
import { NavigationBarPage, navigationBarDoc } from './pages/NavigationBarPage.tsx'
import { NavigationRailPage, navigationRailDoc } from './pages/NavigationRailPage.tsx'
import { NavigationSuitePage, navigationSuiteDoc } from './pages/NavigationSuitePage.tsx'
import { PaneScaffoldPage, paneScaffoldDoc } from './pages/PaneScaffoldPage.tsx'
import { ProgressIndicatorPage } from './pages/ProgressIndicatorPage.tsx'
import { RadioButtonPage, radioButtonDoc } from './pages/RadioButtonPage.tsx'
import { SearchPage, searchDoc } from './pages/SearchPage.tsx'
import { ShapesPage } from './pages/ShapesPage.tsx'
import { SliderPage, sliderDoc } from './pages/SliderPage.tsx'
import { SwitchPage, switchDoc } from './pages/SwitchPage.tsx'
import { TabsPage, tabsDoc } from './pages/TabsPage.tsx'
import { TextFieldPage, textFieldDoc } from './pages/TextFieldPage.tsx'
import { SnackbarPage } from './pages/SnackbarPage.tsx'
import { TooltipPage } from './pages/TooltipPage.tsx'
import { ToolbarPage, toolbarDoc } from './pages/ToolbarPage.tsx'
import { ButtonGroupPage, buttonGroupDoc } from './pages/ButtonGroupPage.tsx'
import { SplitButtonPage, splitButtonDoc } from './pages/SplitButtonPage.tsx'
import { TopAppBarPage, topAppBarDoc } from './pages/TopAppBarPage.tsx'
import { TokensPage } from './pages/TokensPage.tsx'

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
  /** Página con la plantilla nueva (P2/P3); sin esto, se monta con el aviso "Not migrated yet". */
  migrated?: boolean
  /** Índice de secciones (las páginas con la plantilla). */
  toc?: TocEntry[]
  /** Los componentes exportados que documenta (para la búsqueda y, si migró, su API). */
  components?: string[]
  keywords?: string[]
}

const component = (id: string, label: string, group: GroupId, Page: ComponentType, doc: ComponentDoc, keywords: string[] = []): PageEntry => ({
  id,
  label,
  group,
  Page,
  migrated: true,
  toc: sectionsOf(doc),
  components: doc.components,
  keywords,
})

const legacy = (id: string, label: string, group: GroupId, Page: ComponentType, folders: string[] = [], keywords: string[] = []): PageEntry => ({
  id,
  label,
  group,
  Page,
  components: componentsIn(...folders),
  keywords,
})

export const PAGES: PageEntry[] = [
  { id: 'introduction', label: 'Introduction', group: 'start', Page: IntroductionPage, migrated: true, toc: introductionToc, keywords: ['install', 'start', 'getting started'] },
  { id: 'localization', label: 'Localization', group: 'start', Page: LocalizationPage, migrated: true, toc: localizationToc, keywords: ['strings', 'translation', 'i18n', 'MatekitStrings', 'defaultStrings', 'language'] },

  legacy('tokens', 'Tokens', 'foundations', TokensPage, [], ['color', 'typography', 'motion', 'shape', 'elevation', 'theme']),
  legacy('layout', 'Layout: Stack and Group', 'foundations', LayoutPage, ['atoms/Stack', 'atoms/Group'], ['spacing', 'disposición']),
  legacy('shapes', 'Shapes', 'foundations', ShapesPage, ['atoms/Shape']),
  legacy('icons', 'Icons', 'foundations', IconsPage, ['atoms/Icon']),
  legacy('interactive', 'Interactive', 'foundations', InteractivePage, ['atoms/Interactive', 'atoms/StateLayer', 'atoms/FocusRing', 'atoms/Ripple'], ['link', 'render', 'router']),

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
  component('checkbox', 'Checkbox', 'inputs', CheckboxPage, checkboxDoc, ['check box', 'indeterminate', 'select all', 'form']),
  component('radio-button', 'RadioButton', 'inputs', RadioButtonPage, radioButtonDoc, ['radio', 'RadioGroup', 'useRadioGroup', 'option', 'choice']),
  component('switch', 'Switch', 'inputs', SwitchPage, switchDoc, ['toggle', 'on off', 'setting']),
  component('slider', 'Slider', 'inputs', SliderPage, sliderDoc, ['range', 'RangeSlider', 'input range', 'volume']),
  component('chips', 'Chips', 'inputs', ChipsPage, chipsDoc, ['chip', 'tag', 'filter', 'AssistChip', 'FilterChip', 'InputChip', 'SuggestionChip', 'token']),

  component('navigation-suite', 'NavigationSuite', 'navigation', NavigationSuitePage, navigationSuiteDoc, ['adaptive', 'responsive navigation', 'NavigationSuiteScaffold', 'bar or rail', 'window size']),
  component('navigation-bar', 'NavigationBar', 'navigation', NavigationBarPage, navigationBarDoc, ['bottom navigation', 'tab bar', 'bottom bar', 'destinations']),
  component('navigation-rail', 'NavigationRail', 'navigation', NavigationRailPage, navigationRailDoc, ['drawer', 'navigation drawer', 'side navigation', 'ModalNavigationRail', 'wide navigation rail', 'sidebar']),
  component('tabs', 'Tabs', 'navigation', TabsPage, tabsDoc, ['tab', 'tab bar', 'TabNav', 'TabLink', 'tabpanel', 'segmented views']),
  component('top-app-bar', 'TopAppBar', 'navigation', TopAppBarPage, topAppBarDoc, ['header', 'app bar', 'toolbar', 'title bar', 'collapsing header', 'sticky header']),
  component('search', 'Search', 'navigation', SearchPage, searchDoc, ['search bar', 'search view', 'autocomplete', 'combobox', 'suggestions', 'recent searches']),

  component('card', 'Card', 'containment', CardPage, cardDoc, ['surface', 'tile', 'CardPrimaryAction', 'grid', 'media']),
  component('list', 'List', 'containment', ListPage, listDoc, ['list item', 'ListItem', 'rows', 'settings', 'accordion', 'list detail', 'segmented']),
  component('dialog', 'Dialog', 'containment', DialogPage, dialogDoc, ['modal', 'alert', 'popup']),
  component('sheets', 'Sheets', 'containment', SheetsPage, sheetsDoc, ['bottom sheet', 'side sheet', 'drawer', 'modal', 'drag', 'BottomSheetHandle']),
  component('divider', 'Divider', 'containment', DividerPage, dividerDoc, ['separator', 'hr', 'line', 'subhead', 'DividerSubhead']),
  component('pane-scaffold', 'PaneScaffold', 'containment', PaneScaffoldPage, paneScaffoldDoc, ['list detail', 'supporting pane', 'two pane', 'adaptive', 'canonical layout', 'layout']),

  legacy('snackbar', 'Snackbar', 'feedback', SnackbarPage, ['organisms/Snackbar'], ['toast']),
  legacy('tooltip', 'Tooltip', 'feedback', TooltipPage, ['organisms/Tooltip']),
  legacy('progress-indicator', 'Progress indicators', 'feedback', ProgressIndicatorPage, ['molecules/ProgressIndicator'], ['loading']),
  legacy('loading-indicator', 'LoadingIndicator', 'feedback', LoadingIndicatorPage, ['molecules/LoadingIndicator', 'molecules/Badge'], ['spinner']),

  legacy('examples', 'Sample screens', 'examples', ExamplesPage, [], ['examples']),
]

/** El `href` de una página: Introduction es la raíz (`#`). */
export const hrefOf = (id: string) => (id === 'introduction' ? '#' : `#${id}`)

export const pageOf = (id: string) => PAGES.find((p) => p.id === id)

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
      const section = p.migrated && hasOwnProps(api) ? apiSectionId(name) : undefined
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
    (p.toc ?? []).map((s) => ({ kind: 'section' as const, target: target(p.id, s.id), title: s.title, context: p.label, terms: [] })),
  )
  return [...pages, ...props, ...sections]
}
