# ADR-0042: Time picker, fase 1 (entrada por teclado): `TimeInput` con valor `"HH:mm"`, campos de texto con rol `spinbutton`, un `<input>` de texto oculto para el formulario, reloj e idioma después de hidratar, y `TimePickerDialog` sobre el Dialog

- Status: accepted (2026-11-30, por el autor)
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes planas),
  [ADR-0003](0003-componentes-universales-e-interactivos.md) (`TimeInput` cliente, `TimePickerDialog` universal),
  [ADR-0004](0004-fuentes-de-verdad-y-especificacion-de-color.md) (kit, Compose, tercera fuente),
  [ADR-0025](0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md) (el ciclo
  modal del Dialog, sin cambios), [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md)
  (`MK_TIME_VALUE_INVALID`, textos por defecto), [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (`onValueChange(value, event)`) y [ADR-0036](0036-select-combobox-apg-de-solo-lectura-con-la-caja-del-textfield-la-lista-del-menu-y-select-nativo-oculto.md)
  (control propio con un nativo oculto para el formulario).
- Drivers:
  - Ítem 28b del plan, decidido con el autor: primero la entrada de texto, después la rueda (`ScrollField`,
    `role="spinbutton"`, scroll snapping de CSS) como entrega aparte, y el dial solo si alguien lo pide. La API
    tiene que admitir la rueda sin romperse.
  - Kit de Figma (`docs/research/05-medidas.md` § "Time picker (entrada por teclado)", leído por el autor el
    2026-11-30): `Keyboard picker` de 264 × 243 (24 h) o 328 × 243 (12 h); campos de 96 × 72, período de 52 × 80.
  - Compose (`TimePicker.kt`, `TimePickerDialog.kt`, `tokens/TimeInputTokens.kt`, commit `5e7904ae97` del
    2026-11-19): un solo `TimePickerState` (`hour`, `minute`, `is24hour`) que comparten `TimeInput` y `TimeScroll`
    (y el dial), con un `toggle` para cambiar de modo; `TimePickerDialog(title, confirmButton, dismissButton,
    modeToggleButton, content)` con `TimePickerDialogDefaults.Title` en Label Medium; la fila de la hora siempre
    de izquierda a derecha (`LocalLayoutDirection provides Ltr`); el período como `selectableGroup` nombrado
    "Select AM or PM"; los textos `m3c_time_picker_hour`, `_minute`, `_am`, `_pm`.
  - Tercera fuente de teclado y accesibilidad: React Aria (`react-aria/src/datepicker/useDateSegment.ts` y
    `react-stately/src/datepicker/useDateFieldState.ts`, leídos el 2026-11-30): segmentos `spinbutton`; un número
    fuera de rango vuelve a empezar con la tecla nueva; el segmento pasa al siguiente cuando ya no admite otro
    dígito (`numberValue * 10 > max` o la longitud máxima); Retroceso en un segmento vacío vuelve al anterior;
    Re Pág y Av Pág saltan 2 horas o 15 minutos (`PAGE_STEP`); el período se elige con la inicial de AM o PM. Y
    `<input type="time">`: el valor `"HH:mm"` en 24 horas, `''` mientras falta un campo.

## Decisión

1. **Componentes.** `TimeInput` (molécula, cliente) es el modo de teclado, usable en línea como el `TimeInput` de
   Compose, con dos partes opcionales: `TimeInputLabel` (título arriba en Label Medium, el "Enter time" del kit;
   nombra el grupo) y `TimeInputSupporting` (ayuda o error; describe los dos campos). Los campos y el período los
   dibuja el componente: no son partes (su estructura es fija, como el combobox del Select). `TimePickerDialog`
   (organismo, universal) es un `Dialog` con la clase del time picker: ancho del contenido (sin el mínimo de 280),
   `DialogHeadline` en Label Medium On Surface Variant con 20 abajo, y las mismas partes del Dialog. Se eligió un
   componente y no solo un ejemplo porque el título del kit no es el del Dialog y un ejemplo no puede tocar las
   clases internas; es un envoltorio sin API propia, así que cuando llegue la rueda va adentro del mismo diálogo,
   con el botón que cambia de modo en `DialogActions` (el `modeToggleButton` de Compose). El texto "Enter time" lo
   escribe la app en el `DialogHeadline`, como cualquier título: no hay texto por defecto.
2. **Valor:** un texto `"HH:mm"` en 24 horas (`"07:05"`, `"19:30"`) o `''`, el de `<input type="time">` sin
   segundos, con `value`/`defaultValue`/`onValueChange(value, event)` (ADR-0034; `TimeInputChangeEvent` es el
   `change` de un campo, el `keydown` o el `click` del período). Mientras falta un campo (o está fuera de rango) el
   valor es `''`, como el nativo. Se prefirió al objeto `{ hours, minutes }`: es el mismo texto que envía el
   formulario y que valida el nativo, se compara con `===`, se ordena como texto (`time < '09:00'`) y es el de
   Select (`string`). Un valor que no es `"HH:mm"` se muestra vacío y avisa `MK_TIME_VALUE_INVALID`.
3. **Lo escrito y el valor.** Lo que muestra cada campo (`"7"` antes de salir, `"07"` después) vive aparte del
   valor y se vuelve a leer de él solo cuando el valor cambia desde afuera a algo que no es lo escrito (como
   `hourInput` y `hour` de Compose): una app controlada que devuelve `"02:45"` tras escribir `"2"` no pisa el
   campo mientras se espera el segundo dígito.
4. **Campos:** `<input type="text" inputmode="numeric">` con `role="spinbutton"` (ARIA in HTML lo permite en un
   input de texto), nombrados por su etiqueta visible (`<label for>` "Hour", "Minute"), con `aria-valuemin`,
   `aria-valuemax` y `aria-valuenow` (sin él si están vacíos). Se escribe como en un campo (cursor, teclado
   numérico del teléfono, el cursor de 2 × 42 del kit) y el teclado es el del spinbutton de APG más la lógica de
   escritura de React Aria (drivers): flechas con vuelta, Re Pág/Av Pág, Inicio/Fin, paso automático de la hora
   al minuto, flecha a los costados y Retroceso entre campos, inicial de AM/PM. Con el foco, el número queda
   elegido y lo escrito lo reemplaza. No se usaron segmentos `contenteditable` como React Aria: más código y peor
   en el teclado de los teléfonos, para el mismo anuncio.
5. **Período (12 horas):** un `radiogroup` ("AM or PM") de dos `<button role="radio">` con una sola parada de
   Tab; cualquier flecha elige la otra opción. Siempre hay uno elegido (AM sin valor), como en el kit y Compose,
   así escribir 7:45 da `"07:45"` sin un paso más.
6. **Reloj e idioma.** `hourCycle` (`12 | 24`, como React Aria) manda; si no, el de `locale` (BCP 47) con
   `Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle` (`h11`/`h12` → 12, `h23`/`h24` →
   24); si tampoco, el del navegador **después de hidratar**: `useSyncExternalStore` con `getServerSnapshot` sin
   idioma (24 horas) hace que el HTML del servidor y la hidratación coincidan, y el render siguiente toma el del
   cliente, sin error de hidratación (probado). El costo es un cambio visible en páginas del servidor sin
   `hourCycle` (el período aparece después de hidratar): el JSDoc pide pasarlo. Los nombres de AM y PM salen de
   `Intl.DateTimeFormat(locale, { hourCycle: 'h12', timeZone: 'UTC' }).formatToParts` ("a. m." en español), con
   `amLabel`/`pmLabel` encima y los de `strings.ts` mientras no hay idioma. Los dígitos son siempre `0`–`9`
   (Compose usa los del idioma; el autor decidió el 2026-11-30 quedarse con los actuales).
7. **Formulario:** un `<input type="text">` oculto (`aria-hidden`, `tabindex="-1"`, sin puntero) bajo los campos,
   con el valor `"HH:mm"`, lleva `name`, `form`, `required` y `disabled`: FormData, validación nativa
   (`:invalid`, el globo del navegador, `invalid`) y `form.reset()` a `defaultValue`, como el `<select>` del
   Select (un `<input type="hidden">` no valida). El envío fallido lo enfoca y su `onFocus` pasa el foco a la
   hora. Se probó primero `type="time"` (habría dado `min`/`max`/`step` nativos): en WebKit de macOS el envío
   fallido lo enfocaba y el foco no pasaba a la hora (dos corridas, 2026-11-30; Linux sin comprobar), y con
   `type="text"` pasa en los tres, como el del Select. `inputRef`
   da su API de validez (`setCustomValidity`). Los campos visibles no tienen `name`: no se envían. `min`, `max` y
   `step` quedan **fuera de esta entrega**: las flechas tendrían que respetarlos y un rango a medias confunde; la app usa `error` y `setCustomValidity`.
8. **Error y deshabilitado** como el TextField: `error` pone `aria-invalid` en los dos campos, borde de 2 en Error
   (con y sin foco) y las etiquetas y la ayuda en Error (el kit no dibuja el error); deshabilitado, contenedor
   on-surface 4 % y contenido al 38 %, sin envío ni validación.
9. **Dirección:** la fila de la hora es `dir="ltr"` (hora, ":", minuto), como Compose y el `<input type="time">`;
   el período sigue la dirección del documento (en RTL, a la izquierda) y las etiquetas "Hour"/"Minute" se alinean
   por su propio idioma (`unicode-bidi: plaintext`).
10. **Medidas:** las del kit. Dos conflictos con Compose, anotados en `07-jetpack-compose.md` § Time picker: el
    período mide 80 de alto en el kit y 72 en `TimeInputTokens` (se sigue al kit; Material Components Android usa
    80 de alto en `material_clock_display_height`), y el `TimeInput` "vibrant" de Expressive (campos de 100 × 120
    en Display Large) no está en el kit (queda fuera). En una ventana de 320 px el reloj de 12 horas (328) no
    entra en el diálogo (272): los campos se achican sin mínimo y el número sigue centrado.
11. **Para la rueda:** el valor, el ciclo, el idioma y los nombres de AM/PM viven en `src/internal/time.ts`
    (`parseTime`, `formatTime`, `displayHour`, `toHours24`, `localeHourCycle`, `localePeriodLabels`, el idioma
    del cliente); `TimeHourCycle` es público. `TimeScroll` tendrá las mismas props de valor (`value`,
    `defaultValue`, `onValueChange`, `hourCycle`, `locale`, `name`, `required`, los textos), así una app cambia de
    modo con el mismo estado, como el `TimePickerState` compartido de Compose. El botón `schedule` del kit (cambia
    al dial) se omite: no hay otro modo todavía.

## Consecuencias

- Una app con una sola fuente de verdad para la hora: el texto del formulario, el del estado y el de
  `<input type="time">` son el mismo.
- iOS VoiceOver: React Aria cambia `spinbutton` por `textbox` en iOS porque VoiceOver no enfoca spinbuttons; con
  un `<input>` de texto no se verificó (sin dispositivo). Queda para la prueba en dispositivos del ítem 24a.
- `aria-valuetext` solo en la hora de 12 horas (decidido con el autor el 2026-11-30): el número y el período
  ("7 PM"), porque "07" solo es ambiguo; el radiogroup lo sigue diciendo aparte. En 24 horas y en el minuto el
  lector lee el número.
- Caja sin foco sin borde, como el kit (decidido con el autor el 2026-11-30): solo el fondo Surface Container
  Highest; la etiqueta visible debajo identifica cada campo.
- El minuto no pasa solo al período: decidido con el autor el 2026-11-30 siguiendo a Compose (el
  `<input type="time">` de Chrome sí salta). El período se elige con Tab, con las flechas o con la inicial.
- Revisar si: aparece la rueda (que use `src/internal/time.ts` y estas props), alguien pide `min`/`max`/`step` o
  segundos, los dígitos del idioma (árabe, persa) se piden, o la prueba en iOS muestra que VoiceOver no llega a
  los campos.
- Actualización (2026-11-30, M26, hallado por mk-mail): **sin `TimeInput` compacto (declinado)**. mk-mail pidió una
  forma compacta: dos `TimeInput` (desde y hasta) ocupan unos 330 px de alto en un teléfono. Ni el kit (un solo
  `Keyboard picker`, campos de 96 × 72, `docs/research/05-medidas.md` § Time picker) ni Compose (`TimeInput` con
  `TimeInputTokens.TimeFieldContainerHeight` 72 y `Width` 96, sin otro tamaño; `TimePicker.kt` en `5e7904ae97`, del
  2026-11-19: sus sobrecargas solo cambian colores y formas) ni `@material/web` (no tiene time picker) traen uno; un
  tamaño propio sería inventar medidas fuera de la especificación. La respuesta es una receta en la página Time
  picker ("Compact rows"): un ítem de lista que muestra la hora y abre el `TimePickerDialog` (el patrón de los ajustes
  de Android) o un `<input type="time">` nativo en un `TextField`. Revisar si Material publica un time input compacto
  o Compose suma un tamaño.
