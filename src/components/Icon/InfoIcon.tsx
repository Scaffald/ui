/**
 * InfoIcon component
 * Circle with an "i", for information tooltips and help indicators.
 *
 * Drawn as SVG on a 16-unit grid so the dot and stem sit on the optical centre
 * at every size. The old version set a bold "i" glyph in a bordered View,
 * which rode high or low depending on the font's metrics.
 *
 * @example
 * ```tsx
 * import { InfoIcon } from '@scaffald/ui'
 *
 * <InfoIcon />            // 18px, theme icon.muted
 * <InfoIcon size={14} color={colors.fg[theme].info} />
 * ```
 */

import { View } from 'react-native'
import type { ViewStyle } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'

export interface InfoIconProps {
  /**
   * Icon size in pixels
   * @default 18
   */
  size?: number

  /**
   * Icon color (ring and glyph)
   * @default theme `icon.muted` (gray[500] light / gray[400] dark)
   */
  color?: string

  /**
   * Custom container style
   */
  style?: ViewStyle
}

/**
 * Info icon - circle with "i"
 */
export function InfoIcon({ size = 18, color, style }: InfoIconProps) {
  const { theme } = useThemeContext()
  const iconColor = color ?? colors.icon[theme].muted

  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
        <Circle cx={8} cy={8} r={6.75} stroke={iconColor} strokeWidth={1.5} />
        <Path d="M8 7.25v4" stroke={iconColor} strokeWidth={1.5} strokeLinecap="round" />
        <Circle cx={8} cy={4.85} r={0.95} fill={iconColor} />
      </Svg>
    </View>
  )
}
