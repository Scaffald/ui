/**
 * AppearanceThemeCard component
 * Theme selection card with visual preview
 *
 * @example
 * ```tsx
 * import { AppearanceThemeCard } from '@scaffald/ui'
 *
 * <AppearanceThemeCard
 *   variant="light"
 *   selected={selectedTheme === 'light'}
 *   onPress={() => setSelectedTheme('light')}
 * />
 * ```
 */

import { useState } from 'react'
import { View, Text, Pressable, Platform } from 'react-native'
import { getFocusRingStyle, getSurfaceHoverFill, isFocusVisible } from '../Card/surface'
import type { AppearanceThemeCardProps } from './AppearanceThemeCard.types'
import { getAppearanceThemeCardStyles } from './AppearanceThemeCard.styles'
import { useThemeContext } from '../../theme'
import { spaceKeyProps } from '../../accessibility/spaceKey'
import { useInteractiveState } from '../../hooks/useInteractiveState'

export function AppearanceThemeCard({
  variant = 'light',
  selected = false,
  style,
  disabled = false,
  onPress,
  ...pressableProps
}: AppearanceThemeCardProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius } = tokens
  const { isHovered, isFocused, interactiveProps } = useInteractiveState(disabled ?? false)
  const [focusVisible, setFocusVisible] = useState(false)
  const styles = getAppearanceThemeCardStyles(theme, variant, selected, tokens)

  const renderPreview = () => {
    if (variant === 'system') {
      // System shows split between light and dark
      return (
        <View style={[styles.preview, styles.previewSystem]}>
          <View style={[styles.previewLight, { flex: 1 }]} />
          <View style={[styles.previewDark, { flex: 1 }]} />
          {/* Add some UI elements to show it's a preview */}
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 15,
              backgroundColor: variant === 'system' ? colors.gray[800] : colors.gray[100],
            }}
          />
          {/* Mock UI elements */}
          <View
            style={{
              position: 'absolute',
              top: 5,
              left: 5,
              width: 30,
              height: 6,
              borderRadius: borderRadius.max,
              backgroundColor: variant === 'system' ? colors.gray[600] : colors.gray[200],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 5,
              left: 40,
              width: 30,
              height: 6,
              borderRadius: borderRadius.max,
              backgroundColor: variant === 'system' ? colors.gray[600] : colors.gray[200],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 23,
              left: 5,
              width: 60,
              height: 6,
              borderRadius: borderRadius.max,
              backgroundColor: variant === 'system' ? colors.gray[600] : colors.gray[200],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 23,
              right: 5,
              width: 20,
              height: 6,
              borderRadius: borderRadius.max,
              backgroundColor: colors.error[500],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 23,
              right: 30,
              width: 20,
              height: 6,
              borderRadius: borderRadius.max,
              backgroundColor: colors.success[500],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 34,
              left: 5,
              right: 23,
              height: 4,
              borderRadius: borderRadius.xxs,
              backgroundColor: variant === 'system' ? colors.gray[600] : colors.gray[200],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 34,
              right: 5,
              width: 20,
              height: 4,
              borderRadius: borderRadius.xxs,
              backgroundColor: variant === 'system' ? colors.gray[600] : colors.gray[200],
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: 5,
              left: 80,
              width: 30,
              height: 6,
              borderRadius: borderRadius.max,
              backgroundColor: variant === 'system' ? colors.gray[200] : colors.gray[600],
            }}
          />
        </View>
      )
    }

    const previewBg = variant === 'light' ? colors.gray[50] : colors.gray[900]
    const elementColor = variant === 'light' ? colors.gray[200] : colors.gray[600]

    return (
      <View style={[styles.preview, { backgroundColor: previewBg }]}>
        {/* Mock UI elements to show theme preview */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 15,
            backgroundColor: variant === 'light' ? colors.gray[100] : colors.gray[800],
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 5,
            left: 5,
            width: 30,
            height: 6,
            borderRadius: borderRadius.max,
            backgroundColor: elementColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 5,
            left: 40,
            width: 30,
            height: 6,
            borderRadius: borderRadius.max,
            backgroundColor: elementColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 23,
            left: 5,
            width: 60,
            height: 6,
            borderRadius: borderRadius.max,
            backgroundColor: elementColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 23,
            right: 5,
            width: 20,
            height: 6,
            borderRadius: borderRadius.max,
            backgroundColor: colors.error[500],
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 23,
            right: 30,
            width: 20,
            height: 6,
            borderRadius: borderRadius.max,
            backgroundColor: colors.success[500],
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 34,
            left: 5,
            right: 23,
            height: 4,
            borderRadius: borderRadius.xxs,
            backgroundColor: elementColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 34,
            right: 5,
            width: 20,
            height: 4,
            borderRadius: borderRadius.xxs,
            backgroundColor: elementColor,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 5,
            left: 80,
            width: 30,
            height: 6,
            borderRadius: borderRadius.max,
            backgroundColor: elementColor,
          }}
        />
      </View>
    )
  }

  const getLabel = () => {
    switch (variant) {
      case 'light':
        return 'Light'
      case 'dark':
        return 'Dark'
      case 'system':
        return 'System Default'
      default:
        return 'Light'
    }
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      {...spaceKeyProps(onPress ? () => (onPress as () => void)() : undefined, !!disabled)}
      // One of three choices: a radio, so the choice is announced as checked.
      accessibilityRole="radio"
      accessibilityLabel={`${getLabel()} theme`}
      {...(Platform.OS === 'web' ? ({ 'aria-checked': selected } as Record<string, unknown>) : null)}
      {...interactiveProps}
      onFocus={() => {
        setFocusVisible(isFocusVisible())
        interactiveProps.onFocus?.()
      }}
      style={({ pressed }) => [
        styles.container,
        !selected && isHovered && !disabled && { borderColor: colors.border[theme].emphasis },
        !selected && pressed && !disabled && { borderColor: colors.border[theme].emphasis, backgroundColor: getSurfaceHoverFill(theme, tokens) },
        focusVisible && isFocused && !disabled && getFocusRingStyle(theme, true, undefined, tokens),
        disabled && { opacity: 0.5 },
        style,
      ]}
      {...pressableProps}
      // After the spread: a caller's `accessibilityState={{ selected }}` (the
      // Settings screen passes one) must not drop `checked` from the radio.
      accessibilityState={{
        ...pressableProps.accessibilityState,
        checked: selected,
        selected,
        disabled: disabled ?? false,
      }}
    >
      {renderPreview()}
      <Text style={styles.label}>{getLabel()}</Text>
    </Pressable>
  )
}
