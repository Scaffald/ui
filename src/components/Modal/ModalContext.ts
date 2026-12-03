/**
 * Modal context
 * Lets the parts of a Modal reach the Modal itself, so a `ModalHeader` close
 * button works without every caller threading `onClose` through twice.
 */

import { createContext, useContext } from 'react'

export interface ModalContextValue {
  /** Closes the enclosing Modal (runs its `onClose`, or hides it when uncontrolled). */
  close: () => void
  /** The id the dialog is labelled by; ModalHeader puts it on its title. */
  titleId?: string
}

export const ModalContext = createContext<ModalContextValue | null>(null)

export function useModalContext(): ModalContextValue | null {
  return useContext(ModalContext)
}
