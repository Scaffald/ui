/**
 * Ties a standalone `<Label htmlFor="x">` to the field with `id="x"`.
 *
 * React Native has no `<label for>`. `Label` used to put `htmlFor` on itself
 * as its own id, which gave the label and the field the same DOM id and
 * associated nothing (Scaffald/SaaS#1485). Now the label takes its own id
 * (`labelIdFor(htmlFor)`) and announces itself here; a field that was given
 * the matching `id` reads the entry and points `aria-labelledby` at the label
 * (web) or takes its text as `accessibilityLabel` (native).
 *
 * A registry rather than a convention: a field only points at a label that is
 * really mounted, so an `id` with no `Label` never leaves a dangling IDREF.
 * Kept beside `fieldContext` so Input can read it without importing
 * Typography's Label, and Label without importing Input.
 */

import { useEffect, useSyncExternalStore } from 'react'

export interface RegisteredLabel {
  /** DOM id of the label element, for `aria-labelledby`. */
  id: string
  /** The label's text when its children are plain text, for native. */
  text?: string
}

const labels = new Map<string, RegisteredLabel>()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The id a `Label` with this `htmlFor` gives itself. */
export function labelIdFor(htmlFor: string): string {
  return `${htmlFor}-label`
}

/** Called by `Label`: announce that the field `htmlFor` has a label. */
export function useRegisterLabel(
  htmlFor: string | undefined,
  id: string | undefined,
  text?: string
) {
  useEffect(() => {
    if (!htmlFor || !id) return
    const entry: RegisteredLabel = { id, text }
    labels.set(htmlFor, entry)
    emit()
    return () => {
      // A later label for the same field may have replaced this one.
      if (labels.get(htmlFor) === entry) {
        labels.delete(htmlFor)
        emit()
      }
    }
  }, [htmlFor, id, text])
}

/** Called by a field: the mounted `Label` whose `htmlFor` is this field's id. */
export function useLabelFor(fieldId: string | undefined): RegisteredLabel | undefined {
  return useSyncExternalStore(
    subscribe,
    () => (fieldId ? labels.get(fieldId) : undefined),
    () => undefined
  )
}
