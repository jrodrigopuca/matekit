// Lo que el DateInput comparte con el calendario sin necesitar `Temporal`. Aparte de date.ts para que un DateInput sin
// calendario no lleve temporalito (ver src/date-value-temporal.ts); lo comprueba tests/date.test.ts.

import { parseDateValue } from '../date-value.ts'

// Límites del calendario sin min/max: el `YearRange` de Compose (DatePickerDefaults, 1900–2100).
export const DEFAULT_MIN = '1900-01-01'
export const DEFAULT_MAX = '2100-12-31'

export const isDateValue = (value: string) => parseDateValue(value) !== null
