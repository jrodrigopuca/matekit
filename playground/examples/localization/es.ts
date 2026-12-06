// Spanish strings for every matekit component, the way an app would write them. Typed as
// MatekitStrings, so the compiler flags a new default string that is still untranslated. Pass each
// group to the component's props; plurals use Intl.PluralRules.

import type { MatekitStrings } from '@matekit/react'

const plural = new Intl.PluralRules('es')

export const es: MatekitStrings = {
  bottomSheet: { expandLabel: 'Expandir', collapseLabel: 'Contraer', closeLabel: 'Cerrar' },
  carousel: {
    roleDescription: 'carrusel',
    itemRoleDescription: 'diapositiva',
    formatItemLabel: (position, count) => `${position} de ${count}`,
    previousLabel: 'Elemento anterior',
    nextLabel: 'Elemento siguiente',
  },
  dateInput: {
    label: 'Fecha',
    dayPlaceholder: 'dd',
    monthPlaceholder: 'mm',
    yearPlaceholder: 'aaaa',
    formatInvalidDate: (format) => `Ingresá una fecha válida (${format})`,
    formatOutOfRange: (min, max) => `Ingresá una fecha del ${min} al ${max}`,
    formatDisabledDate: (date) => `El ${date} no está disponible`,
  },
  dateInputCalendar: {
    label: 'Elegir en el calendario',
    cancelLabel: 'Cancelar',
    confirmLabel: 'Aceptar',
    headline: 'Elegí una fecha',
  },
  datePicker: {
    previousMonthLabel: 'Mes anterior',
    nextMonthLabel: 'Mes siguiente',
    yearsLabel: 'Años',
    previousYearLabel: 'Año anterior',
    nextYearLabel: 'Año siguiente',
    monthsLabel: 'Meses',
    formatMonthMenuLabel: (month) => `${month}, elegir mes`,
    formatYearMenuLabel: (year) => `${year}, elegir año`,
  },
  datePickerHeadline: { placeholder: 'Fecha elegida' },
  dialog: { closeLabel: 'Cerrar' },
  fabMenu: { label: 'Más acciones' },
  inputChip: { removeLabel: 'Quitar' },
  modalNavigationRail: { label: 'Navegación', closeLabel: 'Cerrar la navegación' },
  search: {
    clearLabel: 'Borrar búsqueda',
    closeLabel: 'Cerrar búsqueda',
    loadingLabel: 'Buscando…',
    emptyLabel: 'Sin resultados',
    removeHint: 'Supr para quitar',
    formatCount: (count) => (plural.select(count) === 'one' ? `${count} sugerencia` : `${count} sugerencias`),
    formatRemoved: (text) => `Se quitó ${text}`,
  },
  sideSheet: { closeLabel: 'Cerrar', backLabel: 'Volver' },
  snackbar: { closeLabel: 'Cerrar' },
  splitButton: { label: 'Más opciones' },
  timeInput: { hourLabel: 'Hora', minuteLabel: 'Minuto', periodLabel: 'a. m. o p. m.', amLabel: 'a. m.', pmLabel: 'p. m.' },
  timeScroll: { hourLabel: 'Hora', minuteLabel: 'Minuto', periodLabel: 'a. m. o p. m.', amLabel: 'a. m.', pmLabel: 'p. m.' },
}
