'use client'
// La fecha del encabezado del date picker (ADR-0052): Headline Large con el formato del kit ("Wed, Dec 2",
// decisión 7) o el de `formatHeadline`. Cliente: el texto del idioma se escribe después de hidratar (decisión
// 6), con useSyncExternalStore como DatePicker; antes, el texto de `placeholder`. No es región viva (decisión
// 10): la celda elegida ya se anuncia.

import { useSyncExternalStore, type HTMLAttributes, type Ref } from 'react'
import { formatHeadline as formatWithIntl } from '../../internal/date.ts'
import { isDateValue } from '../../internal/date-limits.ts'
import { cx } from '../../internal/interactive.tsx'
import { clientLocale, subscribeToLocale } from '../../internal/time.ts'
import { datePickerHeadlineStrings } from './strings.ts'

const hydratedSnapshot = () => true
const serverSnapshot = () => false

export interface DatePickerHeadlineProps extends Omit<HTMLAttributes<HTMLParagraphElement>, 'children'> {
  /** The date to show (`"YYYY-MM-DD"`), usually the draft of the dialog; `''` shows `placeholder`. */
  value: string
  /** BCP 47 language tag for the date (`Intl`). Without it, the browser's language. */
  locale?: string | undefined
  /** Writes the date: return the text for a `"YYYY-MM-DD"` value. Defaults to weekday, month and day (`"Wed, Dec 2"`). */
  formatHeadline?: ((value: string) => string) | undefined
  /** What it shows with no date. Defaults to `"Selected date"`. */
  placeholder?: string | undefined
  /** Ref to the `<p>`. */
  ref?: Ref<HTMLParagraphElement> | undefined
}

/**
 * The chosen date in the date picker header (Headline Large, `on-surface`), formatted for the locale once
 * the page has hydrated. Put it in a `DatePickerHeader`, after the `DialogHeadline`.
 */
export function DatePickerHeadline({
  value,
  locale,
  formatHeadline,
  placeholder = datePickerHeadlineStrings.placeholder,
  className,
  ...props
}: DatePickerHeadlineProps) {
  const hydrated = useSyncExternalStore(subscribeToLocale, hydratedSnapshot, serverSnapshot)
  const browserLocale = useSyncExternalStore(subscribeToLocale, clientLocale, () => undefined)
  let text = placeholder
  if (hydrated && isDateValue(value)) {
    text = formatHeadline ? formatHeadline(value) : formatWithIntl(locale ?? browserLocale ?? 'en-US', value)
  }
  return (
    <p {...props} className={cx('mk-date-picker-headline', className)} data-empty={text === placeholder || undefined}>
      {text}
    </p>
  )
}
