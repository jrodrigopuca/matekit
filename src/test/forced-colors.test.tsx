// Modo de alto contraste (forced-colors: active), emulado con Playwright: el navegador quita
// fondos y sombras y fuerza los colores del sistema. Cada componente tiene que conservar su
// forma y distinguir sus estados con esos colores.

import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { commands, page, server, userEvent } from 'vitest/browser'
import {
  Carousel,
  CarouselItem,
  CarouselItemText,
  CarouselNext,
  CarouselPrevious,
  AssistChip,
  ChipAvatar,
  ChipGroup,
  FilterChip,
  InputChip,
  SuggestionChip,
  Avatar,
  Badge,
  Button,
  HomeIcon,
  NavigationBar,
  NavigationBarItem,
  NavigationBarItemIcon,
  NavigationBarItemLabel,
  NavigationRail,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  NavigationRailSection,
  NavigationRailSectionLabel,
  ModalNavigationRail,
  NavigationSuite,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupLabel,
  CheckboxGroupSupporting,
  Divider,
  DividerSubhead,
  RadioButton,
  RadioGroup,
  RadioGroupSupporting,
  LoadingIndicator,
  LinearProgressIndicator,
  CircularProgressIndicator,
  Shape,
  Dialog,
  DialogClose,
  DialogHeader,
  EditIcon,
  ExtendedFab,
  Fab,
  DialogContent,
  DialogHeadline,
  IconButton,
  Menu,
  MenuContent,
  MenuDivider,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemSupporting,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  StarIcon,
  Switch,
  Slider,
  SliderLabel,
  RangeSlider,
  RangeSliderStart,
  RangeSliderEnd,
  TextField,
  TimeInput,
  TimeScroll,
  TextFieldInput,
  TextFieldLabel,
  Card,
  CardContent,
  CardHeadline,
  CardPrimaryAction,
  Group,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  Tooltip,
  RichTooltip,
  RichTooltipContent,
  RichTooltipSubhead,
  RichTooltipSupporting,
  RichTooltipTrigger,
  Snackbar,
  SnackbarAction,
  SnackbarClose,
  SnackbarHost,
  SnackbarMessage,
  createSnackbarQueue,
  Tab,
  TabLink,
  TabList,
  TabNav,
  Tabs,
  Toolbar,
  ButtonGroup,
  ButtonGroupItem,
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
  TopAppBarTitle,
  Search,
  SearchBar,
  SearchBarLeading,
  SearchSuggestion,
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
  ListItemCheckbox,
  DatePicker,
  DateInput,
  DateInputCalendar,
  DateInputLabel,
  DateInputTrailing,
  TodayIcon,
} from '../index.ts'
import { render, style } from './render.tsx'
import { near, pixelsOf } from './pixels.ts'
import '../shapes.css'

// WebKit activa la consulta forced-colors pero no reemplaza los colores por los del sistema
// (comprobado el 2026-11-25 con HTML puro: un texto rojo sigue rojo; Safari no tiene ese modo).
// Lo que matekit define a mano en sus bloques @media se prueba en todos los motores; lo que
// depende del reemplazo automático del navegador, solo donde existe.
const autoForced = server.browser !== 'webkit'

beforeEach(() => commands.forcedColors(true))
afterEach(() => commands.forcedColors(false))

/** Valor calculado de un color del sistema (Highlight, GrayText…) en el modo actual. */
function systemColor(name: string): string {
  const probe = document.createElement('span')
  probe.style.cssText = `forced-color-adjust: none; color: ${name};`
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}
const q = (c: HTMLElement, sel: string) => c.querySelector(sel) as HTMLElement

test('el modo está activo durante estas pruebas', () => {
  expect(matchMedia('(forced-colors: active)').matches).toBe(true)
})

describe('Button e IconButton', () => {
  test('todos los estilos tienen contorno ButtonText, también los que no lo tienen normalmente', async () => {
    const c = await render(
      <div>
        <Button className="filled">F</Button>
        <Button variant="text" className="text">T</Button>
        <IconButton label="s" className="std"><StarIcon /></IconButton>
        <Button variant="outlined" color="error" className="error">E</Button>
      </div>,
    )
    // El destructivo (M23) se ve como cualquier botón: su contorno pintado a mano con error pasa a
    // ButtonText (en WebKit, que no reemplaza, lo fuerza la regla de outline-color de button.css).
    for (const sel of ['.filled', '.text', '.std', '.error']) {
      expect(style(q(c, sel)).outlineColor, sel).toBe(systemColor('ButtonText'))
      expect(style(q(c, sel)).outlineStyle, sel).toBe('solid')
      expect(style(q(c, sel)).outlineWidth, sel).toBe('1px')
    }
  })

  test('el toggle seleccionado se marca con Highlight y HighlightText', async () => {
    const c = await render(
      <div>
        <Button variant="tonal" selected className="b">Sí</Button>
        <IconButton variant="filled" selected label="f" className="i"><StarIcon filled /></IconButton>
      </div>,
    )
    for (const sel of ['.b', '.i']) {
      expect(style(q(c, sel)).backgroundColor, sel).toBe(systemColor('Highlight'))
      expect(style(q(c, sel)).color, sel).toBe(systemColor('HighlightText'))
    }
  })

  test('como enlace se ve como botón: contenido y contorno ButtonText, no LinkText', async () => {
    // Sin la regla :any-link de button.css, el navegador pintaría el texto y el icono del <a> en
    // LinkText mientras el contorno queda en ButtonText. La regla es de matekit: vale en los tres.
    const c = await render(
      <div>
        <Button variant="text" href="#x" className="b">Ver detalle</Button>
        <IconButton label="Ajustes" href="#x" className="i"><StarIcon /></IconButton>
      </div>,
    )
    for (const sel of ['.b', '.i']) {
      expect(style(q(c, sel)).color, sel).toBe(systemColor('ButtonText'))
      expect(style(q(c, sel)).outlineColor, sel).toBe(systemColor('ButtonText'))
      expect(style(q(c, sel)).textDecorationLine, sel).toBe('none')
    }
    expect(style(q(c, '.i svg')).fill).toBe(systemColor('ButtonText'))
  })

  test('deshabilitado en GrayText', async () => {
    const c = await render(<Button disabled>No</Button>)
    expect(style(q(c, 'button')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, 'button')).outlineColor).toBe(systemColor('GrayText'))
  })
})

describe('Fab y ExtendedFab', () => {
  test('el contorno ButtonText de 1 px dibuja la forma, sin fondo ni sombra', async () => {
    const c = await render(
      <div>
        <Fab label="Redactar" className="fab"><EditIcon /></Fab>
        <ExtendedFab className="ext"><EditIcon />Redactar</ExtendedFab>
        <ExtendedFab className="collapsed" expanded={false}><EditIcon />Redactar</ExtendedFab>
        <Fab label="Nuevo" href="#nuevo" className="link"><EditIcon /></Fab>
      </div>,
    )
    for (const sel of ['.fab', '.ext', '.collapsed', '.link']) {
      const s = style(q(c, sel))
      expect(s.outlineStyle, sel).toBe('solid')
      expect(s.outlineWidth, sel).toBe('1px')
      expect(s.outlineOffset, sel).toBe('-1px')
      expect(s.outlineColor, sel).toBe(systemColor('ButtonText'))
      if (autoForced) {
        // El navegador quita la sombra y fuerza el color del contenido.
        expect(s.boxShadow, sel).toBe('none')
        expect(s.color, sel).toBe(systemColor('ButtonText'))
      }
    }
  })

  test('extendido: texto e icono en ButtonText; contraído, el texto transparente y el icono visible', async () => {
    const c = await render(
      <div>
        <ExtendedFab className="ext"><EditIcon />Redactar</ExtendedFab>
        <ExtendedFab className="collapsed" expanded={false}><EditIcon />Redactar</ExtendedFab>
      </div>,
    )
    expect(style(q(c, '.ext .mk-extended-fab-label')).color).toBe(systemColor('ButtonText'))
    expect(style(q(c, '.ext .mk-icon')).color).toBe(systemColor('ButtonText'))
    expect(style(q(c, '.collapsed .mk-extended-fab-label')).color).toBe('rgba(0, 0, 0, 0)')
    expect(style(q(c, '.collapsed .mk-icon')).color).toBe(systemColor('ButtonText'))
  })
})

describe('Checkbox', () => {
  test('la caja se ve: contorno de 2 px CanvasText sobre Canvas', async () => {
    const c = await render(<Checkbox>Uno</Checkbox>)
    const box = style(q(c, '.mk-checkbox-box'))
    expect(box.outlineWidth).toBe('2px')
    expect(box.outlineStyle).toBe('solid')
    expect(box.outlineColor).toBe(systemColor('CanvasText'))
    expect(box.backgroundColor).toBe(systemColor('Canvas'))
  })

  test('marcada e indeterminada: Highlight con la marca en HighlightText', async () => {
    const c = await render(
      <div>
        <Checkbox defaultChecked className="a" />
        <Checkbox indeterminate className="b" />
      </div>,
    )
    for (const sel of ['.a', '.b']) {
      expect(style(q(c, `${sel} .mk-checkbox-box`)).backgroundColor, sel).toBe(systemColor('Highlight'))
      expect(style(q(c, `${sel} .mk-checkbox-icon`)).stroke, sel).toBe(systemColor('HighlightText'))
    }
  })

  test('deshabilitada: GrayText sin la opacidad que la haría casi invisible', async () => {
    const c = await render(<Checkbox disabled defaultChecked>No</Checkbox>)
    expect(style(q(c, '.mk-checkbox-control')).opacity).toBe('1')
    expect(style(q(c, '.mk-checkbox-box')).backgroundColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-checkbox-label')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-checkbox-label')).opacity).toBe('1')
  })

  test('CheckboxGroup deshabilitado: título y ayuda en GrayText, sin opacidad', async () => {
    const c = await render(
      <CheckboxGroup disabled>
        <CheckboxGroupLabel>Cuentas</CheckboxGroupLabel>
        <Checkbox>Uno</Checkbox>
        <CheckboxGroupSupporting>Ayuda</CheckboxGroupSupporting>
      </CheckboxGroup>,
    )
    for (const sel of ['.mk-checkbox-group-label', '.mk-checkbox-group-supporting']) {
      expect(style(q(c, sel)).color).toBe(systemColor('GrayText'))
      expect(style(q(c, sel)).opacity).toBe('1')
    }
  })
})

describe('RadioButton', () => {
  test('sin seleccionar: anillo de 2 px CanvasText, sin punto', async () => {
    const c = await render(<RadioButton>Uno</RadioButton>)
    const ring = style(q(c, '.mk-radio-button-ring'))
    expect(ring.borderTopWidth).toBe('2px')
    expect(ring.borderTopStyle).toBe('solid')
    expect(ring.borderTopColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-radio-button-dot')).scale).toBe('0')
  })

  test('seleccionado: anillo y punto Highlight, también con el puntero encima', async () => {
    const c = await render(<RadioButton defaultChecked>Uno</RadioButton>)
    await userEvent.hover(q(c, 'label'))
    expect(style(q(c, '.mk-radio-button-ring')).borderTopColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.mk-radio-button-dot')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.mk-radio-button-dot')).scale).toBe('1')
  })

  test('sin seleccionar con el puntero encima: el anillo sigue en CanvasText', async () => {
    const c = await render(<RadioButton>Uno</RadioButton>)
    await userEvent.hover(q(c, 'label'))
    expect(style(q(c, '.mk-radio-button-ring')).borderTopColor).toBe(systemColor('CanvasText'))
  })

  test('error del grupo: el anillo sigue en CanvasText (el aspecto de error es color, que el modo reemplaza)', async () => {
    const c = await render(
      <RadioGroup aria-label="g" error>
        <RadioButton value="no">No</RadioButton>
      </RadioGroup>,
    )
    expect(style(q(c, '.mk-radio-button-ring')).borderTopColor).toBe(systemColor('CanvasText'))
  })

  test('deshabilitado (en el grupo): GrayText sin la opacidad que lo haría casi invisible', async () => {
    const c = await render(
      <RadioGroup aria-label="g" disabled defaultValue="no">
        <RadioButton value="no">No</RadioButton>
        <RadioGroupSupporting>Ayuda</RadioGroupSupporting>
      </RadioGroup>,
    )
    expect(style(q(c, '.mk-radio-group-supporting')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-radio-group-supporting')).opacity).toBe('1')
    expect(style(q(c, '.mk-radio-button-control')).opacity).toBe('1')
    expect(style(q(c, '.mk-radio-button-ring')).borderTopColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-radio-button-dot')).backgroundColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-radio-button-label')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-radio-button-label')).opacity).toBe('1')
  })
})

describe('Switch', () => {
  test('desactivado: pista con contorno de 2 px y handle CanvasText', async () => {
    const c = await render(<Switch>Wi-Fi</Switch>)
    const track = style(q(c, '.mk-switch-track'))
    expect(track.outlineWidth).toBe('2px')
    expect(track.outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-switch-handle')).backgroundColor).toBe(systemColor('CanvasText'))
  })

  test('activado: pista Highlight y handle HighlightText', async () => {
    const c = await render(<Switch defaultChecked>Wi-Fi</Switch>)
    expect(style(q(c, '.mk-switch-track')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.mk-switch-handle')).backgroundColor).toBe(systemColor('HighlightText'))
  })

  test('deshabilitado: handle y etiqueta en GrayText', async () => {
    const c = await render(<Switch disabled>No</Switch>)
    expect(style(q(c, '.mk-switch-handle')).backgroundColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-switch-label')).color).toBe(systemColor('GrayText'))
  })
})

describe('Slider y RangeSlider', () => {
  const seg = (c: HTMLElement, name: string) => q(c, `.mk-slider-segment[data-segment="${name}"]`)

  test('pista activa Highlight, inactiva Canvas con contorno CanvasText, handle CanvasText y puntos visibles', async () => {
    const c = await render(<Slider label="Volumen" step={25} ticks defaultValue={50} />)
    expect(style(seg(c, 'active')).backgroundColor).toBe(systemColor('Highlight'))
    const inactive = style(seg(c, 'inactive-end'))
    expect(inactive.backgroundColor).toBe(systemColor('Canvas'))
    expect(inactive.outlineColor).toBe(systemColor('CanvasText'))
    expect(inactive.outlineWidth).toBe('1px')
    expect(style(q(c, '.mk-slider-handle')).backgroundColor).toBe(systemColor('CanvasText'))
    expect(style(q(seg(c, 'active'), '.mk-slider-mark')).backgroundColor).toBe(systemColor('HighlightText'))
    expect(style(q(seg(c, 'inactive-end'), '.mk-slider-mark')).backgroundColor).toBe(systemColor('CanvasText'))
    const indicator = style(q(c, '.mk-slider-value-indicator'))
    expect(indicator.backgroundColor).toBe(systemColor('Canvas'))
    expect(indicator.color).toBe(systemColor('CanvasText'))
    expect(indicator.outlineColor).toBe(systemColor('CanvasText'))
  })

  test('range: las dos pistas inactivas con contorno y la activa en Highlight', async () => {
    const c = await render(
      <RangeSlider defaultValue={[20, 80]}>
        <RangeSliderStart aria-label="Desde" />
        <RangeSliderEnd aria-label="Hasta" />
      </RangeSlider>,
    )
    expect(style(seg(c, 'inactive-start')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(seg(c, 'active')).backgroundColor).toBe(systemColor('Highlight'))
  })

  test('deshabilitado: pista activa, contorno, handle y puntos en GrayText, sin opacidad', async () => {
    const c = await render(<Slider label="No" disabled defaultValue={50} />)
    expect(style(seg(c, 'active')).backgroundColor).toBe(systemColor('GrayText'))
    expect(style(seg(c, 'inactive-end')).outlineColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-slider-handle')).backgroundColor).toBe(systemColor('GrayText'))
    expect(style(q(seg(c, 'inactive-end'), '.mk-slider-mark')).backgroundColor).toBe(systemColor('GrayText'))
  })

  test('SliderLabel: CanvasText; deshabilitada, GrayText sin opacidad', async () => {
    const c = await render(
      <>
        <Slider className="a" defaultValue={50}>
          <SliderLabel>Sí</SliderLabel>
        </Slider>
        <Slider className="b" disabled defaultValue={50}>
          <SliderLabel>No</SliderLabel>
        </Slider>
      </>,
    )
    // La habilitada la fuerza el navegador (WebKit no reemplaza colores: solo lo que matekit define).
    if (autoForced) expect(style(q(c, '.a .mk-slider-label')).color).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.b .mk-slider-label')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.b .mk-slider-label')).opacity).toBe('1')
  })
})

describe('TextField', () => {
  const field = (props: { disabled?: boolean } = {}) => (
    <TextField {...props}>
      <TextFieldLabel>Nombre</TextFieldLabel>
      <TextFieldInput />
    </TextField>
  )

  test('filled: contorno CanvasText e indicador visible, Highlight con foco', async () => {
    const c = await render(field())
    expect(style(q(c, '.mk-text-field-container')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-text-field-container')).outlineWidth).toBe('1px')
    const indicator = () => getComputedStyle(q(c, '.mk-text-field-container'), '::after').backgroundColor
    expect(indicator()).toBe(systemColor('CanvasText'))
    await userEvent.click(q(c, 'input'))
    expect(indicator()).toBe(systemColor('Highlight'))
  })

  // ADR-0054: el error del navegador es color (que el modo reemplaza) y un texto: la línea de ayuda propia se ve,
  // en CanvasText.
  test('error del navegador: la línea de ayuda con el mensaje, en CanvasText', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TextField>
          <TextFieldLabel>Nombre</TextFieldLabel>
          <TextFieldInput required />
        </TextField>
      </form>,
    )
    ;(q(c, 'form') as HTMLFormElement).requestSubmit()
    await expect.poll(() => c.querySelector('.mk-text-field-supporting')?.textContent).toBe((q(c, 'input') as HTMLInputElement).validationMessage)
    if (autoForced) expect(style(q(c, '.mk-text-field-supporting')).color).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-text-field-supporting')).display).not.toBe('none')
  })

  test('deshabilitado: contorno y texto en GrayText', async () => {
    const c = await render(field({ disabled: true }))
    expect(style(q(c, '.mk-text-field-container')).outlineColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-text-field-label')).color).toBe(systemColor('GrayText'))
  })
})

describe('DatePicker', () => {
  test('elegido en Highlight/HighlightText, hoy con contorno CanvasText, no elegibles y deshabilitado en GrayText', async () => {
    const c = await render(
      <>
        <DatePicker className="on" aria-label="Fecha" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" isDateDisabled={(d) => d === '2026-12-20'} />
        <DatePicker className="off" aria-label="Off" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" disabled />
      </>,
    )
    const day = (root: string, date: string) => q(c, `.${root} .mk-date-picker-day[data-date="${date}"]`)
    expect(style(day('on', '2026-12-15')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(day('on', '2026-12-15')).color).toBe(systemColor('HighlightText'))
    expect(style(day('on', '2026-12-02')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(day('on', '2026-12-02')).outlineWidth).toBe('1px')
    expect(style(day('on', '2026-12-20')).color).toBe(systemColor('GrayText'))
    expect(style(day('off', '2026-12-16')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-date-picker-menu-button')).color).toBe(systemColor('GrayText'))
  })

  test('vista de años: el elegido en Highlight y el actual con contorno CanvasText', async () => {
    const c = await render(<DatePicker aria-label="Fecha" locale="en-US" today="2026-12-02" defaultMonth="2028-05" />)
    await userEvent.click(q(c, '.mk-date-picker-menu-button'))
    expect(style(q(c, '.mk-date-picker-year[data-selected]')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.mk-date-picker-year[data-current]')).outlineColor).toBe(systemColor('CanvasText'))
  })

  // variant="docked" (ADR-0058): la tarjeta se distingue de la página por su fondo, que el modo quita: un contorno
  // CanvasText como el Dialog. En las listas, el elegido en Highlight/HighlightText (la capa al 8 % desaparece) y el
  // selector inactivo, deshabilitado, en GrayText. El borde de la fila es un borde: el navegador lo fuerza solo
  // (CanvasText); WebKit no reemplaza colores, así que ahí solo se prueba lo que el CSS pone a mano.
  test('docked: tarjeta con contorno CanvasText; en las listas, el elegido en Highlight y el selector inactivo en GrayText', async () => {
    const c = await render(
      <>
        <DatePicker variant="docked" className="days" aria-label="Fecha" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" />
        <DatePicker variant="docked" className="months" aria-label="Meses" locale="en-US" today="2026-12-02" />
        <DatePicker variant="docked" className="years" aria-label="Años" locale="en-US" today="2026-12-02" />
      </>,
    )
    expect(style(q(c, '.days')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.days')).outlineStyle).toBe('solid')
    expect(style(q(c, '.days .mk-date-picker-day[data-date="2026-12-15"]')).backgroundColor).toBe(systemColor('Highlight'))
    await userEvent.click(q(c, '.months .mk-date-picker-menu-button[data-part="month"]'))
    await userEvent.click(q(c, '.years .mk-date-picker-menu-button[data-part="year"]'))
    for (const view of ['months', 'years']) {
      const selected = q(c, `.${view} .mk-date-picker-list-item[aria-selected="true"]`)
      expect(style(selected).backgroundColor, view).toBe(systemColor('Highlight'))
      expect(style(selected).color, view).toBe(systemColor('HighlightText'))
      if (autoForced) expect(style(q(c, `.${view} .mk-date-picker-header`)).borderBottomColor, view).toBe(systemColor('CanvasText'))
    }
    expect(style(q(c, '.months .mk-date-picker-menu-button[data-part="year"]')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.years .mk-date-picker-menu-button[data-part="month"]')).color).toBe(systemColor('GrayText'))
  })

  // ADR-0054: el error del navegador en el calendario es solo una línea de texto (en Error, que el modo reemplaza):
  // se ve, en CanvasText.
  test('error del navegador: la línea de error con el mensaje, en CanvasText', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <DatePicker aria-label="Fecha" locale="en-US" today="2026-12-02" required />
      </form>,
    )
    ;(q(c, 'form') as HTMLFormElement).requestSubmit()
    await expect.poll(() => c.querySelector('.mk-date-picker-supporting')?.textContent).toBe((q(c, '.mk-date-picker-native') as HTMLInputElement).validationMessage)
    if (autoForced) expect(style(q(c, '.mk-date-picker-supporting')).color).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-date-picker-supporting')).display).not.toBe('none')
  })
})

describe('DateInputCalendar', () => {
  // ADR-0058, entrega B: la capa es la tarjeta y su fondo desaparece en el modo: un contorno CanvasText (lo pone el CSS,
  // también en WebKit); el calendario de adentro ya no dibuja el suyo. El elegido sigue en Highlight.
  test('capa abierta: contorno CanvasText en la capa, ninguno en el calendario; el elegido en Highlight', async () => {
    await page.viewport(1280, 900)
    await expect.poll(() => window.innerWidth).toBe(1280)
    try {
      const c = await render(
        <DateInput locale="en-US" today="2026-12-02" defaultValue="2026-12-15">
          <DateInputLabel>Fecha</DateInputLabel>
          <DateInputCalendar defaultOpen />
        </DateInput>,
      )
      await expect.poll(() => document.querySelector('.mk-date-input-calendar')?.matches(':popover-open')).toBe(true)
      const l = q(c, '.mk-date-input-calendar')
      expect(style(l).outlineStyle).toBe('solid')
      expect(style(l).outlineColor).toBe(systemColor('CanvasText'))
      expect(style(q(l, '.mk-date-picker')).outlineStyle).toBe('none')
      expect(style(q(l, '.mk-date-picker-day[data-date="2026-12-15"]')).backgroundColor).toBe(systemColor('Highlight'))
    } finally {
      await page.viewport(414, 896)
      await expect.poll(() => window.innerWidth).toBe(414)
    }
  })
})

describe('DateInput', () => {
  test('deshabilitado: etiqueta y texto en GrayText', async () => {
    const c = await render(<DateInput locale="en-US" defaultValue="2026-12-02" disabled />)
    expect(style(q(c, '.mk-text-field-label')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.mk-date-input-input')).color).toBe(systemColor('GrayText'))
  })

  // ADR-0056: el IconButton del final conserva el contorno ButtonText que lo identifica como botón; deshabilitado (con
  // disabled en el botón, como pide el JSDoc), el icono suelto y el botón en GrayText (reglas de matekit: los tres).
  test('DateInputTrailing: IconButton con contorno ButtonText; deshabilitado, botón e icono en GrayText', async () => {
    const c = await render(
      <>
        <DateInput className="on" locale="en-US">
          <DateInputTrailing><IconButton label="Calendario"><TodayIcon /></IconButton></DateInputTrailing>
        </DateInput>
        <DateInput className="off" locale="en-US" disabled>
          <DateInputTrailing><IconButton label="Calendario" disabled><TodayIcon /></IconButton></DateInputTrailing>
          <DateInputTrailing className="icon"><TodayIcon /></DateInputTrailing>
        </DateInput>
      </>,
    )
    expect(style(q(c, '.on .mk-icon-button')).outlineColor).toBe(systemColor('ButtonText'))
    expect(style(q(c, '.on .mk-icon-button')).outlineStyle).toBe('solid')
    expect(style(q(c, '.off .mk-icon-button')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .icon')).color).toBe(systemColor('GrayText'))
  })
})

describe('TimeInput', () => {
  test('caja con contorno CanvasText (2 en Highlight con foco), período elegido en Highlight', async () => {
    const c = await render(<TimeInput aria-label="Hora" hourCycle={12} locale="en-US" defaultValue="19:05" />)
    const [hour, minute] = [...c.querySelectorAll<HTMLElement>('.mk-time-input-input')]
    expect(style(hour!).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(hour!).outlineWidth).toBe('1px')
    await userEvent.click(minute!)
    expect(style(minute!).outlineColor).toBe(systemColor('Highlight'))
    expect(style(minute!).outlineWidth).toBe('2px')
    const on = q(c, '[aria-checked="true"]')
    expect(style(on).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(on).color).toBe(systemColor('HighlightText'))
  })

  test.skipIf(!autoForced)('el borde del período lo fuerza el navegador a un color del sistema', async () => {
    const c = await render(<TimeInput aria-label="Hora" hourCycle={12} locale="en-US" />)
    expect(style(q(c, '.mk-time-input-period')).borderTopColor).toBe(systemColor('CanvasText'))
  })

  // ADR-0054: el error del navegador marca igual que el `error` de la app: contorno de 2 en CanvasText.
  test('error del navegador: contorno de 2 en CanvasText', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TimeInput aria-label="Hora" hourCycle={24} required />
      </form>,
    )
    ;(q(c, 'form') as HTMLFormElement).requestSubmit()
    await expect.poll(() => q(c, '.mk-time-input').hasAttribute('data-error')).toBe(true)
    // La hora queda con el foco (su contorno es el del foco): se mide el minuto.
    const minute = q(c, '.mk-time-input-field[data-field="minute"] input')
    expect(style(minute).outlineWidth).toBe('2px')
    expect(style(minute).outlineColor).toBe(systemColor('CanvasText'))
  })

  test('error: contorno de 2 en CanvasText; deshabilitado: todo en GrayText', async () => {
    const c = await render(
      <>
        <TimeInput aria-label="Error" className="bad" hourCycle={24} error />
        <TimeInput aria-label="Off" className="off" hourCycle={12} locale="en-US" defaultValue="10:00" disabled />
      </>,
    )
    expect(style(q(c, '.bad .mk-time-input-input')).outlineWidth).toBe('2px')
    expect(style(q(c, '.bad .mk-time-input-input')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.off .mk-time-input-input')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-time-input-input')).outlineColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off [role="radio"]')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-time-input-period')).borderTopColor).toBe(systemColor('GrayText'))
  })
})

describe('TimeScroll y ScrollField', () => {
  test('rueda con contorno CanvasText y números en CanvasText; período elegido en Highlight', async () => {
    const c = await render(<TimeScroll aria-label="Hora" hourCycle={12} locale="en-US" defaultValue="19:05" />)
    const box = q(c, '.mk-scroll-field')
    expect(style(box).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(box).outlineWidth).toBe('1px')
    expect(style(q(c, '.mk-scroll-field-item[data-selected]')).color).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-scroll-field-item:not([data-selected])')).color).toBe(systemColor('CanvasText'))
    const on = q(c, '[aria-checked="true"]')
    expect(style(on).backgroundColor).toBe(systemColor('Highlight'))
  })

  test('error: contorno de 2 en CanvasText; deshabilitado: rueda, números, separador y período en GrayText', async () => {
    const c = await render(
      <>
        <TimeScroll aria-label="Error" className="bad" hourCycle={24} error />
        <TimeScroll aria-label="Off" className="off" hourCycle={12} locale="en-US" defaultValue="10:00" disabled />
      </>,
    )
    expect(style(q(c, '.bad .mk-scroll-field')).outlineWidth).toBe('2px')
    expect(style(q(c, '.bad .mk-scroll-field')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.off .mk-scroll-field')).outlineColor).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-scroll-field-item')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-time-scroll-separator')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off [role="radio"]')).color).toBe(systemColor('GrayText'))
  })

  // ADR-0054: el error del navegador marca igual que el `error` de la app: contorno de 2 en CanvasText.
  test('error del navegador: contorno de 2 en CanvasText', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TimeScroll aria-label="Hora" hourCycle={24} required />
      </form>,
    )
    ;(q(c, 'form') as HTMLFormElement).requestSubmit()
    await expect.poll(() => q(c, '.mk-time-scroll').hasAttribute('data-error')).toBe(true)
    // La rueda de la hora queda con el foco: se mide la del minuto.
    const minute = c.querySelectorAll('.mk-scroll-field')[1] as HTMLElement
    expect(style(minute).outlineWidth).toBe('2px')
    expect(style(minute).outlineColor).toBe(systemColor('CanvasText'))
  })
})

describe('Dialog', () => {
  test('tiene contorno CanvasText para separarse de la página', async () => {
    const c = await render(
      <Dialog open>
        <DialogHeadline>Título</DialogHeadline>
        <DialogContent>Texto</DialogContent>
      </Dialog>,
    )
    const d = style(q(c, 'dialog'))
    expect(d.outlineStyle).toBe('solid')
    expect(d.outlineColor).toBe(systemColor('CanvasText'))
  })

  // El color al desplazar desaparece (el fondo se fuerza): un borde CanvasText separa la cabecera.
  test('pantalla completa: la cabecera queda en Canvas, con un borde inferior CanvasText', async () => {
    const c = await render(
      <Dialog open view="full-screen">
        <DialogHeader>
          <DialogClose />
          <DialogHeadline>Título</DialogHeadline>
        </DialogHeader>
        <DialogContent>{Array.from({ length: 60 }, (_, i) => <p key={i}>Línea {i + 1}</p>)}</DialogContent>
      </Dialog>,
    )
    const h = q(c, '.mk-dialog-header')
    q(c, '.mk-dialog-content').scrollTop = 300
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    expect(style(h).borderBottomStyle).toBe('solid')
    expect(style(h).borderBottomColor).toBe(systemColor('CanvasText'))
    expect(style(h).backgroundColor).toBe(systemColor('Canvas'))
  })
})

describe('Sheets', () => {
  test('bottom sheet: contorno CanvasText y la barra del asa en CanvasText', async () => {
    const c = await render(
      <BottomSheet open>
        <BottomSheetHandle />
        <BottomSheetTitle>Título</BottomSheetTitle>
        <BottomSheetContent>Texto</BottomSheetContent>
      </BottomSheet>,
    )
    const s = style(q(c, 'dialog'))
    expect(s.outlineStyle).toBe('solid')
    expect(s.outlineColor).toBe(systemColor('CanvasText'))
    expect(getComputedStyle(q(c, '.mk-bottom-sheet-handle'), '::after').backgroundColor).toBe(systemColor('CanvasText'))
  })

  test('bottom sheet standard: contorno CanvasText y la barra del asa en CanvasText', async () => {
    const c = await render(
      <PaneScaffold style={{ height: 400 }}>
        <Pane name="list" />
        <BottomSheet modal={false}>
          <BottomSheetHandle />
          <BottomSheetTitle>Título</BottomSheetTitle>
        </BottomSheet>
      </PaneScaffold>,
    )
    const s = style(q(c, '.mk-bottom-sheet-standard'))
    expect(s.outlineStyle).toBe('solid')
    expect(s.outlineColor).toBe(systemColor('CanvasText'))
    expect(getComputedStyle(q(c, '.mk-bottom-sheet-handle'), '::after').backgroundColor).toBe(systemColor('CanvasText'))
  })

  const side = (modal: boolean) => (
    <SideSheet {...(modal ? { open: true } : { modal: false })}>
      <SideSheetHeader>
        <SideSheetTitle>Título</SideSheetTitle>
        <SideSheetClose />
      </SideSheetHeader>
      <SideSheetContent>Texto</SideSheetContent>
      <SideSheetActions>
        <Button size="sm">Aceptar</Button>
      </SideSheetActions>
    </SideSheet>
  )

  test('side sheet modal: contorno CanvasText', async () => {
    const c = await render(side(true))
    const s = style(q(c, 'dialog'))
    expect(s.outlineStyle).toBe('solid')
    expect(s.outlineColor).toBe(systemColor('CanvasText'))
  })

  // El divisor del standard y el de las acciones son bordes outline-variant: el reemplazo por
  // CanvasText lo hace el navegador (no WebKit).
  test.skipIf(!autoForced)('side sheet standard: divisor y el de las acciones en CanvasText', async () => {
    const c = await render(side(false))
    const s = style(q(c, 'aside'))
    expect(s.borderInlineStartStyle).toBe('solid')
    expect(s.borderInlineStartColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-side-sheet-actions')).borderTopColor).toBe(systemColor('CanvasText'))
  })
})

describe('Menu', () => {
  const menu = () => (
    <Menu defaultOpen>
      <MenuTrigger><Button>Abrir</Button></MenuTrigger>
      <MenuContent>
        <MenuItem className="plain">Editar</MenuItem>
        <MenuDivider />
        <MenuItem type="radio" selected className="on">Elegido</MenuItem>
        <MenuItem disabled className="off">No</MenuItem>
        <MenuItem type="radio" selected disabled className="on-off">Elegido y no</MenuItem>
      </MenuContent>
    </Menu>
  )

  test('el menú tiene contorno CanvasText y el divisor es un borde visible', async () => {
    const c = await render(menu())
    const m = style(q(c, '.mk-menu'))
    expect(m.outlineStyle).toBe('solid')
    expect(m.outlineWidth).toBe('1px')
    expect(m.outlineColor).toBe(systemColor('CanvasText'))
    const d = style(q(c, '.mk-menu-divider'))
    expect(d.borderTopStyle).toBe('solid')
    expect(d.borderTopColor).toBe(systemColor('CanvasText'))
  })

  test('seleccionado en Highlight con HighlightText', async () => {
    const c = await render(menu())
    expect(style(q(c, '.on')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.on')).color).toBe(systemColor('HighlightText'))
    if (autoForced) expect(style(q(c, '.plain')).color).toBe(systemColor('CanvasText'))
  })

  test('deshabilitado en GrayText, también si está seleccionado', async () => {
    const c = await render(menu())
    for (const sel of ['.off', '.on-off']) {
      expect(style(q(c, sel)).color, sel).toBe(systemColor('GrayText'))
      expect(style(q(c, sel)).backgroundColor, sel).toBe(systemColor('Canvas'))
    }
  })

  // Con grupos (ADR-0039), cada grupo es una superficie: el contorno va en cada uno y no en el menú.
  test('con grupos: contorno CanvasText en cada grupo, el menú sin contorno, etiqueta en CanvasText y apoyo del seleccionado en HighlightText', async () => {
    const c = await render(
      <Menu defaultOpen>
        <MenuTrigger><Button>Abrir</Button></MenuTrigger>
        <MenuContent>
          <MenuGroup className="g1">
            <MenuGroupLabel>Archivo</MenuGroupLabel>
            <MenuItem type="radio" selected className="on">Elegido<MenuItemSupporting>Apoyo</MenuItemSupporting></MenuItem>
          </MenuGroup>
          <MenuGroup className="g2"><MenuItem disabled className="off">No<MenuItemSupporting>Apoyo</MenuItemSupporting></MenuItem></MenuGroup>
        </MenuContent>
      </Menu>,
    )
    expect(style(q(c, '.mk-menu')).outlineStyle).toBe('none')
    for (const sel of ['.g1', '.g2']) {
      const g = style(q(c, sel))
      expect([g.outlineStyle, g.outlineWidth, g.outlineColor], sel).toEqual(['solid', '1px', systemColor('CanvasText')])
    }
    expect(style(q(c, '.mk-menu-group-label')).color).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.on .mk-menu-item-supporting')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.off .mk-menu-item-supporting')).color).toBe(systemColor('GrayText'))
  })
})

describe('Menu: submenú', () => {
  // El disparador abierto (el estado Active del kit es una capa al 8 %, que el modo quita) se marca
  // con Highlight, como el seleccionado; el submenú tiene su contorno.
  test('disparador con el submenú abierto en Highlight con HighlightText, y contorno CanvasText en el submenú', async () => {
    const c = await render(
      <Menu defaultOpen>
        <MenuTrigger><Button>Abrir</Button></MenuTrigger>
        <MenuContent>
          <MenuSub defaultOpen>
            <MenuSubTrigger className="open">Más</MenuSubTrigger>
            <MenuSubContent><MenuItem>Uno</MenuItem></MenuSubContent>
          </MenuSub>
          <MenuSub>
            <MenuSubTrigger className="closed">Otro</MenuSubTrigger>
            <MenuSubContent><MenuItem>Dos</MenuItem></MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    )
    await expect.poll(() => q(c, '.mk-menu-sub').matches(':popover-open')).toBe(true)
    expect(style(q(c, '.open')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.open')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.open .mk-menu-sub-trigger-arrow')).color).toBe(systemColor('HighlightText'))
    if (autoForced) expect(style(q(c, '.closed')).color).toBe(systemColor('CanvasText'))
    const m = style(q(c, '.mk-menu-sub'))
    expect([m.outlineStyle, m.outlineWidth, m.outlineColor]).toEqual(['solid', '1px', systemColor('CanvasText')])
  })
})

describe('Select', () => {
  const select = (props: { disabled?: boolean } = {}) => (
    <Select defaultValue="b" {...props}><SelectLabel>Asunto</SelectLabel>
      <SelectContent>
        <SelectOption value="a" className="plain">Consulta</SelectOption>
      <SelectOption value="b" className="on">Ventas</SelectOption>
      <SelectOption value="c" disabled className="off">Otro</SelectOption>
      </SelectContent>
    </Select>
  )

  test('la caja del TextField: contorno CanvasText e indicador Highlight con foco', async () => {
    const c = await render(select())
    const box = q(c, '.mk-text-field-container')
    expect(style(box).outlineColor).toBe(systemColor('CanvasText'))
    await userEvent.click(q(c, '[role="combobox"]'))
    expect(getComputedStyle(box, '::after').backgroundColor).toBe(systemColor('Highlight'))
  })

  test('la lista del Menu: contorno, elegida en Highlight y deshabilitada en GrayText', async () => {
    const c = await render(select())
    await userEvent.click(q(c, '[role="combobox"]'))
    expect(style(q(c, '.mk-select-listbox')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.on')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.on')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.off')).color).toBe(systemColor('GrayText'))
  })

  test('deshabilitado: contorno, etiqueta, valor y flecha en GrayText', async () => {
    const c = await render(select({ disabled: true }))
    expect(style(q(c, '.mk-text-field-container')).outlineColor).toBe(systemColor('GrayText'))
    for (const sel of ['.mk-text-field-label', '.mk-select-control', '.mk-select-arrow']) {
      expect(style(q(c, sel)).color, sel).toBe(systemColor('GrayText'))
    }
  })
})

describe('Avatar', () => {
  test('el círculo se dibuja con un borde CanvasText; en la lista, solo el de la lista', async () => {
    const c = await render(
      <>
        <Avatar className="alone">AR</Avatar>
        <span className="mk-list-item-leading" data-variant="avatar"><Avatar className="slot">AR</Avatar></span>
      </>,
    )
    expect(style(q(c, '.alone')).borderTopWidth).toBe('1px')
    expect(style(q(c, '.alone')).borderTopColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.slot')).borderTopStyle).toBe('none')
  })
})

describe('NavigationBar', () => {
  const bar = (layout: 'vertical' | 'horizontal') => (
    <div style={{ width: 400 }}>
      <NavigationBar layout={layout}>
        <NavigationBarItem href="#" className="plain">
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
    </div>
  )

  test('la barra se separa del contenido con un borde CanvasText', async () => {
    const c = await render(bar('vertical'))
    const nav = style(q(c, 'nav'))
    expect(nav.borderTopStyle).toBe('solid')
    expect(nav.borderTopColor).toBe(systemColor('CanvasText'))
  })

  for (const layout of ['vertical', 'horizontal'] as const) {
    test(`activo (${layout}): indicador en Highlight, icono en HighlightText`, async () => {
      const c = await render(bar(layout))
      const ind = q(c, '.on > .mk-navigation-bar-item-indicator')
      expect(style(ind).backgroundColor).toBe(systemColor('Highlight'))
      expect(ind.getBoundingClientRect().width).toBeGreaterThan(0)
      expect(style(q(c, '.on .mk-navigation-bar-item-icon')).color).toBe(systemColor('HighlightText'))
      expect(style(q(c, '.on .mk-navigation-bar-item-label')).color).toBe(
        systemColor(layout === 'vertical' ? 'Highlight' : 'HighlightText'),
      )
      // El que no está activo no tiene indicador visible.
      expect(q(c, '.plain > .mk-navigation-bar-item-indicator').getBoundingClientRect().width).toBe(0)
    })
  }

  test('las insignias se ven: CanvasText con el número en Canvas', async () => {
    const c = await render(bar('vertical'))
    for (const sel of ['.plain .mk-badge', '.on .mk-badge']) {
      expect(style(q(c, sel)).backgroundColor, sel).toBe(systemColor('CanvasText'))
    }
    expect(style(q(c, '.on .mk-badge')).color).toBe(systemColor('Canvas'))
  })
})

describe('NavigationRail', () => {
  const rail = (expanded: boolean, variant: 'docked' | 'floating' = 'docked') => (
    <div style={{ height: 400, display: 'flex' }}>
      <NavigationRail expanded={expanded} variant={variant}>
        <NavigationRailItem href="#" className="plain">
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
  )

  for (const variant of ['docked', 'floating'] as const) {
    test(`el rail ${variant} se separa del contenido con un contorno CanvasText`, async () => {
      const c = await render(rail(true, variant))
      const nav = style(q(c, 'nav'))
      expect(nav.outlineStyle).toBe('solid')
      expect(nav.outlineColor).toBe(systemColor('CanvasText'))
      expect(q(c, 'nav').getBoundingClientRect().width).toBe(220)
    })
  }

  for (const expanded of [false, true]) {
    test(`activo (${expanded ? 'expandido' : 'contraído'}): indicador en Highlight, icono en HighlightText`, async () => {
      const c = await render(rail(expanded))
      const ind = q(c, '.on > .mk-navigation-rail-item-indicator')
      expect(style(ind).backgroundColor).toBe(systemColor('Highlight'))
      expect(ind.getBoundingClientRect().width).toBeGreaterThan(0)
      expect(style(q(c, '.on .mk-navigation-rail-item-icon')).color).toBe(systemColor('HighlightText'))
      expect(style(q(c, '.on .mk-navigation-rail-item-label')).color).toBe(
        systemColor(expanded ? 'HighlightText' : 'Highlight'),
      )
      expect(q(c, '.plain > .mk-navigation-rail-item-indicator').getBoundingClientRect().width).toBe(0)
    })
  }

  test.skipIf(!autoForced)('el inactivo conserva el color de enlace que fuerza el navegador', async () => {
    const c = await render(rail(true))
    expect(style(q(c, '.plain .mk-navigation-rail-item-label')).color).toBe(systemColor('LinkText'))
  })

  test('las insignias se ven, también la grande en línea del expandido', async () => {
    const c = await render(rail(true))
    for (const sel of ['.plain .mk-badge', '.on .mk-badge']) {
      expect(style(q(c, sel)).backgroundColor, sel).toBe(systemColor('CanvasText'))
    }
    expect(style(q(c, '.on .mk-badge')).color).toBe(systemColor('Canvas'))
  })
})

describe('NavigationRailSection', () => {
  // El título lo pinta matekit a mano (CanvasText) y el divisor es un borde que también se pone a mano:
  // valen en WebKit, que no reemplaza colores.
  for (const expanded of [true, false]) {
    test(`título en CanvasText y divisor CanvasText de 1 px (${expanded ? 'expandido' : 'contraído'})`, async () => {
      const c = await render(
        <div style={{ height: 400, display: 'flex' }}>
          <NavigationRail expanded={expanded}>
            <NavigationRailSection>
              <NavigationRailSectionLabel className="l1">Biblioteca</NavigationRailSectionLabel>
              <NavigationRailItem href="#"><NavigationRailItemLabel>Álbumes</NavigationRailItemLabel></NavigationRailItem>
            </NavigationRailSection>
            <NavigationRailSection className="s2">
              <NavigationRailSectionLabel>Listas</NavigationRailSectionLabel>
              <NavigationRailItem href="#"><NavigationRailItemLabel>Recientes</NavigationRailItemLabel></NavigationRailItem>
            </NavigationRailSection>
          </NavigationRail>
        </div>,
      )
      expect(style(q(c, '.l1')).color).toBe(systemColor('CanvasText'))
      const line = getComputedStyle(q(c, '.s2'), '::before')
      expect([line.borderTopStyle, line.borderTopWidth, line.borderTopColor]).toEqual(['solid', '1px', systemColor('CanvasText')])
    })
  }
})

describe('ModalNavigationRail', () => {
  test('el diálogo se marca con un contorno CanvasText (uno solo) y el activo usa Highlight', async () => {
    const c = await render(
      <ModalNavigationRail open>
        <NavigationRailItem href="#" current className="on">
          <NavigationRailItemIcon><StarIcon filled /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Favoritos</NavigationRailItemLabel>
        </NavigationRailItem>
      </ModalNavigationRail>,
    )
    const dialog = style(q(c, '.mk-navigation-rail-modal'))
    expect(dialog.outlineStyle).toBe('solid')
    expect(dialog.outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.mk-navigation-rail')).outlineStyle).toBe('none')
    expect(style(q(c, '.on > .mk-navigation-rail-item-indicator')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.on .mk-navigation-rail-item-label')).color).toBe(systemColor('HighlightText'))
  })
})

describe('NavigationSuite', () => {
  // La ventana de las pruebas (414) es compact: auto es la barra con destinos verticales.
  const suite = (layout: 'auto' | 'rail') => (
    <div style={{ height: 400, display: 'flex' }}>
      <NavigationSuite layout={layout} style={{ flex: layout === 'auto' ? '1' : undefined }}>
        <NavigationSuiteItem href="#" className="plain">
          <NavigationSuiteItemIcon><HomeIcon /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Inicio</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
        <NavigationSuiteItem href="#" current className="on">
          <NavigationSuiteItemIcon><StarIcon filled /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Favoritos</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
      </NavigationSuite>
    </div>
  )

  test('barra: borde CanvasText arriba, sin contorno', async () => {
    const c = await render(suite('auto'))
    const nav = style(q(c, 'nav'))
    expect(nav.borderTopStyle).toBe('solid')
    expect(nav.borderTopColor).toBe(systemColor('CanvasText'))
    expect(nav.outlineStyle).toBe('none')
  })

  test('rail: contorno CanvasText, sin borde', async () => {
    const c = await render(suite('rail'))
    const nav = style(q(c, 'nav'))
    expect(nav.outlineStyle).toBe('solid')
    expect(nav.outlineColor).toBe(systemColor('CanvasText'))
    expect(nav.borderTopStyle).toBe('none')
  })

  test('sin etiquetas: el activo sigue en Highlight y la etiqueta oculta no deja rastro', async () => {
    const c = await render(
      <NavigationSuite labels="hidden">
        <NavigationSuiteItem href="#" current className="on">
          <NavigationSuiteItemIcon><StarIcon filled /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Favoritos</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
      </NavigationSuite>,
    )
    expect(style(q(c, '.on > .mk-navigation-bar-item-indicator')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.on .mk-navigation-bar-item-icon')).color).toBe(systemColor('HighlightText'))
    expect(q(c, '.on .mk-navigation-bar-item-label').getBoundingClientRect().width).toBeLessThanOrEqual(1)
  })

  for (const layout of ['auto', 'rail'] as const) {
    test(`activo (${layout}): indicador en Highlight, icono en HighlightText y etiqueta en Highlight`, async () => {
      const c = await render(suite(layout))
      expect(style(q(c, '.on > .mk-navigation-bar-item-indicator')).backgroundColor).toBe(systemColor('Highlight'))
      expect(style(q(c, '.on .mk-navigation-bar-item-icon')).color).toBe(systemColor('HighlightText'))
      expect(style(q(c, '.on .mk-navigation-bar-item-label')).color).toBe(systemColor('Highlight'))
    })
  }
})

describe('Shape', () => {
  // La máscara no es un color: el modo no la toca y la forma sigue recortando. El contenido es un
  // canvas rojo (el modo no cambia lo que dibuja un canvas ni una imagen). Un fondo de color, en
  // cambio, lo reemplaza el navegador por Canvas: la forma deja de verse contra la página y el
  // icono que tenga encima sigue visible (decisión documentada en shape.css).
  test('la máscara sigue recortando: la esquina de un circle no muestra el contenido', async () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 8
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = 'rgb(255, 0, 0)'
    ctx.fillRect(0, 0, 8, 8)
    const c = await render(
      <div className="stage" style={{ display: 'inline-block', lineHeight: 0 }}>
        <Shape shape="circle" style={{ width: 100, height: 100 }}>
          <img src={canvas.toDataURL()} alt="" />
        </Shape>
      </div>,
    )
    await (c.querySelector('img') as HTMLImageElement).decode()
    expect(style(q(c, '.mk-shape')).maskImage).toContain('data:image/svg+xml')
    const px = await pixelsOf(q(c, '.stage'))
    expect(near(px.at(50, 50), [255, 0, 0])).toBe(true)
    expect(near(px.at(3, 3), [255, 0, 0]), `esquina: ${px.at(3, 3)}`).toBe(false)
    expect(near(px.at(96, 96), [255, 0, 0])).toBe(false)
  })

  test.skipIf(!autoForced)('un fondo de color pasa a Canvas y el icono encima queda en CanvasText', async () => {
    const c = await render(
      <Shape shape="sunny" style={{ width: 80, height: 80, background: 'var(--md-sys-color-primary-container)' }}>
        <StarIcon />
      </Shape>,
    )
    expect(style(q(c, '.mk-shape')).backgroundColor).toBe(systemColor('Canvas'))
    expect(style(q(c, '.mk-icon svg')).fill).toBe(systemColor('CanvasText'))
  })
})

describe('LoadingIndicator', () => {
  const rgb = (css: string) => css.match(/\d+/g)!.slice(0, 3).map(Number)

  test('la forma en CanvasText, sin y con contenedor', async () => {
    const c = await render(
      <div>
        <LoadingIndicator label="a" className="plain" />
        <LoadingIndicator label="b" contained className="box" />
        <LoadingIndicator label="c" value={0.5} className="det" />
      </div>,
    )
    for (const sel of ['.plain', '.box', '.det']) {
      expect(style(q(c, `${sel} svg`)).fill, sel).toBe(systemColor('CanvasText'))
    }
  })

  test('el contenedor es un círculo con borde CanvasText de 1 px sobre Canvas', async () => {
    const c = await render(<LoadingIndicator label="x" contained />)
    const s = style(q(c, '.mk-loading-indicator'))
    expect(s.backgroundColor).toBe(systemColor('Canvas'))
    expect(s.outlineStyle).toBe('solid')
    expect(s.outlineWidth).toBe('1px')
    expect(s.outlineColor).toBe(systemColor('CanvasText'))
    expect(s.borderRadius).toBe('9999px')
  })

  test('se ve: la forma en CanvasText y, alrededor, Canvas', async () => {
    const c = await render(
      <div className="stage" style={{ display: 'inline-block', lineHeight: 0, padding: 4, background: 'Canvas' }}>
        <LoadingIndicator label="x" contained />
      </div>,
    )
    const svg = q(c, 'svg') as unknown as SVGSVGElement
    svg.pauseAnimations()
    svg.setCurrentTime(0)
    const px = await pixelsOf(q(c, '.mk-loading-indicator'))
    expect(near(px.at(24, 24), rgb(systemColor('CanvasText'))), `centro: ${px.at(24, 24)}`).toBe(true)
    expect(near(px.at(4, 24), rgb(systemColor('Canvas'))), `contenedor: ${px.at(4, 24)}`).toBe(true)
  })
})

describe('LinearProgressIndicator y CircularProgressIndicator', () => {
  const rgb = (css: string) => css.match(/\d+/g)!.slice(0, 3).map(Number)
  // Todo lo define el CSS de matekit a mano (forced-color-adjust: none), así que vale también en
  // WebKit. El indicador va macizo y la pista hueca: se distinguen por la forma.
  test('lineal: indicador y punto en CanvasText, pista hueca (borde CanvasText de 1 px sobre Canvas)', async () => {
    const c = await render(
      <div style={{ width: 300 }}>
        <LinearProgressIndicator label="a" value={0.5} className="det" />
        <LinearProgressIndicator label="b" wavy className="ind" />
      </div>,
    )
    for (const sel of ['.det', '.ind']) {
      expect(style(q(c, `${sel} .mk-linear-progress-indicator-active`)).stroke, sel).toBe(systemColor('CanvasText'))
      const t = style(q(c, `${sel} .mk-linear-progress-indicator-track`))
      expect(t.backgroundColor, sel).toBe(systemColor('Canvas'))
      expect([t.borderTopStyle, t.borderTopWidth, t.borderTopColor], sel).toEqual(['solid', '1px', systemColor('CanvasText')])
    }
    expect(style(q(c, '.det .mk-linear-progress-indicator-stop')).backgroundColor).toBe(systemColor('CanvasText'))
  })

  test('lineal: un tramo de pista que no existe no deja una raya del borde', async () => {
    const c = await render(<div style={{ width: 300 }}><LinearProgressIndicator label="x" value={1} /></div>)
    const t = q(c, '.mk-linear-progress-indicator-track')
    expect(t.getBoundingClientRect().width).toBe(0)
    expect(style(t).borderTopWidth).toBe('0px')
  })

  test('lineal: se ve el indicador macizo y la pista hueca', async () => {
    const c = await render(
      <div className="stage" style={{ width: 300, padding: 4, background: 'Canvas' }}>
        <LinearProgressIndicator label="x" value={0.5} thickness={8} />
      </div>,
    )
    const px = await pixelsOf(q(c, '.mk-linear-progress-indicator'))
    expect(near(px.at(100, 4), rgb(systemColor('CanvasText'))), `indicador: ${px.at(100, 4)}`).toBe(true)
    expect(near(px.at(250, 4), rgb(systemColor('Canvas'))), `interior de la pista: ${px.at(250, 4)}`).toBe(true)
    expect(near(px.at(250, 0.5), rgb(systemColor('CanvasText'))), `borde de la pista: ${px.at(250, 0.5)}`).toBe(true)
  })

  test('circular: indicador en CanvasText, pista hueca (trazo CanvasText con otro Canvas encima)', async () => {
    const c = await render(
      <div>
        <CircularProgressIndicator label="a" value={0.5} className="det" />
        <CircularProgressIndicator label="b" wavy thickness={8} className="ind" />
      </div>,
    )
    for (const [sel, thickness] of [['.det', 4], ['.ind', 8]] as const) {
      expect(style(q(c, `${sel} .mk-circular-progress-indicator-active`)).stroke, sel).toBe(systemColor('CanvasText'))
      expect(style(q(c, `${sel} .mk-circular-progress-indicator-track`)).stroke, sel).toBe(systemColor('CanvasText'))
      const inner = style(q(c, `${sel} .mk-circular-progress-indicator-track-inner`))
      expect(inner.display, sel).not.toBe('none')
      expect(inner.stroke, sel).toBe(systemColor('Canvas'))
      expect(inner.strokeWidth, sel).toBe(`${thickness - 2}px`)
    }
  })
})

describe('Divider', () => {
  const rgb = (css: string) => css.match(/\d+/g)!.slice(0, 3).map(Number)
  // El navegador reemplaza el fondo (la línea) por Canvas: el átomo la dibuja con un borde
  // CanvasText del mismo grosor. Se define a mano, así que vale también en WebKit.
  test('horizontal y vertical: borde CanvasText de 1 px, sin cambiar el tamaño', async () => {
    const c = await render(
      <div style={{ display: 'flex', height: 40 }}>
        <Divider orientation="vertical" className="v" />
        <div style={{ display: 'flex', flexDirection: 'column', width: 100 }}>
          <Divider className="h" />
          <DividerSubhead><h3>Sección</h3></DividerSubhead>
        </div>
      </div>,
    )
    const h = style(q(c, '.h'))
    expect(h.borderTopStyle).toBe('solid')
    expect(h.borderTopWidth).toBe('1px')
    expect(h.borderTopColor).toBe(systemColor('CanvasText'))
    expect(q(c, '.h').getBoundingClientRect().height).toBe(1)
    const v = style(q(c, '.v'))
    expect(v.borderLeftStyle).toBe('solid')
    expect(v.borderLeftColor).toBe(systemColor('CanvasText'))
    expect(v.borderTopStyle).toBe('none')
    expect(q(c, '.v').getBoundingClientRect().width).toBe(1)
    expect(q(c, '.v').getBoundingClientRect().height).toBe(40)
    expect(style(q(c, '.mk-divider-subhead hr')).borderTopColor).toBe(systemColor('CanvasText'))
  })

  test('la línea se ve: el píxel del divisor es CanvasText sobre Canvas', async () => {
    const c = await render(
      <div className="stage" style={{ width: 100, padding: 8, background: 'Canvas' }}>
        <Divider />
      </div>,
    )
    const px = await pixelsOf(q(c, '.stage'))
    expect(near(px.at(50, 8), rgb(systemColor('CanvasText'))), `línea: ${px.at(50, 8)}`).toBe(true)
    expect(near(px.at(50, 3), rgb(systemColor('Canvas'))), `fondo: ${px.at(50, 3)}`).toBe(true)
  })
})

describe('Card', () => {
  const cards = (action: (v: string) => ReturnType<typeof CardPrimaryAction> | string) => (
    <div style={{ width: 300 }}>
      {(['elevated', 'filled', 'outlined'] as const).map((v) => (
        <Card key={v} variant={v} className={v} style={{ marginBottom: 16 }}>
          <CardContent>
            <CardHeadline>{action(v)}</CardHeadline>
            <p>Texto</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
  const border = (el: Element) => getComputedStyle(el, '::before')

  test('los tres estilos dibujan la forma con un contorno CanvasText de 1 px, sin sombra', async () => {
    // El contorno (transparente en elevated y filled) lo pone en CanvasText card.css: vale en los
    // tres motores. Quitar la sombra lo hace el navegador.
    const c = await render(cards((v) => v))
    for (const v of ['elevated', 'filled', 'outlined']) {
      const b = border(q(c, `.${v}`))
      expect(b.borderTopStyle, v).toBe('solid')
      expect(b.borderTopWidth, v).toBe('1px')
      expect(b.borderTopColor, v).toBe(systemColor('CanvasText'))
      if (autoForced) expect(style(q(c, `.${v}`)).boxShadow, v).toBe('none')
    }
  })

  test('interactiva: con el puntero, contorno de 2 px en Highlight; el foco, con el anillo por fuera', async () => {
    const c = await render(cards((v) => <CardPrimaryAction href={`#${v}`}>{v}</CardPrimaryAction>))
    for (const v of ['elevated', 'filled', 'outlined']) {
      await userEvent.hover(q(c, `.${v} .mk-card-primary-action`))
      const b = border(q(c, `.${v}`))
      expect(b.borderTopWidth, v).toBe('2px')
      expect(b.borderTopColor, v).toBe(systemColor('Highlight'))
    }
  })

  test('con la acción principal como botón deshabilitado, el puntero no cambia el contorno', async () => {
    // La tarjeta no tiene estado deshabilitado propio (ADR-0015, enmienda): el contorno sigue en
    // CanvasText de 1 px. El título del botón lo pinta el navegador (GrayText).
    const c = await render(cards((v) => <CardPrimaryAction disabled>{v}</CardPrimaryAction>))
    for (const v of ['elevated', 'filled', 'outlined']) {
      await userEvent.hover(q(c, `.${v} .mk-card-primary-action`))
      const b = border(q(c, `.${v}`))
      expect(b.borderTopWidth, v).toBe('1px')
      expect(b.borderTopColor, v).toBe(systemColor('CanvasText'))
    }
  })
})

describe('ButtonGroup', () => {
  // Los segmentos del connected conservan la forma por posición con el contorno ButtonText del
  // Button (no el CanvasText de Group), y el elegido se marca con Highlight. Todo lo define
  // button.css a mano, así que vale también en WebKit.
  test('connected: contorno ButtonText que sigue las esquinas y el elegido en Highlight', async () => {
    const c = await render(
      <ButtonGroup variant="connected" label="Vista" selectionMode="single" defaultValue="b">
        <ButtonGroupItem className="a" value="a">Día</ButtonGroupItem>
        <ButtonGroupItem className="b" value="b">Semana</ButtonGroupItem>
        <ButtonGroupItem className="d" value="d" disabled>Mes</ButtonGroupItem>
      </ButtonGroup>,
    )
    const a = style(q(c, '.a'))
    expect(a.outlineColor).toBe(systemColor('ButtonText'))
    expect(a.outlineStyle).toBe('solid')
    expect(a.borderTopLeftRadius).toBe('20px')
    expect(a.borderTopRightRadius).toBe('8px')
    expect(style(q(c, '.b')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.b')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.d')).color).toBe(systemColor('GrayText'))
  })
})

describe('SplitButton', () => {
  // Las dos partes conservan su forma con el contorno ButtonText del Button y el del menú abierto se
  // marca con Highlight (split-button.css). Todo definido a mano: vale también en WebKit.
  test('contorno ButtonText que sigue las esquinas, abierto en Highlight y deshabilitado en GrayText', async () => {
    const c = await render(
      <>
        <SplitButton className="on">
          <SplitButtonAction>Enviar</SplitButtonAction>
          <Menu>
            <SplitButtonTrigger />
            <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
          </Menu>
        </SplitButton>
        <SplitButton className="off" disabled>
          <SplitButtonAction>Guardar</SplitButtonAction>
          <Menu>
            <SplitButtonTrigger />
            <MenuContent><MenuItem>Guardar como</MenuItem></MenuContent>
          </Menu>
        </SplitButton>
      </>,
    )
    const a = style(q(c, '.on .mk-split-button-action'))
    expect(a.outlineColor).toBe(systemColor('ButtonText'))
    expect(a.outlineStyle).toBe('solid')
    expect(a.borderTopLeftRadius).toBe('20px')
    expect(a.borderTopRightRadius).toBe('4px')
    const t = q(c, '.on .mk-split-button-trigger')
    expect(style(t).outlineColor).toBe(systemColor('ButtonText'))
    await userEvent.click(t)
    await expect.poll(() => style(t).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(t).color).toBe(systemColor('HighlightText'))
    expect(style(t).outlineColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.off .mk-split-button-trigger')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-split-button-action')).color).toBe(systemColor('GrayText'))
  })
})

describe('FabMenu', () => {
  // Cada elemento se dibuja con un contorno ButtonText (la columna sin el contorno del Menu), el FAB
  // abierto se marca con Highlight y el elemento deshabilitado en GrayText (fab-menu.css). Todo
  // definido a mano: vale también en WebKit.
  test('elementos con contorno ButtonText, FAB abierto en Highlight y deshabilitado en GrayText', async () => {
    const c = await render(
      <div style={{ paddingBlockStart: 200 }}>
        <FabMenu>
          <FabMenuTrigger><StarIcon /></FabMenuTrigger>
          <FabMenuContent>
            <FabMenuItem className="on"><StarIcon />Nota</FabMenuItem>
            <FabMenuItem className="off" disabled><StarIcon />Lista</FabMenuItem>
          </FabMenuContent>
        </FabMenu>
      </div>,
    )
    const t = q(c, '.mk-fab-menu-trigger')
    expect(style(t).outlineColor).toBe(systemColor('ButtonText'))
    await userEvent.click(t)
    await expect.poll(() => style(t).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(t).color).toBe(systemColor('HighlightText'))
    expect(style(t).outlineColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.mk-fab-menu-content')).outlineStyle).toBe('none')
    const on = style(q(c, '.on'))
    expect(on.outlineColor).toBe(systemColor('ButtonText'))
    expect(on.outlineStyle).toBe('solid')
    expect(on.borderTopLeftRadius).toBe('28px')
    expect(style(q(c, '.off')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off')).outlineColor).toBe(systemColor('GrayText'))
  })
})

describe('Group', () => {
  // El navegador quita los fondos; los bloques que se distinguían solo por el fondo llevan un
  // contorno CanvasText de 1 px por dentro (definido en group.css: vale también en WebKit).
  test('cada bloque lleva un contorno CanvasText de 1 px por dentro, que sigue el radio y no cambia el tamaño', async () => {
    const c = await render(
      <div style={{ width: 200 }}>
        <Group orientation="vertical">
          {['a', 'b', 'c'].map((t) => (
            <div key={t} className={t} style={{ padding: 8, background: 'var(--md-sys-color-surface-container)' }}>{t}</div>
          ))}
        </Group>
      </div>,
    )
    const before = q(c, '.a').getBoundingClientRect().height
    for (const sel of ['.a', '.b', '.c']) {
      const s = style(q(c, sel))
      expect(s.outlineStyle, sel).toBe('solid')
      expect(s.outlineWidth, sel).toBe('1px')
      expect(s.outlineOffset, sel).toBe('-1px')
      expect(s.outlineColor, sel).toBe(systemColor('CanvasText'))
    }
    expect(style(q(c, '.a')).borderTopLeftRadius).toBe('16px')
    expect(q(c, '.a').getBoundingClientRect().height).toBe(before)
  })

  test('un componente con su propio contorno de alto contraste lo conserva (Button: ButtonText)', async () => {
    const c = await render(
      <Group role="group" aria-label="g">
        <Button className="b">Uno</Button>
        <Button className="b2">Dos</Button>
      </Group>,
    )
    expect(style(q(c, '.b')).outlineColor).toBe(systemColor('ButtonText'))
  })

  // El anillo del navegador es outline: auto en Chrome y Firefox (comprobado el 2026-11-25), y en
  // alto contraste su color también puede ser negro: se compara el estilo y el desplazamiento, no
  // el color. En WebKit de macOS, Tab no llega al botón (ajuste del sistema, ver CLAUDE.md).
  test('el bloque con foco visible queda sin el contorno del grupo (no tapa el anillo del navegador)', async () => {
    const c = await render(
      <Group>
        <button type="button" className="x">Uno</button>
        <button type="button" className="y">Dos</button>
      </Group>,
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(q(c, '.x'))
    const x = style(q(c, '.x'))
    expect(x.outlineStyle).toBe('auto')
    expect(x.outlineOffset).toBe('0px')
    expect(style(q(c, '.y')).outlineStyle).toBe('solid')
    expect(style(q(c, '.y')).outlineColor).toBe(systemColor('CanvasText'))
  })
})

describe('List', () => {
  const nav = (props: { segmented?: boolean; dividers?: boolean } = {}) => (
    <div style={{ width: 300 }}>
      <List {...(props.segmented ? { variant: 'segmented' as const } : { dividers: props.dividers })}>
        <ListItem className="cur">
          <ListItemLeading><StarIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction href="#a" current>Actual</ListItemAction></ListItemHeadline>
          <ListItemSupporting>Apoyo</ListItemSupporting>
        </ListItem>
        <ListItem className="other">
          <ListItemLeading><StarIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction href="#b">Otro</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem className="off">
          <ListItemLeading><StarIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction disabled>No disponible</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem className="cb">
          <Checkbox defaultChecked><ListItemHeadline>Marcado</ListItemHeadline></Checkbox>
        </ListItem>
      </List>
    </div>
  )

  test('seleccionado (aria-current o casilla marcada) en Highlight con el contenido en HighlightText', async () => {
    const c = await render(nav())
    for (const sel of ['.cur', '.cb']) {
      expect(style(q(c, sel)).backgroundColor, sel).toBe(systemColor('Highlight'))
      expect(style(q(c, `${sel} .mk-list-item-headline`)).color, sel).toBe(systemColor('HighlightText'))
    }
    expect(style(q(c, '.cur .mk-list-item-leading')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.cur .mk-list-item-supporting')).color).toBe(systemColor('HighlightText'))
  })

  test('casilla del inicio (ListItemCheckbox) marcada: la fila en Highlight y el check en HighlightText con borde', async () => {
    const c = await render(
      <List>
        <ListItem className="sel">
          <ListItemLeading variant="avatar"><ListItemCheckbox label="Seleccionar" defaultChecked>AB</ListItemCheckbox></ListItemLeading>
          <ListItemHeadline><ListItemAction href="#s">Correo</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem className="dis">
          <ListItemLeading variant="avatar"><ListItemCheckbox label="Deshabilitada" defaultChecked disabled>CD</ListItemCheckbox></ListItemLeading>
          <ListItemHeadline><ListItemAction href="#d">Otro</ListItemAction></ListItemHeadline>
        </ListItem>
      </List>,
    )
    expect(style(q(c, '.sel')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.sel .mk-list-item-headline')).color).toBe(systemColor('HighlightText'))
    const check = style(q(c, '.sel .mk-list-item-checkbox-check'))
    expect(check.color).toBe(systemColor('HighlightText'))
    expect([check.outlineStyle, check.outlineColor]).toEqual(['solid', systemColor('HighlightText')])
    // Deshabilitada: GrayText sin opacidad, y la fila no se pinta como seleccionada.
    expect(style(q(c, '.dis .mk-list-item-checkbox')).opacity).toBe('1')
    expect(style(q(c, '.dis .mk-list-item-checkbox-check')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.dis')).backgroundColor).not.toBe(systemColor('Highlight'))
  })

  test('arrastrado: contorno de 2 px en Highlight por dentro', async () => {
    const c = await render(
      <List>
        <ListItem className="drag" data-dragged=""><ListItemHeadline>Arrastrado</ListItemHeadline></ListItem>
      </List>,
    )
    const s = style(q(c, '.drag'))
    expect([s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset]).toEqual([
      'solid',
      '2px',
      systemColor('Highlight'),
      '-2px',
    ])
  })

  test('con el puntero, contorno de 2 px en Highlight por dentro', async () => {
    const c = await render(nav())
    await userEvent.hover(q(c, '.other'))
    const s = style(q(c, '.other'))
    expect(s.outlineWidth).toBe('2px')
    expect(s.outlineColor).toBe(systemColor('Highlight'))
    expect(s.outlineOffset).toBe('-2px')
  })

  test('deshabilitado en GrayText, sin la opacidad que lo haría casi invisible', async () => {
    const c = await render(nav())
    expect(style(q(c, '.off .mk-list-item-headline')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-list-item-headline')).opacity).toBe('1')
    expect(style(q(c, '.off .mk-list-item-leading')).color).toBe(systemColor('GrayText'))
  })

  test('segmentada: cada bloque con el contorno CanvasText de Group; el seleccionado sigue en Highlight', async () => {
    const c = await render(nav({ segmented: true }))
    const s = style(q(c, '.other'))
    expect(s.outlineStyle).toBe('solid')
    expect(s.outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '.cur')).backgroundColor).toBe(systemColor('Highlight'))
  })

  // Los divisores son un borde de color outline-variant: el reemplazo por CanvasText lo hace el
  // navegador (no WebKit, que no reemplaza colores).
  test.skipIf(!autoForced)('los divisores son un borde visible en CanvasText', async () => {
    const c = await render(nav({ dividers: true }))
    const line = getComputedStyle(q(c, '.other'), '::before')
    expect(line.borderTopStyle).toBe('solid')
    expect(line.borderTopColor).toBe(systemColor('CanvasText'))
  })
})

describe('Chips', () => {
  test('todos los estilos tienen contorno ButtonText de 1 px, también el elevated y el seleccionado', async () => {
    const c = await render(
      <ChipGroup aria-label="Chips">
        <AssistChip className="as">Asistir</AssistChip>
        <AssistChip className="el" variant="elevated">Elevado</AssistChip>
        <SuggestionChip className="su">Sugerir</SuggestionChip>
        <FilterChip className="fi">Filtro</FilterChip>
        <InputChip className="in" onRemove={() => {}}><ChipAvatar>A</ChipAvatar>Ana</InputChip>
      </ChipGroup>,
    )
    for (const sel of ['.as', '.el', '.su', '.fi', '.in']) {
      const s = style(q(c, sel))
      expect(s.outlineStyle, sel).toBe('solid')
      expect(s.outlineWidth, sel).toBe('1px')
      expect(s.outlineColor, sel).toBe(systemColor('ButtonText'))
      if (autoForced) expect(s.boxShadow, sel).toBe('none')
    }
  })

  test('seleccionado en Highlight con texto, marca y quitar en HighlightText', async () => {
    const c = await render(
      <div>
        <FilterChip className="fi" selected>Filtro</FilterChip>
        <SuggestionChip className="su" selected>Sí</SuggestionChip>
        <InputChip className="in" selected onRemove={() => {}}>Ana</InputChip>
      </div>,
    )
    for (const sel of ['.fi', '.su', '.in']) {
      expect(style(q(c, sel)).backgroundColor, sel).toBe(systemColor('Highlight'))
      expect(style(q(c, sel)).outlineColor, sel).toBe(systemColor('Highlight'))
      expect(style(q(c, sel)).color, sel).toBe(systemColor('HighlightText'))
    }
    expect(style(q(c, '.fi .mk-chip-check')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.in .mk-input-chip-remove')).color).toBe(systemColor('HighlightText'))
  })

  test('como enlace se ve como chip: contenido ButtonText, no LinkText', async () => {
    const c = await render(<AssistChip href="#x" className="a">Ver mapa</AssistChip>)
    expect(style(q(c, '.a')).color).toBe(systemColor('ButtonText'))
    expect(style(q(c, '.a')).outlineColor).toBe(systemColor('ButtonText'))
  })

  test('deshabilitado en GrayText, también seleccionado y el quitar del input', async () => {
    const c = await render(
      <div>
        <AssistChip className="as" disabled>A</AssistChip>
        <FilterChip className="fi" selected disabled>F</FilterChip>
        <InputChip className="in" disabled onRemove={() => {}}>I</InputChip>
      </div>,
    )
    for (const sel of ['.as', '.fi', '.in']) {
      expect(style(q(c, sel)).color, sel).toBe(systemColor('GrayText'))
      expect(style(q(c, sel)).outlineColor, sel).toBe(systemColor('GrayText'))
    }
    expect(style(q(c, '.fi .mk-chip-check')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.in .mk-input-chip-remove')).color).toBe(systemColor('GrayText'))
  })
})

describe('Tooltip', () => {
  test('plain y rich tienen contorno CanvasText de 1 px (el navegador quita fondo y sombra)', async () => {
    const c = await render(
      <div style={{ padding: 200 }}>
        <Tooltip defaultOpen><IconButton label="Editar"><StarIcon /></IconButton></Tooltip>
        <RichTooltip defaultOpen>
          <RichTooltipTrigger><IconButton label="Info"><StarIcon /></IconButton></RichTooltipTrigger>
          <RichTooltipContent>
            <RichTooltipSubhead>Título</RichTooltipSubhead>
            <RichTooltipSupporting>Texto</RichTooltipSupporting>
          </RichTooltipContent>
        </RichTooltip>
      </div>,
    )
    for (const sel of ['.mk-plain-tooltip', '.mk-rich-tooltip']) {
      const s = style(q(c, sel))
      expect(s.outlineStyle, sel).toBe('solid')
      expect(s.outlineWidth, sel).toBe('1px')
      expect(s.outlineColor, sel).toBe(systemColor('CanvasText'))
    }
    // WebKit no reemplaza los colores (ver arriba): el texto del sistema solo donde existe el modo.
    if (autoForced) {
      expect(style(q(c, '.mk-plain-tooltip')).color).toBe(systemColor('CanvasText'))
      expect(style(q(c, '.mk-plain-tooltip')).backgroundColor).toBe(systemColor('Canvas'))
    }
  })
})

describe('Snackbar', () => {
  test('contorno CanvasText de 1 px (el navegador quita fondo y sombra), fijo y en el host', async () => {
    const queue = createSnackbarQueue()
    void queue.show({ message: 'Foto archivada', action: 'Deshacer' })
    const c = await render(
      <SnackbarHost queue={queue}>
        <Snackbar className="static">
          <SnackbarMessage>Foto archivada</SnackbarMessage>
          <SnackbarAction>Deshacer</SnackbarAction>
          <SnackbarClose />
        </Snackbar>
      </SnackbarHost>,
    )
    const host = q(c, '.mk-snackbar[popover]')
    await expect.poll(() => host.matches(':popover-open')).toBe(true)
    for (const el of [q(c, '.static'), host]) {
      const s = style(el)
      expect(s.outlineStyle).toBe('solid')
      expect(s.outlineWidth).toBe('1px')
      expect(s.outlineColor).toBe(systemColor('CanvasText'))
    }
    // WebKit no reemplaza los colores (ver arriba): los del sistema solo donde existe el modo.
    if (autoForced) {
      expect(style(q(c, '.static')).backgroundColor).toBe(systemColor('Canvas'))
      expect(style(q(c, '.static .mk-snackbar-message')).color).toBe(systemColor('CanvasText'))
      expect(style(q(c, '.static .mk-snackbar-action')).color).toBe(systemColor('ButtonText'))
    }
  })
})

describe('Tabs', () => {
  const bar = (variant: 'primary' | 'secondary') => (
    <div style={{ width: 400 }}>
      <Tabs defaultValue="a">
        <TabList variant={variant} aria-label="Secciones">
          <Tab value="a" className="on"><HomeIcon />Inicio</Tab>
          <Tab value="b" className="off"><StarIcon />Favoritos</Tab>
          <Tab value="c" className="dis" disabled>Buscar</Tab>
        </TabList>
      </Tabs>
    </div>
  )

  for (const variant of ['primary', 'secondary'] as const) {
    test(`${variant}: borde inferior CanvasText; elegida con indicador, etiqueta e icono en Highlight; deshabilitada en GrayText`, async () => {
      const c = await render(bar(variant))
      const list = style(q(c, '[role="tablist"]'))
      expect(list.borderBottomStyle).toBe('solid')
      expect(list.borderBottomWidth).toBe('1px')
      expect(list.borderBottomColor).toBe(systemColor('CanvasText'))
      const ind = q(c, '.on .mk-tab-indicator')
      expect(style(ind).backgroundColor).toBe(systemColor('Highlight'))
      expect(style(ind).opacity).toBe('1')
      expect(ind.getBoundingClientRect().height).toBeGreaterThan(1)
      expect(style(q(c, '.off .mk-tab-indicator')).opacity).toBe('0')
      expect(style(q(c, '.on .mk-tab-label')).color).toBe(systemColor('Highlight'))
      expect(style(q(c, '.on .mk-tab-icon')).color).toBe(systemColor('Highlight'))
      expect(style(q(c, '.dis .mk-tab-label')).color).toBe(systemColor('GrayText'))
      // La sin elegir queda con el color de botón del sistema, distinto del de la elegida.
      if (autoForced) {
        expect(style(q(c, '.off .mk-tab-label')).color).toBe(systemColor('ButtonText'))
        expect(systemColor('ButtonText')).not.toBe(systemColor('Highlight'))
      }
    })
  }

  test('TabNav: el enlace actual con indicador y etiqueta en Highlight', async () => {
    const c = await render(
      <TabNav aria-label="Cuenta">
        <TabLink href="#a" current className="on">Perfil</TabLink>
        <TabLink href="#b" className="off">Pagos</TabLink>
      </TabNav>,
    )
    expect(style(q(c, '.on .mk-tab-indicator')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.on .mk-tab-label')).color).toBe(systemColor('Highlight'))
    if (autoForced) expect(style(q(c, '.off .mk-tab-label')).color).toBe(systemColor('LinkText'))
  })
})

describe('Carousel', () => {
  test('cada ítem tiene un borde CanvasText (el fondo se pierde) y el foco de la acción es Highlight', async () => {
    const c = await render(
      <div style={{ inlineSize: 412 }}>
        <Carousel label="Destacados">
          <CarouselItem><a href="#f1">Uno</a></CarouselItem>
          <CarouselItem><a href="#f2">Dos</a></CarouselItem>
        </Carousel>
      </div>,
    )
    const surface = q(c, '.mk-carousel-item-surface')
    expect(style(surface).borderTopStyle).toBe('solid')
    expect(style(surface).borderTopWidth).toBe('1px')
    expect(style(surface).borderTopColor).toBe(systemColor('CanvasText'))
    const link = q(c, '.mk-carousel-item a')
    ;(link.focus as (o: object) => void)({ focusVisible: true })
    expect(style(link).outlineColor).toBe(systemColor('Highlight'))
  })
})

describe('TopAppBar', () => {
  test('borde inferior CanvasText (el fondo forzado borra el cambio de color al desplazar) y fondo Canvas opaco, también en la banda', async () => {
    const c = await render(
      <div className="scroller" style={{ width: 360, height: 300, overflow: 'auto' }}>
        <TopAppBar size="md">
          <TopAppBarLeading><IconButton label="Volver"><HomeIcon /></IconButton></TopAppBarLeading>
          <TopAppBarTitle>Bandeja</TopAppBarTitle>
          <TopAppBarActions><IconButton label="Favorito"><StarIcon /></IconButton></TopAppBarActions>
        </TopAppBar>
        <div style={{ height: 2000 }} />
      </div>,
    )
    const header = q(c, '.mk-top-app-bar')
    for (const top of [0, 500]) {
      q(c, '.scroller').scrollTop = top
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const line = getComputedStyle(header, '::after')
      expect(line.borderBottomStyle, `desplazado ${top}`).toBe('solid')
      expect(line.borderBottomWidth).toBe('1px')
      expect(line.borderBottomColor).toBe(systemColor('CanvasText'))
      // Sin la animación del color: el fondo es Canvas opaco y la banda (::before) lo hereda, así
      // el título que se colapsa no se ve a través de la fila de iconos.
      expect(style(header).animationName).toBe('none')
      expect(style(header).backgroundColor).toBe(systemColor('Canvas'))
      expect(getComputedStyle(header, '::before').backgroundColor).toBe(systemColor('Canvas'))
    }
    if (autoForced) expect(style(q(c, '.mk-top-app-bar-title')).color).toBe(systemColor('CanvasText'))
  })
})

describe('Toolbar', () => {
  test('contorno CanvasText en la docked y la floating (el navegador quita fondo y sombra); seleccionados en Highlight y deshabilitados en GrayText', async () => {
    const c = await render(
      <>
        {(['docked', 'floating'] as const).map((variant) => (
          <Toolbar key={variant} label={variant} variant={variant} color="vibrant" className={variant}>
            <IconButton className="on" label="Favorito" selected><StarIcon filled /></IconButton>
            <IconButton className="off" label="Guardar" selected={false}><StarIcon /></IconButton>
            <IconButton className="dis" label="Borrar" disabled><StarIcon /></IconButton>
            <Button className="t-on" selected>Vista</Button>
          </Toolbar>
        ))}
      </>,
    )
    for (const sel of ['.docked', '.floating']) {
      const bar = q(c, sel)
      expect(style(bar).outlineStyle, sel).toBe('solid')
      expect(style(bar).outlineWidth).toBe('1px')
      expect(style(bar).outlineColor).toBe(systemColor('CanvasText'))
      for (const on of ['.on', '.t-on']) {
        expect(style(q(c, `${sel} ${on}`)).backgroundColor, `${sel} ${on}`).toBe(systemColor('Highlight'))
        expect(style(q(c, `${sel} ${on}`)).color).toBe(systemColor('HighlightText'))
      }
      expect(style(q(c, `${sel} .off`)).backgroundColor).not.toBe(systemColor('Highlight'))
      expect(style(q(c, `${sel} .dis`)).color).toBe(systemColor('GrayText'))
    }
    if (autoForced) expect(style(q(c, '.floating')).backgroundColor).toBe(systemColor('Canvas'))
  })
})

describe('Search', () => {
  const search = (view: 'docked' | 'full-screen' = 'docked') => (
    <Search view={view} defaultValue="ma">
      <SearchBar label="Buscar">
        <SearchBarLeading><StarIcon /></SearchBarLeading>
      </SearchBar>
      <SearchView>
        <SearchSuggestion value="mandarina" className="a" />
        <SearchSuggestion value="manzana" className="b" />
        <SearchSuggestion value="mango" className="off" disabled />
      </SearchView>
    </Search>
  )

  test('la barra y la lista con contorno CanvasText (el navegador quita los fondos y la sombra)', async () => {
    const c = await render(search())
    const bar = q(c, '.mk-search-bar')
    expect(style(bar).outlineStyle).toBe('solid')
    expect(style(bar).outlineWidth).toBe('1px')
    expect(style(bar).outlineColor).toBe(systemColor('CanvasText'))
    await userEvent.click(q(c, '.mk-search-input'))
    const list = q(c, '.mk-search-results')
    expect(style(list).borderTopStyle).toBe('solid')
    expect(style(list).borderTopColor).toBe(systemColor('CanvasText'))
  })

  test('la sugerencia activa en Highlight con el texto en HighlightText; la deshabilitada en GrayText', async () => {
    const c = await render(search())
    await userEvent.click(q(c, '.mk-search-input'))
    await userEvent.keyboard('{ArrowDown}')
    expect(style(q(c, '.a')).backgroundColor).toBe(systemColor('Highlight'))
    expect(style(q(c, '.a .mk-list-item-headline')).color).toBe(systemColor('HighlightText'))
    expect(style(q(c, '.b')).backgroundColor).not.toBe(systemColor('Highlight'))
    expect(style(q(c, '.off .mk-list-item-headline')).color).toBe(systemColor('GrayText'))
    expect(style(q(c, '.off .mk-list-item-headline')).opacity).toBe('1')
  })

  test('con el puntero, contorno de 2 px en Highlight por dentro', async () => {
    const c = await render(search())
    await userEvent.click(q(c, '.mk-search-input'))
    await userEvent.hover(q(c, '.b'))
    const s = style(q(c, '.b'))
    expect(s.outlineWidth).toBe('2px')
    expect(s.outlineColor).toBe(systemColor('Highlight'))
    expect(s.outlineOffset).toBe('-2px')
  })

  test('el foco por teclado se ve: el anillo de la barra es un contorno en un color del sistema', async () => {
    const c = await render(search())
    ;(q(c, '.mk-search-input') as HTMLInputElement).focus()
    const ring = q(c, '.mk-search-bar > .mk-focus-ring')
    expect(style(ring).opacity).toBe('1')
    expect(style(ring).outlineStyle).toBe('solid')
    if (autoForced) expect(style(ring).outlineColor).not.toBe(style(q(c, '.mk-search-bar')).backgroundColor)
  })

  test('a pantalla completa: la barra de la vista y la lista con contorno', async () => {
    const c = await render(search('full-screen'))
    await userEvent.click(q(c, '.mk-search-input'))
    const view = q(c, '.mk-search-view')
    expect(style(q(view, '.mk-search-bar')).outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(view, '.mk-search-view-results')).borderTopColor).toBe(systemColor('CanvasText'))
  })

  test('dentro del TopAppBar, sin la animación del color (el fondo forzado la borraría)', async () => {
    const c = await render(
      <div style={{ height: 300, overflow: 'auto' }}>
        <TopAppBar>
          <Search>
            <SearchBar label="Buscar" />
          </Search>
        </TopAppBar>
        <div style={{ height: 1000 }} />
      </div>,
    )
    expect(style(q(c, '.mk-search-bar')).animationName).toBe('none')
  })
})

describe('PaneScaffold', () => {
  afterEach(async () => {
    await page.viewport(414, 896)
    await expect.poll(() => window.innerWidth).toBe(414)
  })

  test('desde 600, los paneles con superficie se marcan con un contorno CanvasText; la lista y la ventana compacta no', async () => {
    await page.viewport(900, 800)
    await expect.poll(() => window.innerWidth).toBe(900)
    const c = await render(
      <PaneScaffold pane="list" style={{ height: 400 }}>
        <Pane name="list" />
        <Pane name="detail" />
      </PaneScaffold>,
    )
    const detail = style(q(c, '[data-pane="detail"]'))
    expect(detail.outlineStyle).toBe('solid')
    expect(detail.outlineColor).toBe(systemColor('CanvasText'))
    expect(style(q(c, '[data-pane="list"]')).outlineStyle).toBe('none')
    await page.viewport(414, 896)
    await expect.poll(() => window.innerWidth).toBe(414)
    expect(style(q(c, '[data-pane="list"]')).outlineStyle).toBe('none')
  })
})
