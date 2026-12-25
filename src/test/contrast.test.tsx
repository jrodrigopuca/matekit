// Contraste de los componentes (WCAG 2.2): 4,5:1 para texto (1.4.3) y 3:1 para iconos y para
// los bordes o rellenos que identifican un control (1.4.11). Los estados deshabilitados están
// exentos en WCAG y no se revisan. Se revisa cada combinación de paleta (la base y las
// opcionales), nivel de contraste y tema (ADR-0008).

import type { ReactNode } from 'react'
import { describe, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import {
  Carousel,
  CarouselItem,
  CarouselItemText,
  CarouselNext,
  CarouselPrevious,
  AssistChip,
  ChipAvatar,
  FilterChip,
  InputChip,
  SuggestionChip,
  ArrowDropDownIcon,
  Avatar,
  Badge,
  Button,
  HomeIcon,
  NavigationBar,
  NavigationBarItem,
  NavigationBarItemIcon,
  NavigationBarItemLabel,
  NavigationRail,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  NavigationRailHeader,
  NavigationRailSection,
  NavigationRailSectionLabel,
  ModalNavigationRail,
  ModalNavigationRailClose,
  NavigationSuite,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupLabel,
  CheckboxGroupSupporting,
  DividerSubhead,
  RadioButton,
  RadioGroup,
  RadioGroupLabel,
  RadioGroupSupporting,
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogHeadline,
  IconButton,
  LoadingIndicator,
  LinearProgressIndicator,
  CircularProgressIndicator,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemLeading,
  MenuItemSupporting,
  MenuItemTrailing,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  SelectSupporting,
  TimeInput,
  TimeInputLabel,
  TimeInputSupporting,
  TimeScroll,
  TimeScrollLabel,
  TimeScrollSupporting,
  TimePickerDialog,
  DatePicker,
  DateInput,
  DateInputCalendar,
  DateInputLabel,
  DateInputTrailing,
  TodayIcon,
  EditIcon,
  ExtendedFab,
  Fab,
  CheckIcon,
  StarIcon,
  Switch,
  Slider,
  SliderLabel,
  RangeSlider,
  RangeSliderStart,
  RangeSliderEnd,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSupporting,
  Card,
  CardContent,
  CardHeader,
  CardHeadline,
  CardPrimaryAction,
  CardSubhead,
  List,
  ListItemCheckbox,
  ListItem,
  ListItemAction,
  ListItemDetails,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSummary,
  ListItemSupporting,
  ListItemTrailing,
  ChevronRightIcon,
  Tooltip,
  RichTooltip,
  RichTooltipActions,
  RichTooltipContent,
  RichTooltipSubhead,
  RichTooltipSupporting,
  RichTooltipTrigger,
  Snackbar,
  SnackbarAction,
  SnackbarClose,
  SnackbarMessage,
  Tab,
  TabList,
  Tabs,
  Toolbar,
  ButtonGroup,
  ButtonGroupItem,
  ButtonGroupIconItem,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  FabMenu,
  FabMenuContent,
  FabMenuItem,
  FabMenuTrigger,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
  Search,
  SearchBar,
  SearchBarLeading,
  SearchBarTrailing,
  SearchSuggestion,
  SearchSuggestionGroup,
  SearchSuggestionGroupLabel,
  SearchView,
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  Pane,
  PaneScaffold,
  SideSheet,
  SideSheetActions,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
} from '../index.ts'
import '../tokens/palettes/index.css'
import { contrastRatio, effectiveBackground, parseColor, textContrast, type RGBA } from './contrast.ts'
import { render } from './render.tsx'

const TEXT = 4.5
const NON_TEXT = 3
const PALETTES = ['baseline', 'green', 'blue', 'orange'] as const
const LEVELS = ['standard', 'medium', 'high'] as const
const THEMES = ['light', 'dark'] as const
const SCHEMES = PALETTES.flatMap((palette) =>
  LEVELS.flatMap((contrast) => THEMES.map((theme) => ({ palette, contrast, theme }))),
)
type SchemeProps = (typeof SCHEMES)[number]
const schemeName = ({ palette, contrast, theme }: SchemeProps) =>
  `paleta ${palette}, contraste ${contrast}, tema ${theme === 'light' ? 'claro' : 'oscuro'}`

const Themed = ({ scheme, children }: { scheme: SchemeProps; children: ReactNode }) => (
  <main
    data-palette={scheme.palette}
    data-contrast={scheme.contrast}
    data-theme={scheme.theme}
    style={{ background: 'var(--md-sys-color-surface)', padding: 16 }}
  >
    {children}
  </main>
)
const q = (c: HTMLElement, sel: string) => {
  const el = c.querySelector(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el as HTMLElement
}
const cs = (el: Element) => getComputedStyle(el)

test('la fórmula coincide con valores conocidos de WCAG', () => {
  expect(contrastRatio('rgb(0, 0, 0)', parseColor('rgb(255, 255, 255)'))).toBeCloseTo(21, 1)
  expect(contrastRatio('rgb(119, 119, 119)', parseColor('rgb(255, 255, 255)'))).toBeCloseTo(4.48, 2)
  expect(contrastRatio('rgba(0, 0, 0, 0.5)', parseColor('rgb(255, 255, 255)'))).toBeCloseTo(3.95, 1)
})

for (const scheme of SCHEMES) {
  describe(`Contraste, ${schemeName(scheme)}`, () => {
    test('Button: texto de cada estilo y toggle sobre su fondo', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          {(['filled', 'tonal', 'outlined', 'elevated', 'text'] as const).map((v) => (
            <Button key={v} variant={v}>{v}</Button>
          ))}
          {(['filled', 'tonal', 'outlined', 'elevated'] as const).flatMap((v) => [
            <Button key={`${v}-on`} variant={v} selected>{v} sí</Button>,
            <Button key={`${v}-off`} variant={v} selected={false}>{v} no</Button>,
          ])}
          {(['filled', 'tonal', 'outlined', 'elevated', 'text'] as const).map((v) => (
            <Button key={`${v}-link`} variant={v} href={`#${v}`}>{v} enlace</Button>
          ))}
          {(['filled', 'tonal', 'outlined', 'elevated', 'text'] as const).map((v) => (
            <Button key={`${v}-error`} variant={v} color="error">{v} error</Button>
          ))}
        </Themed>,
      )
      expect(c.querySelectorAll('a.mk-button')).toHaveLength(5)
      for (const b of c.querySelectorAll<HTMLElement>('.mk-button')) {
        expect(textContrast(b), `${b.textContent} (${b.dataset['variant']})`).toBeGreaterThanOrEqual(TEXT)
      }
      // M23: el borde error del Outlined destructivo, que sí lo distingue del común, a 3:1 de la página.
      const outlinedError = q(c, '.mk-button[data-color="error"][data-variant="outlined"]')
      expect(contrastRatio(cs(outlinedError).outlineColor, effectiveBackground(q(c, 'main')))).toBeGreaterThanOrEqual(NON_TEXT)
    })

    // Chips: texto a 4,5:1 e iconos (inicio, marca, final y quitar) a 3:1 sobre el contenedor de
    // cada tipo y estilo, en reposo y seleccionado; el anillo de foco a 3:1 sobre la página. El
    // borde del outlined (outline-variant) no se mide: no identifica el control, lo identifica su
    // texto, que es el nombre (WCAG 1.4.11 pide 3:1 a lo necesario para identificarlo), y Material
    // lo quiere tenue, como el del Button outlined y la Card. El seleccionado del filter se
    // distingue por la marca, que sí se mide.
    test('Chips: texto e iconos de cada tipo y estilo, en reposo y seleccionado, y anillo de foco', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          {(['outlined', 'elevated'] as const).flatMap((v) => [
            <AssistChip key={`as-${v}`} className={`as-${v}`} variant={v}><StarIcon />Asistir</AssistChip>,
            <SuggestionChip key={`su-${v}`} className={`su-${v}`} variant={v}><StarIcon />Sugerir</SuggestionChip>,
            <SuggestionChip key={`sus-${v}`} className={`sus-${v}`} variant={v} selected><StarIcon />Elegida</SuggestionChip>,
            <FilterChip key={`fi-${v}`} className={`fi-${v}`} variant={v}><StarIcon />Filtro<ArrowDropDownIcon /></FilterChip>,
            <FilterChip key={`fis-${v}`} className={`fis-${v}`} variant={v} selected>Filtro<ArrowDropDownIcon /></FilterChip>,
          ])}
          <InputChip className="in" onRemove={() => {}}><StarIcon />Entrada</InputChip>
          <InputChip className="ins" selected onRemove={() => {}}><StarIcon />Elegida</InputChip>
          <InputChip className="ina" selected onRemove={() => {}}><ChipAvatar>A</ChipAvatar>Ana</InputChip>
        </Themed>,
      )
      const chips = [...c.querySelectorAll<HTMLElement>('.mk-chip, .mk-input-chip')]
      expect(chips).toHaveLength(13)
      for (const chip of chips) {
        const name = chip.className
        const bg = effectiveBackground(chip)
        expect(textContrast(q(chip, '.mk-chip-label')), `${name} texto`).toBeGreaterThanOrEqual(TEXT)
        for (const icon of chip.querySelectorAll('.mk-chip-leading, .mk-chip-trailing, .mk-input-chip-remove, .mk-chip-avatar[data-checked]')) {
          expect(contrastRatio(cs(icon).color, bg), `${name} ${icon.className}`).toBeGreaterThanOrEqual(NON_TEXT)
        }
        expect(contrastRatio(cs(q(chip, '.mk-focus-ring')).outlineColor, effectiveBackground(q(c, 'main'))), `${name} anillo`).toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    // La línea del Divider (outline-variant) no se mide: no identifica un control ni es
    // necesaria para entender el contenido (WCAG 1.4.11 exceptúa lo decorativo), y Material la
    // quiere tenue a propósito. Lo que agrupa es el espacio o el título. El subtítulo sí es
    // texto: 4,5:1 sobre la superficie.
    test('DividerSubhead: título sobre la superficie', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <DividerSubhead><h3>Recientes</h3></DividerSubhead>
        </Themed>,
      )
      expect(textContrast(q(c, 'h3'))).toBeGreaterThanOrEqual(TEXT)
    })

    test('IconButton: icono de cada estilo y toggle sobre su fondo', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          {(['standard', 'filled', 'tonal', 'outlined'] as const).flatMap((v) => [
            <IconButton key={v} variant={v} label={v}><StarIcon /></IconButton>,
            <IconButton key={`${v}-on`} variant={v} label={`${v} sí`} selected><StarIcon filled /></IconButton>,
            <IconButton key={`${v}-off`} variant={v} label={`${v} no`} selected={false}><StarIcon /></IconButton>,
            <IconButton key={`${v}-link`} variant={v} label={`${v} enlace`} href={`#${v}`}><StarIcon /></IconButton>,
          ])}
        </Themed>,
      )
      expect(c.querySelectorAll('a.mk-icon-button')).toHaveLength(4)
      for (const b of c.querySelectorAll<HTMLElement>('.mk-icon-button')) {
        const icon = q(b, 'svg')
        expect(contrastRatio(cs(icon).fill, effectiveBackground(b)), b.getAttribute('aria-label') ?? '').toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    test('Fab y ExtendedFab: icono (3:1) y texto (4,5:1) de cada color sobre su contenedor', async () => {
      const variants = ['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary'] as const
      const c = await render(
        <Themed scheme={scheme}>
          {variants.map((v) => (
            <span key={v}>
              <Fab color={v} label={v}><EditIcon /></Fab>
              <ExtendedFab color={v}><EditIcon />{v}</ExtendedFab>
            </span>
          ))}
        </Themed>,
      )
      for (const b of c.querySelectorAll<HTMLElement>('.mk-fab, .mk-extended-fab')) {
        const name = `${b.className} ${b.dataset['color']}`
        expect(contrastRatio(cs(q(b, 'svg')).fill, effectiveBackground(b)), `icono ${name}`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      for (const label of c.querySelectorAll('.mk-extended-fab-label')) {
        expect(textContrast(label), `texto ${label.textContent}`).toBeGreaterThanOrEqual(TEXT)
      }
    })

    test('Checkbox: etiqueta, borde sin marcar, relleno y marca', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Checkbox className="off">Sin marcar</Checkbox>
          <Checkbox className="on" defaultChecked>Marcado</Checkbox>
          <Checkbox className="err" error>Error</Checkbox>
          <CheckboxGroup className="g" error>
            <CheckboxGroupLabel>Cuentas</CheckboxGroupLabel>
            <Checkbox>Uno</Checkbox>
            <CheckboxGroupSupporting>Elegí una</CheckboxGroupSupporting>
          </CheckboxGroup>
          <CheckboxGroup className="h">
            <Checkbox>Uno</Checkbox>
            <CheckboxGroupSupporting>Ayuda</CheckboxGroupSupporting>
          </CheckboxGroup>
        </Themed>,
      )
      const surface = effectiveBackground(c.querySelector('main') as Element)
      expect(textContrast(q(c, '.off .mk-checkbox-label'))).toBeGreaterThanOrEqual(TEXT)
      const outline = (sel: string) => cs(q(c, `${sel} .mk-checkbox-box`)).boxShadow.match(/^(rgba?\([^)]+\)|color\([^)]+\))/)?.[1] ?? ''
      expect(contrastRatio(outline('.off'), surface), 'borde sin marcar').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(outline('.err'), surface), 'borde en error').toBeGreaterThanOrEqual(NON_TEXT)
      const box = q(c, '.on .mk-checkbox-box')
      expect(contrastRatio(cs(box).backgroundColor, surface), 'relleno marcado').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(c, '.on .mk-checkbox-icon')).stroke, effectiveBackground(box)), 'marca').toBeGreaterThanOrEqual(NON_TEXT)
      expect(textContrast(q(c, '.g .mk-checkbox-group-label')), 'título del grupo').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.g .mk-checkbox-group-supporting')), 'ayuda en error').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.h .mk-checkbox-group-supporting')), 'ayuda').toBeGreaterThanOrEqual(TEXT)
    })

    test('RadioButton: título del grupo, etiqueta, anillo sin seleccionar, anillo y punto seleccionados', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <RadioGroup defaultValue="on">
            <RadioGroupLabel>Envío</RadioGroupLabel>
            <RadioButton value="off" className="off">Sin seleccionar</RadioButton>
            <RadioButton value="on" className="on">Seleccionado</RadioButton>
          </RadioGroup>
          <RadioGroup className="err" error defaultValue="on">
            <RadioButton value="off" className="off">Sin seleccionar</RadioButton>
            <RadioButton value="on" className="on">Seleccionado</RadioButton>
            <RadioGroupSupporting>Elegí una</RadioGroupSupporting>
          </RadioGroup>
          <RadioGroup className="help">
            <RadioButton value="x">X</RadioButton>
            <RadioGroupSupporting>Ayuda</RadioGroupSupporting>
          </RadioGroup>
        </Themed>,
      )
      const surface = effectiveBackground(c.querySelector('main') as Element)
      expect(textContrast(q(c, '.mk-radio-group-label')), 'título').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.off .mk-radio-button-label')), 'etiqueta').toBeGreaterThanOrEqual(TEXT)
      expect(contrastRatio(cs(q(c, '.off .mk-radio-button-ring')).borderTopColor, surface), 'anillo sin seleccionar').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(c, '.on .mk-radio-button-ring')).borderTopColor, surface), 'anillo seleccionado').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(c, '.on .mk-radio-button-dot')).backgroundColor, surface), 'punto').toBeGreaterThanOrEqual(NON_TEXT)
      // M29: el error del grupo (anillos y punto en error) y la ayuda.
      expect(contrastRatio(cs(q(c, '.err .off .mk-radio-button-ring')).borderTopColor, surface), 'anillo en error').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(c, '.err .on .mk-radio-button-dot')).backgroundColor, surface), 'punto en error').toBeGreaterThanOrEqual(NON_TEXT)
      expect(textContrast(q(c, '.err .mk-radio-group-supporting')), 'ayuda en error').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.help .mk-radio-group-supporting')), 'ayuda').toBeGreaterThanOrEqual(TEXT)
    })

    test('Switch: etiqueta, borde de la pista, pista activada y handle', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Switch className="off">Desactivado</Switch>
          <Switch className="on" defaultChecked>Activado</Switch>
        </Themed>,
      )
      const surface = effectiveBackground(c.querySelector('main') as Element)
      expect(textContrast(q(c, '.off .mk-switch-label'))).toBeGreaterThanOrEqual(TEXT)
      const offTrack = cs(q(c, '.off .mk-switch-track')).boxShadow.match(/^(rgba?\([^)]+\)|color\([^)]+\))/)?.[1] ?? ''
      expect(contrastRatio(offTrack, surface), 'borde de la pista').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(c, '.off .mk-switch-handle')).backgroundColor, effectiveBackground(q(c, '.off .mk-switch-track'))), 'handle desactivado').toBeGreaterThanOrEqual(NON_TEXT)
      const onTrack = q(c, '.on .mk-switch-track')
      expect(contrastRatio(cs(onTrack).backgroundColor, surface), 'pista activada').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(c, '.on .mk-switch-handle')).backgroundColor, effectiveBackground(onTrack)), 'handle activado').toBeGreaterThanOrEqual(NON_TEXT)
    })

    // WCAG 1.4.11 pide 3:1 a lo que hace falta para identificar el control y su estado: el handle
    // (dónde está el valor) y la pista activa (cuánto se eligió), contra la superficie, y el punto
    // de parada que marca el final sobre la pista inactiva. La pista inactiva no: el valor ya lo
    // dicen el handle y la pista activa, y Material la pinta a propósito con poco contraste
    // (secondary-container). Los pasos sí (on-primary sobre la activa, on-secondary-container
    // sobre la inactiva): marcan los valores posibles. El texto del indicador, 4,5:1.
    test('Slider y RangeSlider: handle, pista activa, puntos y texto del indicador', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Slider label="Volumen" className="s" step={25} ticks defaultValue={50} />
          <Slider className="l" defaultValue={50}>
            <SliderLabel>Etiqueta</SliderLabel>
          </Slider>
          <RangeSlider className="r" defaultValue={[20, 80]}>
            <RangeSliderStart aria-label="Desde" />
            <RangeSliderEnd aria-label="Hasta" />
          </RangeSlider>
        </Themed>,
      )
      const surface = effectiveBackground(c.querySelector('main') as Element)
      for (const root of ['.s', '.r']) {
        expect(contrastRatio(cs(q(c, `${root} .mk-slider-handle`)).backgroundColor, surface), `${root} handle`).toBeGreaterThanOrEqual(NON_TEXT)
        const active = q(c, `${root} .mk-slider-segment[data-segment="active"]`)
        expect(contrastRatio(cs(active).backgroundColor, surface), `${root} pista activa`).toBeGreaterThanOrEqual(NON_TEXT)
        const inactive = q(c, `${root} .mk-slider-segment[data-segment="inactive-end"]`)
        const stop = q(inactive, '.mk-slider-mark:last-child')
        expect(contrastRatio(cs(stop).backgroundColor, effectiveBackground(inactive)), `${root} punto de parada`).toBeGreaterThanOrEqual(NON_TEXT)
        expect(textContrast(q(c, `${root} .mk-slider-value-indicator`)), `${root} indicador`).toBeGreaterThanOrEqual(TEXT)
      }
      const active = q(c, '.s .mk-slider-segment[data-segment="active"]')
      expect(contrastRatio(cs(q(active, '.mk-slider-mark')).backgroundColor, effectiveBackground(active)), 'paso sobre la activa').toBeGreaterThanOrEqual(NON_TEXT)
      expect(textContrast(q(c, '.l .mk-slider-label')), 'etiqueta (SliderLabel)').toBeGreaterThanOrEqual(TEXT)
    })

    for (const variant of ['filled', 'outlined'] as const) {
      test(`TextField ${variant}: texto, etiqueta, ayuda, error e indicador o borde`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <TextField variant={variant} className="ok">
              <TextFieldLabel>Nombre</TextFieldLabel>
              <TextFieldInput defaultValue="Ana" />
              <TextFieldSupporting>Ayuda</TextFieldSupporting>
            </TextField>
            <TextField variant={variant} className="err" error>
              <TextFieldLabel>Usuario</TextFieldLabel>
              <TextFieldInput defaultValue="x" />
              <TextFieldSupporting>No disponible</TextFieldSupporting>
            </TextField>
          </Themed>,
        )
        const surface = effectiveBackground(c.querySelector('main') as Element)
        const container = q(c, '.ok .mk-text-field-container')
        const fieldBg = effectiveBackground(container)
        expect(contrastRatio(cs(q(c, '.ok input')).color, fieldBg), 'texto escrito').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(c, '.ok .mk-text-field-label')).color, fieldBg), 'etiqueta').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(c, '.ok .mk-text-field-supporting')), 'ayuda').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(c, '.err .mk-text-field-supporting')), 'ayuda en error').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(c, '.err .mk-text-field-label')).color, effectiveBackground(q(c, '.err .mk-text-field-container'))), 'etiqueta en error').toBeGreaterThanOrEqual(TEXT)
        const boundary =
          variant === 'filled'
            ? contrastRatio(getComputedStyle(container, '::after').backgroundColor, fieldBg)
            : contrastRatio(cs(q(c, '.ok .mk-text-field-outline')).borderTopColor, surface)
        expect(boundary, variant === 'filled' ? 'indicador' : 'borde').toBeGreaterThanOrEqual(NON_TEXT)
      })
    }

    // Card: el texto (título, subtítulo y apoyo, en la cabecera y en el contenido, también el
    // título enlace) a 4,5:1 sobre el contenedor de cada estilo. El borde de la outlined
    // (outline-variant) y el borde de las otras no se miden: no identifican el control (lo
    // identifica el título, que es el nombre y el texto de la acción principal) y agrupan como el
    // Divider, que Material quiere tenue (WCAG 1.4.11 pide 3:1 a lo necesario para identificar
    // un componente). El anillo de foco, que es lo que marca la tarjeta enfocada, sí: 3:1 sobre
    // la superficie de la página, donde se dibuja (por fuera).
    test('Card: texto de cada estilo sobre su contenedor y anillo de foco sobre la página', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          {(['elevated', 'filled', 'outlined'] as const).map((v) => (
            <Card key={v} variant={v} className={v} style={{ marginBottom: 16 }}>
              <CardHeader>
                <CardHeadline><CardPrimaryAction href={`#${v}`}>Título {v}</CardPrimaryAction></CardHeadline>
                <CardSubhead>Subtítulo</CardSubhead>
              </CardHeader>
              <CardContent>
                <CardHeadline level={4}>Contenido</CardHeadline>
                <CardSubhead>Subtítulo</CardSubhead>
                <p>Texto de apoyo.</p>
              </CardContent>
            </Card>
          ))}
        </Themed>,
      )
      for (const v of ['elevated', 'filled', 'outlined']) {
        for (const sel of ['.mk-card-primary-action', '.mk-card-header .mk-card-subhead', '.mk-card-content .mk-card-headline', '.mk-card-content .mk-card-subhead', '.mk-card-content p:not(.mk-card-subhead)']) {
          expect(textContrast(q(c, `.${v} ${sel}`)), `${v} ${sel}`).toBeGreaterThanOrEqual(TEXT)
        }
        const ring = cs(q(c, `.${v} .mk-focus-ring`)).outlineColor
        expect(contrastRatio(ring, effectiveBackground(q(c, 'main'))), `${v} anillo`).toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    // Carousel: el texto del ítem (On Surface) a 4,5:1 sobre Surface Container High, y el anillo de
    // foco de la acción del ítem (Secondary, por dentro de la superficie) a 3:1 sobre ella.
    test('Carousel: texto del ítem y anillo de foco sobre la superficie del ítem', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <div style={{ inlineSize: 412 }}>
            <Carousel label="Destacados">
              <CarouselItem><a href="#c1"><CarouselItemText>Primero</CarouselItemText></a></CarouselItem>
              <CarouselItem><a href="#c2"><CarouselItemText>Segundo</CarouselItemText></a></CarouselItem>
            </Carousel>
          </div>
        </Themed>,
      )
      expect(textContrast(q(c, '.mk-carousel-item-text'))).toBeGreaterThanOrEqual(TEXT)
      const link = q(c, '.mk-carousel-item a')
      ;(link.focus as (o: object) => void)({ focusVisible: true })
      const ring = cs(link).outlineColor
      expect(contrastRatio(ring, effectiveBackground(q(c, '.mk-carousel-item-surface')))).toBeGreaterThanOrEqual(NON_TEXT)
    })

    // DatePicker sobre la superficie del diálogo (Surface Container High): números On Surface, hoy en Primary, el
    // elegido On Primary sobre Primary, las iniciales y el mes y año a 4,5:1; las flechas del mes a 3:1. En la vista
    // de años, el elegido On Primary sobre Primary y los demás On Surface Variant.
    test('DatePicker: días, hoy, elegido, iniciales, mes y año y vista de años', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <div style={{ background: 'var(--md-sys-color-surface-container-high)' }}>
            <DatePicker aria-label="Fecha" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" />
            <DatePicker aria-label="Años" className="years" locale="en-US" today="2026-12-02" />
          </div>
        </Themed>,
      )
      const day = (date: string) => q(c, `.mk-date-picker-day[data-date="${date}"]`)
      expect(textContrast(day('2026-12-16')), 'día').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(day('2026-12-02')), 'hoy').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(day('2026-12-15')), 'elegido').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.mk-date-picker-grid th')), 'inicial').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.mk-date-picker-month-label')), 'mes y año').toBeGreaterThanOrEqual(TEXT)
      const arrow = q(c, '.mk-date-picker-next')
      expect(contrastRatio(cs(arrow).color, effectiveBackground(arrow)), 'flecha').toBeGreaterThanOrEqual(NON_TEXT)
      await userEvent.click(q(c, '.years .mk-date-picker-menu-button'))
      expect(textContrast(q(c, '.years .mk-date-picker-year[data-selected]')), 'año elegido').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.years .mk-date-picker-year:not([data-selected]):not([data-current])')), 'año').toBeGreaterThanOrEqual(TEXT)
    })

    // DatePicker variant="docked" (ADR-0058) sobre su propia tarjeta (Surface Container High): el texto de los menu
    // buttons (On Surface Variant) y los días a 4,5:1, las flechas a 3:1; en las listas, los ítems On Surface, el elegido
    // sobre la capa On Surface al 8 % (compuesta como la opción activa del Search) y su check a 3:1. El selector inactivo
    // es un botón deshabilitado al 38 %: WCAG 1.4.3 lo exime y no se mide.
    test('DatePicker docked: menu buttons, flechas, días y las listas de meses y de años', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <DatePicker variant="docked" className="days" aria-label="Fecha" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" />
          <DatePicker variant="docked" className="months" aria-label="Meses" locale="en-US" today="2026-12-02" />
          <DatePicker variant="docked" className="years" aria-label="Años" locale="en-US" today="2026-12-02" />
        </Themed>,
      )
      for (const part of ['month', 'year']) {
        expect(textContrast(q(c, `.days .mk-date-picker-menu-button[data-part="${part}"] .mk-date-picker-menu-text`)), `menu ${part}`).toBeGreaterThanOrEqual(TEXT)
      }
      for (const arrow of ['previous', 'next', 'previous-year', 'next-year']) {
        const el = q(c, `.days .mk-date-picker-${arrow}`)
        expect(contrastRatio(cs(el).color, effectiveBackground(el)), arrow).toBeGreaterThanOrEqual(NON_TEXT)
      }
      expect(textContrast(q(c, '.days .mk-date-picker-day[data-date="2026-12-16"]')), 'día').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.days .mk-date-picker-day[data-date="2026-12-15"]')), 'elegido').toBeGreaterThanOrEqual(TEXT)
      await userEvent.click(q(c, '.months .mk-date-picker-menu-button[data-part="month"]'))
      await userEvent.click(q(c, '.years .mk-date-picker-menu-button[data-part="year"]'))
      // Sin foco ni puntero encima: solo la capa del elegido.
      ;(document.activeElement as HTMLElement).blur()
      for (const view of ['months', 'years']) {
        expect(textContrast(q(c, `.${view} .mk-date-picker-list-item:not([aria-selected="true"]) .mk-date-picker-list-item-text`)), `${view} ítem`).toBeGreaterThanOrEqual(TEXT)
        const selected = q(c, `.${view} .mk-date-picker-list-item[aria-selected="true"]`)
        const layer = q(selected, ':scope > .mk-state-layer')
        const [r, g, b] = parseColor(cs(layer).backgroundColor)
        const base = effectiveBackground(selected)
        const a = Number(cs(layer).opacity)
        expect(a, `${view} capa`).toBeCloseTo(0.08, 2)
        const over: RGBA = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a), 1]
        expect(contrastRatio(cs(q(selected, '.mk-date-picker-list-item-text')).color, over), `${view} elegido`).toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(selected, '.mk-date-picker-list-item-leading')).color, over), `${view} check`).toBeGreaterThanOrEqual(NON_TEXT)
        expect(textContrast(q(c, `.${view} .mk-date-picker-menu-button[aria-expanded="true"] .mk-date-picker-menu-text`)), `${view} menu activo`).toBeGreaterThanOrEqual(TEXT)
      }
    })

    // DateInputCalendar (ADR-0058, entrega B): la capa es la tarjeta (Surface Container High) y el calendario docked
    // no pone la suya; el texto de los menu buttons, los días, el elegido y Cancel y OK (Primary) a 4,5:1, las flechas a
    // 3:1, medidos sobre el fondo de la capa.
    test('DateInputCalendar abierto: menu buttons, días, flechas y acciones sobre la capa', async () => {
      await page.viewport(1280, 900)
      await expect.poll(() => window.innerWidth).toBe(1280)
      try {
        const c = await render(
          <Themed scheme={scheme}>
            <DateInput locale="en-US" today="2026-12-02" defaultValue="2026-12-15">
              <DateInputLabel>Fecha</DateInputLabel>
              <DateInputCalendar defaultOpen />
            </DateInput>
          </Themed>,
        )
        await expect.poll(() => document.querySelector('.mk-date-input-calendar')?.matches(':popover-open')).toBe(true)
        ;(document.activeElement as HTMLElement).blur()
        const l = q(c, '.mk-date-input-calendar')
        for (const part of ['month', 'year']) {
          expect(textContrast(q(l, `.mk-date-picker-menu-button[data-part="${part}"] .mk-date-picker-menu-text`)), `menu ${part}`).toBeGreaterThanOrEqual(TEXT)
        }
        for (const arrow of ['previous', 'next', 'previous-year', 'next-year']) {
          const el = q(l, `.mk-date-picker-${arrow}`)
          expect(contrastRatio(cs(el).color, effectiveBackground(el)), arrow).toBeGreaterThanOrEqual(NON_TEXT)
        }
        expect(textContrast(q(l, '.mk-date-picker-day[data-date="2026-12-16"]')), 'día').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(l, '.mk-date-picker-day[data-date="2026-12-15"]')), 'elegido').toBeGreaterThanOrEqual(TEXT)
        for (const b of l.querySelectorAll<HTMLElement>('.mk-date-input-calendar-actions .mk-button')) {
          expect(textContrast(b), b.textContent ?? '').toBeGreaterThanOrEqual(TEXT)
        }
      } finally {
        await page.viewport(414, 896)
        await expect.poll(() => window.innerWidth).toBe(414)
      }
    })

    // Error del navegador en el campo (ADR-0054): después de un envío fallido, la línea de ayuda propia (sin parte de
    // ayuda) y la etiqueta en error a 4,5:1, en el TextField filled y outlined, el Select, el TimeInput, el TimeScroll y el
    // DatePicker.
    test('error del navegador: la línea de ayuda y la etiqueta en error de TextField, Select, TimeInput, TimeScroll y DatePicker', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <form onSubmit={(e) => e.preventDefault()}>
            <TextField className="tf-filled">
              <TextFieldLabel>Nombre</TextFieldLabel>
              <TextFieldInput required />
            </TextField>
            <TextField className="tf-outlined" variant="outlined">
              <TextFieldLabel>Correo</TextFieldLabel>
              <TextFieldInput type="email" required />
            </TextField>
            <Select className="sel" required>
              <SelectLabel>Sala</SelectLabel>
              <SelectContent>
                <SelectOption value="a">A</SelectOption>
              </SelectContent>
            </Select>
            <TimeInput className="time" aria-label="Hora" hourCycle={24} required />
            <TimeScroll className="scroll" aria-label="Alarma" hourCycle={24} required />
            <div style={{ background: 'var(--md-sys-color-surface-container-high)' }}>
              <DatePicker className="date" aria-label="Entrega" locale="en-US" today="2026-12-02" required />
            </div>
          </form>
        </Themed>,
      )
      ;(c.querySelector('form') as HTMLFormElement).requestSubmit()
      await expect.poll(() => c.querySelectorAll('[data-error]').length).toBe(6)
      for (const root of ['.tf-filled', '.tf-outlined', '.sel']) {
        expect(textContrast(q(c, `${root} .mk-text-field-supporting`)), `${root} ayuda en error`).toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(c, `${root} .mk-text-field-label`)).color, effectiveBackground(q(c, `${root} .mk-text-field-container`))), `${root} etiqueta en error`).toBeGreaterThanOrEqual(TEXT)
      }
      expect(textContrast(q(c, '.time .mk-time-input-supporting')), 'TimeInput ayuda en error').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.scroll .mk-time-scroll-supporting')), 'TimeScroll ayuda en error').toBeGreaterThanOrEqual(TEXT)
      // El DatePicker sobre la superficie del diálogo (Surface Container High), donde suele ir.
      expect(textContrast(q(c, '.date .mk-date-picker-supporting')), 'DatePicker línea de error').toBeGreaterThanOrEqual(TEXT)
    })

    // DateInput sobre la superficie del diálogo: el texto escrito, la etiqueta y el mensaje de error propio a 4,5:1
    // (el resto del campo es el TextField delineado, medido arriba).
    test('DateInput: texto, etiqueta y mensaje de error propio sobre Surface Container High', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <div style={{ background: 'var(--md-sys-color-surface-container-high)', padding: 24 }}>
            <DateInput className="ok" locale="en-US" defaultValue="2026-12-02" />
            <DateInput className="err" locale="en-US" max="2026-12-31" defaultValue="2027-01-05" />
          </div>
        </Themed>,
      )
      expect(textContrast(q(c, '.ok .mk-date-input-input')), 'texto').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.ok .mk-text-field-label')), 'etiqueta').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.err .mk-text-field-supporting')), 'error').toBeGreaterThanOrEqual(TEXT)
    })

    // DateInputTrailing (ADR-0056): el icono del IconButton estándar y el icono suelto, a 3:1 sobre la página, en
    // reposo (on-surface-variant) y en error (error), con el error propio y el de la app.
    test('DateInputTrailing: IconButton e icono en reposo y en error', async () => {
      const trailing = (
        <>
          <DateInputTrailing><IconButton label="Calendario"><TodayIcon /></IconButton></DateInputTrailing>
          <DateInputTrailing className="icon"><TodayIcon /></DateInputTrailing>
        </>
      )
      const c = await render(
        <Themed scheme={scheme}>
          <DateInput className="ok" locale="en-US">{trailing}</DateInput>
          <DateInput className="own" locale="en-US" max="2026-12-31" defaultValue="2027-01-05">{trailing}</DateInput>
          <DateInput className="app" locale="en-US" error>{trailing}</DateInput>
        </Themed>,
      )
      for (const root of ['.ok', '.own', '.app']) {
        for (const part of ['.mk-icon-button svg', '.icon svg']) {
          const el = q(c, `${root} ${part}`)
          expect(contrastRatio(cs(el).fill, effectiveBackground(el)), `${root} ${part}`).toBeGreaterThanOrEqual(NON_TEXT)
        }
      }
    })

    // List: el texto (overline, principal, apoyo y final) a 4,5:1, y los iconos de inicio y final,
    // el del acordeón y la casilla marcada a 3:1, en reposo (sobre la página o, en la segmentada,
    // sobre Surface) y seleccionado (Secondary Container). El anillo de foco se dibuja por dentro,
    // sobre el fondo del elemento: 3:1 sobre el de reposo y el seleccionado. No se miden los
    // bordes entre bloques de la segmentada ni los divisores: agrupan, no identifican un control
    // (lo identifica el texto, que es el nombre), y Material los quiere tenues (como el Divider).
    test('List: texto e iconos en reposo y seleccionado, casilla marcada, acordeón y anillo de foco', async () => {
      const item = (cls: string, current: boolean) => (
        <ListItem className={cls}>
          <ListItemLeading><StarIcon /></ListItemLeading>
          <ListItemOverline>Overline</ListItemOverline>
          <ListItemHeadline><ListItemAction href="#" current={current}>Principal</ListItemAction></ListItemHeadline>
          <ListItemSupporting>Apoyo</ListItemSupporting>
          <ListItemTrailing>3<ChevronRightIcon /></ListItemTrailing>
        </ListItem>
      )
      const c = await render(
        <Themed scheme={scheme}>
          <List className="std">{item('rest', false)}{item('sel', true)}</List>
          <div style={{ background: 'var(--md-sys-color-surface-container)', padding: 8 }}>
            <List variant="segmented" className="seg">
              {item('rest', false)}
              <ListItem className="cb"><Checkbox defaultChecked><ListItemHeadline>Casilla</ListItemHeadline></Checkbox></ListItem>
              <ListItem className="rb"><RadioButton name="contraste-list" defaultChecked><ListItemHeadline>Radio</ListItemHeadline></RadioButton></ListItem>
              <ListItem className="acc">
                <ListItemDetails><ListItemSummary><ListItemHeadline>Acordeón</ListItemHeadline></ListItemSummary><p>x</p></ListItemDetails>
              </ListItem>
              <ListItem className="acc-open">
                <ListItemDetails open><ListItemSummary><ListItemHeadline>Abierto</ListItemHeadline></ListItemSummary><p>Contenido</p></ListItemDetails>
              </ListItem>
            </List>
          </div>
        </Themed>,
      )
      for (const li of ['.std .rest', '.std .sel', '.seg .rest']) {
        for (const part of ['overline', 'headline', 'supporting', 'trailing']) {
          expect(textContrast(q(c, `${li} .mk-list-item-${part}`)), `${li} ${part}`).toBeGreaterThanOrEqual(TEXT)
        }
        for (const icon of ['.mk-list-item-leading', '.mk-list-item-trailing']) {
          const el = q(c, `${li} ${icon}`)
          expect(contrastRatio(cs(el).color, effectiveBackground(el)), `${li} icono ${icon}`).toBeGreaterThanOrEqual(NON_TEXT)
        }
        const ring = q(c, `${li} a > .mk-focus-ring`)
        expect(contrastRatio(cs(ring).outlineColor, effectiveBackground(q(c, li))), `${li} anillo`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      expect(textContrast(q(c, '.cb .mk-list-item-headline'))).toBeGreaterThanOrEqual(TEXT)
      const box = q(c, '.cb .mk-checkbox-box')
      expect(contrastRatio(cs(box).backgroundColor, effectiveBackground(q(c, '.cb'))), 'casilla marcada').toBeGreaterThanOrEqual(NON_TEXT)
      const dot = q(c, '.rb .mk-radio-button-dot')
      expect(contrastRatio(cs(dot).backgroundColor, effectiveBackground(q(c, '.rb'))), 'radio marcado').toBeGreaterThanOrEqual(NON_TEXT)
      for (const acc of ['.acc', '.acc-open']) {
        expect(textContrast(q(c, `${acc} .mk-list-item-headline`))).toBeGreaterThanOrEqual(TEXT)
        const exp = q(c, `${acc} .mk-list-item-expand`)
        expect(contrastRatio(cs(exp).color, effectiveBackground(exp)), `${acc} icono`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      expect(textContrast(q(c, '.acc-open p'))).toBeGreaterThanOrEqual(TEXT)
    })

    // Casilla del inicio (ListItemCheckbox, M4): la fila marcada con el texto en On Secondary
    // Container, el check (On Primary sobre Primary) a 3:1 y el anillo de la casilla, que sale por
    // fuera sobre el fondo de la fila, a 3:1 marcada y sin marcar (también en la segmentada).
    test('List con ListItemCheckbox: fila marcada, check y anillo de la casilla', async () => {
      const row = (cls: string, checked: boolean) => (
        <ListItem className={cls}>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label={`Select ${cls}`} defaultChecked={checked}>AB</ListItemCheckbox>
          </ListItemLeading>
          <ListItemOverline>Ali</ListItemOverline>
          <ListItemHeadline><ListItemAction href="#">Asunto</ListItemAction></ListItemHeadline>
          <ListItemSupporting>Vista previa</ListItemSupporting>
        </ListItem>
      )
      const c = await render(
        <Themed scheme={scheme}>
          <List className="std">{row('off', false)}{row('on', true)}</List>
          <div style={{ background: 'var(--md-sys-color-surface-container)', padding: 8 }}>
            <List variant="segmented" className="seg">{row('off', false)}{row('on', true)}</List>
          </div>
        </Themed>,
      )
      for (const li of ['.std .off', '.std .on', '.seg .off', '.seg .on']) {
        for (const part of ['overline', 'headline', 'supporting']) {
          expect(textContrast(q(c, `${li} .mk-list-item-${part}`)), `${li} ${part}`).toBeGreaterThanOrEqual(TEXT)
        }
        const ring = q(c, `${li} .mk-list-item-checkbox > .mk-focus-ring`)
        expect(contrastRatio(cs(ring).outlineColor, effectiveBackground(q(c, li))), `${li} anillo`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      for (const li of ['.std .on', '.seg .on']) {
        const check = q(c, `${li} .mk-list-item-checkbox-check`)
        expect(contrastRatio(cs(check).color, effectiveBackground(check)), `${li} check`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      for (const li of ['.std .off', '.seg .off']) {
        expect(textContrast(q(c, `${li} .mk-list-item-checkbox-content`)), `${li} iniciales`).toBeGreaterThanOrEqual(TEXT)
      }
    })

    // M31 (hallado por mk-mail): con dos paneles, el correo abierto (current) y los elegidos con la
    // casilla del inicio se veían igual (los dos Secondary Container). Ahora el elegido es Primary
    // Container (Reply: `isSelected`) y el actual sigue en Secondary Container; una fila que es las dos
    // cosas se ve elegida (Reply). Criterio (WCAG 1.4.11, 3:1 a lo necesario para identificar un
    // estado): los contenedores X-container comparten tono y dan 1,0:1 entre sí en las 24
    // combinaciones (y Secondary Container contra la superficie, 1,2–2,0:1 en el estándar), así que
    // ningún par de roles de contenedor llega a 3:1 en todas. Lo que identifica al elegido es el check
    // (On Primary sobre Primary, a 3:1), que solo tienen las filas elegidas; el color del contenedor es
    // una pista más (otro rol que el actual). Se mide: el check a 3:1 en el elegido y en el que es las dos
    // cosas, ausente en el resto y el actual, el rol de cada contenedor, texto a
    // 4,5:1 y anillo a 3:1 en las cuatro filas, y la casilla común del inicio marcada a 3:1.
    test('List: elegido (casilla del inicio), actual y los dos se distinguen (M31)', async () => {
      const row = (cls: string, checked: boolean, current: boolean) => (
        <ListItem className={cls}>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label={`Select ${cls}`} defaultChecked={checked}>AB</ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#" current={current}>Asunto</ListItemAction></ListItemHeadline>
          <ListItemSupporting>Vista previa</ListItemSupporting>
        </ListItem>
      )
      const c = await render(
        <Themed scheme={scheme}>
          <List>
            {row('rest', false, false)}
            {row('current', false, true)}
            {row('checked', true, false)}
            {row('both', true, true)}
            <ListItem className="plain">
              <ListItemLeading><Checkbox aria-label="Select plain" defaultChecked /></ListItemLeading>
              <ListItemHeadline><ListItemAction href="#">Informe</ListItemAction></ListItemHeadline>
            </ListItem>
          </List>
          <div className="role-pc" style={{ background: 'var(--md-sys-color-primary-container)' }} />
          <div className="role-sc" style={{ background: 'var(--md-sys-color-secondary-container)' }} />
        </Themed>,
      )
      const bg = (sel: string) => cs(q(c, sel)).backgroundColor
      // Los roles de cada estado. Que los dos colores difieran depende de la paleta: en la naranja clara
      // estándar Primary Container y Secondary Container son el mismo color (#ffdbc8), por eso el
      // criterio es el check y no el contenedor.
      expect(bg('.checked'), 'elegido: Primary Container').toBe(bg('.role-pc'))
      expect(bg('.current'), 'actual: Secondary Container').toBe(bg('.role-sc'))
      expect(bg('.both'), 'las dos cosas se ve elegida').toBe(bg('.checked'))
      for (const li of ['.rest', '.current', '.checked', '.both']) {
        for (const part of ['headline', 'supporting']) {
          expect(textContrast(q(c, `${li} .mk-list-item-${part}`)), `${li} ${part}`).toBeGreaterThanOrEqual(TEXT)
        }
        const ring = q(c, `${li} a > .mk-focus-ring`)
        expect(contrastRatio(cs(ring).outlineColor, effectiveBackground(q(c, li))), `${li} anillo`).toBeGreaterThanOrEqual(NON_TEXT)
        const boxRing = q(c, `${li} .mk-list-item-checkbox > .mk-focus-ring`)
        expect(contrastRatio(cs(boxRing).outlineColor, effectiveBackground(q(c, li))), `${li} anillo de la casilla`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      for (const li of ['.checked', '.both']) {
        const check = q(c, `${li} .mk-list-item-checkbox-check`)
        expect(cs(check).opacity, `${li} check visible`).toBe('1')
        expect(contrastRatio(cs(check).color, effectiveBackground(check)), `${li} check`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      for (const li of ['.rest', '.current']) {
        expect(cs(q(c, `${li} .mk-list-item-checkbox-check`)).opacity, `${li} sin check`).toBe('0')
      }
      expect(bg('.plain'), 'casilla común: la fila elegida').toBe(bg('.checked'))
      const box = q(c, '.plain .mk-checkbox-box')
      expect(contrastRatio(cs(box).backgroundColor, effectiveBackground(q(c, '.plain'))), 'casilla común marcada').toBeGreaterThanOrEqual(NON_TEXT)
    })

    // Arrastrado ([data-dragged], Compose ReorderListTokens): todo el contenido en On Tertiary
    // Container sobre Tertiary Container, también la casilla y el radio, marcados o no, y el anillo.
    test('List arrastrada: texto, iconos, casilla, radio y anillo sobre tertiary-container', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <List>
            <ListItem className="drag" data-dragged="">
              <ListItemLeading><StarIcon /></ListItemLeading>
              <ListItemOverline>Overline</ListItemOverline>
              <ListItemHeadline><ListItemAction href="#" current>Principal</ListItemAction></ListItemHeadline>
              <ListItemSupporting>Apoyo</ListItemSupporting>
              <ListItemTrailing>3<ChevronRightIcon /></ListItemTrailing>
            </ListItem>
            <ListItem className="cb-on" data-dragged=""><Checkbox defaultChecked><ListItemHeadline>Sí</ListItemHeadline></Checkbox></ListItem>
            <ListItem className="cb-off" data-dragged=""><Checkbox><ListItemHeadline>No</ListItemHeadline></Checkbox></ListItem>
            <ListItem className="rb" data-dragged=""><RadioButton name="contraste-drag" defaultChecked><ListItemHeadline>Radio</ListItemHeadline></RadioButton></ListItem>
          </List>
        </Themed>,
      )
      for (const part of ['overline', 'headline', 'supporting', 'trailing']) {
        expect(textContrast(q(c, `.drag .mk-list-item-${part}`)), part).toBeGreaterThanOrEqual(TEXT)
      }
      for (const icon of ['.mk-list-item-leading', '.mk-list-item-trailing']) {
        const el = q(c, `.drag ${icon}`)
        expect(contrastRatio(cs(el).color, effectiveBackground(el)), icon).toBeGreaterThanOrEqual(NON_TEXT)
      }
      const bg = effectiveBackground(q(c, '.drag'))
      expect(contrastRatio(cs(q(c, '.drag a > .mk-focus-ring')).outlineColor, bg), 'anillo').toBeGreaterThanOrEqual(NON_TEXT)
      for (const sel of ['.cb-on', '.cb-off', '.rb']) {
        expect(textContrast(q(c, `${sel} .mk-list-item-headline`)), sel).toBeGreaterThanOrEqual(TEXT)
      }
      const on = q(c, '.cb-on .mk-checkbox-box')
      expect(contrastRatio(cs(on).backgroundColor, effectiveBackground(q(c, '.cb-on'))), 'casilla marcada').toBeGreaterThanOrEqual(NON_TEXT)
      // Sin marcar, el borde es una sombra interior de 2 px: su color es el del borde.
      const off = q(c, '.cb-off .mk-checkbox-box')
      const outline = cs(off).boxShadow.match(/rgba?\([^)]*\)|color\([^)]*\)/)?.[0] ?? ''
      expect(contrastRatio(outline, effectiveBackground(q(c, '.cb-off'))), 'casilla sin marcar').toBeGreaterThanOrEqual(NON_TEXT)
      const dot = q(c, '.rb .mk-radio-button-dot')
      expect(contrastRatio(cs(dot).backgroundColor, effectiveBackground(q(c, '.rb'))), 'radio marcado').toBeGreaterThanOrEqual(NON_TEXT)
    })

    // La barra del asa es lo que identifica el control (WCAG 1.4.11): 3:1 sobre el sheet.
    test('PaneScaffold (900 px): texto y barra de la lista sobre surface, del detalle (también sus pestañas) sobre su superficie; bottom sheet standard', async () => {
      await page.viewport(900, 800)
      await expect.poll(() => window.innerWidth).toBe(900)
      try {
        const c = await render(
          <Themed scheme={scheme}>
            <PaneScaffold pane="list" style={{ height: 500 }}>
              <Pane name="list">
                <TopAppBar><TopAppBarTitle level={2}>Lista</TopAppBarTitle></TopAppBar>
                <p className="lt">Texto de la lista</p>
              </Pane>
              <Pane name="detail">
                <TopAppBar><TopAppBarTitle level={2}>Detalle</TopAppBarTitle></TopAppBar>
                <Tabs defaultValue="a">
                  <TabList aria-label="Secciones"><Tab value="a" className="dta">Elegida</Tab><Tab value="b" className="dtb">Otra</Tab></TabList>
                </Tabs>
                <p className="dt">Texto del detalle</p>
              </Pane>
              <BottomSheet modal={false}>
                <BottomSheetHandle />
                <BottomSheetTitle>Título</BottomSheetTitle>
                <BottomSheetContent><p>Texto del sheet</p></BottomSheetContent>
              </BottomSheet>
            </PaneScaffold>
          </Themed>,
        )
        for (const sel of ['.lt', '.dt', '[data-pane="list"] .mk-top-app-bar-title', '[data-pane="detail"] .mk-top-app-bar-title', '.dta .mk-tab-label', '.dtb .mk-tab-label']) {
          expect(textContrast(q(c, sel)), sel).toBeGreaterThanOrEqual(TEXT)
        }
        expect(textContrast(q(c, '.mk-bottom-sheet-standard .mk-bottom-sheet-title'))).toBeGreaterThanOrEqual(TEXT)
        const bar = getComputedStyle(q(c, '.mk-bottom-sheet-standard .mk-bottom-sheet-handle'), '::after').backgroundColor
        expect(contrastRatio(bar, effectiveBackground(q(c, '.mk-bottom-sheet-standard')))).toBeGreaterThanOrEqual(NON_TEXT)
      } finally {
        await page.viewport(414, 896)
        await expect.poll(() => window.innerWidth).toBe(414)
      }
    })

    test('BottomSheet: título y texto sobre el contenedor, y la barra del asa', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <BottomSheet open>
            <BottomSheetHandle />
            <BottomSheetTitle>Título</BottomSheetTitle>
            <BottomSheetContent><p>Texto del sheet</p></BottomSheetContent>
          </BottomSheet>
        </Themed>,
      )
      expect(textContrast(q(c, '.mk-bottom-sheet-title'))).toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.mk-bottom-sheet-content p'))).toBeGreaterThanOrEqual(TEXT)
      const bar = getComputedStyle(q(c, '.mk-bottom-sheet-handle'), '::after').backgroundColor
      expect(contrastRatio(bar, effectiveBackground(q(c, '.mk-bottom-sheet')))).toBeGreaterThanOrEqual(NON_TEXT)
    })

    for (const modal of [true, false]) {
      test(`SideSheet ${modal ? 'modal' : 'standard'}: título, texto y el icono de cerrar sobre el contenedor`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <SideSheet {...(modal ? { open: true } : { modal: false })}>
              <SideSheetHeader>
                <SideSheetTitle>Título</SideSheetTitle>
                <SideSheetClose />
              </SideSheetHeader>
              <SideSheetContent><p>Texto del sheet</p></SideSheetContent>
              <SideSheetActions><Button size="sm" variant="outlined">Cancelar</Button></SideSheetActions>
            </SideSheet>
          </Themed>,
        )
        expect(textContrast(q(c, '.mk-side-sheet-title'))).toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(c, '.mk-side-sheet-content p'))).toBeGreaterThanOrEqual(TEXT)
        const close = q(c, '.mk-side-sheet-close')
        expect(contrastRatio(cs(close).color, effectiveBackground(close))).toBeGreaterThanOrEqual(NON_TEXT)
        expect(textContrast(q(c, '.mk-side-sheet-actions .mk-button'))).toBeGreaterThanOrEqual(TEXT)
      })
    }

    test('Dialog: título y texto sobre el contenedor', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Dialog open>
            <DialogHeadline>Título</DialogHeadline>
            <DialogContent>Texto del diálogo</DialogContent>
          </Dialog>
        </Themed>,
      )
      expect(textContrast(q(c, '.mk-dialog-headline'))).toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.mk-dialog-content'))).toBeGreaterThanOrEqual(TEXT)
    })

    // Pantalla completa: la cabecera en reposo (surface) y con contenido debajo (surface-container).
    test('Dialog a pantalla completa: cerrar, título y acción sobre la cabecera, plana y desplazada', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Dialog open view="full-screen">
            <DialogHeader>
              <DialogClose />
              <DialogHeadline>Título</DialogHeadline>
              <Button variant="text">Guardar</Button>
            </DialogHeader>
            <DialogContent>
              {Array.from({ length: 60 }, (_, i) => <p key={i}>Línea {i + 1}</p>)}
            </DialogContent>
          </Dialog>
        </Themed>,
      )
      const check = () => {
        expect(textContrast(q(c, '.mk-dialog-headline'))).toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(c, '.mk-dialog-header .mk-button'))).toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(c, '.mk-dialog-content p'))).toBeGreaterThanOrEqual(TEXT)
        const close = q(c, '.mk-dialog-close svg')
        expect(contrastRatio(cs(close).color, effectiveBackground(close))).toBeGreaterThanOrEqual(NON_TEXT)
      }
      check()
      const header = q(c, '.mk-dialog-header')
      const flat = cs(header).backgroundColor
      q(c, '.mk-dialog-content').scrollTop = 300
      await expect.poll(() => cs(header).backgroundColor).not.toBe(flat)
      check()
    })

    test('Avatar: iniciales e icono de persona', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Avatar className="initials">AR</Avatar>
          <Avatar className="person" />
        </Themed>,
      )
      const initials = q(c, '.initials')
      expect(contrastRatio(cs(q(initials, '.mk-avatar-content')).color, effectiveBackground(initials))).toBeGreaterThanOrEqual(TEXT)
      const person = q(c, '.person')
      expect(contrastRatio(cs(q(person, 'svg')).fill, effectiveBackground(person))).toBeGreaterThanOrEqual(NON_TEXT)
    })

    for (const layout of ['vertical', 'horizontal'] as const) {
      test(`NavigationBar ${layout}: iconos y etiquetas, activo e inactivo, e insignias`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <NavigationBar layout={layout} style={{ width: 400 }}>
              <NavigationBarItem href="#" className="off">
                <NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon>
                <NavigationBarItemLabel>Inicio</NavigationBarItemLabel>
                <Badge label="Novedades" />
              </NavigationBarItem>
              <NavigationBarItem href="#" current className="on">
                <NavigationBarItemIcon><StarIcon filled /></NavigationBarItemIcon>
                <NavigationBarItemLabel>Favoritos</NavigationBarItemLabel>
                <Badge label="3 nuevos">3</Badge>
              </NavigationBarItem>
            </NavigationBar>
          </Themed>,
        )
        const bar = effectiveBackground(q(c, 'nav'))
        for (const sel of ['.off', '.on']) {
          const item = q(c, sel)
          const indicator = q(item, ':scope > .mk-navigation-bar-item-indicator')
          const label = q(item, '.mk-navigation-bar-item-label')
          // El indicador inactivo mide 0 de ancho (conserva el color para encogerse al
          // desactivarse): ahí el fondo del icono es la barra. La etiqueta queda sobre el
          // indicador solo en la horizontal.
          const iconBg = sel === '.on' ? effectiveBackground(indicator) : bar
          expect(contrastRatio(cs(q(item, 'svg')).fill, iconBg), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
          const labelBg = layout === 'horizontal' ? iconBg : bar
          expect(contrastRatio(cs(label).color, labelBg), `${sel} etiqueta`).toBeGreaterThanOrEqual(TEXT)
        }
        // El indicador activo identifica el estado (1.4.11), pero el activo también se marca con
        // el color del icono y la etiqueta; no se le exige 3:1 contra la barra, igual que a los
        // contenedores tonales de los botones.
        expect(contrastRatio(cs(q(c, '.off .mk-badge')).backgroundColor, bar), 'insignia pequeña').toBeGreaterThanOrEqual(NON_TEXT)
        const large = q(c, '.on .mk-badge')
        expect(contrastRatio(cs(large).color, effectiveBackground(large)), 'número de la insignia').toBeGreaterThanOrEqual(TEXT)
      })
    }

    // Tabs: etiquetas a 4,5:1 e iconos a 3:1 sobre la barra, elegida y sin elegir (con el puntero o
    // el foco pasan a On Surface, el contenido de más contraste sobre Surface); el indicador a 3:1 (es lo que marca la elegida en la secondary, donde
    // la etiqueta solo pasa de On Surface Variant a On Surface) y el anillo de foco a 3:1.
    for (const variant of ['primary', 'secondary'] as const) {
      test(`Tabs ${variant}: etiquetas, iconos, indicador y anillo de foco`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <Tabs defaultValue="a">
              <TabList variant={variant} style={{ width: 400 }}>
                <Tab value="a" className="on"><HomeIcon />Inicio</Tab>
                <Tab value="b" className="off"><StarIcon />Favoritos</Tab>
              </TabList>
            </Tabs>
          </Themed>,
        )
        const bar = effectiveBackground(q(c, '[role="tablist"]'))
        for (const sel of ['.on', '.off']) {
          expect(contrastRatio(cs(q(c, `${sel} .mk-tab-label`)).color, bar), `${sel} etiqueta`).toBeGreaterThanOrEqual(TEXT)
          expect(contrastRatio(cs(q(c, `${sel} .mk-tab-icon`)).color, bar), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
          expect(contrastRatio(cs(q(c, `${sel} .mk-focus-ring`)).outlineColor, bar), `${sel} anillo`).toBeGreaterThanOrEqual(NON_TEXT)
        }
        expect(contrastRatio(cs(q(c, '.on .mk-tab-indicator')).backgroundColor, bar), 'indicador').toBeGreaterThanOrEqual(NON_TEXT)
      })
    }

    // Search: texto escrito y de ayuda a 4,5:1 e iconos a 3:1 sobre la barra (suelta, Surface
    // Container High; en el TopAppBar, Surface Container y Surface Container Highest al desplazar);
    // en la lista, el texto de las sugerencias, el nombre del grupo y el vacío a 4,5:1, la activa
    // con su capa de foco (10 %) compuesta sobre el fondo, y su anillo a 3:1.
    test('Search: barra (suelta y en el TopAppBar), sugerencias, activa, grupo y vacío', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Search className="empty">
            <SearchBar label="Buscar" placeholder="Buscar frutas">
              <SearchBarLeading><StarIcon /></SearchBarLeading>
              <SearchBarTrailing><IconButton label="Voz"><HomeIcon /></IconButton></SearchBarTrailing>
            </SearchBar>
          </Search>
          <Search className="docked" view="docked" defaultValue="ma">
            <SearchBar label="Buscar" />
            <SearchView>
              <SearchSuggestionGroup>
                <SearchSuggestionGroupLabel>Recientes</SearchSuggestionGroupLabel>
                <SearchSuggestion value="mandarina" className="first">
                  <ListItemLeading><StarIcon /></ListItemLeading>
                  <ListItemHeadline>Mandarina</ListItemHeadline>
                  <ListItemSupporting>Cítrico</ListItemSupporting>
                </SearchSuggestion>
                <SearchSuggestion value="mango" className="second" />
              </SearchSuggestionGroup>
            </SearchView>
          </Search>
          <Search className="none" view="docked" defaultValue="zz">
            <SearchBar label="Sin resultados" />
            <SearchView />
          </Search>
          <div className="scroller" style={{ height: 200, overflow: 'auto' }}>
            <TopAppBar>
              <Search className="in-bar">
                <SearchBar label="Buscar en la barra" placeholder="Buscar" />
              </Search>
            </TopAppBar>
            <div style={{ height: 1000 }} />
          </div>
        </Themed>,
      )
      const barChecks = (sel: string) => {
        const input = q(c, `${sel} .mk-search-input`)
        const bg = effectiveBackground(input)
        expect(contrastRatio(cs(input).color, bg), `${sel} texto`).toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(getComputedStyle(input, '::placeholder').color, bg), `${sel} ayuda`).toBeGreaterThanOrEqual(TEXT)
      }
      barChecks('.empty')
      for (const part of ['.mk-search-bar-leading svg', '.mk-search-bar-trailing svg']) {
        const el = q(c, `.empty ${part}`)
        expect(contrastRatio(cs(el).fill, effectiveBackground(el)), `icono ${part}`).toBeGreaterThanOrEqual(NON_TEXT)
      }
      expect(contrastRatio(cs(q(c, '.docked .mk-search-bar-clear svg')).fill, effectiveBackground(q(c, '.docked .mk-search-bar'))), 'borrar').toBeGreaterThanOrEqual(NON_TEXT)
      barChecks('.in-bar')
      q(c, '.scroller').scrollTop = 500
      const highest = document.createElement('span')
      highest.style.color = 'var(--md-sys-color-surface-container-highest)'
      q(c, 'main').append(highest)
      await expect.poll(() => cs(q(c, '.in-bar .mk-search-bar')).backgroundColor).toBe(cs(highest).color)
      barChecks('.in-bar')

      await userEvent.click(q(c, '.docked .mk-search-input'))
      await userEvent.keyboard('{ArrowDown}')
      const first = q(c, '.docked .first')
      expect(first.hasAttribute('data-active')).toBe(true)
      const layer = q(first, '.mk-state-layer')
      const [r, g, b] = parseColor(cs(layer).backgroundColor)
      const base = effectiveBackground(first)
      const a = Number(cs(layer).opacity)
      const active: RGBA = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a), 1]
      for (const part of ['headline', 'supporting']) {
        expect(contrastRatio(cs(q(first, `.mk-list-item-${part}`)).color, active), `activa ${part}`).toBeGreaterThanOrEqual(TEXT)
      }
      expect(contrastRatio(cs(q(first, '.mk-list-item-leading')).color, active), 'activa icono').toBeGreaterThanOrEqual(NON_TEXT)
      expect(contrastRatio(cs(q(first, '.mk-focus-ring')).outlineColor, active), 'activa anillo').toBeGreaterThanOrEqual(NON_TEXT)
      expect(textContrast(q(c, '.docked .second .mk-list-item-headline')), 'en reposo').toBeGreaterThanOrEqual(TEXT)
      expect(textContrast(q(c, '.docked .mk-search-suggestion-group-label')), 'grupo').toBeGreaterThanOrEqual(TEXT)
      // Cerrar la lista abierta, que tapa al campo siguiente.
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => q(c, '.docked .mk-search-results').matches(':popover-open')).toBe(false)
      await userEvent.click(q(c, '.none .mk-search-input'))
      expect(textContrast(q(c, '.none .mk-search-empty')), 'vacío').toBeGreaterThanOrEqual(TEXT)
    })

    // TopAppBar: título y subtítulo a 4,5:1 e iconos de inicio y acciones a 3:1, plana (Surface) y con
    // contenido debajo (Surface Container, la barra fija desplazada). Las copias de la barra
    // colapsada usan los mismos colores sobre la misma barra.
    test('TopAppBar: título, subtítulo e iconos, plana y desplazada', async () => {
      const bar = (cls: string, behavior: 'none' | 'pinned') => (
        <TopAppBar className={cls} scrollBehavior={behavior}>
          <TopAppBarLeading><IconButton label="Volver"><HomeIcon /></IconButton></TopAppBarLeading>
          <TopAppBarTitle>Bandeja</TopAppBarTitle>
          <TopAppBarSubtitle>3 sin leer</TopAppBarSubtitle>
          <TopAppBarActions><IconButton label="Favorito"><StarIcon /></IconButton></TopAppBarActions>
        </TopAppBar>
      )
      const c = await render(
        <Themed scheme={scheme}>
          {bar('flat', 'none')}
          <div className="scroller" style={{ height: 200, overflow: 'auto' }}>
            {bar('scrolled', 'pinned')}
            <div style={{ height: 1000 }} />
          </div>
        </Themed>,
      )
      const probe = document.createElement('span')
      probe.style.color = 'var(--md-sys-color-surface-container)'
      q(c, 'main').append(probe)
      const container = cs(probe).color
      q(c, '.scroller').scrollTop = 500
      await expect.poll(() => cs(q(c, '.scrolled')).backgroundColor).toBe(container)
      for (const sel of ['.flat', '.scrolled']) {
        const bg = effectiveBackground(q(c, sel))
        expect(contrastRatio(cs(q(c, `${sel} .mk-top-app-bar-title`)).color, bg), `${sel} título`).toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(c, `${sel} .mk-top-app-bar-subtitle`)).color, bg), `${sel} subtítulo`).toBeGreaterThanOrEqual(TEXT)
        for (const part of ['leading', 'actions']) {
          expect(contrastRatio(cs(q(c, `${sel} .mk-top-app-bar-${part} svg`)).fill, bg), `${sel} ${part}`).toBeGreaterThanOrEqual(NON_TEXT)
        }
      }
    })

    // ButtonGroup connected: etiqueta a 4,5:1 sobre Secondary Container (sin elegir) y Secondary
    // (elegido); el deshabilitado está exento.
    test('ButtonGroup connected: segmentos elegidos y no', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <ButtonGroup variant="connected" label="Vista" selectionMode="single" defaultValue="b">
            <ButtonGroupItem className="off" value="a">Día</ButtonGroupItem>
            <ButtonGroupItem className="on" value="b">Semana</ButtonGroupItem>
          </ButtonGroup>
        </Themed>,
      )
      for (const sel of ['.off', '.on']) {
        expect(textContrast(q(c, sel)), sel).toBeGreaterThanOrEqual(TEXT)
      }
    })

    // M21 (hallado por mk-mail): el elegido se distingue de los demás por el color del contenedor, a
    // 3:1 como mínimo entre los dos (WCAG 1.4.11 pide 3:1 a la información visual necesaria para
    // identificar un estado; el cambio de forma del elegido es chico en los segmentos de los extremos
    // y no alcanza solo). Con los roles del kit (Secondary contra Secondary Container), el contraste
    // medio y el alto daban de 1,4 a 2,5:1. También el toggle Tonal suelto y el ButtonGroupIconItem.
    test('ButtonGroup connected y toggle Tonal: el elegido se distingue del resto (3:1 entre contenedores)', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <ButtonGroup variant="connected" label="Vista" selectionMode="single" defaultValue="b">
            <ButtonGroupItem className="off" value="a">Día</ButtonGroupItem>
            <ButtonGroupItem className="on" value="b">Semana</ButtonGroupItem>
          </ButtonGroup>
          <ButtonGroup variant="connected" label="Marcas" selectionMode="multiple" defaultValue={['y']}>
            <ButtonGroupIconItem className="icon-off" value="x" label="Editar"><EditIcon /></ButtonGroupIconItem>
            <ButtonGroupIconItem className="icon-on" value="y" label="Favorito"><StarIcon filled /></ButtonGroupIconItem>
          </ButtonGroup>
          <Button className="solo-off" variant="tonal" selected={false}>No</Button>
          <Button className="solo-on" variant="tonal" selected>Sí</Button>
        </Themed>,
      )
      for (const [off, on] of [['.off', '.on'], ['.icon-off', '.icon-on'], ['.solo-off', '.solo-on']] as const) {
        const ratio = contrastRatio(cs(q(c, on)).backgroundColor, parseColor(cs(q(c, off)).backgroundColor))
        expect(ratio, `${on} contra ${off}`).toBeGreaterThanOrEqual(NON_TEXT)
        if (!off.startsWith('.icon')) {
          for (const sel of [off, on]) expect(textContrast(q(c, sel)), sel).toBeGreaterThanOrEqual(TEXT)
        }
      }
      for (const sel of ['.icon-off', '.icon-on']) {
        const el = q(c, sel)
        expect(contrastRatio(cs(q(el, 'svg')).fill, effectiveBackground(el)), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    // SplitButton: etiqueta de la acción a 4,5:1 y flecha del menú a 3:1 sobre su fondo (el del
    // botón, o la superficie en el outlined), en los cuatro estilos. El deshabilitado está exento.
    test('SplitButton: acción y flecha en los cuatro estilos', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          {(['filled', 'tonal', 'elevated', 'outlined'] as const).map((variant) => (
            <SplitButton key={variant} variant={variant} className={variant}>
              <SplitButtonAction>Enviar</SplitButtonAction>
              <Menu>
                <SplitButtonTrigger />
                <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
              </Menu>
            </SplitButton>
          ))}
        </Themed>,
      )
      for (const variant of ['filled', 'tonal', 'elevated', 'outlined']) {
        expect(textContrast(q(c, `.${variant} .mk-split-button-action`)), `${variant} acción`).toBeGreaterThanOrEqual(TEXT)
        const icon = q(c, `.${variant} .mk-split-button-trigger svg`)
        expect(contrastRatio(cs(icon).fill, effectiveBackground(icon)), `${variant} flecha`).toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    // FabMenu: etiqueta a 4,5:1 e icono a 3:1 de cada elemento sobre X-container, y los iconos del FAB
    // a 3:1, cerrado sobre X-container y abierto (el de cerrar) sobre X, en los tres colores. El
    // elemento deshabilitado está exento.
    test('FabMenu: elementos y FAB cerrado y abierto en los tres colores', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          {(['primary', 'secondary', 'tertiary'] as const).map((variant) => (
            <div key={variant} className={variant} style={{ display: 'flex', gap: 8, paddingBlockStart: 140 }}>
              <FabMenu color={`${variant}-container`}>
                <FabMenuTrigger className="closed"><StarIcon /></FabMenuTrigger>
                <FabMenuContent><FabMenuItem>Nada</FabMenuItem></FabMenuContent>
              </FabMenu>
              <FabMenu color={`${variant}-container`} open>
                <FabMenuTrigger className="open"><StarIcon /></FabMenuTrigger>
                <FabMenuContent><FabMenuItem className="item"><StarIcon />Nota</FabMenuItem></FabMenuContent>
              </FabMenu>
            </div>
          ))}
        </Themed>,
      )
      for (const variant of ['primary', 'secondary', 'tertiary']) {
        const item = q(c, `.${variant} .item`)
        expect(textContrast(item), `${variant} etiqueta`).toBeGreaterThanOrEqual(TEXT)
        const itemIcon = q(item, 'svg')
        expect(contrastRatio(cs(itemIcon).fill, effectiveBackground(itemIcon)), `${variant} icono`).toBeGreaterThanOrEqual(NON_TEXT)
        for (const [state, which] of [['closed', 'closed'], ['open', 'open']] as const) {
          const svg = q(c, `.${variant} .${state} .mk-fab-menu-trigger-icon[data-icon="${which}"] svg`)
          expect(contrastRatio(cs(svg).fill, effectiveBackground(svg)), `${variant} FAB ${state}`).toBeGreaterThanOrEqual(NON_TEXT)
        }
      }
    })

    // Toolbar Standard y Vibrant: iconos a 3:1 sobre la barra (sin seleccionar) y sobre su fondo
    // (seleccionados), y la etiqueta del Button toggle a 4,5:1 en los dos estados. El deshabilitado
    // está exento.
    for (const color of ['standard', 'vibrant'] as const) {
      test(`Toolbar ${color}: icon buttons y Button toggle, seleccionados y no`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <Toolbar label="Edición" color={color}>
              <IconButton className="plain" label="Editar"><EditIcon /></IconButton>
              <IconButton className="on" label="Favorito" selected><StarIcon filled /></IconButton>
              <IconButton className="off" label="Guardar" selected={false}><StarIcon /></IconButton>
              <Button className="t-on" selected>Vista</Button>
              <Button className="t-off" selected={false}>Lista</Button>
            </Toolbar>
          </Themed>,
        )
        for (const sel of ['.plain', '.on', '.off']) {
          const icon = q(c, `${sel} svg`)
          expect(contrastRatio(cs(icon).fill, effectiveBackground(icon)), `${color} ${sel}`).toBeGreaterThanOrEqual(NON_TEXT)
        }
        for (const sel of ['.t-on', '.t-off']) {
          expect(textContrast(q(c, sel)), `${color} ${sel}`).toBeGreaterThanOrEqual(TEXT)
        }
      })
    }

    for (const [expanded, variant] of [[false, 'docked'], [true, 'docked'], [true, 'floating']] as const) {
      test(`NavigationRail ${expanded ? 'expandido' : 'contraído'} ${variant}: iconos y etiquetas, activo e inactivo, e insignias`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <div style={{ height: 300, display: 'flex' }}>
              <NavigationRail expanded={expanded} variant={variant}>
                <NavigationRailItem href="#" className="off">
                  <NavigationRailItemIcon><HomeIcon /></NavigationRailItemIcon>
                  <NavigationRailItemLabel>Inicio</NavigationRailItemLabel>
                  <Badge label="Novedades" />
                </NavigationRailItem>
                <NavigationRailItem href="#" current className="on">
                  <NavigationRailItemIcon><StarIcon filled /></NavigationRailItemIcon>
                  <NavigationRailItemLabel>Favoritos</NavigationRailItemLabel>
                  <Badge label="3 nuevos">3</Badge>
                </NavigationRailItem>
              </NavigationRail>
            </div>
          </Themed>,
        )
        // Docked sin fondo: el de debajo es surface; floating expandido, surface-container.
        const rail = effectiveBackground(q(c, 'nav'))
        for (const sel of ['.off', '.on']) {
          const item = q(c, sel)
          const indicator = q(item, ':scope > .mk-navigation-rail-item-indicator')
          const label = q(item, '.mk-navigation-rail-item-label')
          // El indicador inactivo mide 0 de ancho: ahí el fondo es el rail. La etiqueta queda
          // sobre el indicador solo en el expandido.
          const iconBg = sel === '.on' ? effectiveBackground(indicator) : rail
          expect(contrastRatio(cs(q(item, 'svg')).fill, iconBg), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
          const labelBg = expanded ? iconBg : rail
          expect(contrastRatio(cs(label).color, labelBg), `${sel} etiqueta`).toBeGreaterThanOrEqual(TEXT)
        }
        expect(contrastRatio(cs(q(c, '.off .mk-badge')).backgroundColor, rail), 'insignia pequeña').toBeGreaterThanOrEqual(NON_TEXT)
        const large = q(c, '.on .mk-badge')
        expect(contrastRatio(cs(large).color, effectiveBackground(large)), 'número de la insignia').toBeGreaterThanOrEqual(TEXT)
      })
    }

    // Secciones (ítem 24d): el título (texto, 4,5:1) sobre el rail docked (surface), el floating y el
    // modal (surface-container). El divisor es decorativo (como el Divider): no identifica un control.
    for (const where of ['docked', 'floating', 'modal'] as const) {
      test(`NavigationRailSection (${where}): título de sección`, async () => {
        const section = (
          <NavigationRailSection>
            <NavigationRailSectionLabel className="title">Biblioteca</NavigationRailSectionLabel>
            <NavigationRailItem href="#"><NavigationRailItemLabel>Álbumes</NavigationRailItemLabel></NavigationRailItem>
          </NavigationRailSection>
        )
        const c = await render(
          <Themed scheme={scheme}>
            {where === 'modal' ? (
              <ModalNavigationRail open>{section}</ModalNavigationRail>
            ) : (
              <div style={{ height: 300, display: 'flex' }}>
                <NavigationRail expanded variant={where}>{section}</NavigationRail>
              </div>
            )}
          </Themed>,
        )
        const title = q(c, '.title')
        expect(contrastRatio(cs(title).color, effectiveBackground(title))).toBeGreaterThanOrEqual(TEXT)
      })
    }

    test('ModalNavigationRail: botón de cerrar, iconos y etiquetas sobre surface-container y el indicador', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <ModalNavigationRail open>
            <NavigationRailHeader><ModalNavigationRailClose /></NavigationRailHeader>
            <NavigationRailItem href="#" className="off">
              <NavigationRailItemIcon><HomeIcon /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Inicio</NavigationRailItemLabel>
            </NavigationRailItem>
            <NavigationRailItem href="#" current className="on">
              <NavigationRailItemIcon><StarIcon filled /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Favoritos</NavigationRailItemLabel>
              <Badge label="3 nuevos">3</Badge>
            </NavigationRailItem>
          </ModalNavigationRail>
        </Themed>,
      )
      const surface = effectiveBackground(q(c, '.mk-navigation-rail-modal'))
      const close = q(c, '.mk-navigation-rail-modal-close')
      expect(contrastRatio(cs(q(close, 'svg')).fill, effectiveBackground(close)), 'cerrar').toBeGreaterThanOrEqual(NON_TEXT)
      for (const sel of ['.off', '.on']) {
        const item = q(c, sel)
        const bg = sel === '.on' ? effectiveBackground(q(item, ':scope > .mk-navigation-rail-item-indicator')) : surface
        expect(contrastRatio(cs(q(item, 'svg')).fill, bg), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
        expect(contrastRatio(cs(q(item, '.mk-navigation-rail-item-label')).color, bg), `${sel} etiqueta`).toBeGreaterThanOrEqual(TEXT)
      }
    })

    // La ventana de las pruebas (414) es compact: auto es la barra; layout="rail" fuerza el rail.
    for (const layout of ['auto', 'rail'] as const) {
      test(`NavigationSuite (${layout === 'auto' ? 'barra' : 'rail'}): iconos y etiquetas, activo e inactivo`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <div style={{ height: 300, display: 'flex', alignItems: 'flex-end' }}>
              <NavigationSuite layout={layout} style={{ flex: layout === 'auto' ? '1' : undefined }}>
                <NavigationSuiteItem href="#" className="off">
                  <NavigationSuiteItemIcon><HomeIcon /></NavigationSuiteItemIcon>
                  <NavigationSuiteItemLabel>Inicio</NavigationSuiteItemLabel>
                  <Badge label="Novedades" />
                </NavigationSuiteItem>
                <NavigationSuiteItem href="#" current className="on">
                  <NavigationSuiteItemIcon><StarIcon filled /></NavigationSuiteItemIcon>
                  <NavigationSuiteItemLabel>Favoritos</NavigationSuiteItemLabel>
                </NavigationSuiteItem>
              </NavigationSuite>
            </div>
          </Themed>,
        )
        const nav = effectiveBackground(q(c, 'nav'))
        for (const sel of ['.off', '.on']) {
          const item = q(c, sel)
          const iconBg = sel === '.on' ? effectiveBackground(q(item, ':scope > .mk-navigation-bar-item-indicator')) : nav
          expect(contrastRatio(cs(q(item, 'svg')).fill, iconBg), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
          // La etiqueta va debajo del indicador, sobre el contenedor.
          expect(contrastRatio(cs(q(item, '.mk-navigation-bar-item-label')).color, nav), `${sel} etiqueta`).toBeGreaterThanOrEqual(TEXT)
        }
        expect(contrastRatio(cs(q(c, '.off .mk-badge')).backgroundColor, nav), 'insignia').toBeGreaterThanOrEqual(NON_TEXT)
      })
    }

    // La forma es un elemento no textual que identifica el estado (1.4.11): 3:1 contra su fondo,
    // la superficie sin contenedor y primary-container con él.
    test('LoadingIndicator: la forma sobre la superficie y sobre su contenedor', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <LoadingIndicator label="a" className="plain" />
          <LoadingIndicator label="b" contained className="box" />
          <LoadingIndicator label="c" value={0.5} className="det" />
          <LoadingIndicator label="d" value={0.5} contained className="det-box" />
        </Themed>,
      )
      for (const sel of ['.plain', '.box', '.det', '.det-box']) {
        const el = q(c, sel)
        expect(contrastRatio(cs(q(el, 'svg')).fill, effectiveBackground(el)), sel).toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    // Indicadores de progreso (1.4.11): el indicador comunica el valor y el punto final marca dónde
    // termina el rango, así que los dos van a 3:1 contra la superficie (la separación de 4 deja ver
    // la superficie entre el indicador y la pista: es lo que los rodea). La pista no: es el fondo
    // del recorrido, su borde lo marca el punto (Compose, WavyProgressIndicator.kt: "the stop
    // indicator is required if the track has a contrast below 3:1"), y en el circular el recorrido
    // es la vuelta entera.
    test('Indicadores de progreso: indicador y punto final sobre la superficie', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <div style={{ width: 200 }}>
            <LinearProgressIndicator label="a" value={0.5} className="lin" />
            <LinearProgressIndicator label="b" wavy className="lin-ind" />
          </div>
          <CircularProgressIndicator label="c" value={0.5} className="cir" />
          <CircularProgressIndicator label="d" wavy className="cir-ind" />
        </Themed>,
      )
      for (const sel of ['.lin', '.lin-ind']) {
        const el = q(c, sel)
        expect(contrastRatio(cs(q(el, '.mk-linear-progress-indicator-active')).stroke, effectiveBackground(el)), sel).toBeGreaterThanOrEqual(NON_TEXT)
      }
      const stop = q(c, '.lin .mk-linear-progress-indicator-stop')
      expect(contrastRatio(cs(stop).backgroundColor, effectiveBackground(q(c, '.lin'))), 'punto final').toBeGreaterThanOrEqual(NON_TEXT)
      for (const sel of ['.cir', '.cir-ind']) {
        const el = q(c, sel)
        expect(contrastRatio(cs(q(el, '.mk-circular-progress-indicator-active')).stroke, effectiveBackground(el)), sel).toBeGreaterThanOrEqual(NON_TEXT)
      }
    })

    test('Tooltip: texto del plain sobre Inverse Surface; subtítulo, texto y acciones del rich sobre Surface Container', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <div style={{ padding: 200, display: 'flex', gap: 200 }}>
            <Tooltip defaultOpen><Button>Editar</Button></Tooltip>
            <RichTooltip defaultOpen>
              <RichTooltipTrigger><Button>Info</Button></RichTooltipTrigger>
              <RichTooltipContent>
                <RichTooltipSubhead>Copias automáticas</RichTooltipSubhead>
                <RichTooltipSupporting>Cada noche se guarda una copia.</RichTooltipSupporting>
                <RichTooltipActions><Button variant="text" className="act">Configurar</Button></RichTooltipActions>
              </RichTooltipContent>
            </RichTooltip>
          </div>
        </Themed>,
      )
      for (const sel of ['.mk-plain-tooltip', '.mk-rich-tooltip-subhead', '.mk-rich-tooltip-supporting', '.act']) {
        expect(textContrast(q(c, sel)), sel).toBeGreaterThanOrEqual(TEXT)
      }
    })

    test('Snackbar: texto y acción sobre Inverse Surface, e icono de cerrar', async () => {
      const c = await render(
        <Themed scheme={scheme}>
          <Snackbar>
            <SnackbarMessage className="msg">Foto archivada</SnackbarMessage>
            <SnackbarAction className="act">Deshacer</SnackbarAction>
            <SnackbarClose className="close" />
          </Snackbar>
        </Themed>,
      )
      for (const sel of ['.msg', '.act']) expect(textContrast(q(c, sel)), sel).toBeGreaterThanOrEqual(TEXT)
      const close = q(c, '.close')
      expect(contrastRatio(cs(q(close, 'svg')).fill, effectiveBackground(close)), 'cerrar').toBeGreaterThanOrEqual(NON_TEXT)
    })

    for (const variant of ['standard', 'vibrant'] as const) {
      test(`Menu ${variant}: texto, iconos y atajo sobre el menú, y seleccionado sobre su fondo`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <Menu defaultOpen>
              <MenuTrigger><Button>Abrir</Button></MenuTrigger>
              <MenuContent color={variant}>
                <MenuItem className="plain"><MenuItemLeading><EditIcon /></MenuItemLeading>Editar<MenuItemTrailing>Ctrl+E</MenuItemTrailing></MenuItem>
                <MenuItem className="on" type="radio" selected><MenuItemLeading><CheckIcon /></MenuItemLeading>Elegido<MenuItemTrailing>Ctrl+N</MenuItemTrailing></MenuItem>
              </MenuContent>
            </Menu>
          </Themed>,
        )
        for (const sel of ['.plain', '.on']) {
          const it = q(c, sel)
          const bg = effectiveBackground(it)
          expect(textContrast(it), `${sel} texto`).toBeGreaterThanOrEqual(TEXT)
          expect(contrastRatio(cs(q(it, '.mk-menu-item-trailing')).color, bg), `${sel} atajo`).toBeGreaterThanOrEqual(TEXT)
          expect(contrastRatio(cs(q(it, '.mk-menu-item-leading svg')).fill, bg), `${sel} icono`).toBeGreaterThanOrEqual(NON_TEXT)
        }
      })

      // Submenú (ADR-0040): el texto y la flecha del disparador abierto (capa al 8 %, el estado Active
      // del kit) sobre el menú, y los elementos del submenú sobre el suyo.
      test(`Menu ${variant} con submenú: disparador abierto con su flecha y elementos del submenú`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <Menu defaultOpen>
              <MenuTrigger><Button>Abrir</Button></MenuTrigger>
              <MenuContent color={variant}>
                <MenuSub defaultOpen>
                  <MenuSubTrigger className="sub-trigger">Ordenar por</MenuSubTrigger>
                  <MenuSubContent>
                    <MenuItem className="sub-plain">Nombre</MenuItem>
                    <MenuItem className="sub-on" type="radio" selected>Fecha</MenuItem>
                  </MenuSubContent>
                </MenuSub>
              </MenuContent>
            </Menu>
          </Themed>,
        )
        await expect.poll(() => c.querySelector('.mk-menu-sub')?.matches(':popover-open')).toBe(true)
        const t = q(c, '.sub-trigger')
        expect(t.getAttribute('aria-expanded')).toBe('true')
        expect(textContrast(t), 'disparador').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(t, '.mk-menu-sub-trigger-arrow svg')).fill, effectiveBackground(t)), 'flecha').toBeGreaterThanOrEqual(NON_TEXT)
        for (const sel of ['.sub-plain', '.sub-on']) expect(textContrast(q(c, sel)), sel).toBeGreaterThanOrEqual(TEXT)
      })

      // Con grupos (ADR-0039): la etiqueta de sección sobre su grupo y el texto de apoyo sobre el
      // elemento, común y seleccionado. El deshabilitado está exento.
      test(`Menu ${variant} con grupos: etiqueta de sección y texto de apoyo`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <Menu defaultOpen>
              <MenuTrigger><Button>Abrir</Button></MenuTrigger>
              <MenuContent color={variant}>
                <MenuGroup>
                  <MenuGroupLabel>Archivo</MenuGroupLabel>
                  <MenuItem className="plain">Editar<MenuItemSupporting>Cambia el título</MenuItemSupporting></MenuItem>
                </MenuGroup>
                <MenuGroup>
                  <MenuItem className="on" type="radio" selected>Elegido<MenuItemSupporting>Por fecha</MenuItemSupporting></MenuItem>
                </MenuGroup>
              </MenuContent>
            </Menu>
          </Themed>,
        )
        expect(textContrast(q(c, '.mk-menu-group-label')), 'etiqueta').toBeGreaterThanOrEqual(TEXT)
        for (const sel of ['.plain', '.on']) {
          expect(textContrast(q(c, sel)), `${sel} texto`).toBeGreaterThanOrEqual(TEXT)
          expect(textContrast(q(c, `${sel} .mk-menu-item-supporting`)), `${sel} apoyo`).toBeGreaterThanOrEqual(TEXT)
        }
      })
    }

    // Select: la caja del TextField (valor, etiqueta, ayuda, flecha e indicador o borde) y las opciones
    // del Menu (común y elegida) sobre la lista.
    for (const variant of ['filled', 'outlined'] as const) {
      test(`Select ${variant}: valor, etiqueta, ayuda, flecha, borde y opciones`, async () => {
        const c = await render(
          <Themed scheme={scheme}>
            <Select variant={variant} defaultValue="b" defaultOpen><SelectLabel>Asunto</SelectLabel><SelectSupporting>Ayuda</SelectSupporting>
              <SelectContent>
              <SelectOption value="a" className="plain">Consulta</SelectOption>
              <SelectOption value="b" className="on">Ventas</SelectOption>
              </SelectContent>
            </Select>
          </Themed>,
        )
        const surface = effectiveBackground(c.querySelector('main') as Element)
        const container = q(c, '.mk-text-field-container')
        const fieldBg = effectiveBackground(container)
        expect(contrastRatio(cs(q(c, '.mk-select-control')).color, fieldBg), 'valor').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(c, '.mk-text-field-label')).color, fieldBg), 'etiqueta').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(c, '.mk-text-field-supporting')), 'ayuda').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(c, '.mk-select-arrow svg')).fill, fieldBg), 'flecha').toBeGreaterThanOrEqual(NON_TEXT)
        const boundary =
          variant === 'filled'
            ? contrastRatio(getComputedStyle(container, '::after').backgroundColor, fieldBg)
            : contrastRatio(cs(q(c, '.mk-text-field-outline')).borderTopColor, surface)
        expect(boundary, variant === 'filled' ? 'indicador' : 'borde').toBeGreaterThanOrEqual(NON_TEXT)
        for (const sel of ['.plain', '.on']) {
          expect(textContrast(q(c, sel)), `opción ${sel}`).toBeGreaterThanOrEqual(TEXT)
        }
      })
    }
    // TimeInput: los números sobre la caja (en reposo y con foco), las etiquetas, el separador y el período
    // (elegido y no) sobre la página y dentro del TimePickerDialog (surface-container-high); el borde del
    // período, el de foco y el de error identifican el control (3:1 contra lo que lo rodea).
    for (const where of ['página', 'diálogo'] as const) {
      test(`TimeInput (${where}): números, etiquetas, separador, período y bordes de foco y error`, async () => {
        const input = (
          <>
            <TimeInput hourCycle={12} locale="en-US" defaultValue="19:05" className="ok">
              <TimeInputLabel>Alarma</TimeInputLabel>
              <TimeInputSupporting>Ayuda</TimeInputSupporting>
            </TimeInput>
            <TimeInput hourCycle={24} locale="en-US" defaultValue="03:00" error className="bad">
              <TimeInputSupporting>Fuera de horario</TimeInputSupporting>
            </TimeInput>
          </>
        )
        const c = await render(
          <Themed scheme={scheme}>
            {where === 'diálogo' ? (
              <TimePickerDialog open>
                <DialogHeadline>Hora</DialogHeadline>
                <DialogContent>{input}</DialogContent>
              </TimePickerDialog>
            ) : (
              input
            )}
          </Themed>,
        )
        const ok = q(c, '.ok')
        const around = effectiveBackground(ok)
        const [hourField, minuteField] = [...ok.querySelectorAll<HTMLElement>('.mk-time-input-input')]
        expect(contrastRatio(cs(hourField!).color, effectiveBackground(hourField!)), 'número').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '.mk-time-input-label')), 'título').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '.mk-time-input-field-label')), 'etiqueta').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '.mk-time-input-separator')), 'separador').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '.mk-time-input-supporting')), 'ayuda').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '[aria-checked="true"]')), 'período elegido').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '[aria-checked="false"]')), 'período sin elegir').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(q(ok, '.mk-time-input-period')).borderTopColor, around), 'borde del período').toBeGreaterThanOrEqual(NON_TEXT)
        minuteField!.focus()
        await expect.poll(() => cs(minuteField!).outlineWidth).toBe('2px')
        expect(contrastRatio(cs(minuteField!).color, effectiveBackground(minuteField!)), 'número con foco').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(minuteField!).outlineColor, around), 'borde de foco').toBeGreaterThanOrEqual(NON_TEXT)
        const bad = q(c, '.bad')
        expect(contrastRatio(cs(q(bad, '.mk-time-input-input')).outlineColor, around), 'borde de error').toBeGreaterThanOrEqual(NON_TEXT)
        expect(textContrast(q(bad, '.mk-time-input-supporting')), 'ayuda de error').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(bad, '.mk-time-input-field-label')), 'etiqueta de error').toBeGreaterThanOrEqual(TEXT)
        if (where === 'diálogo') expect(textContrast(q(c, '.mk-dialog-headline')), 'título del diálogo').toBeGreaterThanOrEqual(TEXT)
      })
    }
    // TimeScroll: el número elegido (On Surface) sobre la rueda (Surface Container Lowest), el título, el
    // separador, la ayuda y el período, en la página y en el diálogo; el borde de error identifica el control.
    // Los números vecinos (Outline, como Compose) se miden con 3:1: no son el valor (el lector no los lee, el
    // valor es el del medio) y se ven cortados por el borde; ver ADR-0043.
    for (const where of ['página', 'diálogo'] as const) {
      test(`TimeScroll (${where}): número elegido y vecinos, título, separador, período y borde de error`, async () => {
        const wheel = (
          <>
            <TimeScroll hourCycle={12} locale="en-US" defaultValue="19:05" className="ok">
              <TimeScrollLabel>Alarma</TimeScrollLabel>
              <TimeScrollSupporting>Ayuda</TimeScrollSupporting>
            </TimeScroll>
            <TimeScroll hourCycle={24} locale="en-US" defaultValue="03:00" error className="bad">
              <TimeScrollSupporting>Fuera de horario</TimeScrollSupporting>
            </TimeScroll>
          </>
        )
        const c = await render(
          <Themed scheme={scheme}>
            {where === 'diálogo' ? (
              <TimePickerDialog open>
                <DialogHeadline>Hora</DialogHeadline>
                <DialogContent>{wheel}</DialogContent>
              </TimePickerDialog>
            ) : (
              wheel
            )}
          </Themed>,
        )
        const ok = q(c, '.ok')
        const around = effectiveBackground(ok)
        const chosen = q(ok, '.mk-scroll-field-item[data-selected]')
        const neighbor = q(ok, '.mk-scroll-field-item:not([data-selected])')
        expect(contrastRatio(cs(chosen).color, effectiveBackground(chosen)), 'número elegido').toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(cs(neighbor).color, effectiveBackground(neighbor)), 'número vecino').toBeGreaterThanOrEqual(NON_TEXT)
        expect(textContrast(q(ok, '.mk-time-scroll-label')), 'título').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '.mk-time-scroll-separator')), 'separador').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '.mk-time-scroll-supporting')), 'ayuda').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '[aria-checked="true"]')), 'período elegido').toBeGreaterThanOrEqual(TEXT)
        expect(textContrast(q(ok, '[aria-checked="false"]')), 'período sin elegir').toBeGreaterThanOrEqual(TEXT)
        const bad = q(c, '.bad')
        expect(contrastRatio(cs(q(bad, '.mk-scroll-field')).outlineColor, around), 'borde de error').toBeGreaterThanOrEqual(NON_TEXT)
        expect(textContrast(q(bad, '.mk-time-scroll-supporting')), 'ayuda de error').toBeGreaterThanOrEqual(TEXT)
      })
    }
  })
}
