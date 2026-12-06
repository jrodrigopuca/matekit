// Índice de los textos por defecto de los componentes: todo texto visible o anunciado que un
// componente pone por su cuenta vive en el strings.ts de su carpeta, en inglés, y se suma acá.
// Sirve para ver todos los textos juntos, como base de una traducción (una app copia el objeto y
// lo pasa por las props de cada componente) y para tests/strings.test.ts, que comprueba que no
// queden textos escritos a mano en los componentes. Universal y sin efectos al cargar: quien no lo
// importa no lo lleva en su paquete.

import { fabMenuStrings, type FabMenuStrings } from '../organisms/FabMenu/strings.ts'
import { inputChipStrings, type InputChipStrings } from '../molecules/Chip/strings.ts'
import { bottomSheetStrings, type BottomSheetStrings } from '../organisms/BottomSheet/strings.ts'
import { carouselStrings, type CarouselStrings } from '../organisms/Carousel/strings.ts'
import { dateInputStrings, type DateInputStrings } from '../molecules/DateInput/strings.ts'
import { dateInputCalendarStrings, type DateInputCalendarStrings } from '../organisms/DateInputCalendar/strings.ts'
import { datePickerStrings, type DatePickerStrings } from '../organisms/DatePicker/strings.ts'
import { datePickerHeadlineStrings, type DatePickerHeadlineStrings } from '../organisms/DatePickerDialog/strings.ts'
import { dialogStrings, type DialogStrings } from '../organisms/Dialog/strings.ts'
import { modalNavigationRailStrings, type ModalNavigationRailStrings } from '../organisms/NavigationRail/strings.ts'
import { searchStrings, type SearchStrings } from '../organisms/Search/strings.ts'
import { sideSheetStrings, type SideSheetStrings } from '../organisms/SideSheet/strings.ts'
import { snackbarStrings, type SnackbarStrings } from '../organisms/Snackbar/strings.ts'
import { splitButtonStrings, type SplitButtonStrings } from '../organisms/SplitButton/strings.ts'
import { timeInputStrings, type TimeInputStrings } from '../molecules/TimeInput/strings.ts'
import { timeScrollStrings, type TimeScrollStrings } from '../molecules/TimeScroll/strings.ts'

/** The texts of every component, grouped by component; each key is named after the prop that changes it. */
export interface MatekitStrings {
  bottomSheet: BottomSheetStrings
  carousel: CarouselStrings
  dateInput: DateInputStrings
  dateInputCalendar: DateInputCalendarStrings
  datePicker: DatePickerStrings
  datePickerHeadline: DatePickerHeadlineStrings
  dialog: DialogStrings
  fabMenu: FabMenuStrings
  inputChip: InputChipStrings
  modalNavigationRail: ModalNavigationRailStrings
  search: SearchStrings
  sideSheet: SideSheetStrings
  snackbar: SnackbarStrings
  splitButton: SplitButtonStrings
  timeInput: TimeInputStrings
  timeScroll: TimeScrollStrings
}

/**
 * The default (English) texts of every component. To translate, an app builds its own
 * `MatekitStrings` (the type flags a new text that is missing) and passes it through the props:
 *
 * ```tsx
 * const es: MatekitStrings = { ...defaultStrings, snackbar: { closeLabel: 'Cerrar' }, … }
 * <SnackbarHost closeLabel={es.snackbar.closeLabel}>
 * ```
 */
export const defaultStrings: MatekitStrings = {
  bottomSheet: bottomSheetStrings,
  carousel: carouselStrings,
  dateInput: dateInputStrings,
  dateInputCalendar: dateInputCalendarStrings,
  datePicker: datePickerStrings,
  datePickerHeadline: datePickerHeadlineStrings,
  dialog: dialogStrings,
  fabMenu: fabMenuStrings,
  inputChip: inputChipStrings,
  modalNavigationRail: modalNavigationRailStrings,
  search: searchStrings,
  sideSheet: sideSheetStrings,
  snackbar: snackbarStrings,
  splitButton: splitButtonStrings,
  timeInput: timeInputStrings,
  timeScroll: timeScrollStrings,
}
