// Revisión automática de accesibilidad (axe-core) de todos los componentes, en sus estados
// principales y en los dos temas. El contraste se mide sobre el fondo `surface` del tema.

import type { ReactNode } from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { page, server, userEvent } from 'vitest/browser'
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
  AddIcon,
  Avatar,
  Badge,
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
  ModalNavigationRailClose,
  NavigationSuite,
  NavigationSuiteHeader,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  MenuIcon,
  SettingsIcon,
  Button,
  CancelIcon,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupLabel,
  CheckboxGroupSupporting,
  RadioButton,
  RadioGroup,
  RadioGroupLabel,
  RadioGroupSupporting,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogHeadline,
  DialogIcon,
  DialogSupporting,
  DeleteIcon,
  IconButton,
  Menu,
  MenuContent,
  MenuDivider,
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
  MoreVertIcon,
  EditIcon,
  ExtendedFab,
  Fab,
  CheckIcon,
  SearchIcon,
  StarIcon,
  Switch,
  Slider,
  SliderLabel,
  RangeSlider,
  RangeSliderLabel,
  RangeSliderStart,
  RangeSliderEnd,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldLeading,
  TextFieldSupporting,
  TextFieldTrailing,
  Icon,
  LoadingIndicator,
  LinearProgressIndicator,
  CircularProgressIndicator,
  Shape,
  Divider,
  DividerSubhead,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardMedia,
  CardPrimaryAction,
  CardSubhead,
  Stack,
  Group,
  List,
  ListItem,
  ListItemAction,
  ListItemDetails,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSummary,
  ListItemSupporting,
  ListItemTrailing,
  InfoIcon,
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
  SnackbarHost,
  SnackbarMessage,
  createSnackbarQueue,
  Tab,
  TabLink,
  TabList,
  TabNav,
  TabPanel,
  Tabs,
  Toolbar,
  ButtonGroup,
  ButtonGroupIconItem,
  ButtonGroupItem,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  FabMenu,
  FabMenuContent,
  FabMenuItem,
  FabMenuTrigger,
  ToolbarDock,
  ToolbarLayout,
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
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectLabel,
  SelectLeading,
  SelectOption,
  SelectSupporting,
  TimeInput,
  TimeInputLabel,
  TimeInputSupporting,
  TimeScroll,
  TimeScrollLabel,
  TimeScrollSupporting,
  ScrollField,
  TimePickerDialog,
  DatePicker,
  DateInput,
  DateInputLabel,
  DateInputSupporting,
  DateInputCalendar,
  DateInputTrailing,
  TodayIcon,
  DatePickerDialog,
  DatePickerHeader,
  DatePickerHeadline,
  ArrowBackIcon,
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  SideSheet,
  SideSheetActions,
  SideSheetBack,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
  Pane,
  PaneScaffold,
  ListItemCheckbox,
  NavigationSuiteBarFab,
  VisuallyHidden,
  Text,
} from '../index.ts'
import { a11yViolations } from './a11y.ts'
import { render } from './render.tsx'
import '../shapes.css'

const THEMES = ['light', 'dark'] as const

function Themed({ theme, children }: { theme: (typeof THEMES)[number]; children: ReactNode }) {
  return (
    <main
      data-theme={theme}
      style={{ background: 'var(--md-sys-color-surface)', color: 'var(--md-sys-color-on-surface)', padding: 16 }}
    >
      {children}
    </main>
  )
}

const GALLERIES: Record<string, ReactNode> = {
  Avatar: (
    <>
      <Avatar label="Ana Ruiz">AR</Avatar>
      <Avatar size={32}>AR</Avatar>
      <Avatar size={24} alt="Persona sin foto" />
      <a href="#ana"><Avatar label="Ana Ruiz" /></a>
    </>
  ),
  Button: (
    <>
      {(['filled', 'tonal', 'outlined', 'elevated', 'text'] as const).map((v) => (
        <Button key={v} variant={v}><AddIcon />{v}</Button>
      ))}
      {(['filled', 'tonal', 'outlined', 'elevated'] as const).map((v) => (
        <span key={v}>
          <Button variant={v} selected>{v} sí</Button>
          <Button variant={v} selected={false}>{v} no</Button>
        </span>
      ))}
      <Button disabled>Deshabilitado</Button>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Button key={s} size={s}>{s}</Button>)}
      {(['filled', 'tonal', 'outlined', 'elevated', 'text'] as const).map((v) => (
        <Button key={`${v}-link`} variant={v} href={`#${v}`}>{v} enlace</Button>
      ))}
      {(['filled', 'tonal', 'outlined', 'elevated', 'text'] as const).map((v) => (
        <Button key={`${v}-error`} variant={v} color="error">{v} error</Button>
      ))}
    </>
  ),
  IconButton: (
    <>
      {(['standard', 'filled', 'tonal', 'outlined'] as const).map((v) => (
        <span key={v}>
          <IconButton variant={v} label={`${v} común`}><StarIcon /></IconButton>
          <IconButton variant={v} label={`${v} seleccionado`} selected><StarIcon filled /></IconButton>
          <IconButton variant={v} label={`${v} sin seleccionar`} selected={false}><StarIcon /></IconButton>
        </span>
      ))}
      <IconButton label="Deshabilitado" disabled><StarIcon /></IconButton>
      {(['standard', 'filled', 'tonal', 'outlined'] as const).map((v) => (
        <IconButton key={v} variant={v} label={`${v} enlace`} href={`#${v}`}><StarIcon /></IconButton>
      ))}
    </>
  ),
  Fab: (
    <>
      {(['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary'] as const).map((v) => (
        <span key={v}>
          <Fab color={v} label={`Redactar ${v}`}><EditIcon /></Fab>
          <ExtendedFab color={v}><EditIcon />Redactar {v}</ExtendedFab>
        </span>
      ))}
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <span key={s}>
          <Fab size={s} label={`Nuevo ${s}`} lowered><AddIcon /></Fab>
          <ExtendedFab size={s}><AddIcon />Nuevo {s}</ExtendedFab>
          <ExtendedFab size={s} expanded={false}><AddIcon />Nuevo contraído {s}</ExtendedFab>
        </span>
      ))}
      <Fab label="Nuevo enlace" href="#nuevo"><AddIcon /></Fab>
      <ExtendedFab href="#redactar"><EditIcon />Redactar enlace</ExtendedFab>
    </>
  ),
  Checkbox: (
    <>
      <Checkbox>Sin marcar</Checkbox>
      <Checkbox defaultChecked>Marcado</Checkbox>
      <Checkbox indeterminate>Indeterminado</Checkbox>
      <Checkbox error>Con error</Checkbox>
      <Checkbox disabled defaultChecked>Deshabilitado</Checkbox>
      <CheckboxGroup error>
        <CheckboxGroupLabel>Cuentas que avisan</CheckboxGroupLabel>
        <Checkbox>Trabajo</Checkbox>
        <Checkbox>Casa</Checkbox>
        <CheckboxGroupSupporting>Elegí al menos una</CheckboxGroupSupporting>
      </CheckboxGroup>
      <CheckboxGroup disabled orientation="horizontal">
        <CheckboxGroupLabel>Días</CheckboxGroupLabel>
        <Checkbox defaultChecked>Lunes</Checkbox>
        <Checkbox>Martes</Checkbox>
        <CheckboxGroupSupporting>Deshabilitado</CheckboxGroupSupporting>
      </CheckboxGroup>
    </>
  ),
  RadioButton: (
    <>
      <RadioGroup defaultValue="retiro">
        <RadioGroupLabel>Envío</RadioGroupLabel>
        <RadioButton value="retiro">Retiro en el local</RadioButton>
        <RadioButton value="domicilio">A domicilio</RadioButton>
        <RadioButton value="correo" disabled>Correo</RadioButton>
      </RadioGroup>
      <RadioGroup aria-label="Talle" disabled orientation="horizontal" defaultValue="m">
        <RadioButton value="s">Chico</RadioButton>
        <RadioButton value="m">Mediano</RadioButton>
      </RadioGroup>
      <RadioButton name="suelto" value="si">Suelto</RadioButton>
      <RadioGroup error>
        <RadioGroupLabel>Avisos</RadioGroupLabel>
        <RadioButton value="todo">Todo</RadioButton>
        <RadioButton value="nada">Nada</RadioButton>
        <RadioGroupSupporting>Elegí una opción</RadioGroupSupporting>
      </RadioGroup>
      <RadioGroup aria-label="Frecuencia" disabled defaultValue="dia">
        <RadioButton value="dia">Diaria</RadioButton>
        <RadioGroupSupporting>Deshabilitado</RadioGroupSupporting>
      </RadioGroup>
    </>
  ),
  Switch: (
    <>
      <Switch>Desactivado</Switch>
      <Switch defaultChecked>Activado</Switch>
      <Switch icons>Con iconos</Switch>
      <Switch icons defaultChecked>Con iconos activado</Switch>
      <Switch disabled>Deshabilitado</Switch>
    </>
  ),
  Slider: (
    <>
      <Slider label="Volumen" defaultValue={40} />
      <span id="brillo">Brillo</span>
      <Slider aria-labelledby="brillo" size="md" step={10} ticks defaultValue={60} format={(v) => `${v} %`} />
      <Slider label="Balance" centered min={-50} max={50} defaultValue={-10} />
      <Slider label="Deshabilitado" disabled defaultValue={30} />
      <Slider label="Vertical" orientation="vertical" size="lg" defaultValue={70} />
      <RangeSlider aria-label="Precio" defaultValue={[20, 80]}>
        <RangeSliderStart label="Precio mínimo" name="desde" />
        <RangeSliderEnd label="Precio máximo" name="hasta" />
      </RangeSlider>
      <RangeSlider defaultValue={[30, 60]} disabled orientation="vertical">
        <RangeSliderStart aria-label="Desde" />
        <RangeSliderEnd aria-label="Hasta" />
      </RangeSlider>
      <Slider defaultValue={50}>
        <SliderLabel>Con etiqueta</SliderLabel>
      </Slider>
      <Slider disabled defaultValue={50}>
        <SliderLabel>Con etiqueta deshabilitado</SliderLabel>
      </Slider>
      <RangeSlider defaultValue={[20, 40]}>
        <RangeSliderLabel>Horas</RangeSliderLabel>
        <RangeSliderStart aria-label="Desde la hora" />
        <RangeSliderEnd aria-label="Hasta la hora" />
      </RangeSlider>
    </>
  ),
  TextField: (
    <>
      {(['filled', 'outlined'] as const).map((v) => (
        <div key={v}>
          <TextField variant={v}>
            <TextFieldLeading><SearchIcon /></TextFieldLeading>
            <TextFieldLabel>Buscar {v}</TextFieldLabel>
            <TextFieldInput defaultValue="yerba" />
            <TextFieldTrailing><IconButton label="Borrar"><CancelIcon /></IconButton></TextFieldTrailing>
            <TextFieldSupporting>Mínimo 3 letras</TextFieldSupporting>
          </TextField>
          <TextField variant={v} error>
            <TextFieldLabel>Usuario {v}</TextFieldLabel>
            <TextFieldInput defaultValue="x" />
            <TextFieldSupporting>No disponible</TextFieldSupporting>
          </TextField>
          <TextField variant={v} disabled>
            <TextFieldLabel>Deshabilitado {v}</TextFieldLabel>
            <TextFieldInput />
          </TextField>
        </div>
      ))}
    </>
  ),
  NavigationBar: (
    <>
      {(['vertical', 'horizontal'] as const).map((layout) => (
        <NavigationBar key={layout} layout={layout} aria-label={`Principal ${layout}`}>
          <NavigationBarItem href="#inicio" current>
            <NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon>
            <NavigationBarItemLabel>Inicio</NavigationBarItemLabel>
          </NavigationBarItem>
          <NavigationBarItem href="#favoritos">
            <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
            <NavigationBarItemLabel>Favoritos</NavigationBarItemLabel>
            <Badge label="3 nuevos">3</Badge>
          </NavigationBarItem>
          <NavigationBarItem href="#buscar">
            <NavigationBarItemIcon><SearchIcon /></NavigationBarItemIcon>
            <NavigationBarItemLabel>Buscar</NavigationBarItemLabel>
            <Badge label="Novedades" />
          </NavigationBarItem>
          <NavigationBarItem aria-label="Ajustes">
            <NavigationBarItemIcon><SettingsIcon /></NavigationBarItemIcon>
          </NavigationBarItem>
        </NavigationBar>
      ))}
      <NavigationBar labels="hidden" aria-label="Solo iconos">
        <NavigationBarItem href="#inicio" current>
          <NavigationBarItemIcon><HomeIcon filled /></NavigationBarItemIcon>
          <NavigationBarItemLabel>Inicio</NavigationBarItemLabel>
        </NavigationBarItem>
        <NavigationBarItem href="#favoritos">
          <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
          <NavigationBarItemLabel>Favoritos</NavigationBarItemLabel>
          <Badge label="3 nuevos">3</Badge>
        </NavigationBarItem>
      </NavigationBar>
    </>
  ),
  NavigationRail: (
    <div style={{ display: 'flex', gap: 16 }}>
      {[
        { expanded: false, variant: 'docked', align: 'top', labels: 'visible' },
        { expanded: false, variant: 'docked', align: 'middle', labels: 'hidden' },
        { expanded: true, variant: 'docked', align: 'top', labels: 'visible' },
        { expanded: true, variant: 'floating', align: 'middle', labels: 'visible' },
      ].map((o, i) => (
        <div key={i} style={{ height: 640, display: 'flex' }}>
          <NavigationRail
            id={`rail-${i}`}
            aria-label={`Riel ${i + 1}`}
            expanded={o.expanded}
            variant={o.variant as 'docked' | 'floating'}
            align={o.align as 'top' | 'middle'}
            collapsedLabels={o.labels as 'visible' | 'hidden'}
          >
            <NavigationRailHeader>
              <IconButton label={`Menú ${i + 1}`} size="md" shape="square" aria-expanded={o.expanded} aria-controls={`rail-${i}`}>
                <MenuIcon />
              </IconButton>
              <ExtendedFab expanded={o.expanded}><EditIcon />Redactar {i + 1}</ExtendedFab>
            </NavigationRailHeader>
            <NavigationRailItem href="#inicio" current>
              <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Inicio</NavigationRailItemLabel>
            </NavigationRailItem>
            <NavigationRailItem href="#favoritos">
              <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Favoritos</NavigationRailItemLabel>
              <Badge label="3 nuevos">3</Badge>
            </NavigationRailItem>
            <NavigationRailItem href="#buscar">
              <NavigationRailItemIcon><SearchIcon /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Buscar</NavigationRailItemLabel>
              <Badge label="Novedades" />
            </NavigationRailItem>
            <NavigationRailItem aria-label="Ajustes">
              <NavigationRailItemIcon><SettingsIcon /></NavigationRailItemIcon>
            </NavigationRailItem>
          </NavigationRail>
        </div>
      ))}
    </div>
  ),
  // Secciones (ítem 24d): expandido y contraído (título oculto que sigue nombrando el grupo), una
  // sección sin título y un destino suelto después.
  NavigationRailSection: (
    <div style={{ display: 'flex', gap: 16 }}>
      {[true, false].map((expanded, i) => (
        <div key={i} style={{ height: 640, display: 'flex' }}>
          <NavigationRail aria-label={`Riel con secciones ${i + 1}`} expanded={expanded}>
            <NavigationRailSection>
              <NavigationRailSectionLabel>Biblioteca</NavigationRailSectionLabel>
              <NavigationRailItem href="#albumes" current>
                <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
                <NavigationRailItemLabel>Álbumes</NavigationRailItemLabel>
              </NavigationRailItem>
              <NavigationRailItem href="#artistas">
                <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
                <NavigationRailItemLabel>Artistas</NavigationRailItemLabel>
              </NavigationRailItem>
            </NavigationRailSection>
            <NavigationRailSection>
              <NavigationRailItem href="#recientes">
                <NavigationRailItemIcon><SearchIcon /></NavigationRailItemIcon>
                <NavigationRailItemLabel>Recientes</NavigationRailItemLabel>
              </NavigationRailItem>
            </NavigationRailSection>
            <NavigationRailItem href="#ajustes">
              <NavigationRailItemIcon><SettingsIcon /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Ajustes</NavigationRailItemLabel>
            </NavigationRailItem>
          </NavigationRail>
        </div>
      ))}
    </div>
  ),
  // En columna: la ventana de las pruebas (414) es compact, así que auto y bar son barras.
  NavigationSuite: (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['auto', 'bar', 'rail'] as const).map((layout) => (
        <div key={layout} style={{ height: 400, display: 'flex', alignItems: 'flex-end' }}>
          <NavigationSuite aria-label={`Suite ${layout}`} layout={layout} style={{ flex: layout === 'rail' ? undefined : '1' }}>
            <NavigationSuiteHeader>
              <IconButton label={`Menú ${layout}`} size="md" shape="square"><MenuIcon /></IconButton>
            </NavigationSuiteHeader>
            <NavigationSuiteItem href="#inicio" current>
              <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
              <NavigationSuiteItemLabel>Inicio</NavigationSuiteItemLabel>
            </NavigationSuiteItem>
            <NavigationSuiteItem href="#favoritos">
              <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
              <NavigationSuiteItemLabel>Favoritos</NavigationSuiteItemLabel>
              <Badge label="3 nuevos">3</Badge>
            </NavigationSuiteItem>
            <NavigationSuiteItem aria-label="Ajustes">
              <NavigationSuiteItemIcon><SettingsIcon /></NavigationSuiteItemIcon>
            </NavigationSuiteItem>
          </NavigationSuite>
        </div>
      ))}
      {(['auto', 'rail'] as const).map((layout) => (
        <div key={`hidden-${layout}`} style={{ height: 400, display: 'flex', alignItems: 'flex-end', position: 'relative' }}>
          <NavigationSuite aria-label={`Iconos ${layout}`} layout={layout} labels="hidden" style={{ flex: layout === 'rail' ? undefined : '1' }}>
            <NavigationSuiteBarFab>
              <ExtendedFab><EditIcon />Redactar {layout}</ExtendedFab>
            </NavigationSuiteBarFab>
            <NavigationSuiteItem href="#bandeja" current>
              <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
              <NavigationSuiteItemLabel>Bandeja</NavigationSuiteItemLabel>
            </NavigationSuiteItem>
            <NavigationSuiteItem href="#destacados">
              <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
              <NavigationSuiteItemLabel>Destacados</NavigationSuiteItemLabel>
              <Badge label="3 nuevos">3</Badge>
            </NavigationSuiteItem>
          </NavigationSuite>
        </div>
      ))}
    </div>
  ),
  Icon: (
    <>
      <Icon label="Favorito"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /></svg></Icon>
      <span><Icon><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /></svg></Icon> Decorativo</span>
    </>
  ),
  // Shape es decoración: un avatar lleva el texto alternativo en la imagen, o role="img" con
  // nombre en la forma; un fondo de icono deja el icono decorativo.
  Shape: (
    <>
      <Shape shape="cookie-9-sided" style={{ width: 48, height: 48 }}>
        <img alt="Ana" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
      </Shape>
      <Shape shape="heart" role="img" aria-label="Favorito" style={{ width: 48, height: 48, background: 'var(--md-sys-color-primary)' }} />
      <Shape shape="sunny" style={{ width: 48, height: 48, background: 'var(--md-sys-color-primary-container)', color: 'var(--md-sys-color-on-primary-container)' }}>
        <StarIcon />
      </Shape>
    </>
  ),
  // La vertical lleva aria-orientation sobre el rol separator implícito del <hr>: axe tiene que
  // aceptarlo (aria-allowed-attr). El subtítulo deja la línea oculta y el encabezado visible.
  Divider: (
    <>
      <p>Arriba</p>
      <Divider />
      <Divider inset="start" />
      <Divider inset="both" decorative />
      <div style={{ display: 'flex', height: 40 }}>
        <span>Izquierda</span>
        <Divider orientation="vertical" />
        <Divider orientation="vertical" inset="both" />
        <span>Derecha</span>
      </div>
      <DividerSubhead><h2>Recientes</h2></DividerSubhead>
    </>
  ),
  LoadingIndicator: (
    <>
      <LoadingIndicator label="Cargando" />
      <LoadingIndicator contained label="Actualizando" />
      <LoadingIndicator value={0.4} label="Subiendo foto" />
      <LoadingIndicator contained value={1} label="Listo" />
      <span id="a11y-li-label">Sincronizando</span>
      <LoadingIndicator aria-labelledby="a11y-li-label" />
    </>
  ),
  ProgressIndicator: (
    <>
      <LinearProgressIndicator label="Subiendo foto" value={0.4} />
      <LinearProgressIndicator label="Cargando" wavy thickness={8} />
      <LinearProgressIndicator label="Copiando" value={0.6} wavy />
      <CircularProgressIndicator label="Actualizando" />
      <CircularProgressIndicator label="Descargando" value={0.6} wavy thickness={8} />
      <span id="a11y-lp-label">foto.jpg</span>
      <LinearProgressIndicator aria-labelledby="a11y-lp-label" value={0.3} />
      <span id="a11y-cp-label">Copia de seguridad</span>
      <CircularProgressIndicator aria-labelledby="a11y-cp-label" />
    </>
  ),
  // Tarjetas en los tres estilos: superficie, enlace, botón (también deshabilitado) y horizontal, con
  // controles adentro que no quedan anidados en la acción principal (axe: nested-interactive).
  Card: (
    <>
      {(['elevated', 'filled', 'outlined'] as const).map((v) => (
        <Card key={v} variant={v}>
          <CardHeader>
            <Shape shape="circle" aria-hidden="true" style={{ width: 40, height: 40, background: 'var(--md-sys-color-primary)' }} />
            <CardHeadline><CardPrimaryAction href={`#${v}`}>Tarjeta {v}</CardPrimaryAction></CardHeadline>
            <CardSubhead>Subtítulo</CardSubhead>
            <IconButton label={`Más opciones de ${v}`} size="sm"><MoreVertIcon /></IconButton>
          </CardHeader>
          <CardMedia><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" /></CardMedia>
          <CardContent>
            <CardHeadline level={4}>Contenido</CardHeadline>
            <CardSubhead>Subtítulo del contenido</CardSubhead>
            <p>Texto de apoyo.</p>
            <CardActions>
              <Button variant="outlined" size="sm">Compartir {v}</Button>
              <Button size="sm">Abrir {v}</Button>
            </CardActions>
          </CardContent>
        </Card>
      ))}
      <Card variant="filled">
        <CardContent>
          <CardHeadline>Superficie</CardHeadline>
          <p>Sin acción principal.</p>
        </CardContent>
      </Card>
      <Card variant="outlined" orientation="horizontal">
        <CardHeader>
          <CardHeadline><CardPrimaryAction>Botón horizontal</CardPrimaryAction></CardHeadline>
          <CardSubhead>Subtítulo</CardSubhead>
        </CardHeader>
        <CardMedia><img alt="Miniatura" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" /></CardMedia>
      </Card>
      <Card>
        <CardContent>
          <CardHeadline><CardPrimaryAction disabled>Acción no disponible</CardPrimaryAction></CardHeadline>
          <p>No disponible.</p>
        </CardContent>
      </Card>
    </>
  ),
  // List: los cinco casos de semántica (contenido, enlaces con aria-current, acciones con un
  // IconButton secundario y una deshabilitada, selección con casilla, radio y switch, y acordeón),
  // estándar y segmentada: sin interactivos anidados (axe: nested-interactive) ni etiquetas vacías.
  List: (
    <>
      <List aria-label="Contactos" dividers>
        <ListItem>
          <ListItemLeading variant="avatar"><span aria-hidden="true">AR</span></ListItemLeading>
          <ListItemOverline>Equipo</ListItemOverline>
          <ListItemHeadline>Ana Rivas</ListItemHeadline>
          <ListItemSupporting>ana@example.com</ListItemSupporting>
          <ListItemTrailing>Admin</ListItemTrailing>
        </ListItem>
      </List>
      <List variant="segmented" aria-label="Mensajes">
        <ListItem>
          <ListItemLeading><StarIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction href="#m1" current>Reunión del jueves</ListItemAction></ListItemHeadline>
          <ListItemSupporting>Ana Rivas</ListItemSupporting>
          <ListItemTrailing>10:24</ListItemTrailing>
        </ListItem>
        <ListItem>
          <ListItemHeadline><ListItemAction href="#m2">Fotos del viaje</ListItemAction></ListItemHeadline>
          <ListItemTrailing><IconButton label="Más opciones de Fotos del viaje" size="sm"><MoreVertIcon /></IconButton></ListItemTrailing>
        </ListItem>
      </List>
      <List aria-label="Acciones">
        <ListItem>
          <ListItemLeading><EditIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction>Editar</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem>
          <ListItemLeading><DeleteIcon /></ListItemLeading>
          <ListItemHeadline><ListItemAction disabled>Borrar</ListItemAction></ListItemHeadline>
        </ListItem>
      </List>
      <List variant="segmented" aria-label="Orden">
        <ListItem data-dragged=""><ListItemLeading><StarIcon /></ListItemLeading><ListItemHeadline>Arrastrado</ListItemHeadline><ListItemSupporting>Lo mueve la app</ListItemSupporting></ListItem>
        <ListItem><ListItemHeadline>Quieto</ListItemHeadline></ListItem>
      </List>
      <List variant="segmented" aria-label="Compras">
        <ListItem><Checkbox defaultChecked><ListItemHeadline>Leche</ListItemHeadline><ListItemSupporting>1 unidad</ListItemSupporting></Checkbox></ListItem>
        <ListItem><Checkbox disabled><ListItemHeadline>Pan</ListItemHeadline></Checkbox></ListItem>
        <ListItem><Switch defaultChecked><ListItemHeadline>Avisarme</ListItemHeadline></Switch></ListItem>
      </List>
      <RadioGroup name="a11y-list-envio" defaultValue="correo">
        <RadioGroupLabel>Envío</RadioGroupLabel>
        <List>
          <ListItem><RadioButton value="correo"><ListItemHeadline>Correo</ListItemHeadline></RadioButton></ListItem>
          <ListItem><RadioButton value="retiro"><ListItemHeadline>Retiro</ListItemHeadline></RadioButton></ListItem>
        </List>
      </RadioGroup>
      <Text variant="display-small" level={2} adaptive>Resumen</Text>
      <Text variant="title-medium" render={<p />}>Semana del 7 de diciembre</Text>
      <Text variant="body-medium">Tres reuniones y un turno con el dentista.</Text>
      <VisuallyHidden render={<h2 />}>Bandeja de entrada</VisuallyHidden>
      <List variant="segmented" aria-label="Correos">
        <ListItem>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label="Seleccionar Reunión" defaultChecked>AR</ListItemCheckbox>
          </ListItemLeading>
          <ListItemOverline>Ana · 10 min</ListItemOverline>
          <ListItemHeadline><ListItemAction href="#c1">Reunión</ListItemAction></ListItemHeadline>
          <ListItemSupporting>Nos vemos el jueves</ListItemSupporting>
        </ListItem>
        <ListItem>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label="Seleccionar Fotos">LM</ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#c2" current>Fotos</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label="Seleccionar Viaje" defaultChecked>VJ</ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#c5" current>Viaje (abierto y elegido, M31)</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem>
          <ListItemLeading>
            <ListItemCheckbox label="Seleccionar Archivo" disabled><StarIcon /></ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#c3">Archivo</ListItemAction></ListItemHeadline>
        </ListItem>
        <ListItem>
          <ListItemLeading><Checkbox aria-label="Seleccionar Informe" defaultChecked /></ListItemLeading>
          <ListItemHeadline><ListItemAction href="#c4">Informe</ListItemAction></ListItemHeadline>
        </ListItem>
      </List>
      <List variant="segmented" aria-label="Preguntas">
        <ListItem>
          <ListItemDetails open name="a11y-faq">
            <ListItemSummary><ListItemHeadline>¿Cuánto tarda?</ListItemHeadline></ListItemSummary>
            <p>Entre 2 y 5 días.</p>
          </ListItemDetails>
        </ListItem>
        <ListItem>
          <ListItemDetails name="a11y-faq">
            <ListItemSummary><ListItemHeadline>¿Puedo devolverlo?</ListItemHeadline></ListItemSummary>
            <p>Sí, en 30 días.</p>
          </ListItemDetails>
        </ListItem>
      </List>
    </>
  ),
  // Chips: toolbar con nombre, toggles, enlaces, input con quitar (aria-labelledby) y avatar.
  Chips: (
    <>
      <ChipGroup aria-label="Acciones">
        <AssistChip><AddIcon />Agendar</AssistChip>
        <AssistChip variant="elevated" href="#mapa">Ver mapa</AssistChip>
        <AssistChip disabled>No disponible</AssistChip>
        <SuggestionChip>Dale</SuggestionChip>
        <SuggestionChip selected>Me parece bien</SuggestionChip>
      </ChipGroup>
      <ChipGroup aria-label="Dieta" selectionMode="multiple" defaultValue={['vegano']} layout="scroll">
        <FilterChip value="vegano">Vegano</FilterChip>
        <FilterChip value="sin-tacc" variant="elevated">Sin TACC</FilterChip>
        <FilterChip value="kosher" disabled>Kosher</FilterChip>
      </ChipGroup>
      <ChipGroup aria-label="Destinatarios">
        <InputChip onRemove={() => {}}><ChipAvatar>A</ChipAvatar>Ana</InputChip>
        <InputChip selected onRemove={() => {}}><SearchIcon />Búsqueda</InputChip>
        <InputChip removeOnly onRemove={() => {}}>Etiqueta</InputChip>
        <InputChip disabled onRemove={() => {}}>Bea</InputChip>
      </ChipGroup>
    </>
  ),
  // Tabs: primary con icono, insignia, solo icono con aria-label y una deshabilitada (con paneles
  // ocultos y desmontados); secondary scrollable; y la barra de enlaces con aria-current.
  Tabs: (
    <>
      <Tabs defaultValue="inicio">
        <TabList aria-label="Secciones">
          <Tab value="inicio"><HomeIcon />Inicio<Badge label="Novedades" /></Tab>
          <Tab value="favoritos"><StarIcon />Favoritos<Badge label="3 nuevos">3</Badge></Tab>
          <Tab value="buscar" aria-label="Buscar"><SearchIcon /></Tab>
          <Tab value="ajustes" disabled>Ajustes</Tab>
        </TabList>
        <TabPanel value="inicio">Inicio</TabPanel>
        <TabPanel value="favoritos">Favoritos</TabPanel>
        <TabPanel value="buscar" unmount>Buscar</TabPanel>
        <TabPanel value="ajustes">Ajustes</TabPanel>
      </Tabs>
      <Tabs defaultValue="b">
        <TabList variant="secondary" layout="scrollable" aria-label="Más">
          {['a', 'b', 'c', 'd', 'e', 'f'].map((v) => <Tab key={v} value={v}>{`Sección ${v}`}</Tab>)}
        </TabList>
        {['a', 'b', 'c', 'd', 'e', 'f'].map((v) => <TabPanel key={v} value={v}>{v}</TabPanel>)}
      </Tabs>
      <TabNav aria-label="Cuenta">
        <TabLink href="#perfil" current>Perfil</TabLink>
        <TabLink href="#pagos">Pagos</TabLink>
      </TabNav>
    </>
  ),
  // TopAppBar: small con inicio, subtítulo y acciones; centrado; medium y large con subtítulo
  // (sus copias para la barra colapsada están ocultas para la accesibilidad); small con imagen.
  // Dentro de <main> no son regiones banner (la galería renderiza varias).
  Carousel: (
    <>
      <div style={{ inlineSize: 412 }}>
        <Carousel aria-labelledby="car-t">
          <div>
            <h2 id="car-t">Destacados</h2>
            <CarouselPrevious />
            <CarouselNext />
          </div>
          {[1, 2, 3, 4].map((i) => (
            <CarouselItem key={i} aria-label={`Nota ${i}`}>
              <a href={`#nota-${i}`}><CarouselItemText>{`Nota ${i}`}</CarouselItemText></a>
            </CarouselItem>
          ))}
        </Carousel>
      </div>
      <div style={{ inlineSize: 412 }}>
        <Carousel label="Estrenos" layout="center-aligned-hero">
          {[1, 2, 3, 4].map((i) => (
            <CarouselItem key={i}><a href={`#estreno-${i}`}><CarouselItemText>{`Estreno ${i}`}</CarouselItemText></a></CarouselItem>
          ))}
        </Carousel>
      </div>
      <div style={{ inlineSize: 412 }}>
        <Carousel label="Recientes" layout="uncontained">
          {[1, 2, 3].map((i) => (
            <CarouselItem key={i}><CarouselItemText>{`Foto ${i}`}</CarouselItemText></CarouselItem>
          ))}
        </Carousel>
      </div>
    </>
  ),
  TopAppBar: (
    <>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TopAppBar key={size} size={size} centered={size === 'sm'} scrollBehavior="none">
          <TopAppBarLeading><IconButton label="Volver"><ArrowBackIcon /></IconButton></TopAppBarLeading>
          <TopAppBarTitle level={2}>{`Bandeja ${size}`}</TopAppBarTitle>
          <TopAppBarSubtitle>3 sin leer</TopAppBarSubtitle>
          <TopAppBarActions>
            <IconButton label="Buscar"><SearchIcon /></IconButton>
            <IconButton label="Más opciones"><MoreVertIcon /></IconButton>
          </TopAppBarActions>
        </TopAppBar>
      ))}
      <TopAppBar>
        <TopAppBarTitle level={2}>
          <svg viewBox="0 0 120 40" role="img" aria-label="Logo"><rect width="120" height="40" rx="20" /></svg>
        </TopAppBarTitle>
      </TopAppBar>
    </>
  ),
  // ButtonGroup: standard con acciones y connected con selección simple y múltiple (toggles
  // aria-pressed), icon items con nombre, un deshabilitado, vertical y un toolbar con nombre.
  ButtonGroup: (
    <>
      <ButtonGroup label="Edición">
        <Button variant="tonal">Copiar</Button>
        <IconButton variant="tonal" label="Compartir"><StarIcon /></IconButton>
      </ButtonGroup>
      <ButtonGroup variant="connected" label="Vista" selectionMode="single" required defaultValue="week">
        <ButtonGroupItem value="day">Día</ButtonGroupItem>
        <ButtonGroupItem value="week">Semana</ButtonGroupItem>
        <ButtonGroupItem value="month" disabled>Mes</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup variant="connected" label="Formato" selectionMode="multiple" defaultValue={['b']}>
        <ButtonGroupIconItem value="b" label="Negrita"><EditIcon /></ButtonGroupIconItem>
        <ButtonGroupIconItem value="i" label="Cursiva"><StarIcon /></ButtonGroupIconItem>
      </ButtonGroup>
      <ButtonGroup variant="connected" orientation="vertical" label="Orden" selectionMode="single" defaultValue="a">
        <ButtonGroupItem value="a" size="md" shape="square">Nombre</ButtonGroupItem>
        <ButtonGroupItem value="b" size="md" shape="square">Fecha</ButtonGroupItem>
      </ButtonGroup>
    </>
  ),
  // SplitButton: los cuatro estilos, un tamaño grande, uno deshabilitado entero, uno con la acción
  // deshabilitada, uno agrupado con nombre y uno con el menú abierto (aria-expanded y el menú con el
  // nombre del disparador).
  SplitButton: (
    <>
      {(['filled', 'tonal', 'elevated', 'outlined'] as const).map((variant) => (
        <SplitButton key={variant} variant={variant}>
          <SplitButtonAction><EditIcon />Editar {variant}</SplitButtonAction>
          <Menu>
            <SplitButtonTrigger label={`Más opciones ${variant}`} />
            <MenuContent><MenuItem>Duplicar</MenuItem></MenuContent>
          </Menu>
        </SplitButton>
      ))}
      <SplitButton size="lg" variant="tonal" role="group" aria-label="Envío">
        <SplitButtonAction>Enviar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger />
          <MenuContent><MenuItem>Programar</MenuItem></MenuContent>
        </Menu>
      </SplitButton>
      <SplitButton disabled>
        <SplitButtonAction>Guardar</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label="Más opciones de guardado" />
          <MenuContent><MenuItem>Guardar como</MenuItem></MenuContent>
        </Menu>
      </SplitButton>
      <SplitButton variant="outlined">
        <SplitButtonAction disabled>Publicar</SplitButtonAction>
        <Menu defaultOpen>
          <SplitButtonTrigger label="Más opciones de publicación" />
          <MenuContent><MenuItem>Publicar más tarde</MenuItem><MenuItem>Vista previa</MenuItem></MenuContent>
        </Menu>
      </SplitButton>
    </>
  ),
  // FabMenu: los tres colores cerrados (nombre propio y por defecto) y uno abierto (aria-expanded, el
  // menú con el nombre del FAB, el botón de cerrar y un elemento deshabilitado).
  FabMenu: (
    <>
      {(['primary', 'secondary'] as const).map((variant) => (
        <FabMenu key={variant} color={`${variant}-container`}>
          <FabMenuTrigger label={`Crear ${variant}`}><StarIcon /></FabMenuTrigger>
          <FabMenuContent><FabMenuItem><EditIcon />Nota</FabMenuItem></FabMenuContent>
        </FabMenu>
      ))}
      <div style={{ paddingBlockStart: 200, display: 'flex', justifyContent: 'flex-end' }}>
        <FabMenu color="tertiary-container" defaultOpen>
          <FabMenuTrigger size="md"><StarIcon /></FabMenuTrigger>
          <FabMenuContent>
            <FabMenuItem><EditIcon />Nota</FabMenuItem>
            <FabMenuItem disabled><StarIcon />Favorito</FabMenuItem>
          </FabMenuContent>
        </FabMenu>
      </div>
    </>
  ),
  // Toolbar: docked y floating (horizontal y vertical), Standard y Vibrant, con toggles
  // (aria-pressed) seleccionados y no, un deshabilitado por aria-disabled que sigue siendo parada, un
  // Button toggle, un menú de más acciones y el FAB acompañante fuera del role="toolbar".
  Toolbar: (
    <>
      {(['standard', 'vibrant'] as const).map((color) => (
        <Toolbar key={color} label={`Edición ${color}`} variant="docked" color={color}>
          <IconButton label="Editar"><EditIcon /></IconButton>
          <IconButton label="Favorito" selected><StarIcon filled /></IconButton>
          <IconButton label="Compartir" selected={false}><StarIcon /></IconButton>
          <IconButton label="Borrar" aria-disabled><StarIcon /></IconButton>
          <Button selected>Vista</Button>
        </Toolbar>
      ))}
      <ToolbarDock>
        <Button variant="tonal" size="sm">Mensajes nuevos</Button>
        <Toolbar label="Redactar" variant="docked">
          <IconButton label="Adjuntar"><EditIcon /></IconButton>
          <Button>Enviar</Button>
        </Toolbar>
      </ToolbarDock>
      <ToolbarLayout>
        <Toolbar label="Formato" color="vibrant">
          <IconButton label="Negrita" selected><EditIcon /></IconButton>
          <Menu>
            <MenuTrigger><IconButton label="Más opciones"><MoreVertIcon /></IconButton></MenuTrigger>
            <MenuContent><MenuItem>Archivar</MenuItem></MenuContent>
          </Menu>
        </Toolbar>
        <Fab label="Nuevo" color="tertiary-container"><StarIcon /></Fab>
      </ToolbarLayout>
      <Toolbar label="Herramientas" orientation="vertical">
        <IconButton label="Lápiz" selected><EditIcon /></IconButton>
        <IconButton label="Goma"><StarIcon /></IconButton>
      </Toolbar>
      <Toolbar label="Capas" orientation="vertical" side="start">
        <IconButton label="Mostrar"><EditIcon /></IconButton>
      </Toolbar>
      {/* Contraída hacia el FAB: la barra queda inerte y el FAB, accesible. */}
      <ToolbarLayout defaultExpanded={false}>
        <Toolbar label="Edición contraída">
          <IconButton label="Copiar"><EditIcon /></IconButton>
        </Toolbar>
        <Fab label="Redactar" color="secondary-container"><EditIcon /></Fab>
      </ToolbarLayout>
    </>
  ),
  // Stack y Group no agregan roles: la semántica la da el elemento de render (lista) o el rol y el
  // nombre que pasa el uso (grupo de botones). Bloques con fondo y texto on-surface.
  Layout: (
    <>
      <Stack gap={200}>
        <Stack render={<ul aria-label="Pasos" />} direction="row" gap={100} wrap>
          <li>Uno</li>
          <li>Dos</li>
        </Stack>
        <Stack switchAt="20rem" gap={100} render={<nav aria-label="Secciones" />}>
          <a href="#a">Inicio</a>
          <a href="#b">Ayuda</a>
        </Stack>
        <Group orientation="vertical" render={<ul aria-label="Ajustes" />}>
          {['Wi-Fi', 'Bluetooth', 'Pantalla'].map((t) => (
            <li key={t} style={{ padding: 16, background: 'var(--md-sys-color-surface-container)', color: 'var(--md-sys-color-on-surface)' }}>{t}</li>
          ))}
        </Group>
        <VisuallyHidden revealOnFocus>
          <a href="#contenido">Saltar al contenido</a>
        </VisuallyHidden>
        <p>
          Descargar<VisuallyHidden> el informe anual</VisuallyHidden>
        </p>
        <Group role="group" aria-label="Vista del calendario">
          <Button variant="tonal" selected>Día</Button>
          <Button variant="tonal" selected={false}>Semana</Button>
          <Button variant="tonal" selected={false}>Mes</Button>
        </Group>
      </Stack>
    </>
  ),
}

describe('Accesibilidad automática (axe-core)', () => {
  for (const [name, gallery] of Object.entries(GALLERIES)) {
    for (const theme of THEMES) {
      test(`${name}, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        const c = await render(<Themed theme={theme}>{gallery}</Themed>)
        expect(await a11yViolations(c)).toEqual([])
      })
    }
  }

  for (const theme of THEMES) {
    for (const alert of [false, true]) {
      test(`Dialog${alert ? ' de alerta' : ''}, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        const c = await render(
          <Themed theme={theme}>
            <Dialog open alert={alert}>
              <DialogIcon><DeleteIcon /></DialogIcon>
              <DialogHeadline>¿Eliminar archivo?</DialogHeadline>
              <DialogContent>
                <DialogSupporting>No se puede deshacer.</DialogSupporting>
              </DialogContent>
              <DialogActions>
                <Button variant="text">Cancelar</Button>
                <Button variant="text">Eliminar</Button>
              </DialogActions>
            </Dialog>
          </Themed>,
        )
        expect(await a11yViolations(c)).toEqual([])
      })
    }
  }

  // Pantalla completa: cabecera (cerrar, título, acción) y un formulario que se desplaza; también el
  // `auto` en una ventana ancha (básico con la misma cabecera).
  for (const theme of THEMES) {
    for (const view of ['full-screen', 'auto'] as const) {
      test(`Dialog a pantalla completa (${view === 'full-screen' ? 'siempre' : 'auto, ventana ancha'}), tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        if (view === 'auto') {
          await page.viewport(1024, 800)
          await expect.poll(() => window.innerWidth).toBe(1024)
        }
        try {
          const c = await render(
            <Themed theme={theme}>
              <Dialog open view={view}>
                <DialogHeader>
                  <DialogClose />
                  <DialogHeadline>Nuevo evento</DialogHeadline>
                  <Button variant="text">Guardar</Button>
                </DialogHeader>
                <DialogContent>
                  {Array.from({ length: 20 }, (_, i) => (
                    <p key={i}>
                      <label>
                        Campo {i + 1} <input />
                      </label>
                    </p>
                  ))}
                </DialogContent>
              </Dialog>
            </Themed>,
          )
          expect(await a11yViolations(c)).toEqual([])
        } finally {
          if (view === 'auto') {
            await page.viewport(414, 896)
            await expect.poll(() => window.innerWidth).toBe(414)
          }
        }
      })
    }
  }

  for (const theme of THEMES) {
    test(`ModalNavigationRail, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <ModalNavigationRail open>
            <NavigationRailHeader><ModalNavigationRailClose /></NavigationRailHeader>
            <NavigationRailItem href="#inicio" current>
              <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Inicio</NavigationRailItemLabel>
            </NavigationRailItem>
            <NavigationRailItem href="#favoritos">
              <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
              <NavigationRailItemLabel>Favoritos</NavigationRailItemLabel>
              <Badge label="3 nuevos">3</Badge>
            </NavigationRailItem>
            {/* Con secciones (ítem 24d). */}
            <NavigationRailSection>
              <NavigationRailSectionLabel>Listas</NavigationRailSectionLabel>
              <NavigationRailItem href="#recientes">
                <NavigationRailItemLabel>Recientes</NavigationRailItemLabel>
              </NavigationRailItem>
            </NavigationRailSection>
          </ModalNavigationRail>
        </Themed>,
      )
      expect(await a11yViolations(c)).toEqual([])
    })
  }

  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    for (const tall of [false, true]) {
      test(`BottomSheet ${tall ? 'parcial' : 'expandido'}, tema ${themeName}`, async () => {
        const c = await render(
          <Themed theme={theme}>
            <BottomSheet open>
              <BottomSheetHandle />
              <BottomSheetTitle>Compartir</BottomSheetTitle>
              <BottomSheetContent>
                <List>
                  {Array.from({ length: tall ? 30 : 3 }, (_, i) => (
                    <ListItem key={i}>
                      <ListItemHeadline>
                        <ListItemAction>Destino {i + 1}</ListItemAction>
                      </ListItemHeadline>
                    </ListItem>
                  ))}
                </List>
              </BottomSheetContent>
            </BottomSheet>
          </Themed>,
        )
        expect(await a11yViolations(c)).toEqual([])
      })
    }
    for (const modal of [true, false]) {
      test(`SideSheet ${modal ? 'modal' : 'standard'}, tema ${themeName}`, async () => {
        const c = await render(
          <Themed theme={theme}>
            <SideSheet {...(modal ? { open: true } : { modal: false })}>
              <SideSheetHeader>
                <SideSheetBack />
                <SideSheetTitle>Filtros</SideSheetTitle>
                <SideSheetClose />
              </SideSheetHeader>
              <SideSheetContent>
                <p>Contenido del sheet.</p>
              </SideSheetContent>
              <SideSheetActions>
                <Button size="sm">Aplicar</Button>
                <Button size="sm" variant="outlined">Cancelar</Button>
              </SideSheetActions>
            </SideSheet>
          </Themed>,
        )
        expect(await a11yViolations(c)).toEqual([])
      })
    }
  }

  for (const theme of THEMES) {
    for (const variant of ['standard', 'vibrant'] as const) {
      test(`Menu ${variant} abierto, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        const c = await render(
          <Themed theme={theme}>
            <Menu defaultOpen>
              <MenuTrigger><IconButton label="Más opciones"><MoreVertIcon /></IconButton></MenuTrigger>
              <MenuContent color={variant}>
                <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Editar<MenuItemTrailing>Ctrl+E</MenuItemTrailing></MenuItem>
                <MenuItem disabled><MenuItemLeading><DeleteIcon /></MenuItemLeading>Eliminar</MenuItem>
                <MenuDivider />
                <MenuItem type="radio" selected><MenuItemLeading><CheckIcon /></MenuItemLeading>Por nombre</MenuItem>
                <MenuItem type="radio" selected={false}><MenuItemLeading />Por fecha</MenuItem>
                <MenuDivider />
                <MenuItem type="checkbox" selected={false}>Mostrar ocultos</MenuItem>
              </MenuContent>
            </Menu>
          </Themed>,
        )
        expect(await a11yViolations(c)).toEqual([])
      })

      // Con grupos (ADR-0039): role="group" con nombre por su etiqueta, un grupo sin etiqueta, un
      // divisor dentro de un grupo y elementos con texto de apoyo (descripción).
      test(`Menu ${variant} con grupos abierto, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        const c = await render(
          <Themed theme={theme}>
            <Menu defaultOpen>
              <MenuTrigger><IconButton label="Más opciones"><MoreVertIcon /></IconButton></MenuTrigger>
              <MenuContent color={variant}>
                <MenuGroup>
                  <MenuGroupLabel>Ordenar por</MenuGroupLabel>
                  <MenuItem type="radio" selected><MenuItemLeading><CheckIcon /></MenuItemLeading>Nombre<MenuItemSupporting>De la A a la Z</MenuItemSupporting></MenuItem>
                  <MenuItem type="radio" selected={false}><MenuItemLeading />Fecha</MenuItem>
                  <MenuDivider />
                  <MenuItem type="checkbox" selected={false}>Mostrar ocultos</MenuItem>
                </MenuGroup>
                <MenuGroup>
                  <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Editar<MenuItemSupporting>Cambia el título</MenuItemSupporting></MenuItem>
                  <MenuItem disabled><MenuItemLeading><DeleteIcon /></MenuItemLeading>Eliminar</MenuItem>
                </MenuGroup>
              </MenuContent>
            </Menu>
          </Themed>,
        )
        expect(await a11yViolations(c)).toEqual([])
      })
    }
  }

  // Submenús (ADR-0040): el disparador (menuitem con aria-haspopup, aria-expanded y aria-controls) con el
  // submenú abierto, dentro de un grupo y con un submenú que tiene grupos y uno deshabilitado.
  for (const theme of THEMES) {
    for (const variant of ['standard', 'vibrant'] as const) {
      test(`Menu ${variant} con un submenú abierto, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        const c = await render(
          <Themed theme={theme}>
            <div style={{ padding: 40 }}>
              <Menu defaultOpen>
                <MenuTrigger><IconButton label="Más opciones"><MoreVertIcon /></IconButton></MenuTrigger>
                <MenuContent color={variant}>
                  <MenuGroup>
                    <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Editar</MenuItem>
                    <MenuSub defaultOpen>
                      <MenuSubTrigger><MenuItemLeading><CheckIcon /></MenuItemLeading>Ordenar por<MenuItemSupporting>Nombre</MenuItemSupporting></MenuSubTrigger>
                      <MenuSubContent>
                        <MenuGroup>
                          <MenuGroupLabel>Campo</MenuGroupLabel>
                          <MenuItem type="radio" selected>Nombre</MenuItem>
                          <MenuItem type="radio" selected={false}>Fecha</MenuItem>
                        </MenuGroup>
                        <MenuGroup><MenuItem type="checkbox" selected={false}>Invertir</MenuItem></MenuGroup>
                      </MenuSubContent>
                    </MenuSub>
                    <MenuSub>
                      <MenuSubTrigger disabled>Exportar</MenuSubTrigger>
                      <MenuSubContent><MenuItem>PDF</MenuItem></MenuSubContent>
                    </MenuSub>
                  </MenuGroup>
                </MenuContent>
              </Menu>
            </div>
          </Themed>,
        )
        await expect.poll(() => c.querySelector('.mk-menu-sub')?.matches(':popover-open')).toBe(true)
        expect(await a11yViolations(c)).toEqual([])
      })
    }
  }

  for (const theme of THEMES) {
    test(`Tooltip plain y rich abiertos, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <div style={{ padding: 120, display: 'flex', gap: 160 }}>
            <Tooltip defaultOpen><IconButton label="Editar"><EditIcon /></IconButton></Tooltip>
            <Tooltip text="Se guarda también en la nube"><Button>Guardar</Button></Tooltip>
            <RichTooltip defaultOpen>
              <RichTooltipTrigger><IconButton label="Qué son las copias"><InfoIcon /></IconButton></RichTooltipTrigger>
              <RichTooltipContent>
                <RichTooltipSubhead>Copias automáticas</RichTooltipSubhead>
                <RichTooltipSupporting>Cada noche se guarda una copia.</RichTooltipSupporting>
              </RichTooltipContent>
            </RichTooltip>
          </div>
        </Themed>,
      )
      expect(await a11yViolations(c)).toEqual([])
    })

    test(`RichTooltip con acciones abierto, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <div style={{ padding: 200 }}>
            <RichTooltip defaultOpen>
              <RichTooltipTrigger><IconButton label="Ajustes de copias"><InfoIcon /></IconButton></RichTooltipTrigger>
              <RichTooltipContent>
                <RichTooltipSubhead>Copias automáticas</RichTooltipSubhead>
                <RichTooltipSupporting>Podés cambiar la hora o desactivarlas.</RichTooltipSupporting>
                <RichTooltipActions>
                  <Button variant="text">Configurar</Button>
                  <Button variant="text">Más información</Button>
                </RichTooltipActions>
              </RichTooltipContent>
            </RichTooltip>
          </div>
        </Themed>,
      )
      expect(await a11yViolations(c)).toEqual([])
    })
  }

  for (const theme of THEMES) {
    test(`Snackbar en el host (con acción y cerrar) y fijos, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
      const queue = createSnackbarQueue()
      void queue.show({ message: 'Foto archivada', action: 'Deshacer' })
      const c = await render(
        <Themed theme={theme}>
          <SnackbarHost queue={queue}>
            <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
              <Snackbar><SnackbarMessage>Solo texto</SnackbarMessage></Snackbar>
              <Snackbar><SnackbarMessage>Con cerrar</SnackbarMessage><SnackbarClose /></Snackbar>
              <Snackbar actionOnNewLine>
                <SnackbarMessage>Acción larga debajo del texto</SnackbarMessage>
                <SnackbarAction>Reintentar ahora</SnackbarAction>
                <SnackbarClose />
              </Snackbar>
            </div>
          </SnackbarHost>
        </Themed>,
      )
      await expect.poll(() => c.querySelector('.mk-snackbar[popover]')?.matches(':popover-open')).toBe(true)
      await expect.poll(() => c.querySelector('[role="status"]')?.textContent).toBe('Foto archivada Deshacer')
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})

// PaneScaffold: lista y detalle con barra por panel, navegación y el bottom sheet standard, en una
// ventana compacta (un panel, la barra abajo) y en una ancha (dos paneles con superficie, el rail).
// Va dentro de un <div> y no del <main> de Themed: el panel actual (la lista) es el main sin role escrito por la
// app (ADR-0057; antes, la receta del ADR-0030) y el detalle es una región con nombre. Además de las reglas de
// siempre, la página entera pasa landmark-one-main: hay un main, y es el del scaffold.
describe('Accesibilidad automática (axe-core): PaneScaffold', () => {
  afterEach(async () => {
    if (window.innerWidth !== 414) {
      await page.viewport(414, 896)
      await expect.poll(() => window.innerWidth).toBe(414)
    }
  })
  for (const theme of THEMES) {
    for (const width of [414, 1000]) {
      test(`${width} px, tema ${theme === 'light' ? 'claro' : 'oscuro'}`, async () => {
        await page.viewport(width, 800)
        await expect.poll(() => window.innerWidth).toBe(width)
        const c = await render(
          <div data-theme={theme}>
            <PaneScaffold pane="list" style={{ height: 600 }}>
              <NavigationSuite aria-label="Principal">
                <NavigationSuiteItem href="#a" current>
                  <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
                  <NavigationSuiteItemLabel>Inicio</NavigationSuiteItemLabel>
                </NavigationSuiteItem>
                <NavigationSuiteItem href="#b">
                  <NavigationSuiteItemIcon><SettingsIcon /></NavigationSuiteItemIcon>
                  <NavigationSuiteItemLabel>Ajustes</NavigationSuiteItemLabel>
                </NavigationSuiteItem>
              </NavigationSuite>
              <Pane name="list" render={<section aria-label="Mensajes" />}>
                <TopAppBar><TopAppBarTitle level={2}>Mensajes</TopAppBarTitle></TopAppBar>
                <List>
                  <ListItem>
                    <ListItemHeadline><ListItemAction href="#m1" current>Reunión del jueves</ListItemAction></ListItemHeadline>
                  </ListItem>
                  <ListItem>
                    <ListItemHeadline><ListItemAction href="#m2">Fotos del viaje</ListItemAction></ListItemHeadline>
                  </ListItem>
                </List>
              </Pane>
              <Pane name="detail" render={<section aria-label="Reunión del jueves" />}>
                <TopAppBar><TopAppBarTitle>Reunión del jueves</TopAppBarTitle></TopAppBar>
                <p>Nos vemos a las diez.</p>
              </Pane>
              <BottomSheet modal={false}>
                <BottomSheetHandle />
                <BottomSheetTitle>Lugares</BottomSheetTitle>
                <BottomSheetContent><p>Cerca de acá.</p></BottomSheetContent>
              </BottomSheet>
            </PaneScaffold>
          </div>,
        )
        expect(await a11yViolations(c)).toEqual([])
        expect(c.querySelector('.mk-pane[data-pane="list"]')?.getAttribute('role')).toBe('main')
        expect(await a11yViolations(document.documentElement, { enable: ['landmark-one-main'] })).toEqual([])
      })
    }
  }
})

describe('Accesibilidad automática (axe-core): Search', () => {
  const suggestions = (
    <SearchView>
      <SearchSuggestionGroup>
        <SearchSuggestionGroupLabel>Recientes</SearchSuggestionGroupLabel>
        <SearchSuggestion value="mate" />
      </SearchSuggestionGroup>
      <SearchSuggestionGroup>
        <SearchSuggestionGroupLabel>Frutas</SearchSuggestionGroupLabel>
        <SearchSuggestion value="mandarina">
          <ListItemLeading><StarIcon /></ListItemLeading>
          <ListItemHeadline>Mandarina</ListItemHeadline>
          <ListItemSupporting>Cítrico</ListItemSupporting>
        </SearchSuggestion>
        <SearchSuggestion value="mango" disabled />
      </SearchSuggestionGroup>
    </SearchView>
  )
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`suelta, deshabilitada y en el TopAppBar, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <Search>
            <SearchBar label="Buscar en el sitio" placeholder="Buscar" name="q">
              <SearchBarLeading><IconButton label="Menú"><MenuIcon /></IconButton></SearchBarLeading>
              <SearchBarTrailing><IconButton label="Favoritos"><StarIcon /></IconButton></SearchBarTrailing>
            </SearchBar>
          </Search>
          <Search defaultValue="mate">
            <SearchBar label="Buscar (deshabilitada)" disabled />
          </Search>
          <TopAppBar scrollBehavior="none">
            <TopAppBarLeading><IconButton label="Volver"><ArrowBackIcon /></IconButton></TopAppBarLeading>
            <Search view="docked" defaultValue="m">
              <SearchBar label="Buscar en la bandeja" />
              {suggestions}
            </Search>
          </TopAppBar>
        </Themed>,
      )
      expect(await a11yViolations(c)).toEqual([])
    })
    test(`docked abierta con una sugerencia activa, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <Search view="docked" defaultValue="m">
            <SearchBar label="Buscar frutas" />
            {suggestions}
          </Search>
        </Themed>,
      )
      await userEvent.click(c.querySelector('.mk-search-input') as HTMLElement)
      await userEvent.keyboard('{ArrowDown}')
      expect(c.querySelector('[data-active]')).not.toBeNull()
      expect(await a11yViolations(c)).toEqual([])
    })
    test(`a pantalla completa abierta, con vacío y carga, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <Search view="full-screen" defaultValue="zz">
            <SearchBar label="Buscar frutas" />
            <SearchView loading />
          </Search>
        </Themed>,
      )
      await userEvent.click(c.querySelector('.mk-search-input') as HTMLElement)
      expect((c.querySelector('.mk-search-view') as HTMLDialogElement).open).toBe(true)
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})

describe('Accesibilidad automática (axe-core): Select', () => {
  const options = (
    <SelectContent>
      <SelectOption value="general">Consulta general</SelectOption>
      <SelectGroup>
        <SelectGroupLabel>Ventas</SelectGroupLabel>
        <SelectOption value="billing">Facturación</SelectOption>
        <SelectOption value="other" disabled>Otro</SelectOption>
      </SelectGroup>
    </SelectContent>
  )
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`filled y outlined: con valor, vacío, error, deshabilitado y con icono, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          {(['filled', 'outlined'] as const).map((v) => (
            <div key={v}>
              <Select variant={v} defaultValue="general" required><SelectLabel>{`Asunto ${v}`}</SelectLabel><SelectSupporting>Respondemos en 48 horas</SelectSupporting>
                {options}
              </Select>
              <Select variant={v} placeholder="Elegí uno"><SelectLabel>{`Vacío ${v}`}</SelectLabel>{options}</Select>
              <Select variant={v} error><SelectLabel>{`Error ${v}`}</SelectLabel><SelectSupporting>Obligatorio</SelectSupporting>{options}</Select>
              <Select variant={v} aria-label={`Con icono ${v}`} defaultValue="general"><SelectLeading><StarIcon /></SelectLeading>
                {options}
              </Select>
            </div>
          ))}
        </Themed>,
      )
      expect(await a11yViolations(c)).toEqual([])
    })
    // Deshabilitado, aparte y sin color-contrast: axe exime la etiqueta de un <input disabled> pero no
    // la que nombra con aria-labelledby a un combobox con aria-disabled (dibujada al 38 %, como el
    // TextField). WCAG 1.4.3 exime el texto de un componente inactivo.
    test(`deshabilitado, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          {(['filled', 'outlined'] as const).map((v) => (
            <Select key={v} variant={v} disabled defaultValue="billing"><SelectLabel>{`Deshabilitado ${v}`}</SelectLabel>
              {options}
            </Select>
          ))}
        </Themed>,
      )
      expect(await a11yViolations(c, { disable: ['color-contrast'] })).toEqual([])
    })
    test(`abierta con una opción activa, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <Select variant="outlined" defaultValue="billing"><SelectLabel>Asunto</SelectLabel>{options}</Select>
        </Themed>,
      )
      await userEvent.click(c.querySelector('[role="combobox"]') as HTMLElement)
      expect(c.querySelector('[role="combobox"]')?.getAttribute('aria-activedescendant')).toBeTruthy()
      // Firefox: el cálculo de nombre de axe (`axe.commons.text.accessibleText`) sobre el combobox
      // abierto y nombrado por aria-labelledby tira abajo la página (sin memoria), en local y en el CI
      // (comprobado el 2026-11-29: cerrado no pasa, sin aria-labelledby no pasa, en Chrome y WebKit no
      // pasa, y las llamadas nativas de visibilidad sobre la etiqueta no lo reproducen). Se saltea solo
      // esa regla (aria-input-field-name) y solo acá: el nombre del combobox lo cubren los casos cerrados
      // de esta galería y Select.test.tsx.
      const disable = server.browser === 'firefox' ? ['aria-input-field-name'] : []
      expect(await a11yViolations(c, { disable })).toEqual([])
    })
  }
})

describe('Accesibilidad automática (axe-core): TimeInput y TimePickerDialog', () => {
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`24 y 12 horas: con valor, vacío, con foco y error, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          {([24, 12] as const).map((cycle) => (
            <div key={cycle}>
              <TimeInput hourCycle={cycle} locale="en-US" defaultValue="19:05" name={`t${cycle}`} required>
                <TimeInputLabel>{`Alarma ${cycle}`}</TimeInputLabel>
                <TimeInputSupporting>Suena los días hábiles</TimeInputSupporting>
              </TimeInput>
              <TimeInput hourCycle={cycle} locale="en-US" aria-label={`Vacío ${cycle}`} />
              <TimeInput hourCycle={cycle} locale="en-US" defaultValue="03:00" error>
                <TimeInputLabel>{`Error ${cycle}`}</TimeInputLabel>
                <TimeInputSupporting>Fuera de horario</TimeInputSupporting>
              </TimeInput>
            </div>
          ))}
        </Themed>,
      )
      // Con foco en un campo (Primary Container y borde Primary).
      await userEvent.click(c.querySelector('.mk-time-input-input') as HTMLElement)
      expect(await a11yViolations(c)).toEqual([])
    })
    // Deshabilitado, sin color-contrast: WCAG 1.4.3 exime el texto de un componente inactivo, y axe no
    // exime los botones del período ni las etiquetas (como en el Select deshabilitado).
    test(`deshabilitado, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <TimeInput hourCycle={12} locale="en-US" defaultValue="19:05" disabled>
            <TimeInputLabel>Deshabilitado</TimeInputLabel>
          </TimeInput>
        </Themed>,
      )
      expect(await a11yViolations(c, { disable: ['color-contrast'] })).toEqual([])
    })
    test(`TimePickerDialog abierto, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <TimePickerDialog open>
            <DialogHeadline>Ingresá la hora</DialogHeadline>
            <DialogContent>
              <TimeInput hourCycle={12} locale="en-US" defaultValue="08:15" />
            </DialogContent>
            <DialogActions>
              <Button variant="text">Cancelar</Button>
              <Button variant="text">Aceptar</Button>
            </DialogActions>
          </TimePickerDialog>
        </Themed>,
      )
      await expect.poll(() => (c.querySelector('dialog') as HTMLDialogElement).open).toBe(true)
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})

describe('Accesibilidad automática (axe-core): TimeScroll y ScrollField', () => {
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`24 y 12 horas: con valor, vacío, con foco y error, y una ScrollField sola, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          {([24, 12] as const).map((cycle) => (
            <div key={cycle}>
              <TimeScroll hourCycle={cycle} locale="en-US" defaultValue="19:05" name={`t${cycle}`} required>
                <TimeScrollLabel>{`Alarma ${cycle}`}</TimeScrollLabel>
                <TimeScrollSupporting>Suena los días hábiles</TimeScrollSupporting>
              </TimeScroll>
              <TimeScroll hourCycle={cycle} locale="en-US" aria-label={`Vacío ${cycle}`} />
              <TimeScroll hourCycle={cycle} locale="en-US" defaultValue="03:00" error>
                <TimeScrollLabel>{`Error ${cycle}`}</TimeScrollLabel>
                <TimeScrollSupporting>Fuera de horario</TimeScrollSupporting>
              </TimeScroll>
            </div>
          ))}
          <ScrollField label="Invitados" min={1} max={12} defaultValue={2} formatValueText={(n) => `${n} invitados`} />
        </Themed>,
      )
      await userEvent.tab()
      expect(document.activeElement?.getAttribute('role')).toBe('spinbutton')
      expect(await a11yViolations(c)).toEqual([])
    })
    // Deshabilitado, sin color-contrast: WCAG 1.4.3 exime el texto de un componente inactivo (como TimeInput).
    test(`deshabilitado, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <TimeScroll hourCycle={12} locale="en-US" defaultValue="19:05" disabled>
            <TimeScrollLabel>Deshabilitado</TimeScrollLabel>
          </TimeScroll>
        </Themed>,
      )
      expect(await a11yViolations(c, { disable: ['color-contrast'] })).toEqual([])
    })
    test(`TimePickerDialog abierto con la rueda, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <TimePickerDialog open>
            <DialogHeadline>Elegí la hora</DialogHeadline>
            <DialogContent>
              <TimeScroll hourCycle={12} locale="en-US" defaultValue="08:15" />
            </DialogContent>
            <DialogActions>
              <Button variant="text">Cancelar</Button>
              <Button variant="text">Aceptar</Button>
            </DialogActions>
          </TimePickerDialog>
        </Themed>,
      )
      await expect.poll(() => (c.querySelector('dialog') as HTMLDialogElement).open).toBe(true)
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})

describe('Accesibilidad automática (axe-core): DatePicker y DatePickerDialog', () => {
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`calendario con elegido, hoy y fechas no elegibles; vista de años, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <DatePicker
            aria-label="Entrega"
            locale="en-US"
            today="2026-12-02"
            defaultValue="2026-12-15"
            min="2026-12-05"
            isDateDisabled={(d) => d === '2026-12-20'}
            name="entrega"
            required
          />
          <DatePicker aria-label="Años" locale="en-US" today="2026-12-02" className="years" />
        </Themed>,
      )
      ;(c.querySelector('.mk-date-picker-day[data-date="2026-12-16"]') as HTMLElement).focus()
      await userEvent.click(c.querySelector('.years .mk-date-picker-menu-button') as HTMLElement)
      expect(await a11yViolations(c)).toEqual([])
    })
    // Deshabilitado, sin color-contrast: WCAG 1.4.3 exime el texto de un componente inactivo.
    // variant="docked" (ADR-0058) en sus tres vistas: días, lista de meses (con meses fuera de min) y lista de años. En
    // las listas, el menu button inactivo queda deshabilitado (al 38 %, exento de 1.4.3 como componente inactivo).
    test(`docked: días, lista de meses y lista de años, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <DatePicker variant="docked" aria-label="Días" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" isDateDisabled={(d) => d === '2026-12-20'} />
          <DatePicker variant="docked" aria-label="Meses" className="months" locale="en-US" today="2026-12-02" min="2026-03-01" />
          <DatePicker variant="docked" aria-label="Años" className="years" locale="en-US" today="2026-12-02" />
        </Themed>,
      )
      await userEvent.click(c.querySelector('.months .mk-date-picker-menu-button[data-part="month"]') as HTMLElement)
      await userEvent.click(c.querySelector('.years .mk-date-picker-menu-button[data-part="year"]') as HTMLElement)
      expect(c.querySelectorAll('[role="listbox"]')).toHaveLength(2)
      expect(await a11yViolations(c)).toEqual([])
    })
    test(`deshabilitado, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <DatePicker aria-label="Deshabilitado" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" disabled />
          <DatePicker variant="docked" aria-label="Docked deshabilitado" locale="en-US" today="2026-12-02" defaultValue="2026-12-15" disabled />
        </Themed>,
      )
      expect(await a11yViolations(c, { disable: ['color-contrast'] })).toEqual([])
    })
    // DateInputCalendar (ADR-0058, entrega B): la capa docked abierta (ventana de escritorio), un diálogo no modal
    // nombrado por la etiqueta del campo, con el calendario docked y Cancel y OK; y el modal de la ventana compacta.
    test(`DateInputCalendar abierto (docked y modal), tema ${themeName}`, async () => {
      await page.viewport(1280, 900)
      await expect.poll(() => window.innerWidth).toBe(1280)
      try {
        const c = await render(
          <Themed theme={theme}>
            <DateInput locale="en-US" today="2026-12-02" defaultValue="2026-12-15">
              <DateInputLabel>Fecha de inicio</DateInputLabel>
              <DateInputCalendar defaultOpen />
              <DateInputSupporting>MM/DD/YYYY</DateInputSupporting>
            </DateInput>
          </Themed>,
        )
        await expect.poll(() => document.querySelector('.mk-date-input-calendar')?.matches(':popover-open')).toBe(true)
        expect(await a11yViolations(c)).toEqual([])
      } finally {
        await page.viewport(414, 896)
        await expect.poll(() => window.innerWidth).toBe(414)
      }
      const m = await render(
        <Themed theme={theme}>
          <DateInput locale="en-US" today="2026-12-02" defaultValue="2026-12-15">
            <DateInputLabel>Fecha de inicio</DateInputLabel>
            <DateInputCalendar defaultOpen />
          </DateInput>
        </Themed>,
      )
      await expect.poll(() => document.querySelector('dialog.mk-date-picker-dialog')?.matches(':modal')).toBe(true)
      expect(await a11yViolations(m)).toEqual([])
    })
    test(`DatePickerDialog abierto, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <DatePickerDialog open>
            <DatePickerHeader>
              <DialogHeadline>Elegí la fecha</DialogHeadline>
              <DatePickerHeadline value="2026-12-15" locale="en-US" />
              <IconButton label="Ingresar con el teclado"><EditIcon /></IconButton>
            </DatePickerHeader>
            <DialogContent>
              <DatePicker locale="en-US" today="2026-12-02" defaultValue="2026-12-15" />
            </DialogContent>
            <DialogActions>
              <Button variant="text">Cancelar</Button>
              <Button variant="text">Aceptar</Button>
            </DialogActions>
          </DatePickerDialog>
        </Themed>,
      )
      await expect.poll(() => (c.querySelector('dialog') as HTMLDialogElement).open).toBe(true)
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})

describe('Accesibilidad automática (axe-core): DateInput y el modo de texto del DatePickerDialog', () => {
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`con valor, vacío, con su etiqueta y ayuda, con el error propio y con DateInputTrailing, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <DateInput locale="en-US" defaultValue="2026-12-02" name="d1" required />
          <DateInput locale="en-US">
            <DateInputLabel>Inicio</DateInputLabel>
            <DateInputSupporting>Dentro del año</DateInputSupporting>
          </DateInput>
          <DateInput locale="en-US" className="bad" max="2026-12-31" defaultValue="2027-01-05" />
          {/* ADR-0056: con el botón de calendario al final, en reposo, en error y deshabilitado. */}
          <DateInput locale="en-US" name="d2">
            <DateInputTrailing><IconButton label="Choose from calendar" aria-haspopup="dialog"><TodayIcon /></IconButton></DateInputTrailing>
          </DateInput>
          <DateInput locale="en-US" error>
            <DateInputLabel>Fin</DateInputLabel>
            <DateInputTrailing><IconButton label="Elegir en el calendario" aria-haspopup="dialog"><TodayIcon /></IconButton></DateInputTrailing>
            <DateInputSupporting>Error de la app</DateInputSupporting>
          </DateInput>
          <DateInput locale="en-US" disabled>
            <DateInputTrailing><IconButton label="Elegir fecha" aria-haspopup="dialog" disabled><TodayIcon /></IconButton></DateInputTrailing>
          </DateInput>
          <DateInput locale="en-US">
            <DateInputTrailing><TodayIcon /></DateInputTrailing>
          </DateInput>
        </Themed>,
      )
      await userEvent.click(c.querySelector('.mk-date-input-input') as HTMLElement)
      expect(c.querySelector('.bad .mk-text-field-supporting')?.textContent).toContain('Enter a date')
      expect(await a11yViolations(c)).toEqual([])
    })
    test(`DatePickerDialog en el modo de texto, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <DatePickerDialog open>
            <DatePickerHeader>
              <DialogHeadline>Elegí la fecha</DialogHeadline>
              <DatePickerHeadline value="2026-12-15" locale="en-US" />
              <IconButton width="wide" label="Volver al calendario"><TodayIcon /></IconButton>
            </DatePickerHeader>
            <DialogContent>
              <DateInput locale="en-US" defaultValue="2026-12-15" />
            </DialogContent>
            <DialogActions>
              <Button variant="text">Cancelar</Button>
              <Button variant="text">Aceptar</Button>
            </DialogActions>
          </DatePickerDialog>
        </Themed>,
      )
      await expect.poll(() => (c.querySelector('dialog') as HTMLDialogElement).open).toBe(true)
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})

// Error del navegador en el campo (ADR-0054): después de un envío fallido, cada campo en error con aria-invalid y
// el validationMessage como descripción (en su parte de ayuda o en una línea propia).
describe('Accesibilidad automática (axe-core): error del navegador en el campo', () => {
  for (const theme of THEMES) {
    const themeName = theme === 'light' ? 'claro' : 'oscuro'
    test(`TextField, Select, DateInput, TimeInput, TimeScroll y DatePicker tras un envío fallido, tema ${themeName}`, async () => {
      const c = await render(
        <Themed theme={theme}>
          <form onSubmit={(e) => e.preventDefault()}>
            {(['filled', 'outlined'] as const).map((v) => (
              <div key={v}>
                <TextField variant={v}>
                  <TextFieldLabel>{`Nombre ${v}`}</TextFieldLabel>
                  <TextFieldInput required />
                  <TextFieldSupporting>Como en el documento</TextFieldSupporting>
                </TextField>
                <TextField variant={v}>
                  <TextFieldLabel>{`Correo ${v}`}</TextFieldLabel>
                  <TextFieldInput type="email" required />
                </TextField>
                <Select variant={v} required>
                  <SelectLabel>{`Sala ${v}`}</SelectLabel>
                  <SelectContent>
                    <SelectOption value="a">Sala A</SelectOption>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <DateInput locale="en-US" required />
            <TimeInput hourCycle={24} required>
              <TimeInputLabel>Hora</TimeInputLabel>
              <TimeInputSupporting>Todos los días</TimeInputSupporting>
            </TimeInput>
            <TimeScroll hourCycle={24} required>
              <TimeScrollLabel>Alarma</TimeScrollLabel>
              <TimeScrollSupporting>Suena los días hábiles</TimeScrollSupporting>
            </TimeScroll>
            <TimeScroll hourCycle={24} aria-label="Fin" required />
            <DatePicker aria-label="Entrega" locale="en-US" today="2026-12-02" required />
          </form>
        </Themed>,
      )
      ;(c.querySelector('form') as HTMLFormElement).requestSubmit()
      // 9 de TextField, Select, DateInput y TimeInput, y las dos ruedas de cada TimeScroll; el DatePicker solo
      // con su línea de error como descripción de la parada (ni el kit ni Compose dibujan su error).
      await expect.poll(() => c.querySelectorAll('[aria-invalid="true"]').length).toBe(13)
      await expect.poll(() => c.querySelector('.mk-date-picker[data-error]')).not.toBeNull()
      expect(await a11yViolations(c)).toEqual([])
    })
  }
})
