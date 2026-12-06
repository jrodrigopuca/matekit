// Partes universales del SideSheet (ADR-0003): sin estado, efectos, contexto ni eventos propios; no
// llevan 'use client'. Se separan de SideSheet.tsx, que es cliente, para poder renderizarlas desde
// un Server Component. SideSheetBack es un IconButton (universal) con el onClick de quien lo usa.

import type { HTMLAttributes, Ref } from 'react'
import { IconButton, type IconButtonProps } from '../../molecules/IconButton/IconButton.tsx'
import { ArrowBackIcon } from '../../icons/icons.tsx'
import { sideSheetStrings } from './strings.ts'

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

export interface SideSheetPartProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The 76 header: an optional `SideSheetBack`, `SideSheetTitle` and `SideSheetClose`, in that order.
 *
 * ```tsx
 * <SideSheetHeader>
 *   <SideSheetBack onClick={back} />
 *   <SideSheetTitle>Details</SideSheetTitle>
 *   <SideSheetClose />
 * </SideSheetHeader>
 * ```
 */
export function SideSheetHeader({ className, ...props }: SideSheetPartProps) {
  return <div {...props} className={cx('mk-side-sheet-header', className)} />
}

// Omit que se reparte sobre cada forma de la unión (botón, enlace, `render`).
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type SideSheetBackProps = DistributiveOmit<IconButtonProps, 'label' | 'children' | 'width'> & {
  /** The button's accessible name. Defaults to "Back". */
  label?: string | undefined
}

/**
 * The header's back button (a narrow standard icon button with `arrow_back`, which points right in
 * RTL). What it does is up to its `onClick`, or `href`/`render` if it is a link.
 */
export function SideSheetBack({ label = sideSheetStrings.backLabel, className, ...props }: SideSheetBackProps) {
  return (
    <IconButton {...props} label={label} width="narrow" className={cx('mk-side-sheet-back', className)}>
      <ArrowBackIcon />
    </IconButton>
  )
}

/**
 * Free content, with no padding of its own; the only part that scrolls. Give it yours:
 * `padding-inline: var(--md-sys-space-300)` (24 px) lines the content up with `SideSheetActions`. A
 * `<form>` here with its submit button in `SideSheetActions` needs the button's `form` attribute
 * (the form's `id`), since the actions are outside the form.
 */
export function SideSheetContent({ className, ...props }: SideSheetPartProps) {
  return <div {...props} className={cx('mk-side-sheet-content', className)} />
}

/**
 * Actions at the bottom, with a divider above: small `Button`s (for example one filled and one
 * outlined), aligned to the start with 8 between them.
 */
export function SideSheetActions({ className, ...props }: SideSheetPartProps) {
  return <div {...props} className={cx('mk-side-sheet-actions', className)} />
}
