/**
 * Radio component types
 */

export type RadioSize = 'sm' | 'md'
export type RadioColor = 'gray' | 'primary'
export type RadioState = 'default' | 'hover' | 'focused' | 'disabled' | 'error'

export interface RadioProps {
  /**
   * Draw the control without making it one: no press, no focus, hidden from
   * assistive technology. For a control shown inside something that is
   * already the control (a selectable card, a menu row), which owns the role,
   * the state and the press. `onChange` is not called.
   * @default false
   */
  decorative?: boolean

  /**
   * Whether the radio is checked
   */
  checked?: boolean

  /**
   * Callback when radio state changes
   */
  onChange?: (checked: boolean) => void

  /**
   * Size of the radio
   * @default 'md'
   */
  size?: RadioSize

  /**
   * Color variant
   * @default 'primary'
   */
  color?: RadioColor

  /**
   * Whether the radio is disabled
   */
  disabled?: boolean

  /**
   * Whether the radio has an error state
   */
  error?: boolean

  /**
   * Error message to display when error is true
   */
  errorMessage?: string

  /**
   * Whether to show error state visually
   * @default true when error is true
   */
  showError?: boolean

  /**
   * Label text to display next to radio
   */
  label?: string

  /**
   * Helper text to display below the label
   */
  helperText?: string

  /**
   * Show "(optional)" text after the label
   */
  optional?: boolean

  /**
   * Custom label element (overrides label prop)
   */
  labelElement?: React.ReactNode

  /**
   * Value for the radio button (used in RadioGroup)
   */
  value?: string | number

  /**
   * Name attribute for the radio input (used for form grouping)
   */
  name?: string

  /**
   * Container style
   */
  style?: object

  /**
   * Radio circle style
   */
  contentStyle?: object

  /**
   * Additional label styles
   */
  labelStyle?: object

  /**
   * Additional helper text styles
   */
  helperTextStyle?: object

  /**
   * Name for a radio with no visible label
   */
  accessibilityLabel?: string
}
