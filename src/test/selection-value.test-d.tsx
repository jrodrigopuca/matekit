// Pruebas de tipos del ADR-0055: valores con tipo en RadioGroup, ButtonGroup, ChipGroup, Tabs y Select.
// No se ejecutan: `pnpm typecheck` (tsc -p ., que incluye src/) las compila y falla si un tipo cambia.
// Vitest solo toma `*.test.tsx` y el paquete excluye src/test/, así que este archivo no corre ni se publica.
//
// `expectType<Equal<A, B>>()` exige el tipo exacto (no solo que se pueda asignar): distingue `T` de
// `T | null`. Los `@ts-expect-error` marcan lo que tiene que fallar; si dejara de fallar, tsc avisa que la
// directiva sobra (TS2578) y la prueba se rompe igual.

import { useState } from 'react'
import {
  ButtonGroup,
  ButtonGroupItem,
  ChipGroup,
  FilterChip,
  RadioButton,
  RadioGroup,
  RadioGroupLabel,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  type ButtonGroupProps,
  type ChipGroupProps,
  type RadioGroupProps,
  type SelectProps,
  type TabsProps,
} from '../index.ts'

type Equal<A, B> = (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2 ? true : false
const expectType = <_ extends true>() => {}

type Theme = 'system' | 'light' | 'dark'
type View = 'joined' | 'discover'
type Topic = 'design' | 'engineering' | 'research'

// --- onValueChange recibe la unión de la app en los cinco ------------------------------------------

export function TypedRadioGroup() {
  const [theme, setTheme] = useState<Theme>('system')
  return (
    <>
      <RadioGroup value={theme} onValueChange={setTheme}>
        <RadioGroupLabel>Theme</RadioGroupLabel>
        <RadioButton value="system">System</RadioButton>
      </RadioGroup>
      <RadioGroup
        value={theme}
        onValueChange={(v, event) => {
          expectType<Equal<typeof v, Theme>>()
          expectType<Equal<typeof event.target, EventTarget & HTMLInputElement>>()
        }}
      />
      {/* La inferencia también sale de un onValueChange anotado, sin value. */}
      <RadioGroup defaultValue="dark" onValueChange={(v: Theme) => setTheme(v)} />
      {/* @ts-expect-error: el valor recibido es Theme, no un tipo más angosto. */}
      <RadioGroup value={theme} onValueChange={(v) => { const light: 'light' = v; void light }} />
      {/* @ts-expect-error: defaultValue no infiere, pero tiene que estar en T. */}
      <RadioGroup value={theme} defaultValue="sepia" />
    </>
  )
}

export function TypedButtonGroup() {
  const [view, setView] = useState<View>('joined')
  const [maybe, setMaybe] = useState<View | null>(null)
  const [views, setViews] = useState<View[]>([])
  const required = Math.random() > 0.5
  return (
    <>
      {/* El caso de mk-mail (GroupsGrid.tsx): con required, el setter sirve tal cual, sin `v &&` ni `as`. */}
      <ButtonGroup label="View" selectionMode="single" required value={view} onValueChange={setView}>
        <ButtonGroupItem value="joined">Joined</ButtonGroupItem>
        <ButtonGroupItem value="discover">Discover</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup label="View" selectionMode="single" required value={view} onValueChange={(v) => expectType<Equal<typeof v, View>>()} />
      {/* value puede ser null también con required (ninguno elegido al empezar). */}
      <ButtonGroup label="View" selectionMode="single" required value={maybe} onValueChange={(v) => expectType<Equal<typeof v, View>>()} />

      {/* Sin required: T | null. */}
      <ButtonGroup label="View" selectionMode="single" value={maybe} onValueChange={setMaybe} />
      <ButtonGroup label="View" selectionMode="single" value={view} onValueChange={(v) => expectType<Equal<typeof v, View | null>>()} />
      {/* @ts-expect-error: sin required el grupo puede quedar vacío, así que el setter de View no alcanza. */}
      <ButtonGroup label="View" selectionMode="single" value={view} onValueChange={setView} />
      {/* @ts-expect-error: sin required, el valor recibido puede ser null. */}
      <ButtonGroup label="View" selectionMode="single" value={view} onValueChange={(v) => { const x: View = v; void x }} />

      {/* required con un boolean (no literal) y required={false}: T | null, y el handler en línea tiene tipo. */}
      <ButtonGroup label="View" selectionMode="single" required={required} value={view} onValueChange={(v) => expectType<Equal<typeof v, View | null>>()} />
      <ButtonGroup label="View" selectionMode="single" required={false} value={view} onValueChange={(v) => expectType<Equal<typeof v, View | null>>()} />
      {/* @ts-expect-error: required={flag} puede ser false, así que el valor puede ser null. */}
      <ButtonGroup label="View" selectionMode="single" required={required} value={view} onValueChange={setView} />

      {/* Múltiple: T[]. */}
      <ButtonGroup label="Views" selectionMode="multiple" value={views} onValueChange={setViews} />
      <ButtonGroup label="Views" selectionMode="multiple" value={views} onValueChange={(v) => expectType<Equal<typeof v, View[]>>()} />
      {/* @ts-expect-error: el modo múltiple no tiene required. */}
      <ButtonGroup label="Views" selectionMode="multiple" required value={views} />

      {/* Con los argumentos escritos (TypeScript no infiere una parte y escribe la otra): <View, true>. */}
      <ButtonGroup<View, true> label="View" selectionMode="single" required onValueChange={setView} />
      {/* @ts-expect-error: defaultValue tiene que estar en T. */}
      <ButtonGroup label="View" selectionMode="single" value={view} defaultValue="hidden" />
    </>
  )
}

export function TypedChipGroup() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [topic, setTopic] = useState<Topic | null>(null)
  return (
    <>
      {/* El caso de mk-mail (FeedFilters.tsx), sin `as`. */}
      <ChipGroup aria-label="Topics" selectionMode="multiple" value={topics} onValueChange={setTopics}>
        <FilterChip value="design">Design</FilterChip>
      </ChipGroup>
      <ChipGroup aria-label="Topics" selectionMode="multiple" value={topics} onValueChange={(v) => expectType<Equal<typeof v, Topic[]>>()} />
      <ChipGroup aria-label="Topic" selectionMode="single" value={topic} onValueChange={setTopic} />
      <ChipGroup aria-label="Topic" selectionMode="single" value={topic} onValueChange={(v) => expectType<Equal<typeof v, Topic | null>>()} />
      {/* @ts-expect-error: ChipGroup no tiene required: en single, el valor puede ser null. */}
      <ChipGroup aria-label="Topic" selectionMode="single" value={topic} onValueChange={(v) => { const x: Topic = v; void x }} />
    </>
  )
}

export function TypedTabs() {
  const [view, setView] = useState<View>('joined')
  return (
    <>
      <Tabs value={view} onValueChange={setView}>
        <TabList aria-label="Groups">
          <Tab value="joined">Joined</Tab>
        </TabList>
        <TabPanel value="joined">…</TabPanel>
      </Tabs>
      <Tabs value={view} onValueChange={(v) => expectType<Equal<typeof v, View>>()} />
      {/* El caso del ADR: defaultValue no infiere, T = string y la app puede comparar con otro texto. */}
      <Tabs defaultValue="inbox" onValueChange={(v) => v === 'sent'} />
      <Tabs defaultValue="inbox" onValueChange={(v) => expectType<Equal<typeof v, string>>()} />
      {/* @ts-expect-error: el valor recibido es View, no un tipo más angosto. */}
      <Tabs value={view} onValueChange={(v) => { const joined: 'joined' = v; void joined }} />
    </>
  )
}

export function TypedSelect() {
  type Palette = 'baseline' | 'green'
  const [palette, setPalette] = useState<Palette>('baseline')
  const [maybe, setMaybe] = useState<Palette | ''>('')
  return (
    <>
      <Select value={palette} onValueChange={setPalette}>
        <SelectLabel>Palette</SelectLabel>
        <SelectContent>
          <SelectOption value="baseline">Baseline</SelectOption>
        </SelectContent>
      </Select>
      <Select value={palette} onValueChange={(v) => expectType<Equal<typeof v, Palette>>()} />
      {/* '' es "ninguno" en value y defaultValue; onValueChange nunca lo recibe. */}
      <Select value={maybe} onValueChange={setMaybe} />
      <Select value={maybe} onValueChange={(v) => expectType<Equal<typeof v, Palette>>()} />
      <Select value={palette} defaultValue="" />
      {/* @ts-expect-error: el valor recibido es Palette, no un tipo más angosto. */}
      <Select value={palette} onValueChange={(v) => { const green: 'green' = v; void green }} />
    </>
  )
}

// --- El código actual, sin anotaciones, sigue compilando con T = string ------------------------------

export function UntypedUsage() {
  const [text, setText] = useState('a')
  const [maybe, setMaybe] = useState<string | null>(null)
  const [list, setList] = useState<string[]>([])
  const flag = Math.random() > 0.5
  return (
    <>
      <RadioGroup value={text} onValueChange={setText} />
      <RadioGroup defaultValue="a" onValueChange={(v) => expectType<Equal<typeof v, string>>()} />
      <RadioGroup />
      <ButtonGroup label="Editing" />
      <ButtonGroup label="A" selectionMode="single" value={maybe} onValueChange={setMaybe} />
      <ButtonGroup label="A" selectionMode="single" required={flag} defaultValue="a" onValueChange={(v) => expectType<Equal<typeof v, string | null>>()} />
      <ButtonGroup label="A" selectionMode="single" required defaultValue="a" onValueChange={(v) => expectType<Equal<typeof v, string>>()} />
      <ButtonGroup label="A" selectionMode="multiple" defaultValue={['a']} onValueChange={setList} />
      <ChipGroup aria-label="A" />
      <ChipGroup aria-label="A" selectionMode="single" onValueChange={(v) => expectType<Equal<typeof v, string | null>>()} />
      <ChipGroup aria-label="A" selectionMode="multiple" value={list} onValueChange={setList} />
      <Tabs value={text} onValueChange={setText} />
      <Select value={text} onValueChange={setText} />
      <Select defaultValue="b" onValueChange={(v) => expectType<Equal<typeof v, string>>()} />
    </>
  )
}

// --- Los tipos exportados de props son genéricos, con string por defecto ------------------------------

expectType<Equal<NonNullable<RadioGroupProps['value']>, string>>()
expectType<Equal<NonNullable<RadioGroupProps<Theme>['onValueChange']>, (value: Theme, event: Parameters<NonNullable<RadioGroupProps['onValueChange']>>[1]) => void>>()
expectType<Equal<NonNullable<TabsProps<View>['value']>, View>>()
expectType<Equal<Parameters<NonNullable<SelectProps<Theme>['onValueChange']>>[0], Theme>>()
expectType<Equal<Parameters<NonNullable<Extract<ChipGroupProps<Topic>, { selectionMode: 'multiple' }>['onValueChange']>>[0], Topic[]>>()

type SingleChange<P> = P extends { selectionMode: 'single'; onValueChange?: ((value: infer V, ...rest: never[]) => void) | undefined } ? V : never
expectType<Equal<SingleChange<ButtonGroupProps<View, true>>, View>>()
expectType<Equal<SingleChange<ButtonGroupProps<View>>, View | null>>()
expectType<Equal<SingleChange<ButtonGroupProps>, string | null>>()
