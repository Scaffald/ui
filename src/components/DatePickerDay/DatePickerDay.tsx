/**
 * DatePickerDay component
 * Individual day cell for date picker calendar
 * Maps to Figma "_Date Picker Date" component
 *
 * @example
 * ```tsx
 * import { DatePickerDay } from '@scaffald/ui'
 *
 * // Default day
 * <DatePickerDay day={15} onPress={() => console.log('Pressed')} />
 *
 * // Selected day
 * <DatePickerDay day={16} state="selected" onPress={() => console.log('Pressed')} />
 *
 * // Today with indicator
 * <DatePickerDay day={7} state="today" showIndicator onPress={() => console.log('Pressed')} />
 *
 * // Week day label
 * <DatePickerDay label="Mo" disabled />
 * ```
 */

import { useState } from 'react'
import { View, Text, Pressable, StyleSheet, Platform, type ViewStyle } from 'react-native'
import { colors } from '../../tokens/colors'
import { borderRadius } from '../../tokens/borders'
import type { DatePickerDayProps, DatePickerDayState } from './DatePickerDay.types'
import {
  getContainerStyles,
  getTextStyles,
  getIndicatorStyles,
} from './DatePickerDay.styles'
import { useThemeContext } from '../../theme'
import { maxFontSizeMultiplier } from '../../tokens/typography'

export function DatePickerDay({
  day,
  label,
  state: stateProp,
  disabled = false,
  showIndicator = false,
  onPress,
  style,
  textStyle,
  accessibilityLabel,
}: DatePickerDayProps) {
  const { theme } = useThemeContext()
  const [internalHovered, setInternalHovered] = useState(false)

  // Determine current state
  let currentState: DatePickerDayState = stateProp || 'default'
  if (!stateProp && !disabled) {
    if (internalHovered) {
      currentState = 'hover'
    }
  }

  // If disabled or empty, force empty state
  if (disabled && !label) {
    currentState = 'empty'
  }

  const isLabel = Boolean(label)
  const displayText = label || (day !== undefined ? String(day) : '')
  const containerStyles = getContainerStyles(currentState, disabled, theme)
  const textStyles = getTextStyles(currentState, disabled, isLabel, theme)

  const dayContent = (
    <View style={[containerStyles, style, { pointerEvents: 'box-none' }]}>
      {/* The cell is a fixed 40px square, so the number holds the control ceiling. */}
      <Text style={[textStyles, textStyle]} maxFontSizeMultiplier={maxFontSizeMultiplier.control}>
        {displayText}
      </Text>
      {showIndicator && !disabled && currentState !== 'empty' && (
        <View
          style={getIndicatorStyles(
            theme,
            currentState === 'selected' ||
              currentState === 'selected-left' ||
              currentState === 'selected-right'
          )}
        />
      )}
    </View>
  )

  if (!onPress || disabled || isLabel) {
    return dayContent
  }

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      {...(Platform.OS === 'web' && {
        onMouseEnter: () => setInternalHovered(true),
        onMouseLeave: () => setInternalHovered(false),
      } as Partial<{ onMouseEnter: () => void; onMouseLeave: () => void }>)}
      style={(state) => {
        const { pressed, focused } = state as { pressed: boolean; focused?: boolean }
        return [
          styles.pressable,
          pressed && Platform.OS !== 'web' && styles.pressed,
          Platform.OS === 'web' &&
            ({
              outlineStyle: 'none',
              cursor: 'pointer',
              borderRadius: borderRadius.l,
              boxShadow: focused ? `0 0 0 2px ${colors.border[theme].focus}` : 'none',
            } as unknown as ViewStyle),
        ]
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || `Select date ${displayText}`}
      accessibilityState={{
        disabled,
        selected:
          currentState === 'selected' ||
          currentState === 'selected-left' ||
          currentState === 'selected-right',
      }}
      aria-current={stateProp === 'today' ? 'date' : undefined}
    >
      {dayContent}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pressable: {
    position: 'relative',
  },
  pressed: {
    opacity: 0.8,
  },
})
