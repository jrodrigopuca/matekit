'use client'
// Organismo interactivo (ADR-0003): el tooltip guarda si está visible, escucha el puntero, el foco
// y el teclado del disparador con demoras (temporizadores) y se coordina con los demás para que
// haya uno solo a la vez. Todo eso necesita estado, efectos y eventos, así que es cliente, como
// el Menu. El disparador puede ser universal (IconButton, Button, un chip, Interactive): el
// tooltip solo le suma atributos y una `ref`.
//
// Posicionamiento: CSS anchor positioning con el respaldo compartido con el Menu
// (src/internal/anchor-position.ts, ADR-0007). Decisiones: ADR-0021.

import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { mkError, triggerNotElement } from '../../internal/diagnostics.ts'
import { resolveLazy } from '../../internal/lazy-element.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useOpenState } from '../../internal/open-state.ts'
import {
  anchorNameFor,
  joinList,
  useCoordinator,
  usePopover,
  useTransientTriggers,
  type OpenStateProps,
} from './tooltip-behavior.ts'

export type { TooltipOpenChangeReason } from './tooltip-behavior.ts'

/** Trigger props that the tooltip reads or merges. */
interface TriggerProps {
  label?: string | undefined
  'aria-label'?: string | undefined
  'aria-describedby'?: string | undefined
  children?: ReactNode
  style?: CSSProperties | undefined
  ref?: Ref<HTMLElement> | undefined
  [key: string]: unknown
}

export interface TooltipProps extends OpenStateProps, Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /**
   * Text that describes the control, different from its name: it becomes its accessible description
   * (`aria-describedby`), announced after the name. Without `text`, the tooltip shows the trigger's
   * name (its `label`, its `aria-label` or its text) and is not linked: the name already comes from
   * the control itself, so the screen reader doesn't repeat it.
   */
  text?: string | undefined
  /**
   * The trigger: a single element that passes `ref`, `style` and the `aria-*` props to its
   * interactive element (IconButton, Button, the chips, `Interactive` and native elements do).
   */
  children: ReactElement<TriggerProps>
  /** Goes to the trigger, merged with the child's own. */
  ref?: Ref<HTMLElement> | undefined
}

// Texto plano de los hijos de primer nivel (`'Texto'` o `[<Icono />, 'Texto']`).
function plainText(children: ReactNode): string {
  return Children.toArray(children)
    .filter((c) => typeof c === 'string' || typeof c === 'number')
    .join('')
    .trim()
}

const isHandler = (key: string) => /^on[A-Z]/.test(key)

/**
 * Material 3 plain tooltip: a short text about the control it refers to, typically an IconButton.
 * It renders no element around the trigger: it adds the attributes and the `ref` to it, and
 * renders the tooltip (a popover with `role="tooltip"`) right after it.
 *
 * ```tsx
 * <Tooltip><IconButton label="More options"><MoreVertIcon /></IconButton></Tooltip>
 * <Tooltip text="Also saved to the cloud"><Button>Save</Button></Tooltip>
 * ```
 *
 * - **Name or description:** without `text` it shows the trigger's name (IconButton's `label`,
 *   `aria-label` or the text, useful for a chip's truncated text) and stays hidden from screen
 *   readers, which already announce that name. With `text`, the tooltip is the trigger's
 *   description (`aria-describedby`): don't repeat the name there.
 * - **Shows** with the pointer after 500 ms (or right away if another tooltip is already visible)
 *   and with keyboard focus; on touch, with a long press. **Hides** 600 ms after the pointer leaves
 *   the trigger and the tooltip (the pointer can move over it), on blur, when the trigger is
 *   pressed and with Escape, without moving focus. Only one at a time.
 * - **No interactive content:** for actions, use `RichTooltip` with `RichTooltipActions`.
 * - Native props, `style` and `ref` go to the trigger (merged with its own), so it can be nested in
 *   `MenuTrigger`: `<MenuTrigger><Tooltip><IconButton … /></Tooltip></MenuTrigger>`.
 */
export function Tooltip({ text, open, defaultOpen, onOpenChange, children, ref, ...outer }: TooltipProps) {
  // Sin Children.only: su error genérico de React taparía el de matekit (MK_TRIGGER_NOT_ELEMENT),
  // que salta en los mismos casos (varios hijos, un texto, nada).
  const child = resolveLazy(children)
  if (!isValidElement<TriggerProps>(child)) {
    throw triggerNotElement('Tooltip', child)
  }
  const own = child.props
  const name = own.label ?? own['aria-label'] ?? (outer['aria-label'] as string | undefined) ?? plainText(own.children)
  const shown = text ?? name
  if (!shown) {
    throw mkError('MK_TOOLTIP_NO_TEXT', {
      component: 'Tooltip',
      problem: 'without `text` it shows the trigger name, but the trigger has no `label`, `aria-label` or text of its own',
      fix: 'pass `text` (<Tooltip text="Edit">) or name the trigger (<IconButton label="Edit">)',
    })
  }

  const { isOpen, setOpen, isOpenNow } = useOpenState({ open, defaultOpen, onOpenChange })
  const id = useId()
  const contentId = `${id}tooltip`
  const anchorName = anchorNameFor(id)
  const triggerRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLSpanElement | null>(null)

  useCoordinator(isOpen, false, setOpen)
  usePopover(isOpen, contentRef, triggerRef)
  useTransientTriggers(true, triggerRef, contentRef, setOpen, isOpenNow)

  const mergedRef = useMemo(() => mergeRefs<HTMLElement>(own.ref, ref, triggerRef), [own.ref, ref])

  // Las props que llegan al Tooltip (por ejemplo de un MenuTrigger que lo envuelve) son para el
  // disparador y ganan, salvo las que se combinan: manejadores (primero el del hijo), estilo
  // (los nombres de ancla se suman) y aria-describedby.
  const merged: Record<string, unknown> = { ...outer }
  for (const [key, value] of Object.entries(outer)) {
    const mine = own[key]
    if (isHandler(key) && typeof value === 'function' && typeof mine === 'function') {
      merged[key] = (...args: unknown[]) => {
        mine(...args)
        value(...args)
      }
    }
  }
  const outerStyle = outer.style
  const style: CSSProperties = {
    ...own.style,
    ...outerStyle,
    anchorName: joinList(', ', own.style?.anchorName, outerStyle?.anchorName, anchorName),
  }

  const trigger = cloneElement(child, {
    ...merged,
    ref: mergedRef,
    style,
    'aria-describedby': joinList(
      ' ',
      own['aria-describedby'],
      outer['aria-describedby'] as string | undefined,
      text === undefined ? undefined : contentId,
    ),
  })

  return (
    <>
      {trigger}
      {/* <span> y no <div>: el tooltip puede quedar dentro de un párrafo. */}
      <span
        ref={contentRef}
        id={contentId}
        role="tooltip"
        // Sin `text` repite el nombre que el disparador ya anuncia: solo visual.
        aria-hidden={text === undefined ? true : undefined}
        popover="manual"
        className="mk-tooltip mk-plain-tooltip"
        style={{ '--_anchor': anchorName } as CSSProperties}
      >
        {shown}
      </span>
    </>
  )
}
