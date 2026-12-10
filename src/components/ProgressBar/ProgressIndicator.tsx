/**
 * ProgressIndicator component
 * Displays progress percentage with optional icon
 */

import { useMemo } from 'react'
import { View, Text, StyleSheet, type TextStyle } from 'react-native'
import { spacing } from '../../tokens/spacing'
import type { Theme } from '../../theme/createTheme'
import type { ProgressIndicatorProps } from './ProgressBar.types'
import { SpinnerIcon, CheckCircleIcon, CancelIcon } from './ProgressIndicatorIcons'
import { useThemeContext } from '../../theme'

export function ProgressIndicator({
  value,
  iconType = 'spinner',
  customText,
  showText = true,
  style,
  textStyle,
}: ProgressIndicatorProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const themed = useMemo(() => themedStyles(tokens), [tokens])

  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value))

  // Get text color
  const getTextColor = () => colors.text[theme].secondary

  // Render icon based on type
  const renderIcon = () => {
    if (iconType === 'none') return null

    switch (iconType) {
      case 'spinner':
        return <SpinnerIcon size={16} />
      case 'check':
        return <CheckCircleIcon size={16} />
      case 'cancel':
        return <CancelIcon size={16} />
      default:
        return <SpinnerIcon size={16} />
    }
  }

  // Get display text
  const getDisplayText = () => {
    if (customText !== undefined) {
      return customText
    }
    return `${Math.round(clampedValue)}%`
  }

  return (
    <View style={[styles.container, style]}>
      {showText && (
        <Text style={[styles.text, themed.text, { color: getTextColor() }, textStyle]} numberOfLines={1}>
          {getDisplayText()}
        </Text>
      )}
      {renderIcon()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  text: {
    textAlign: 'right',
    fontVariant: ['lining-nums', 'tabular-nums'],
  },
})

/** The value's type, on the theme's typeface and scale. */
function themedStyles({ typography }: Theme) {
  return StyleSheet.create({
    text: {
      fontFamily: typography.bodyMedium.fontFamily,
      fontSize: typography.small.fontSize,
      fontWeight: typography.bodyMedium.fontWeight as TextStyle['fontWeight'],
      lineHeight: typography.small.lineHeight,
    },
  })
}

