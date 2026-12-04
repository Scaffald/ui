/**
 * The label and description a FormField draws, for the control inside it.
 *
 * FormField renders its own InputLabel, so the Input (or editor) it wraps is
 * usually given no `label` of its own. Without this link the control had no
 * accessible name on web: axe flagged every such field (#1556). Kept in its
 * own module so Input can read it without importing Form (which imports
 * Input's label).
 */

import { createContext, useContext } from 'react'

export interface FormFieldA11y {
  /** The visible label text, for `accessibilityLabel` on native. */
  label?: string
  /** DOM id of the label, for `aria-labelledby` on web. */
  labelId?: string
  /** DOM id of the helper or error text, for `aria-describedby`. */
  descriptionId?: string
}

export const FormFieldA11yContext = createContext<FormFieldA11y>({})

export function useFormFieldA11y(): FormFieldA11y {
  return useContext(FormFieldA11yContext)
}
