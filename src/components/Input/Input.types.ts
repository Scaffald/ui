/**
 * Input component types
 * Mapped from Figma Forsured Design System Input Field component
 */

import type { TextInputProps, TextStyle, ViewStyle } from 'react-native'
import type { IconComponent } from '../types'

/**
 * Input state variants
 */
export type InputState = 'default' | 'hover' | 'focused' | 'error' | 'filled'

/**
 * Input style variants
 */
export type InputType = 'classic' | 'line'

/**
 * Input props
 */
export interface InputProps extends Omit<TextInputProps, 'style'> {
  /**
   * Label text displayed above the input
   */
  label?: string

  /**
   * Show asterisk to indicate required field
   * @default false
   */
  required?: boolean

  /**
   * Helper text displayed below the input
   */
  helperText?: string

  /**
   * Whether the field has an error state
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
   * Validate field on blur event
   * @default false
   */
  validateOnBlur?: boolean

  /**
   * Input state variant
   * @default 'default'
   */
  state?: InputState

  /**
   * Style variant (Classic or Line)
   * @default 'classic'
   */
  type?: InputType

  /**
   * External addon (prefix) displayed before the input
   * For example: "https://" for URL inputs
   */
  externalAddon?: string

  /**
   * External addon (suffix) displayed after the input, joined to its right
   * edge. For example: ".scaffald.com" or "USD"
   */
  externalAddonEnd?: string

  /**
   * Field size. `sm` (36) matches Button `sm`, `lg` (44) matches Button `md`.
   * @default 'md' (40)
   */
  size?: 'sm' | 'md' | 'lg'

  /**
   * Muted note shown after the label, e.g. "(optional)"
   */
  note?: string

  /**
   * Leading icon component
   */
  iconStart?: IconComponent

  /**
   * Trailing icon component (displayed on the right)
   */
  iconEnd?: IconComponent

  /**
   * When provided with iconEnd, makes the trailing icon pressable (e.g. password visibility toggle)
   */
  iconEndOnPress?: () => void

  /**
   * Accessibility label for pressable trailing icon (default: "Toggle visibility")
   */
  iconEndAccessibilityLabel?: string

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean

  /**
   * Full width input
   * @default true
   */
  fullWidth?: boolean

  /**
   * Custom container style
   */
  style?: ViewStyle

  /**
   * Custom input field style
   */
  contentStyle?: TextStyle

  /**
   * Custom label style
   */
  labelStyle?: TextStyle

  /**
   * Custom helper text style
   */
  helperTextStyle?: TextStyle

  /**
   * Show password strength indicator (only for password inputs)
   * @default false
   */
  showPasswordStrength?: boolean

  /**
   * Password strength level (used when showPasswordStrength is true)
   */
  passwordStrength?: 'too-weak' | 'weak' | 'good' | 'strong'

  /**
   * Password requirements checklist (used when showPasswordStrength is true and variant is 'checklist')
   */
  passwordRequirements?: Array<{ label: string; met: boolean }>

  /**
   * On iOS, show a Done bar above keyboards that have no return key (the
   * number, decimal and phone pads), so the keyboard can be put away.
   * Ignored elsewhere, and when `inputAccessoryViewID` is set.
   * @default true
   */
  doneAccessory?: boolean
}

/**
 * Input style configuration
 */
export interface InputStyleConfig {
  container: ViewStyle
  input: ViewStyle
  inputText: TextStyle
  label: TextStyle
  helperText: TextStyle
  iconColor: string
  /** Icon size for the field's size */
  iconSize?: number
  externalAddonContainer?: ViewStyle
  externalAddonText?: TextStyle
  /**
   * Web: the row that holds an addon and the field. With an addon the focus
   * ring and hairline shadow go around the whole group, not the field alone.
   */
  addonGroup?: ViewStyle
}
