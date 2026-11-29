// Parte universal del BottomSheet (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva
// 'use client'. Se separa de BottomSheet.tsx, que es cliente, para poder renderizarla desde un
// Server Component.

import type { HTMLAttributes, Ref } from 'react'

export interface BottomSheetContentProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The sheet's content: the only part that scrolls (the handle and the title stay fixed). No padding
 * of its own (a `List` already has its own). With a finger, swiping down while scrolled to the top
 * moves the sheet instead of scrolling; with the sheet partially expanded, any vertical swipe moves
 * it. With a mouse, the content does not drag the sheet: it selects text.
 *
 * ```tsx
 * <BottomSheetContent>
 *   <List>…</List>
 * </BottomSheetContent>
 * ```
 */
export function BottomSheetContent({ className, ...props }: BottomSheetContentProps) {
  return <div {...props} className={className ? `mk-bottom-sheet-content ${className}` : 'mk-bottom-sheet-content'} />
}
