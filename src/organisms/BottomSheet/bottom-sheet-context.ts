'use client'
// Contexto de las partes del bottom sheet (BottomSheetHandle y BottomSheetTitle), compartido por el
// modal (BottomSheet.tsx) y el standard (StandardBottomSheet.tsx, ADR-0030). Interno: no se exporta.

import { createContext, use } from 'react'
import { partOutsideParent } from '../../internal/diagnostics.ts'

/** State of the open sheet: partially expanded (modal: half the window; standard: peeking) or expanded. */
export type BottomSheetState = 'partial' | 'expanded'

/**
 * Why the state changed (`onStateChange`):
 * - `drag`: a drag was released and the sheet settles in another state;
 * - `handle`: the drag handle (click or keyboard);
 * - `focus`: focus reached something the partial state leaves out of view and the sheet expands;
 * - `resize` (modal only): the partial state stopped being available (the sheet is no longer taller
 *   than half the window, or `skipPartiallyExpanded`) and the sheet is shown expanded, or it became
 *   available again and the sheet, with `state="partial"`, goes back to partial.
 */
export type BottomSheetStateChangeReason = 'drag' | 'handle' | 'focus' | 'resize'

/**
 * Why a bottom sheet asks to close (`onClose(reason)`). Shares `drag` and `handle` with
 * `BottomSheetStateChangeReason`:
 * - `drag`: a drag (or a fast fling) down from the lowest state was released;
 * - `handle`: the drag handle, when there is no partial state (modal only);
 * - `escape`, `scrim`, `native` (modal only): Escape or the platform's close request, a click on
 *   the scrim, or the `<dialog>` closing itself (`<form method="dialog">`, `close()`), as in `Dialog`.
 */
export type BottomSheetCloseReason = 'drag' | 'handle' | 'escape' | 'scrim' | 'native'

export interface BottomSheetContextValue {
  titleId: string
  setTitleId: (id: string | undefined) => void
  state: BottomSheetState
  hasPartial: boolean
  requestState: (state: BottomSheetState, reason: BottomSheetStateChangeReason) => void
  requestClose: (reason: BottomSheetCloseReason) => void
}

export const BottomSheetContext = createContext<BottomSheetContextValue | null>(null)

export function useBottomSheet(part: string): BottomSheetContextValue {
  const ctx = use(BottomSheetContext)
  if (!ctx) throw partOutsideParent(part, 'BottomSheet')
  return ctx
}
