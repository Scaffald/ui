/**
 * NumericStepper types
 * A minus / value / plus control for small integer quantities.
 */

import type { ViewStyle } from 'react-native'

export interface NumericStepperProps {
  /** Current value */
  value: number
  /** Minimum value */
  min?: number
  /** Maximum value */
  max?: number
  /** Step increment */
  step?: number
  /** Change handler */
  onChange: (value: number) => void
  /** Disabled state */
  disabled?: boolean
  /** Custom style */
  style?: ViewStyle
  /**
   * Show the value between the buttons.
   * @default true
   */
  showValue?: boolean
  /** Format the shown value (e.g. `(n) => `${n} seats``). */
  formatValue?: (value: number) => string
  /**
   * sm 32px (default) or md 44px — the touch-target size.
   * @default 'sm'
   */
  size?: 'sm' | 'md'
  /** What the number counts, for assistive tech ("Seats"). */
  accessibilityLabel?: string
}
