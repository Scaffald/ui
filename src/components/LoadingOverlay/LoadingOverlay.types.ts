/**
 * LoadingOverlay and FullscreenSpinner type definitions
 */

import type { ViewStyle } from 'react-native'
import type { SpinnerProps } from '../Spinner'

export interface LoadingOverlayProps {
  /**
   * Whether to show a dimmed background behind the spinner
   * @default true
   */
  dimmed?: boolean

  /**
   * Opacity of the dimmed overlay (0–1) when dimmed is true
   * When set, the overlay is black at this opacity, as it always was. Left
   * unset, the overlay is a translucent wash of the theme's surface (white in
   * light, warm near-black in dark), which reads as "busy" without blacking
   * out a card.
   */
  dimOpacity?: number

  /**
   * Accessible label announced while the overlay is up.
   * @default 'Loading'
   */
  accessibilityLabel?: string

  /**
   * Spinner size
   * @default 'md'
   */
  spinnerSize?: SpinnerProps['size']

  /**
   * Spinner color
   * @default 'primary'
   */
  spinnerColor?: SpinnerProps['color']

  /**
   * Container style override
   */
  style?: ViewStyle
}

export interface FullscreenSpinnerProps extends SpinnerProps {
  /**
   * Container style override
   */
  style?: ViewStyle
}
