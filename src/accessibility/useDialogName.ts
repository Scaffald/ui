/**
 * The accessible name of a dialog surface (Scaffald/SaaS#1579).
 *
 * `Sheet` and `Popover` render `role="dialog"`; without a name a screen reader
 * says "dialog" and nothing else. The name is, in order:
 *   1. `accessibilityLabel` given to the overlay;
 *   2. the title its header renders, pointed at with `aria-labelledby`.
 * `aria-labelledby` is only set while a title is mounted, so it never points
 * at an id that is not in the document.
 */

import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { Platform } from 'react-native'

export interface DialogNameContext {
  /** The id the header gives its title (`nativeID`). */
  titleId: string
  /** Called by the header while it renders a title; returns its unregister. */
  registerTitle: () => () => void
}

export interface UseDialogNameReturn extends DialogNameContext {
  /** Spread on the dialog surface. */
  nameProps: Record<string, unknown>
}

const warned = new Set<string>()

/** Called with the component name ("Sheet", "Popover") of a dialog that opened with no name. */
export type UnnamedDialogHandler = (component: string) => void

let unnamedDialogHandler: UnnamedDialogHandler | null = null

/**
 * Replace what happens when a `Sheet` or `Popover` opens with no accessible
 * name (Scaffald/SaaS#1612).
 *
 * By default a development build warns in the console once per component and
 * every other build says nothing, which is easy to miss: eight call sites
 * shipped unnamed after the warning landed. A handler set here is called in
 * every build, each time an unnamed dialog opens, so a test setup can make
 * the case fail:
 *
 * ```ts
 * // vitest.setup.ts
 * import { setUnnamedDialogHandler } from '@scaffald/ui'
 * setUnnamedDialogHandler((component) => {
 *   throw new Error(`${component} opened with no accessible name`)
 * })
 * ```
 *
 * The handler runs from a timer, after the header has had its chance to
 * register a title, so a throw surfaces as an unhandled error (which fails a
 * vitest run) rather than inside the render. Pass `null` to restore the
 * default.
 */
export function setUnnamedDialogHandler(handler: UnnamedDialogHandler | null): void {
  unnamedDialogHandler = handler
}

/** How long an open dialog has to register a titled header before it counts as unnamed. */
const NAME_CHECK_DELAY = 500

export function useDialogName(
  component: string,
  accessibilityLabel: string | undefined,
  open: boolean
): UseDialogNameReturn {
  const titleId = useId()
  const [titles, setTitles] = useState(0)

  const registerTitle = useCallback(() => {
    setTitles((n) => n + 1)
    return () => setTitles((n) => n - 1)
  }, [])

  const hasTitle = titles > 0

  useEffect(() => {
    if (!open || accessibilityLabel || hasTitle) return
    const handler = unnamedDialogHandler
    if (!handler && (process.env.NODE_ENV !== 'development' || warned.has(component))) return
    // Well after the children's effects. A header registers on mount, but a
    // Sheet's content mounts inside a Modal, which on web portals it a tick
    // or more after this effect: at a 0ms timer the titled Search and Filters
    // sheets were reported as unnamed. A header that registers in the
    // meantime flips `hasTitle` and the cleanup below cancels this timer.
    const timer = setTimeout(() => {
      if (handler) {
        handler(component)
        return
      }
      if (warned.has(component)) return
      warned.add(component)
      console.warn(
        `[${component}] This dialog has no accessible name. Give it a ${component}Header with a title, or pass accessibilityLabel.`
      )
    }, NAME_CHECK_DELAY)
    return () => clearTimeout(timer)
  }, [open, accessibilityLabel, hasTitle, component])

  const nameProps = useMemo<Record<string, unknown>>(() => {
    if (accessibilityLabel) return { accessibilityLabel }
    if (hasTitle && Platform.OS === 'web') return { 'aria-labelledby': titleId }
    return {}
  }, [accessibilityLabel, hasTitle, titleId])

  return { titleId, registerTitle, nameProps }
}

/** For a header: tells the dialog a title is on screen and returns its id. */
export function useDialogTitleId(
  context: DialogNameContext | null | undefined,
  hasTitle: boolean
): string | undefined {
  const register = context?.registerTitle
  useEffect(() => {
    if (!hasTitle || !register) return
    return register()
  }, [hasTitle, register])
  return hasTitle ? context?.titleId : undefined
}
