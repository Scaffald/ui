/**
 * CancelIcon component
 * X/cancel icon for error states and dismissible elements.
 *
 * SVG with round caps, so the strokes meet cleanly at any size. It used to be
 * two rotated 1.5px Views, whose ends were square and whose centre blurred on
 * sub-pixel positions.
 *
 * @example
 * ```tsx
 * import { CancelIcon } from '@scaffald/ui'
 *
 * <CancelIcon size={16} />
 * ```
 */

import { View } from 'react-native'
import type { ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'

export interface CancelIconProps {
  /**
   * Icon size in pixels
   * @default 16
   */
  size?: number

  /**
   * Icon color
   * If not provided, uses theme-appropriate muted text color
   */
  color?: string

  /**
   * Custom container style
   */
  style?: ViewStyle
}

/**
 * Cancel/X icon
 */
export function CancelIcon({ size = 16, color, style }: CancelIconProps) {
  const { theme } = useThemeContext()
  const iconColor = color ?? colors.text[theme].tertiary

  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
        <Path
          d="M4.5 4.5l7 7M11.5 4.5l-7 7"
          stroke={iconColor}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  )
}
