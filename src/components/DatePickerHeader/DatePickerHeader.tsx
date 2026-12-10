/**
 * DatePickerHeader component
 * Header for date picker with month/year display and navigation
 * Maps to Figma "_Date Picker Header" component
 *
 * @example
 * ```tsx
 * import { DatePickerHeader } from '@scaffald/ui'
 *
 * // Basic header with navigation
 * <DatePickerHeader
 *   month={3}
 *   year={2023}
 *   onPreviousMonth={() => console.log('Previous')}
 *   onNextMonth={() => console.log('Next')}
 * />
 *
 * // Dropdown variant
 * <DatePickerHeader
 *   month={3}
 *   year={2023}
 *   type="dropdown"
 *   position="center"
 *   onMonthYearChange={(month, year) => console.log(month, year)}
 * />
 * ```
 */

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import type { DatePickerHeaderProps } from './DatePickerHeader.types'
import {
  getContainerStyles,
  getMonthYearTextStyles,
  getArrowsContainerStyles,
  getIconSize,
  getIconColor,
} from './DatePickerHeader.styles'
import { useThemeContext } from '../../theme'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import type { ResolvedThemeMode } from '../../tokens/colors'
import type { Theme } from '../../theme/createTheme'

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function DatePickerHeader({
  month,
  year,
  type = 'current-month',
  position = 'left',
  disabled = false,
  onPreviousMonth,
  onNextMonth,
  onMonthYearChange,
  style,
  accessibilityLabel,
}: DatePickerHeaderProps) {
  const { theme, tokens } = useThemeContext()

  const monthName = MONTH_NAMES[month] || ''
  const monthYearText = `${monthName} ${year}`
  const containerStyles = getContainerStyles(type, position, theme)
  const textStyles = getMonthYearTextStyles(theme, tokens)
  const iconSize = getIconSize()
  const iconColor = getIconColor(disabled, theme, tokens)

  // For dropdown variant, we'll use a simple text display for now
  // Full dropdown implementation would require Dropdown component integration
  if (type === 'dropdown') {
    return (
      <View style={[containerStyles, style]}>
        <Text style={textStyles} maxFontSizeMultiplier={maxFontSizeMultiplier.control}>
          {monthYearText}
        </Text>
      </View>
    )
  }

  return (
    <View style={[containerStyles, style]}>
      {/* Month/Year Display */}
      <Text
        style={textStyles}
        accessibilityRole="header"
        aria-live="polite"
        maxFontSizeMultiplier={maxFontSizeMultiplier.control}
      >
        {monthYearText}
      </Text>

      {/* Navigation Arrows */}
      <View style={getArrowsContainerStyles()}>
        {onPreviousMonth && (
          <Pressable
            disabled={disabled}
            onPress={onPreviousMonth}
            style={(state) => navButtonStyle(state, theme, disabled, tokens)}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            accessibilityState={{ disabled }}
          >
            <ChevronLeft size={iconSize} color={iconColor} />
          </Pressable>
        )}

        {onNextMonth && (
          <Pressable
            disabled={disabled}
            onPress={onNextMonth}
            style={(state) => navButtonStyle(state, theme, disabled, tokens)}
            accessibilityRole="button"
            accessibilityLabel="Next month"
            accessibilityState={{ disabled }}
          >
            <ChevronRight size={iconSize} color={iconColor} />
          </Pressable>
        )}
      </View>
    </View>
  )
}

/**
 * Month navigation buttons: a 28px square target (the glyph stays 18px), a
 * quiet hover wash, and a focus ring on web.
 */
function navButtonStyle(
  state: PressableStateCallbackType,
  theme: ResolvedThemeMode,
  disabled: boolean,
  { colors, borderRadius }: Theme
): StyleProp<ViewStyle> {
  const { pressed, hovered, focused } = state as PressableStateCallbackType & {
    hovered?: boolean
    focused?: boolean
  }
  return [
    styles.iconButton,
    { borderRadius: borderRadius.m },
    !disabled && (hovered || pressed) && { backgroundColor: colors.bg[theme].muted },
    Platform.OS === 'web' &&
      ({
        outlineStyle: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 80ms ease-out',
        boxShadow: focused && !disabled ? `0 0 0 2px ${colors.border[theme].focus}` : 'none',
      } as unknown as ViewStyle),
  ]
}

const styles = StyleSheet.create({
  iconButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
