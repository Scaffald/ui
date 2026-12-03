/**
 * IconCircle component types
 */

import type { StyleProp, ViewStyle } from 'react-native'
import type { IconComponent } from '../types'

/**
 * Colour role of the circle. `neutral` is the default stone disc; the rest are
 * soft tints of the semantic ramps with the icon in the matching strong step.
 * Teal (`primary`) is the interactive accent and amber (`warning`) is
 * priority, per the accent rule (#983).
 */
export type IconCircleTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info'

export interface IconCircleProps {
  /**
   * Icon component to render (e.g. from lucide-react-native)
   */
  icon: IconComponent
  /**
   * Size of the circle in pixels. Icon is rendered at 50% of this.
   * @default 40
   */
  size?: number
  /**
   * Colour role.
   * @default 'neutral'
   */
  tone?: IconCircleTone
  /**
   * Explicit icon colour; wins over the tone's.
   */
  iconColor?: string
  /**
   * Accessible name. Without one the circle is decorative.
   */
  accessibilityLabel?: string
  /**
   * Optional style override for the container
   */
  style?: StyleProp<ViewStyle>
}
