// El atributo nativo `hidden` en los componentes (M28, anotado con el autor el 2026-11-30; ADR-0050): el
// `[hidden] { display: none }` del navegador pierde contra el `display` de autor de la raíz de casi todos
// los componentes. Una regla transversal en la última capa de matekit lo hace valer en todos, sin tocar
// `hidden="until-found"` (TabPanel `findable`), y el CSS de la app sin capa sigue ganando.

import type { ReactElement } from 'react'
import { describe, expect, test } from 'vitest'
import {
  AssistChip,
  Badge,
  Button,
  Card,
  CardContent,
  Checkbox,
  CheckboxGroup,
  ChipGroup,
  Divider,
  Fab,
  AddIcon,
  Group,
  IconButton,
  LinearProgressIndicator,
  List,
  ListItem,
  ListItemHeadline,
  NavigationBar,
  NavigationBarItem,
  NavigationBarItemIcon,
  NavigationBarItemLabel,
  HomeIcon,
  RadioButton,
  RadioGroup,
  Slider,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  Menu,
  MenuContent,
  MenuItem,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  Toolbar,
  TopAppBar,
  TopAppBarTitle,
} from '../index.ts'
import { render } from './render.tsx'

const display = (el: Element) => getComputedStyle(el).display

// Cada caso: el componente con `hidden` (y sin él, para ver que su raíz fija `display`) y la clase de su
// raíz. Componentes cuyas props nativas van a un control interno (Checkbox, RadioButton, Switch, Slider)
// llevan `hidden` a la raíz, como `className` y `style`.
const CASES: Array<[string, (hidden: boolean) => ReactElement, string]> = [
  ['Button', (h) => <Button hidden={h}>Send</Button>, '.mk-button'],
  ['IconButton', (h) => <IconButton hidden={h} label="Add"><AddIcon /></IconButton>, '.mk-icon-button'],
  ['Fab', (h) => <Fab hidden={h} label="New"><AddIcon /></Fab>, '.mk-fab'],
  ['Badge', (h) => <Badge hidden={h} label="3 new">3</Badge>, '.mk-badge'],
  ['AssistChip', (h) => <AssistChip hidden={h}>Chip</AssistChip>, '.mk-chip'],
  ['ChipGroup', (h) => <ChipGroup hidden={h} aria-label="Chips"><AssistChip>Chip</AssistChip></ChipGroup>, '.mk-chip-group'],
  ['Checkbox', (h) => <Checkbox hidden={h}>Box</Checkbox>, '.mk-checkbox'],
  ['CheckboxGroup', (h) => <CheckboxGroup hidden={h} aria-label="G"><Checkbox>Box</Checkbox></CheckboxGroup>, '.mk-checkbox-group'],
  ['RadioButton', (h) => <RadioButton hidden={h} name="r" value="a">A</RadioButton>, '.mk-radio-button'],
  ['RadioGroup', (h) => <RadioGroup hidden={h} aria-label="G"><RadioButton value="a">A</RadioButton></RadioGroup>, '.mk-radio-group'],
  ['Switch', (h) => <Switch hidden={h}>Wi-Fi</Switch>, '.mk-switch'],
  ['Slider', (h) => <Slider hidden={h} label="Volume" defaultValue={0.5} />, '.mk-slider'],
  ['TextField', (h) => <TextField hidden={h}><TextFieldLabel>Name</TextFieldLabel><TextFieldInput /></TextField>, '.mk-text-field'],
  ['LinearProgressIndicator', (h) => <LinearProgressIndicator hidden={h} label="Loading" value={0.5} />, '.mk-linear-progress-indicator'],
  ['Divider', (h) => <Divider hidden={h} />, '.mk-divider'],
  ['Stack', (h) => <Stack hidden={h}>a</Stack>, '.mk-stack'],
  ['Group', (h) => <Group hidden={h}><Button>a</Button></Group>, '.mk-group'],
  ['Card', (h) => <Card hidden={h}><CardContent>Text</CardContent></Card>, '.mk-card'],
  ['List', (h) => <List hidden={h}><ListItem><ListItemHeadline>One</ListItemHeadline></ListItem></List>, '.mk-list'],
  ['ListItem', (h) => <List><ListItem hidden={h}><ListItemHeadline>One</ListItemHeadline></ListItem></List>, '.mk-list-item'],
  ['Toolbar', (h) => <Toolbar hidden={h} label="Tools"><Button>a</Button></Toolbar>, '.mk-toolbar'],
  ['TopAppBar', (h) => <TopAppBar hidden={h} scrollBehavior="none"><TopAppBarTitle>Inbox</TopAppBarTitle></TopAppBar>, '.mk-top-app-bar'],
  [
    'NavigationBar',
    (h) => (
      <NavigationBar hidden={h} aria-label="Main">
        <NavigationBarItem href="#a" current><NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon><NavigationBarItemLabel>Home</NavigationBarItemLabel></NavigationBarItem>
      </NavigationBar>
    ),
    '.mk-navigation-bar',
  ],
  [
    'SplitButton',
    (h) => (
      <SplitButton hidden={h}>
        <SplitButtonAction>Send</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger />
          <MenuContent><MenuItem>Later</MenuItem></MenuContent>
        </Menu>
      </SplitButton>
    ),
    '.mk-split-button',
  ],
]

describe('hidden en la raíz de los componentes (M28)', () => {
  test.each(CASES)('%s: sin hidden se ve; con hidden, display: none', async (_name, make, selector) => {
    const shown = await render(make(false))
    const root = shown.querySelector(selector)!
    expect(root, selector).not.toBeNull()
    expect(display(root)).not.toBe('none')
    const hidden = await render(make(true))
    const el = hidden.querySelector(selector)!
    expect(el.hasAttribute('hidden')).toBe(true)
    expect(display(el)).toBe('none')
  })

  test('hidden="until-found" (TabPanel findable) no es display: none: la búsqueda del navegador lo encuentra', async () => {
    const c = await render(
      <Tabs defaultValue="a">
        <TabList aria-label="T">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
        <TabPanel value="a">Alfa</TabPanel>
        <TabPanel value="b" className="pb" findable>Beta</TabPanel>
      </Tabs>,
    )
    const panel = c.querySelector('.pb')!
    await expect.poll(() => panel.getAttribute('hidden')).toBe('until-found')
    expect(display(panel)).not.toBe('none')
  })

  test('el CSS de la app sin capa gana (como contra el [hidden] del navegador)', async () => {
    const c = await render(
      <>
        <style>{'.app-shown[hidden] { display: flex; }'}</style>
        <Button hidden className="app-shown">Send</Button>
      </>,
    )
    expect(display(c.querySelector('.app-shown')!)).toBe('flex')
  })
})
