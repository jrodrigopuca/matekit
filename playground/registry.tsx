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
import { CardPage } from './pages/CardPage.tsx'
import { CheckboxPage } from './pages/CheckboxPage.tsx'
import { ChipsPage } from './pages/ChipsPage.tsx'
import { SheetsPage } from './pages/SheetsPage.tsx'
import { DividerPage } from './pages/DividerPage.tsx'
import { ExamplesPage } from './pages/ExamplesPage.tsx'
import { FabPage } from './pages/FabPage.tsx'
import { FabMenuPage } from './pages/FabMenuPage.tsx'
import { IconButtonPage } from './pages/IconButtonPage.tsx'
import { IconsPage } from './pages/IconsPage.tsx'
import { InteractivePage } from './pages/InteractivePage.tsx'
import { LayoutPage } from './pages/LayoutPage.tsx'
import { ListPage } from './pages/ListPage.tsx'
import { LoadingIndicatorPage } from './pages/LoadingIndicatorPage.tsx'
import { MenuPage } from './pages/MenuPage.tsx'
import { NavigationBarPage } from './pages/NavigationBarPage.tsx'
import { NavigationRailPage } from './pages/NavigationRailPage.tsx'
import { NavigationSuitePage } from './pages/NavigationSuitePage.tsx'
import { PaneScaffoldPage } from './pages/PaneScaffoldPage.tsx'
import { ProgressIndicatorPage } from './pages/ProgressIndicatorPage.tsx'
import { RadioButtonPage } from './pages/RadioButtonPage.tsx'
import { SearchPage } from './pages/SearchPage.tsx'
import { ShapesPage } from './pages/ShapesPage.tsx'
import { SliderPage } from './pages/SliderPage.tsx'
import { SwitchPage } from './pages/SwitchPage.tsx'
import { TabsPage } from './pages/TabsPage.tsx'
import { TextFieldPage } from './pages/TextFieldPage.tsx'
import { SnackbarPage } from './pages/SnackbarPage.tsx'
import { TooltipPage } from './pages/TooltipPage.tsx'
import { ToolbarPage } from './pages/ToolbarPage.tsx'
import { ButtonGroupPage } from './pages/ButtonGroupPage.tsx'
import { SplitButtonPage } from './pages/SplitButtonPage.tsx'
import { TopAppBarPage } from './pages/TopAppBarPage.tsx'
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
  legacy('icon-button', 'IconButton', 'actions', IconButtonPage, ['molecules/IconButton']),
  legacy('button-group', 'ButtonGroup', 'actions', ButtonGroupPage, ['organisms/ButtonGroup'], ['segmented']),
  legacy('split-button', 'SplitButton', 'actions', SplitButtonPage, ['organisms/SplitButton']),
  legacy('fab', 'FAB', 'actions', FabPage, ['molecules/Fab'], ['floating action button']),
  legacy('fab-menu', 'FabMenu', 'actions', FabMenuPage, ['organisms/FabMenu']),
  legacy('menu', 'Menu', 'actions', MenuPage, ['organisms/Menu'], ['dropdown']),
  legacy('toolbar', 'Toolbar', 'actions', ToolbarPage, ['organisms/Toolbar']),

  legacy('text-field', 'TextField', 'inputs', TextFieldPage, ['molecules/TextField'], ['input', 'textarea']),
  component('select', 'Select', 'inputs', SelectPage, selectDoc, ['dropdown', 'combobox', 'listbox', 'exposed dropdown menu']),
  legacy('checkbox', 'Checkbox', 'inputs', CheckboxPage, ['molecules/Checkbox']),
  legacy('radio-button', 'RadioButton', 'inputs', RadioButtonPage, ['molecules/RadioButton']),
  legacy('switch', 'Switch', 'inputs', SwitchPage, ['molecules/Switch'], ['toggle']),
  legacy('slider', 'Slider', 'inputs', SliderPage, ['molecules/Slider'], ['range']),
  legacy('chips', 'Chips', 'inputs', ChipsPage, ['molecules/Chip']),

  legacy('navigation-suite', 'NavigationSuite', 'navigation', NavigationSuitePage, ['organisms/NavigationSuite'], ['adaptive']),
  legacy('navigation-bar', 'NavigationBar', 'navigation', NavigationBarPage, ['organisms/NavigationBar'], ['bottom navigation']),
  legacy('navigation-rail', 'NavigationRail', 'navigation', NavigationRailPage, ['organisms/NavigationRail'], ['drawer']),
  legacy('tabs', 'Tabs', 'navigation', TabsPage, ['organisms/Tabs']),
  legacy('top-app-bar', 'TopAppBar', 'navigation', TopAppBarPage, ['organisms/TopAppBar'], ['header']),
  legacy('search', 'Search', 'navigation', SearchPage, ['organisms/Search']),

  legacy('card', 'Card', 'containment', CardPage, ['molecules/Card']),
  legacy('list', 'List', 'containment', ListPage, ['organisms/List']),
  component('dialog', 'Dialog', 'containment', DialogPage, dialogDoc, ['modal', 'alert', 'popup']),
  legacy('sheets', 'Sheets', 'containment', SheetsPage, ['organisms/BottomSheet', 'organisms/SideSheet'], ['drawer']),
  legacy('divider', 'Divider', 'containment', DividerPage, ['atoms/Divider']),
  legacy('pane-scaffold', 'PaneScaffold', 'containment', PaneScaffoldPage, ['organisms/PaneScaffold'], ['list detail', 'layout']),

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
