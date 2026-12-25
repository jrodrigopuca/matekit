# ADR-0052: Date picker con un calendario como grilla de APG, valor `"YYYY-MM-DD"`, entrada de texto con la máscara del idioma, textos de `Intl` después de hidratar y `DatePickerDialog` sobre el Dialog

- Status: accepted (2026-12-02, por el autor: las 13 decisiones abiertas como las recomienda este ADR, con el icono del kit en la 13, más el formato de entrada flexible y las funciones de conversión de abajo)
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes planas),
  [ADR-0003](0003-componentes-universales-e-interactivos.md) (qué es cliente),
  [ADR-0004](0004-fuentes-de-verdad-y-especificacion-de-color.md) (kit, Compose y sus diferencias),
  [ADR-0025](0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md) y
  [ADR-0041](0041-dialog-a-pantalla-completa-prop-view-con-auto-por-media-query-y-cabecera-propia.md) (el ciclo modal y
  la pantalla completa del Dialog, sin cambios),
  [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md) (avisos y textos por defecto),
  [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (`onValueChange(value, event)`),
  [ADR-0042](0042-time-picker-entrada-por-teclado-valor-hh-mm-spinbuttons-de-texto-e-input-oculto.md) y
  [ADR-0043](0043-time-picker-rueda-scrollfield-spinbutton-con-scroll-snapping-y-timescroll-con-el-valor-de-timeinput.md)
  (el time picker: valor como el texto del nativo, input oculto para el formulario, idioma después de hidratar, modo
  que compone la app).
- Drivers:
  - Ítem 28a del plan (riesgo alto): calendario con el patrón de grilla de APG, entrada de texto y localización con
    `Intl`, sin dependencias nuevas (ninguna librería de fechas).
  - Kit (`docs/research/05-medidas.md` § Date picker, leído por el autor el 2026-12-02): `Modal date picker` (Day, Year,
    Full-screen range), `Docked input date picker [desktop]` (Day, Month, Year), `Input date picker` (Single input,
    Range). Modal Day de 360 × 524, radio 28, `Surface Container High`; encabezado de 120 con "Select date" en Label
    Large y la fecha en Headline Large, más un icon button que cambia a la entrada de texto; fila de selección de 56
    con un "menu button" de mes y año y los botones de mes anterior y siguiente; celdas de 48 con contenedor de 40;
    elegida `Primary`/`On Primary`, hoy con borde de 1 `Primary`, el medio de un rango con banda `Secondary
    Container`.
  - Compose (`DatePicker.kt` y `tokens/DatePickerModalTokens.kt` en `76990c62ac`, 2026-11-24; `DateInput.kt` en
    `0b1b1baf3f`; `DateRangePicker.kt`, `internal/CalendarModel.kt`, `DatePickerDialog.android.kt`; detalle en
    `docs/research/07-jetpack-compose.md` § Date picker): un solo `DatePickerState` (fecha elegida, mes visible,
    `DisplayMode` `Picker`/`Input`, `yearRange` 1900–2100, `SelectableDates`, idioma) que comparten el calendario y la
    entrada de texto, con el botón de modo en el encabezado; siempre 6 filas de semanas; la selección de año
    reemplaza la grilla por una de 3 columnas; el mes y año del menu button es región viva `polite`; la entrada de
    texto es **un solo campo delineado** con la máscara del idioma (`MM/DD/YYYY`, solo dígitos, separadores puestos
    por el componente) y mensajes de error propios; el diálogo mide 360 de ancho fijo.
  - APG ("Date Picker Dialog Example" y el patrón Grid, leídos el 2026-12-02): `<table role="grid">` nombrada por el
    encabezado del mes, una sola celda con `tabindex="0"` (foco itinerante), `aria-selected` en la elegida; flechas
    (día y semana), Inicio/Fin (inicio y fin de la semana), Re Pág/Av Pág (mes, mismo día o el último del mes),
    Mayús+Re Pág/Av Pág (año), Enter/Espacio eligen; el foco entra en la fecha elegida o en la de hoy; el cambio de mes
    se anuncia con `aria-live="polite"` en el encabezado.
  - React Aria (`react-aria/src/calendar/useCalendarGrid.ts`, `useCalendarCell.ts`, `useCalendarBase.ts` y
    `react-stately/src/calendar/useCalendarState.ts`, `4693fcc844`, leídos el 2026-12-02): `gridcell` con
    `aria-selected` y adentro un botón con el nombre completo de la fecha ("Today, Wednesday, December 2, 2026");
    encabezados de los días `aria-hidden` (el nombre de cada celda ya dice el día); anuncia el mes **solo cuando
    cambia con los botones** (con el foco en la grilla el nombre de la celda ya lo dice); distingue las fechas fuera
    de `minValue`/`maxValue` (no se enfocan) de las "no disponibles" (`isDateUnavailable`: se enfocan, `aria-disabled`).
  - Sondas del 2026-12-02 en Chrome 158, Firefox 159 y WebKit 27.2 de Playwright y Node 26.11 (`docs/motores.md` §
    Idioma y fechas): `Intl.Locale.prototype.getWeekInfo()` existe en los tres; los calendarios por defecto no siempre
    son gregorianos (persa en `fa-IR` en los tres; islámico en `ar-SA` solo en WebKit); el orden y el separador de
    día, mes y año salen iguales en los tres; **el texto formateado cambia entre motores** (`de-DE`: "Mi. 2. Dez." en
    WebKit, "Mi., 2. Dez." en Chrome, Firefox y Node); `Temporal` existe en los tres de Playwright y en Node.
  - Coherencia con el time picker (ADR-0042, ADR-0043): valor como el texto del nativo, `''` mientras no hay fecha
    completa, input oculto para el formulario, idioma del navegador después de hidratar, dígitos siempre `0`–`9`
    (decisión del autor del 2026-11-30), el cambio de modo lo compone la app.

## Opciones consideradas

### Valor

| | A. `"YYYY-MM-DD"` o `''` (recomendada) | B. `Date` | C. `Temporal.PlainDate` | D. milisegundos UTC (Compose) |
|---|---|---|---|---|
| Zona horaria | No tiene: es una fecha civil | Es un instante: el día cambia según la zona (el error clásico) | No tiene | Hay que acordar "inicio del día en UTC" |
| Formulario y nativo | Es lo que envía y valida `<input type="date">` | Hay que convertir | Hay que convertir | Hay que convertir |
| Comparar y ordenar | `===`, `<` como texto (años 0001–9999) | `getTime()` | `PlainDate.compare` | Números |
| Motores | Todos | Todos | Los tres de Playwright; Safari estable sin verificar | Todos |
| Coherencia | La del `"HH:mm"` de `TimeInput` | | | |

### Entrada de texto

| | A. Un campo con la máscara del idioma (recomendada) | B. Segmentos `spinbutton` (día, mes, año) como `TimeInput` | C. `<input type="date">` nativo |
|---|---|---|---|
| Fuente | Kit (`Input date picker`, un campo) y Compose (`DateInput`, un `OutlinedTextField`) | React Aria (`DateField`); coherente en mecánica con ADR-0042 | — |
| Aspecto Material | Es el `TextField` delineado que ya existe | Tres campos que el kit no dibuja | El del navegador; segmentos sin estilo propio |
| Idioma | Orden y separador del idioma pedido (`locale`) | Igual | El del navegador, no el de la app |
| Escribir y pegar | Natural; pegar "02/12/2026" o "2026-12-02" se puede resolver | Pegar una fecha entera es difícil | Nativo |
| Costo | Medio: máscara con el cursor bien puesto | Alto: tres segmentos, el orden del idioma, saltos | Bajo, pero no es Material |

El `TimeInput` usa spinbuttons porque el kit dibuja dos campos grandes; acá el kit y Compose dibujan un campo de
texto, y la regla de ADR-0004 manda. El nativo queda como receta para filas compactas (como en la actualización
M26 del ADR-0042).

### Textos del idioma en el HTML del servidor

| | A. Todo texto de `Intl` después de hidratar (recomendada) | B. Con `locale`, en el servidor; sin `locale`, después |
|---|---|---|
| Error de hidratación | Imposible: el servidor dibuja el marco sin textos del idioma | Posible con Safari: su ICU formatea distinto que Node (sonda) |
| Lo que se ve antes de hidratar | El marco (fila de selección, fila de días y grilla de alto fijo) vacío | El calendario completo |
| Coherencia | La del `TimeInput` sin `hourCycle` | La del `TimeInput` con `locale` |

Además, **la fecha de hoy y el mes que se muestra sin valor solo se conocen en el cliente** (dependen de la zona de
quien mira): sin `value` ni `month`, el servidor no puede dibujar la grilla de todos modos.

## Decisión (propuesta)

1. **Componentes** (nombres planos, ADR-0002; los de Compose donde existen):
   - `DatePicker` (organismo, cliente): **el calendario** (el modo `Picker` de Compose sin su encabezado): la fila de
     selección (menu button de mes y año, mes anterior y siguiente), la fila de los días de la semana, la grilla del
     mes y la vista de años. Se usa en línea o dentro del diálogo. Su estructura es fija: no tiene partes.
   - `DateInput` (molécula, cliente): **la entrada de texto** (el modo `Input`): un `TextField` delineado con la
     etiqueta, la máscara del idioma como `placeholder` y el error, con las partes `DateInputLabel` y
     `DateInputSupporting` como `TimeInput`.
   - `DatePickerDialog` (organismo, universal): el `Dialog` con la clase del date picker (360 de ancho, contenido sin
     relleno, encabezado con borde inferior), sin API propia, como `TimePickerDialog`. Toma las partes del Dialog y dos
     propias:
   - `DatePickerHeader` (universal): el encabezado de 120 del kit; ubica por grilla un `DialogHeadline` ("Select
     date", que nombra el diálogo, en Label Large), un `DatePickerHeadline` y lo demás (el botón de modo) al final de
     la fila de la fecha; dibuja el borde inferior `Outline Variant`.
   - `DatePickerHeadline` (cliente): la fecha elegida en Headline Large con el formato del idioma; sin fecha, su
     texto (`placeholder`, "Selected date" por defecto, el `m3c_date_picker_headline` de Compose).
   - **Más adelante** (ver "Fuera de la primera versión"): `DateRangePicker` y `DateRangeInput` (rango), el docked.
2. **Valor:** `"YYYY-MM-DD"` (año de cuatro cifras, `0001`–`9999`) o `''`, el de `<input type="date">`, con
   `value`/`defaultValue`/`onValueChange(value, event)` en `DatePicker` y `DateInput` (`DatePickerChangeEvent`: el
   `click` o el `keydown` de la celda; `DateInputChangeEvent`: el `change` del campo). Un valor que no es una fecha
   real (`"2026-02-30"`, otro formato) se muestra vacío y avisa `MK_DATE_VALUE_INVALID` (ADR-0028). La app convierte a
   lo que use (`Temporal.PlainDate.from(value)`, su librería, su API). Sin `Date` en la API: no hay zona horaria en
   ningún lado.
3. **Límites y fechas no elegibles** (las mismas props en los dos modos):
   - `min` y `max` (`"YYYY-MM-DD"`, como el nativo; se comparan como texto). Sin ellos, el rango de años es
     1900–2100 (`DatePickerDefaults.YearRange` de Compose): el menu button necesita una lista finita.
   - `isDateDisabled(date: string) => boolean` (el `isSelectableDate` de Compose, el `isDateUnavailable` de React
     Aria): la app decide fines de semana, feriados, días ocupados. Se llama por celda visible: debe ser barata.
   - **Una fecha no elegible se enfoca igual** (con las flechas), con `aria-disabled="true"` y el aspecto
     deshabilitado, y no se elige: las flechas se mueven siempre de a un día o una semana, sin saltos que dependan de
     la app (decisión abierta 5). Fuera de `min`/`max` el foco no sale: la flecha se queda en el límite, y los botones
     de mes y las teclas de página quedan en el último mes permitido (`aria-disabled` en el botón, como el
     Carousel).
4. **Primer día de la semana:** `firstDayOfWeek` (`'mon' | 'tue' | … | 'sun'`, como React Aria) manda; si no, el del
   idioma con `new Intl.Locale(locale).getWeekInfo().firstDay` (ISO: 1 lunes … 7 domingo; también lee la extensión
   `-u-fw-` del idioma, probada en los tres); respaldo, el getter viejo `weekInfo` y, sin ninguno, lunes (ISO 8601).
   Ojo: WebKit da domingo para `zh-CN` y Chrome y Firefox lunes (sonda): un motor no es la verdad, y la app que lo
   necesite fijo pasa `firstDayOfWeek`.
5. **Idioma y formato** (`locale`, BCP 47, como `TimeInput`; si falta, el del navegador después de hidratar):
   - Todos los `Intl.DateTimeFormat` llevan `calendar: 'gregory'` y `numberingSystem: 'latn'` (sonda: sin ellos,
     `fa-IR` da el calendario persa en los tres y `ar-SA` el islámico en WebKit). Calendarios no gregorianos: fuera
     de alcance (el valor y el nativo son gregorianos).
   - Mes y año del menu button: `{ month: 'long', year: 'numeric' }` ("December 2026", "diciembre de 2026").
   - Iniciales de los días: `{ weekday: 'narrow' }`, con el nombre completo (`weekday: 'long'`) en `abbr` del `<th>`.
   - Nombre de cada día: `{ dateStyle: 'full' }` ("Wednesday, December 2, 2026").
   - Número de cada celda y de cada año: `String(n)`, no `Intl` (`{ day: 'numeric' }` da "2日" en japonés y chino).
   - Fecha del encabezado: la del kit, `{ weekday: 'short', month: 'short', day: 'numeric' }` ("Wed, Dec 2"; Compose
     usa `yMMMd`, "Dec 2, 2026": decisión abierta 7), con `formatHeadline(value)` para cambiarla.
   - Máscara de `DateInput`: el orden y el separador de `formatToParts({ year: 'numeric', month: '2-digit', day:
     '2-digit' })` (iguales en los tres motores), sin las marcas de dirección (`U+200F` del árabe) y con `/`, `-` o `.`
     (otro separador cae en `/`, como `datePatternAsInputFormat` de Compose). Las letras de la máscara son textos
     (`dayPlaceholder` "DD", `monthPlaceholder` "MM", `yearPlaceholder` "YYYY": en español, "DD/MM/AAAA").
   - Fechas sin año en el encabezado: el valor puede ser de otro año que el actual; el lector igual oye la fecha
     completa en la celda elegida.
6. **Calendario: estructura y lector de pantalla** (APG, con lo de React Aria que mejora el anuncio):
   - Raíz `<div class="mk-date-picker" role="group">` con nombre (`aria-label` o `aria-labelledby` de la app; dentro de
     `DatePickerDialog`, el diálogo ya nombra todo y no hace falta).
   - Fila de selección: el menu button es un `<button aria-expanded>` con el mes y año visibles y la flecha
     `arrow_drop_down` (gira con la vista de años); los de mes anterior y siguiente, `IconButton` con
     `chevron_left`/`chevron_right` espejados en RTL y nombres de `strings.ts` (`previousMonthLabel` "Previous month",
     `nextMonthLabel` "Next month").
   - Grilla: `<table role="grid" aria-labelledby="<el mes y año>">`; `<thead aria-hidden="true">` con las iniciales (el
     nombre de cada celda ya dice el día, como React Aria); siempre **6 filas** (como Compose: el alto no salta entre
     meses); los días de otros meses son celdas vacías. Cada día es `<td role="gridcell" aria-selected>` con un
     `<button tabindex="0|-1" aria-label="<fecha completa>">` adentro (lleva `StateLayer`, `Ripple` y `FocusRing`,
     como cualquier control de matekit); `aria-current="date"` marca hoy (sin texto propio: decisión abierta 3) y
     `aria-disabled="true"` las no elegibles.
   - Anuncio del cambio de mes: una región viva oculta (`polite`) dice el mes y año **solo cuando cambia por los
     botones o la vista de años**; con el foco en la grilla, el nombre de la celda ya lo dice (decisión abierta 4).
   - La elección se oye por `aria-selected` en la celda; `DatePickerHeadline` no es región viva (decisión abierta 10).
7. **Teclado** (APG; las flechas a los costados se invierten en RTL):
   - Tab: menu button → mes anterior → mes siguiente → **una parada en la grilla** (el día elegido; si no hay o no está
     en el mes visible, hoy; si tampoco, el 1); en el diálogo sigue a las acciones.
   - En la grilla: flechas izquierda y derecha (día), arriba y abajo (semana), Inicio y Fin (primero y último día de la
     semana, con el primer día del idioma), Re Pág y Av Pág (mes; mismo número de día o el último del mes), Mayús+Re
     Pág/Av Pág (año, igual), Enter y Espacio eligen (no cierran el diálogo: Material confirma con OK). Al cruzar el
     borde del mes, el mes visible cambia y el foco sigue en la fecha nueva.
   - Vista de años: el menu button la abre y el foco va al año del mes visible; es otra grilla (`role="grid"`, filas
     de 3) con el mismo foco itinerante (flechas, Inicio y Fin de la fila, Re Pág/Av Pág de 4 filas), Enter o Espacio
     eligen el año: vuelve la vista de días en el mismo mes de ese año, con el foco en la grilla. Escape en la vista
     de años la cierra sin cambiar (y no cierra el diálogo: se detiene ahí).
   - El foco al abrir `DatePickerDialog`: la parada de la grilla lleva `data-autofocus` (el mecanismo de
     `useModalDialog`), así entra en el día elegido o en hoy, como APG. Al cerrar vuelve al disparador (ya lo hace el
     Dialog).
8. **`DateInput`:** `<input type="text" inputmode="numeric" autocomplete="off">` dentro de la caja del `TextField`
   delineado (los ganchos de su CSS, como el Select), con la etiqueta (`DateInputLabel`, "Date" por defecto como
   `m3c_date_input_label`) y la máscara como `placeholder` y como descripción (`aria-describedby` a un texto oculto
   "MM/DD/YYYY", porque el `placeholder` no se lee siempre). Se escriben solo dígitos; los separadores los pone el
   componente y el cursor se recoloca contando dígitos (escribir el separador avanza; Retroceso sobre un separador
   borra el dígito anterior). Pegar una fecha con separadores en el orden del idioma o en ISO (`2026-12-02`) la toma
   entera. El valor es `''` hasta que la fecha está completa y es real. Validación propia (decisión abierta 8): con
   ocho dígitos, una fecha que no existe, fuera de `min`/`max` o no elegible pone el error (`aria-invalid`, el texto
   de error en `DateInputSupporting` o, sin él, debajo del campo, y `setCustomValidity` en el input oculto), con los
   textos de `strings.ts` (`formatInvalidDate`, `formatOutOfRange(min, max)`, `formatDisabledDate(date)`); el `error`
   de la app gana. El texto del campo va `dir="ltr"` (como la fila de la hora del ADR-0042); la etiqueta sigue al
   documento.
9. **Modo de texto o calendario: lo compone la app**, como el time picker: un mismo borrador para los dos y un
   `IconButton` en `DatePickerHeader` (`edit` para ir al texto, el de Compose; para volver al calendario hace falta un
   icono que no está en el set, `calendar_today` o `date_range`, decisión abierta 13). Sin `mode` en los
   componentes.
10. **Formulario:** `name`, `form`, `required` y `disabled` en `DatePicker` y `DateInput`, con un `<input type="text">`
    oculto con el valor `"YYYY-MM-DD"` como el del ADR-0042 (validación nativa, `FormData`, `form.reset()` a
    `defaultValue`; el envío fallido pasa el foco al campo o a la parada de la grilla). `inputRef` para su API de
    validez. Sin `min`/`max` nativos en el oculto: los aplica el componente con `setCustomValidity`.
11. **HTML del servidor** (ADR-0003; opción A): `DatePicker` dibuja en el servidor el marco (fila de selección, fila
    de días y grilla de alto fijo, vacías) y lo llena después de hidratar, con `useSyncExternalStore` y una instantánea
    del servidor sin idioma ni fecha de hoy, como `TimeInput`: sin error de hidratación, sin salto de alto. `today`
    (`"YYYY-MM-DD"`, opcional) fija el día de hoy (una app con la zona del usuario en su cuenta, pruebas); sin él, el
    del navegador (`new Date()` en hora local) después de hidratar (decisión abierta 9). `DateInput` dibuja el campo y
    su etiqueta en el servidor; la máscara y el texto del valor llegan después de hidratar si no hay `locale`, y con
    `locale` también en el servidor (orden y separador iguales en Node y en los tres motores, sonda). Un
    `DatePickerDialog` cerrado no tiene nada que hidratar.
12. **RTL:** la grilla sigue al documento (el primer día a la derecha, como Compose con `LazyRow` en RTL), las flechas
    se invierten, los chevrones se espejan, el campo de texto es `dir="ltr"`.
13. **Medidas y color:** las del kit; donde falta, Compose (tokens y constantes de `DatePicker.kt`). Diferencias
    anotadas en 07 (alto 524 frente a 568, color de la fecha del encabezado, formato del encabezado). En una ventana de
    320 px el diálogo (360) no entra: las celdas se achican hasta lo que haya (contenedor `min(40px, 100%)`, área
    mínima de 24 de WCAG 2.5.8) en lugar de pasar a pantalla completa (decisión abierta 11).
14. **Ayudas internas:** `src/internal/date.ts` (universal, sin `window` al cargar, como `time.ts`): `parseDate`,
    `formatDate`, `daysInMonth`, `dayOfWeek`, `addDays`, `addMonths` (con el día recortado al último del mes),
    `compareDates`, el primer día del idioma, la máscara y los formatos con caché por idioma. Aritmética con enteros y
    días desde la época (sin `Date` salvo `Date.UTC` con `setUTCFullYear`: `Date.UTC(5, 0, 1)` da el año 1905, sonda);
    la forma de las funciones permite cambiar a `Temporal.PlainDate` cuando los tres motores estables lo tengan.

### Ejemplo

```tsx
// Diálogo con el modo que elige la app (el patrón del TimePickerDialog).
const [open, setOpen] = useState(false)
const [date, setDate] = useState('')          // "YYYY-MM-DD" o ''
const [draft, setDraft] = useState('')
const [mode, setMode] = useState<'calendar' | 'input'>('calendar')

<Button variant="outlined" onClick={() => { setDraft(date); setOpen(true) }}>Choose date</Button>

<DatePickerDialog open={open} onClose={() => setOpen(false)}>
  <DatePickerHeader>
    <DialogHeadline>Select date</DialogHeadline>
    <DatePickerHeadline value={draft} />
    <IconButton
      aria-label={mode === 'calendar' ? 'Switch to text input' : 'Switch to calendar'}
      onClick={() => setMode(mode === 'calendar' ? 'input' : 'calendar')}
    >
      {mode === 'calendar' ? <EditIcon /> : <CalendarTodayIcon />}
    </IconButton>
  </DatePickerHeader>
  <DialogContent>
    {mode === 'calendar' ? (
      <DatePicker value={draft} onValueChange={setDraft} min="2026-01-01" isDateDisabled={isHoliday} />
    ) : (
      <DateInput value={draft} onValueChange={setDraft} min="2026-01-01" isDateDisabled={isHoliday}>
        <DateInputLabel>Date</DateInputLabel>
      </DateInput>
    )}
  </DialogContent>
  <DialogActions>
    <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
    <Button variant="text" onClick={() => { setDate(draft); setOpen(false) }}>OK</Button>
  </DialogActions>
</DatePickerDialog>

// En línea, en un formulario, con el idioma y la semana fijos.
<DatePicker aria-label="Delivery date" name="delivery" required locale="es-AR" firstDayOfWeek="mon" />

// Solo texto.
<DateInput name="birthday" max="2026-12-02" defaultValue="1990-05-17">
  <DateInputLabel>Birthday</DateInputLabel>
  <DateInputSupporting>Used to send you a greeting</DateInputSupporting>
</DateInput>
```

Props comunes de `DatePicker` y `DateInput`: `value`, `defaultValue`, `onValueChange`, `min`, `max`,
`isDateDisabled`, `locale`, `today`, `name`, `form`, `required`, `disabled`, `inputRef`, los textos. Solo de
`DatePicker`: `month`/`defaultMonth`/`onMonthChange(month, reason)` (`"YYYY-MM"`, el mes visible, opcional: el
`displayedMonthMillis` de Compose, útil para cargar los días ocupados de ese mes), `firstDayOfWeek`. Solo de
`DateInput`: `error`, `placeholder` (la máscara, si la app quiere otra cosa).

## Fuera de la primera versión

- **Rango** (`DateRangePicker` con los meses en columna que se desplaza, el `Full-screen (range)` del kit, y
  `DateRangeInput`): valor `{ start, end }` con dos `"YYYY-MM-DD"` (o `start`/`end` separados, a decidir en su ADR),
  la banda `Secondary Container`, `aria-multiselectable` y el anuncio de inicio y fin. La base (`date.ts`, la celda,
  el teclado) se escribe pensando en él.
- **Docked** (`Docked input date picker [desktop]`): un `DateInput` con un botón que abre el calendario en una capa
  anclada (el Menu/popover de ADR-0007), con la vista de meses (Month) propia del docked.
- Calendarios no gregorianos, dígitos del idioma, número de semana, varios meses a la vez, hora junto a la fecha.

## Pruebas (lo que se puede medir en los tres motores)

- **Node:** `date.ts` (años bisiestos, 29 de febrero, recorte de `addMonths`, años < 100, límites 0001 y 9999,
  `dayOfWeek` contra `Date`), la máscara de 15 idiomas (orden y separador), `getWeekInfo` con respaldo simulado. Los
  textos de `Intl` se comparan por estructura, no por texto exacto entre motores (sonda: cambian).
- **Navegador:** estructura y nombres (`grid`, `gridcell` con `aria-selected`, nombre completo, `aria-current="date"`
  con `today` fijo, `aria-disabled`); teclado completo de la grilla y de la vista de años, en LTR y RTL, con cruces de
  mes y de año, `min`/`max` y fechas no elegibles; una parada de Tab; foco inicial dentro de `DatePickerDialog`; región
  viva solo con los botones; `DateInput` (escritura, cursor tras el separador, Retroceso, pegar ISO y del idioma,
  errores, `''` hasta completar); formulario (`FormData`, `required`, `reset`, foco tras el envío fallido) en los tres;
  hidratación con `renderToString` y `hydrate` (marco en el servidor, sin errores, sin cambio de alto); medidas contra
  el kit; colores por estado con `roleColor`; `a11y.test.tsx`, `contrast.test.tsx` (elegida `on-primary`, hoy
  `primary` sobre `surface-container-high`), `forced-colors.test.tsx` (elegida con `Highlight`, hoy con borde
  `CanvasText`); 320 px sin desborde.
- **No medible acá:** VoiceOver, TalkBack, NVDA y JAWS con `aria-current="date"` y la grilla (prueba en dispositivos del
  ítem 24a), el teclado numérico de los teléfonos con la máscara.

## Esfuerzo y riesgos

- Esfuerzo estimado (inferencia): **entrega A** (`date.ts` y los formatos, `DatePicker` con la vista de años y el
  teclado, `DatePickerDialog`, `DatePickerHeader`, `DatePickerHeadline`, página "Date picker" y pruebas), unos 6 días;
  **entrega B** (`DateInput` con la máscara, la validación, el formulario y el ejemplo del cambio de modo), unos 3 días.
  El rango y el docked, cada uno con su fase y unos 4 a 5 días.
- Riesgos: (1) la máscara con el cursor (el área con más casos: IME, autocompletado, Android que manda `insertText`
  por palabra); (2) el texto de `Intl` cambia entre motores y versiones: las pruebas no pueden fijar textos exactos y
  el HTML del servidor no los lleva; (3) `aria-current="date"` y las grillas se anuncian distinto en cada lector (sin
  dispositivos acá); (4) `isDateDisabled` lenta en manos de la app, llamada 42 veces por mes; (5) el diálogo de 360 en
  320 px; (6) `getWeekInfo` en versiones estables viejas (sin verificar: solo los navegadores de Playwright).

## Decisiones abiertas para el autor

1. **Alcance de la primera versión:** entrega A (calendario y diálogo) y entrega B (entrada de texto); rango, docked y
   pantalla completa después. Recomendación: así.
2. **Entrada de texto:** un campo con la máscara del idioma (kit y Compose), segmentos `spinbutton` como `TimeInput`
   (React Aria) o el `<input type="date">` nativo. Recomendación: la máscara; el nativo como receta.
3. **Hoy:** `aria-current="date"` sin texto (semántica nativa, sin traducción) o un texto "Today" en el nombre como
   Compose y React Aria. Recomendación: `aria-current="date"`, y sumar el texto si la prueba con lectores muestra que
   alguno no lo dice.
4. **Anuncio del mes:** región viva solo cuando cambia por los botones o los años (React Aria) o `aria-live` siempre en
   el mes y año (APG y Compose, que con el foco en la grilla repite lo que ya dice la celda). Recomendación: React Aria.
5. **Fechas no elegibles:** se enfocan con `aria-disabled` (las flechas nunca saltan) o se saltean. Recomendación: se
   enfocan.
6. **Textos de `Intl` en el servidor:** siempre después de hidratar (sin error posible) o en el servidor cuando hay
   `locale` (sonda: Safari formatea distinto que Node). Recomendación: después de hidratar en `DatePicker`; la máscara
   de `DateInput` con `locale` sí en el servidor (orden y separador coinciden).
7. **Formato del encabezado:** el del kit ("Wed, Dec 2", sin año) o el de Compose (`yMMMd`, "Dec 2, 2026").
   Recomendación: el del kit (ADR-0004), con `formatHeadline` para cambiarlo.
8. **Validación de `DateInput`:** propia con mensajes en `strings.ts` (Compose) o solo `error` de la app (como
   `TimeInput`). Recomendación: propia, con `error` de la app encima; una fecha que no existe no puede quedar sin aviso.
9. **`today` como prop:** sí (zona del usuario, pruebas, HTML del servidor) o solo el del navegador. Recomendación: sí,
   opcional.
10. **`DatePickerHeadline` como región viva** (Compose, `polite`): no (la celda ya anuncia la elección y en el modo de
    texto sería ruido a cada dígito) o sí. Recomendación: no.
11. **320 px:** celdas que se achican dentro del diálogo de 360, o `view="auto"` (pantalla completa en ventanas
    compactas, ADR-0041). Recomendación: achicar; la pantalla completa es la del rango.
12. **Vista de años:** grilla con foco itinerante (la misma mecánica de los días) o `radiogroup` (MUI; pero las flechas
    de un radio eligen, y elegir un año cierra la vista). Recomendación: grilla.
13. **Icono para volver al calendario:** sumar `calendar_today` o `date_range` (el de Compose) al set (ADR-0006).
    Recomendación: el que use el kit; si no lo dice, `date_range` como Compose.

## Decisiones del autor (2026-12-02)

- **Las 13 decisiones abiertas, como se recomiendan arriba**, salvo la 13, que resuelve el kit: el icono para volver al
  calendario es **`today`** (`Input date picker`, icon button ancho del encabezado; `docs/research/05-medidas.md`
  § Date picker), y el de pasar a la entrada de texto es `edit`.
- **Lo que escribe el usuario es flexible** (`DateInput`, entrega B): el orden de los campos sigue al idioma
  (`DD/MM/AAAA` en `es-AR`), los separadores `-`, `/` y `.` valen igual, y se acepta el año de dos dígitos con una
  ventana (por ejemplo, `26` → 2026 y `85` → 1985; la ventana exacta se fija y documenta en la entrega B). Al salir del
  campo se muestra la fecha completa, para que el usuario vea cómo se interpretó. El `<input type="date">` nativo no
  acepta el año de dos dígitos: es un agregado de matekit.
- **El valor sigue siendo `"YYYY-MM-DD"`**, sin zona horaria. Una fecha sin hora no es un instante: un timestamp unix
  obliga a elegir una zona y es la causa del error de "un día menos". Para que sea cómodo, el paquete exporta funciones
  puras y universales de conversión, con la zona explícita cuando hace falta (nombres tentativos, se fijan en la
  entrega A): `parseDateValue(value)` → `{ year, month, day }`, `dateValueToDate(value)` → `Date` a las 00:00 locales, y
  `dateValueToTimestamp(value, timeZone)` → milisegundos con la zona a la vista. Con `Temporal` disponible,
  `Temporal.PlainDate.from(value)` sirve directo.

## Decisiones del autor (2026-12-03, durante la entrega A)

- **El date picker se construye sobre `Temporal`** (`Temporal.PlainDate`, `PlainYearMonth`, `Now.plainDateISO()` y
  `toZonedDateTime` para el instante), no sobre una aritmética propia con enteros. El autor acepta el riesgo de que un
  Safari sin `Temporal` deje sin date picker ("Temporal es a donde JS va a apuntar"). Datos (MDN browser-compat-data,
  revisado por el coordinador): Chrome 144, Firefox 139, Safari 27.3, Node 26.0; Safari de iOS sin dato. Los tres
  motores de Playwright (Chrome 158, Firefox 159, WebKit 27.2) y Node 26.11 lo tienen.
  - Sin `Temporal` en un navegador, el `DatePicker` (al hidratar), `DatePickerHeadline` y las funciones que lo usan
    lanzan `MK_TEMPORAL_UNAVAILABLE` con el motivo y el arreglo (actualizar el navegador o cargar un polyfill), no un
    `ReferenceError`. Ningún módulo toca `Temporal` al cargarse; el HTML del servidor no lo necesita (el marco vacío,
    que sigue por los textos de `Intl`).
  - Tradeoff: una sola aritmética de fechas, la del lenguaje (bisiestos, recorte de meses, zonas horarias con sus saltos
    a la medianoche), sin código propio que mantener; a cambio, el componente no anda en Safari anterior a 27.3 ni en
    Chrome anterior a 144.
  - Revisit if: una app que use matekit necesita esos navegadores y no puede cargar un polyfill, o Safari de iOS
    resulta sin `Temporal` en versiones que las apps soportan (volver a enteros: la primera versión de
    `src/date-value.ts`, con `days_from_civil`, pasaba contra `Temporal` 59 454 fechas en 18 zonas).
  - Revisado el 2026-12-23: un iPhone 16 real (versión de iOS sin anotar) no tiene `Temporal`, y abrir el calendario del
    `DateInputCalendar` en mk-mail rompe la página. **El autor mantiene la decisión:** sigue el error
    `MK_TEMPORAL_UNAVAILABLE` y el botón del calendario no se oculta; crea aparte un polyfill, que carga cada app que lo
    necesite. Descartado: ocultar el botón sin `Temporal` y volver a enteros.
  - **Actualización (2026-12-24, `0.10.0`; reemplaza lo anterior): `temporalito` es una dependencia común.** Decisión del
    autor. matekit importa de `temporalito` (polyfill del autor, sin dependencias) el `Temporal` nativo o su implementación,
    en un solo lugar (`src/internal/temporal.ts`), y no toca `globalThis`. `MK_TEMPORAL_UNAVAILABLE` queda retirado
    (`RETIRED_CODES`): sigue en el tipo y en el catálogo.
    - Motivo: con el polyfill a cargo de la app, quien no lo sabe publica una página que se cae en muchos iPhone.
    - Tradeoff: es la primera dependencia de matekit (versión exacta), y quien usa el calendario baja unos 23 kB gzip
      más, también con `Temporal` nativo, salvo con la condición `temporal-native`. Medido con Vite: `DatePicker` pasa de
      8,1 a 31,3 kB y `Button`, `DateInput` y `parseDateValue` no cambian.
    - Comprobado: las funciones de fecha dan lo mismo que con el `Temporal` de Node 26 (1 222 782 casos, 418 zonas, con la
      0.1.1), y el autor eligió una fecha en mk-mail con Safari 27.0.1 de macOS (con la 0.1.2 cargada por la app).
    - Corrección (2026-12-25, `0.10.1`): esa medida valía para Vite, no para Next.js. Turbopack no recortó dentro de los
      módulos y `DateInput` llevaba el polyfill sin calendario (mk-mail). Lo que usa `Temporal` quedó en módulos aparte
      (`src/date-value-temporal.ts`, `src/internal/date.ts`), y `tests/date.test.ts` comprueba que `DateInput` no llegue a
      `temporalito`. Medido en Next.js 16.4.6: mk-mail sin calendario baja de 266,8 a 243,4 kB.
    - Revisit if: los navegadores que las apps soportan ya traen `Temporal` (sacar la dependencia), o un error de
      `temporalito` frena una versión de matekit.
- **El piso de Node pasa a 26** para quien instala el paquete y para el repositorio (actualización del ADR-0044): así el
  servidor también tiene `Temporal`. El servidor igual dibuja el marco vacío: los textos del idioma no pueden salir
  distintos en el servidor y en el cliente.

## Consecuencias

- Una sola forma de fecha en toda la app: el texto del estado, el del formulario y el de `<input type="date">` son el
  mismo, como la hora del ADR-0042. Ninguna zona horaria entra a la librería salvo para saber qué día es hoy.
- El calendario en el HTML del servidor es un marco vacío hasta hidratar (decisión 6): aceptable para un control que
  sin JavaScript no funciona; el alto no cambia.
- `src/internal/date.ts` queda como la base del rango y del docked.
- Revisar si: Safari estable trae `Temporal` (cambiar la aritmética interna y quizá aceptar `PlainDate`), alguien pide
  otro calendario o los dígitos del idioma, la prueba en dispositivos muestra un lector que no anuncia `aria-current` o
  la grilla, o el kit trae medidas que contradicen las de Compose usadas acá.
- Las sondas de esta fase están en el directorio temporal de la sesión (no versionadas); lo que comprobaron está en
  `docs/motores.md` y en 07.

## Actualización (2026-12-03): entrega A, el calendario y el diálogo

Hecho para la `0.4.0`: `DatePicker`, `DatePickerDialog`, `DatePickerHeader` y `DatePickerHeadline`, las funciones de
conversión, `MK_DATE_VALUE_INVALID` y `MK_TEMPORAL_UNAVAILABLE`, los textos `datePicker` y `datePickerHeadline`, el icono
`today` y la página "Date picker" (grupo inputs). La entrada de texto (`DateInput`) es la entrega B. Lo que cambió al
implementar respecto de la decisión de arriba:

- **Funciones de conversión** (nombres finales, `src/date-value.ts`, exportadas): `parseDateValue(value)` →
  `{ year, month, day }` o `null` y `dateValueToDate(value)` → `Date` a las 00:00 locales, puras (sin `Temporal`: sirven
  en cualquier Node); `dateValueToPlainDate(value)` → `Temporal.PlainDate` y `dateValueToTimestamp(value, timeZone)` →
  milisegundos del primer instante del día en esa zona (`toZonedDateTime`), que piden `Temporal`. No hay
  `formatDateValue` ni una de vuelta desde `Date`: con `Temporal`, `plainDate.toString()` ya es el valor.
- **`min` y `max` solo aceptan texto**, no `Temporal.PlainDate`: un tipo `Temporal` en las props haría depender las
  declaraciones publicadas de una biblioteca de tipos con `Temporal` (TypeScript 6 o más) para todos los componentes;
  `plainDate.toString()` alcanza. `dateValueToPlainDate` sí lo devuelve (es para quien ya lo usa).
- **La grilla son filas de grilla de CSS dentro de la `<table>`**, con los roles explícitos (`grid`, `rowgroup`, `row`,
  `columnheader`, `gridcell`): una tabla (y un ancho fijo de 360) aportaba 360 al tamaño mínimo y el calendario
  desbordaba a 320 px dentro de un contenedor que se mide por su contenido (la grilla de una página del sitio). Las
  columnas `minmax(0, 48px)` aportan 0 al mínimo y 48 al máximo: el calendario mide 360 si entra y se achica si no.
- **El alto sale del contenido** (fila de 56 y 7 filas de 48): el kit suma 288 para la grilla en su alto de 524, que no
  alcanza para sus 6 semanas más la fila de días (pregunta abierta al autor). La vista de años tiene el mismo alto (sin
  salto), filas de 52 con 8 entre ellas y tres columnas de 104 (el ancho no cambia al pasar a los años).
- **Los días de otros meses quedan vacíos**, como Compose. El kit los dibuja con el número al 38 % (celdas `Prev/Next`); el
  autor decidió el 2026-12-03 dejarlos vacíos (sin dudas de foco ni de anuncio para el lector).
- **Chevrones:** `chevron_left` y `chevron_right` espejados en RTL, como el Carousel, en lugar de sumar `chevron_backward`
  y `chevron_forward` del kit (el mismo dibujo).
- **La fila de acciones** (Clear, Cancel, OK del kit) la compone la app en `DialogActions`; el ejemplo empuja Clear al
  inicio con `margin-inline-end: auto`.
- **El año sin elegir va en Body Large** (Compose) y el elegido en Title Medium (el kit): el kit solo dio el elegido.
- Pruebas: 28 de componente (estructura, teclado con Re Pág y Mayús, recorte de meses, RTL, `min`/`max`, fechas no
  elegibles, vista de años, anuncio del mes, formulario, hidratación, sin `Temporal`, diálogo con foco al abrir y al
  cerrar, 320 px), 9 de Node (`tests/date.test.ts`), y las galerías de axe, contraste y alto contraste. En el diálogo,
  las pruebas abren con el clic del DOM y el foco en el disparador: en Firefox, el clic de Playwright sobre ese
  disparador no llegó a la página (sin `pointerdown`; el mismo árbol en otro archivo sí abría, causa sin encontrar).

## Actualización (2026-12-03): entrega B, la entrada de texto

Hecho para la `0.4.0`: `DateInput`, `DateInputLabel` y `DateInputSupporting`, los textos `dateInput`, el modo de texto
dentro de `DatePickerDialog` y los ejemplos de la página "Date picker". Lo que quedó decidido al implementar:

- **Un `TextField` delineado de matekit, compuesto** (contenedor, etiqueta con el corte del borde, input y ayuda): las
  partes son `TextFieldLabel` y `TextFieldSupporting` con lo propio de la fecha. Sin `DateInputLabel`, la etiqueta es
  "Date" (`label`); el formato del idioma es el `placeholder` (se ve con el foco, como en todo campo de Material 3) y
  la descripción del campo (un texto oculto por `aria-describedby`).
- **No se insertan separadores mientras se escribe** (decisión de la entrega, la pregunta del coordinador): lo escrito
  queda como se escribió, así el cursor no salta, un IME no pelea con el texto y el autocompletado y los teclados de
  Android (que mandan palabras enteras) se comportan como en cualquier campo. Al salir del campo o con Enter, el
  texto se reescribe completo en el formato del idioma ("2.12.26" → "02/12/2026" en `es-AR`). `inputmode="numeric"`:
  sin separador en el teclado numérico, valen los 8 dígitos seguidos.
- **Lectura** (`src/internal/date-input.ts`, pura y probada en Node): separadores `/`, `-`, `.` o espacios en
  cualquier idioma; 8 dígitos seguidos (o 6 con el año de dos) en el orden del idioma; un primer tramo de cuatro dígitos
  es ISO (pegar o autocompletar `2026-12-02` anda en cualquier idioma); letras u otros signos, inválido.
- **Ventana del año de dos dígitos: deslizante, de 80 años antes a 19 después del año de hoy** (la regla de ICU y de
  `SimpleDateFormat`): con 2026, `26` → 2026, `45` → 2045, `46` → 1946, `85` → 1985. Si esa fecha cae fuera de
  `min`–`max` y la del otro siglo no, gana la del otro (una fecha de nacimiento con `max` hoy: `30` → 1930). El año de
  referencia es el de `today` o el del navegador. El año de dos dígitos se resuelve **solo al salir o con Enter**: si
  no, escribir "2026" haría pasar el valor por 2020.
- **El valor cambia mientras se escribe** en cuanto el texto es una fecha completa con el año de cuatro dígitos (como
  `<input type="date">`); `onValueChange` recibe el `change`, el `blur` o el `keydown` de Enter.
- **Validación propia**, derivada de lo escrito: una fecha que no existe (`formatInvalidDate`, con el formato), fuera de
  `min`–`max` (`formatOutOfRange`, con los dos límites escritos en el formato) o no elegible (`formatDisabledDate`).
  Un texto incompleto no es error mientras se escribe, sí al salir. El mensaje va en `DateInputSupporting` (en lugar de
  su texto) o, sin ella, debajo del campo; el input oculto lleva `setCustomValidity` y frena el formulario. Una fecha
  fuera de rango o no elegible igual es el valor, como en el nativo. El `error` de la app gana: con él, la ayuda es la
  de la app.
- **Sin Temporal:** la lectura es pura y el año de referencia sale de `Date`; `DateInput` anda donde no hay `Temporal`.
- **HTML del servidor:** con `locale`, el formato y el texto del valor ya salen del servidor; sin él, año-mes-día hasta
  hidratar (el texto cambia al del navegador sin error de hidratación).
- **RTL:** sin `dir="ltr"` en el campo (cambio respecto de la decisión 8): los dígitos con `/` ya se leen de izquierda a
  derecha por el algoritmo bidireccional, y el texto queda alineado como el resto del campo.
- **En el diálogo** (el `Input date picker` del kit): el diálogo mide lo que su contenido, 360 con el calendario y 328
  (el campo de 280 con 24 a los lados) con el `DateInput`, y el campo lleva 18, 24, 16, 24 alrededor. **El encabezado
  queda en 120 en los dos modos** (el kit lo dibuja de 128 en el de texto): sin `:has()`, porque WebKit no volvía a
  evaluarlo de forma confiable al cambiar de modo (el ancho quedaba en 328, y el alto en 128 en algunas corridas; ver
  `docs/motores.md`).
  El botón de modo lo compone la app (`edit` para escribir, `today` ancho para volver), y `DatePickerHeadline` toma
  `placeholder="Enter date"` en el modo de texto.
- Pruebas: 21 de componente (estructura, escritura flexible, año de dos dígitos al salir y con Enter, siglo por
  `max`, pegar, validación y sus textos, error de la app, formulario, controlado, servidor, RTL y los dos modos en el
  diálogo), 7 de Node (`tests/date-input.test.ts`) y las galerías de axe, contraste y alto contraste.

## Actualización (2026-12-05): los tipos de `Temporal` llegan con el paquete (`0.4.1`)

Hallazgo 40 de mk-mail (M45): una app de Next.js tiene `lib: ["dom", "dom.iterable", "es2023"]`, sin los tipos de
`Temporal`. Usar `Temporal` en la app, como el ejemplo "DateInputInAForm", daba `Cannot find name 'Temporal'`, y con
`skipLibCheck` (el valor de Next.js) el `Temporal.PlainDate` que devuelve `dateValueToPlainDate` quedaba sin resolver,
sin ningún error.

- **Decisión:** `src/date-value.ts` empieza con `/// <reference lib="esnext.temporal" preserve="true" />`. El módulo sale
  por el índice, así que toda app que importa `@matekit/react` recibe los tipos de `Temporal` sin tocar su
  `tsconfig.json` (como los globales de `@types/node`). `preserve="true"` es necesario: desde TypeScript 5.5, tsc borra
  las referencias al emitir el `.d.ts` (comprobado con TypeScript 7.0.2).
- **Costo:** los tipos de `Temporal` quedan en toda la app que usa matekit, use o no el date picker. Se acepta: la
  librería ya depende de `Temporal` en el navegador, y un motor sin él es el mismo caso que una API del DOM que el
  navegador todavía no tiene. Un TypeScript que no conozca `esnext.temporal` no puede leer los tipos (sin comprobar:
  solo está instalada la 7.0.2).
- **Prueba:** `pnpm check-package` comprueba que `dist/date-value.d.ts` empieza con la referencia y compila contra el
  paquete instalado una app con `lib` hasta es2023 y `skipLibCheck` que usa `Temporal.Now` y `dateValueToPlainDate`,
  con un `@ts-expect-error` que falla si el tipo llega como `any`. Sin la referencia, las dos fallan.

**Revisar si:** TypeScript pasa los tipos de `Temporal` a una librería `es20xx` que incluyan los valores por defecto de
Next.js y Vite, o si una app reporta un choque con otros tipos de `Temporal` (un polyfill con los suyos).

