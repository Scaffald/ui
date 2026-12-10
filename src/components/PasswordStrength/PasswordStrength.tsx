/**
 * PasswordStrength component
 * Displays password strength indicator
 * Maps to Figma "Password Strength Base" component
 *
 * Supports two variants:
 * - Bar variant: Visual strength indicator with 4 bars
 * - Checklist variant: List of password requirements with checkmarks
 *
 * @example
 * ```tsx
 * import { PasswordStrength } from '@scaffald/ui'
 *
 * // Bar variant
 * <PasswordStrength variant="bar" strength="good" />
 *
 * // Checklist variant
 * <PasswordStrength
 *   variant="checklist"
 *   requirements={[
 *     { label: 'At least 8 characters', met: true },
 *     { label: 'Uppercase character', met: false },
 *   ]}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'
import { CircleCheck, Circle } from 'lucide-react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import type { Theme } from '../../theme/createTheme'
import { useThemeContext } from '../../theme'
import type {
  PasswordStrengthProps,
  PasswordStrengthLevel,
  PasswordRequirement,
} from './PasswordStrength.types'

/**
 * Get strength level configuration. Role colours, tuned per theme: error,
 * warning, then success — `good` and `strong` share the success colour and
 * are told apart by how much of the meter is filled and by the word.
 */
function getStrengthConfig(
  strength: PasswordStrengthLevel,
  theme: ResolvedThemeMode,
  { colors }: Theme
) {
  const labelColor = colors.text[theme].tertiary
  switch (strength) {
    case 'too-weak':
      return { filledBars: 1, color: colors.fg[theme].error, label: 'Too weak', labelColor }
    case 'weak':
      return { filledBars: 2, color: colors.fg[theme].warning, label: 'Weak', labelColor }
    case 'good':
      return { filledBars: 3, color: colors.fg[theme].success, label: 'Good', labelColor }
    case 'strong':
      return { filledBars: 4, color: colors.fg[theme].success, label: 'Strong', labelColor }
    default:
      return {
        filledBars: 0,
        color: colors.bg[theme].emphasis,
        label: 'Password strength',
        labelColor,
      }
  }
}

/**
 * PasswordStrength component
 */
export function PasswordStrength({
  variant = 'bar',
  strength = 'too-weak',
  requirements = [],
  checklistLabel = 'Must contain at least:',
  style,
  textStyle,
  width = 252,
}: PasswordStrengthProps) {
  if (variant === 'bar') {
    return (
      <PasswordStrengthBar
        strength={strength}
        style={style}
        textStyle={textStyle}
        width={width}
      />
    )
  }

  return (
    <PasswordStrengthChecklist
      requirements={requirements}
      label={checklistLabel}
      style={style}
      textStyle={textStyle}
      width={width}
    />
  )
}

/**
 * Bar variant component
 */
interface PasswordStrengthBarProps {
  strength: PasswordStrengthLevel
  style?: ViewStyle
  textStyle?: TextStyle
  width: number
}

function PasswordStrengthBar({
  strength,
  style,
  textStyle,
  width,
}: PasswordStrengthBarProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius } = tokens
  const styles = useMemo(() => getTextStyles(tokens), [tokens])
  const config = getStrengthConfig(strength, theme, tokens)
  const barHeight = 4
  const gap = spacing[4]

  return (
    <View
      style={[{ width, alignItems: 'flex-end', gap: spacing[6] }, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={`Password strength: ${config.label}`}
      accessibilityValue={{ min: 0, max: 4, now: config.filledBars, text: config.label }}
    >
      {/* Bar indicator */}
      <View style={{ flexDirection: 'row', gap, width: '100%' }}>
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            style={{
              flex: 1,
              height: barHeight,
              borderRadius: borderRadius.max,
              backgroundColor:
                index < config.filledBars ? config.color : colors.bg[theme].emphasis,
            }}
          />
        ))}
      </View>

      {/* Label */}
      <Text
        style={[
          styles.label,
          { color: config.labelColor, width: '100%', textAlign: 'right' },
          textStyle,
        ]}
      >
        <Text style={{ color: strength ? config.color : config.labelColor }}>{config.label}</Text>
      </Text>
    </View>
  )
}

/**
 * Checklist variant component
 */
interface PasswordStrengthChecklistProps {
  requirements: PasswordRequirement[]
  label: string
  style?: ViewStyle
  textStyle?: TextStyle
  width: number
}

function PasswordStrengthChecklist({
  requirements,
  label,
  style,
  textStyle,
  width,
}: PasswordStrengthChecklistProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const styles = useMemo(() => getTextStyles(tokens), [tokens])
  const iconSize = 14
  const met = colors.fg[theme].success
  const unmet = colors.text[theme].tertiary

  return (
    <View style={[{ width, gap: spacing[6] }, style]}>
      {/* Label */}
      <Text style={[styles.label, { color: colors.text[theme].secondary }, textStyle]}>
        {label}
      </Text>

      {/* Requirements list */}
      <View style={{ gap: spacing[4] }}>
        {requirements.map((req, index) => (
          <View
            key={`${req.label}-${index}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[6],
            }}
            accessibilityLabel={`${req.label}: ${req.met ? 'met' : 'not met'}`}
          >
            {/* Icon */}
            <View style={{ width: iconSize, height: iconSize }}>
              {req.met ? (
                <CircleCheck size={iconSize} color={met} strokeWidth={2.25} />
              ) : (
                <Circle size={iconSize} color={colors.border[theme].emphasis} strokeWidth={2} />
              )}
            </View>

            {/* Label text */}
            <Text
              style={[
                styles.requirementText,
                {
                  color: req.met ? colors.text[theme].secondary : unmet,
                },
              ]}
            >
              {req.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}

/** The two text styles, in the theme's type. */
function getTextStyles({ typography, font }: Theme): { label: TextStyle; requirementText: TextStyle } {
  return {
    label: {
      ...font('body', fontWeight.medium),
      fontSize: typography.small.fontSize,
      lineHeight: typography.small.lineHeight,
    },
    requirementText: {
      fontFamily: typography.small.fontFamily,
      fontSize: typography.small.fontSize,
      fontWeight: typography.small.fontWeight as TextStyle['fontWeight'],
      lineHeight: typography.small.lineHeight,
    },
  }
}
