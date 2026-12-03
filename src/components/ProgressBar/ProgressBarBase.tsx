/**
 * ProgressBarBase component
 * The actual progress bar element with fill based on percentage
 */

import { View, StyleSheet } from 'react-native'
import type { DimensionValue } from 'react-native'
import { colors } from '../../tokens/colors'
import { borderRadius } from '../../tokens/borders'
import type { ProgressBarBaseProps } from './ProgressBar.types'
import { useThemeContext } from '../../theme'
import { webStyle } from '../../utils/webStyles'
import { duration, easing } from '../../tokens/animations'

export function ProgressBarBase({
  value,
  color = 'primary',
  variant = 'default',
  style,
  fillStyle,
}: ProgressBarBaseProps) {
  const { theme } = useThemeContext()
  const dark = theme === 'dark'

  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value))
  const widthPercentage: DimensionValue = `${clampedValue}%`

  // The track is the theme's muted ground: `bg.subtle` was #f9f8f6 on white,
  // a track you could not see. Fills read the theme too — teal is the lighter
  // step on dark, where primary[500] sits at 3.4:1 on the ground.
  const getBackgroundColor = () => {
    if (variant === 'ios') {
      return colors.fills[theme].primary
    }
    return colors.bg[theme].muted
  }

  const getFillColor = () => {
    if (variant === 'ios') {
      return colors.accents[theme].blue
    }
    switch (color) {
      case 'gray':
        return colors.fg[theme].subtle
      case 'error':
        return colors.fg[theme].error
      case 'success':
        return colors.fg[theme].success
      default:
        return dark ? colors.primary[400] : colors.primary[600]
    }
  }

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedValue) }}
      style={[styles.container, { backgroundColor: getBackgroundColor() }, style]}
    >
      <View
        style={[
          styles.fill,
          {
            backgroundColor: getFillColor(),
            width: widthPercentage,
          },
          // Restrained motion: the bar eases to its new value, nothing more.
          webStyle({ transition: `width ${duration.normal}ms ${easing.easeOut}` }),
          fillStyle,
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 6,
    width: '100%',
    borderRadius: borderRadius.max,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
    borderRadius: borderRadius.max,
  },
})

