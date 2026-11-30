// Cola de snackbars (ADR-0022): un objeto que crea la app, sin estado de módulo. Universal: no
// importa React, así que se puede crear y usar en cualquier lado (un manejador, una tienda de
// estado, una mutación de datos) y pasarle al SnackbarHost que la dibuja.
//
// Modelo: SnackbarHostState de Jetpack Compose (SnackbarHost.kt, commit 7ac433e44e): `show`
// encola y devuelve una promesa que se cumple cuando el snackbar se fue, con el motivo; uno solo a
// la vez, en orden de llegada. Compose usa un Mutex (cola justa) y devuelve ActionPerformed o
// Dismissed; acá el motivo distingue además el tiempo cumplido y la cancelación.

import { mkError } from '../../internal/diagnostics.ts'

/**
 * How long it stays visible: `short` 4 s and `long` 10 s (Compose's `SnackbarDuration.toMillis`),
 * `indefinite` (until it is dismissed or its action is used), or milliseconds. The timer pauses
 * while the pointer is over it, focus is inside it or the tab is hidden.
 */
export type SnackbarDuration = 'short' | 'long' | 'indefinite' | number

/** Why it went away: the action, the close button or Escape (`dismiss`), the timer or `cancel`. */
export type SnackbarResult = 'action' | 'dismiss' | 'timeout' | 'cancel'

export const SNACKBAR_DURATION_MS = { short: 4000, long: 10000 } as const

export interface SnackbarOptions {
  /** The text. Announced once when it appears (`role="status"` live region). */
  message: string
  /** Text of the action button (only one, as in Material 3). The promise resolves to `'action'`. */
  action?: string | undefined
  /**
   * Close button. Defaults to `true` when the duration is `indefinite` (Compose recommends it: it
   * is the way to dismiss it without using the action).
   */
  dismissible?: boolean | undefined
  /**
   * Defaults to `short` without an action and `indefinite` with one (Compose, and WCAG 2.2.1: an
   * action that goes away by itself may not leave time to reach it with the keyboard or a screen
   * reader).
   */
  duration?: SnackbarDuration | undefined
  /** The action below the text, aligned to the end: for long action texts (kit, Compose). */
  actionOnNewLine?: boolean | undefined
  /** Name of the close button. Defaults to the host's `closeLabel` ("Close"). */
  closeLabel?: string | undefined
  /**
   * When aborted, removes it from the screen or the queue; the promise resolves to `'cancel'`. A
   * snackbar with an action does not go away by itself: in an app with routes, pass a signal that
   * aborts when the route changes (one `AbortController` per visit to the route, aborted in the
   * cleanup of an effect keyed on the pathname), so it does not follow the user to the next screen.
   */
  signal?: AbortSignal | undefined
}

/** A snackbar in the queue, with its options resolved. The host renders it. */
export interface SnackbarEntry {
  /** Unique within the queue (React key). */
  readonly id: number
  readonly message: string
  readonly action: string | undefined
  readonly dismissible: boolean
  /** In milliseconds; `Infinity` when `indefinite`. */
  readonly duration: number
  readonly actionOnNewLine: boolean
  readonly closeLabel: string | undefined
  /** Removes it from the screen and resolves its promise with `result`. A second call does nothing. */
  close(result: SnackbarResult): void
}

export interface SnackbarQueue {
  /**
   * Shows a snackbar, or queues it behind the ones already there. Resolves when it has gone, with
   * the reason. A plain string is `{ message }`.
   */
  show(options: SnackbarOptions | string): Promise<SnackbarResult>
  /** Dismisses the visible one (`'dismiss'`); the next in the queue is shown. */
  dismiss(): void
  /** Cancels the visible one and those waiting (`'cancel'`). */
  clear(): void
  /** The one being shown, or `null`. */
  readonly current: SnackbarEntry | null
  /** How many are waiting behind the visible one. */
  readonly pending: number
  /**
   * Notifies every time `current` changes (for `useSyncExternalStore`). Returns a function that
   * unsubscribes.
   */
  subscribe(listener: () => void): () => void
}

function toMillis(duration: SnackbarDuration): number {
  if (duration === 'indefinite') return Infinity
  if (typeof duration === 'number') {
    if (!(duration > 0)) {
      throw mkError(
        'MK_SNACKBAR_DURATION_INVALID',
        {
          component: 'Snackbar',
          problem: '`duration` in milliseconds must be a positive number',
          fix: "pass milliseconds (duration: 4000), 'short', 'long' or 'indefinite'",
        },
        { duration },
      )
    }
    return duration
  }
  return SNACKBAR_DURATION_MS[duration]
}

/**
 * Creates a snackbar queue. Each `SnackbarHost` renders one; without `queue`, the host creates its
 * own. Create it inside the React tree (`useState(createSnackbarQueue)`) or per request: a
 * module-level queue would be shared between requests on the server.
 *
 * ```ts
 * const queue = createSnackbarQueue()
 * const result = await queue.show({ message: 'Photo archived', action: 'Undo' })
 * if (result === 'action') restore()
 * ```
 */
export function createSnackbarQueue(): SnackbarQueue {
  const waiting: SnackbarEntry[] = []
  const listeners = new Set<() => void>()
  let current: SnackbarEntry | null = null
  let nextId = 1

  const notify = () => {
    for (const listener of [...listeners]) listener()
  }
  const advance = () => {
    current = waiting.shift() ?? null
    notify()
  }

  return {
    show(input) {
      const options = typeof input === 'string' ? { message: input } : input
      const duration = toMillis(options.duration ?? (options.action === undefined ? 'short' : 'indefinite'))
      return new Promise<SnackbarResult>((resolve) => {
        const { signal } = options
        if (signal?.aborted) {
          resolve('cancel')
          return
        }
        let done = false
        const onAbort = () => entry.close('cancel')
        const entry: SnackbarEntry = {
          id: nextId++,
          message: options.message,
          action: options.action,
          dismissible: options.dismissible ?? duration === Infinity,
          duration,
          actionOnNewLine: options.actionOnNewLine ?? false,
          closeLabel: options.closeLabel,
          close(result) {
            if (done) return
            done = true
            signal?.removeEventListener('abort', onAbort)
            resolve(result)
            if (current === entry) {
              advance()
              return
            }
            const i = waiting.indexOf(entry)
            if (i >= 0) waiting.splice(i, 1)
          },
        }
        signal?.addEventListener('abort', onAbort, { once: true })
        if (current) {
          waiting.push(entry)
        } else {
          current = entry
          notify()
        }
      })
    },
    dismiss() {
      current?.close('dismiss')
    },
    clear() {
      for (const entry of waiting.splice(0)) entry.close('cancel')
      current?.close('cancel')
    },
    get current() {
      return current
    },
    get pending() {
      return waiting.length
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
