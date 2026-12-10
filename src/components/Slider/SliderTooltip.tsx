/**
 * SliderTooltip component
 * Displays the current value(s) above or below the handle
 */

import { View, Text, StyleSheet } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'
import { useThemeContext } from '../../theme'
import { accentFill } from '../Button/interaction'
import { spacing } from '../../tokens/spacing'
import type { SliderColor, SliderIndicatorPosition } from './Slider.types'

export interface SliderTooltipProps {
  /**
   * Value to display (for single value slider)
   */
  value?: number

  /**
   * Range values to display (for range slider)
   */
  range?: [number, number]

  /**
   * Color variant
   */
  color?: SliderColor

  /**
   * Position relative to handle
   */
  position?: SliderIndicatorPosition

  /**
   * Custom style for the tooltip container
   */
  style?: ViewStyle

  /**
   * Custom style for the tooltip text
   */
  textStyle?: TextStyle
}

export function SliderTooltip({
  value,
  range,
  color = 'primary',
  position = 'top',
  style,
  textStyle,
}: SliderTooltipProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, typography } = tokens
  if (position === 'none') return null

  const getBackgroundColor = (): string => {
    if (color === 'primary') return accentFill(theme, tokens).fill
    // Gray variant: inverted neutral, so it reads on either ground.
    return theme === 'dark' ? colors.gray[100] : colors.gray[900]
  }
  const ink = color !== 'primary' && theme === 'dark' ? colors.gray[900] : colors.white

  const getDisplayText = (): string => {
    if (range) {
      return `${range[0]}-${range[1]}`
    }
    if (value !== undefined) {
      return `${value}`
    }
    return '0'
  }

  const tooltipPosition: ViewStyle =
    position === 'bottom'
      ? {
          top: 26, // 6px below the 20px handle
        }
      : {
          bottom: 26, // 6px above the 20px handle
        }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: getBackgroundColor(),
          borderRadius: tokens.borderRadius.xs,
        },
        tooltipPosition,
        { pointerEvents: 'none' },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontFamily: typography.caption.fontFamily,
            fontSize: typography.caption.fontSize,
            fontWeight: typography.caption.fontWeight as TextStyle['fontWeight'],
            lineHeight: typography.caption.lineHeight,
            color: ink,
          },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {getDisplayText()}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    // No horizontal inset: the handle container centres its children, so an
    // absolute child with no left/right sits centred over the thumb however
    // wide its label is (the old -12px margin only centred 24px labels).
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[2],
    minWidth: 24,
  },
  // The typeface and size are added by the component, from the theme.
  text: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
})
