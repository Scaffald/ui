/**
 * Step component
 * Individual step element for use in Stepper.
 *
 * completed — accent disc with a check
 * current   — accent ring, accent numeral, label in full ink (aria-current="step")
 * next      — hairline ring, quiet numeral and label
 */

import { View, Text, StyleSheet, Pressable, useWindowDimensions } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'
import type { Theme } from '../../theme/createTheme'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import type { StepProps, StepStatus, StepperColor } from './Stepper.types'
import { CheckIcon } from './StepperIcons'
import { useThemeContext } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import { accentFill, controlWebBase, focusRingStyle, useControlInteraction } from '../Button/interaction'

const BADGE = 24

function badgeColors(status: StepStatus, color: StepperColor, theme: ResolvedThemeMode, tokens: Theme) {
  const { colors } = tokens
  const dark = theme === 'dark'
  const accent =
    color === 'primary'
      ? accentFill(theme, tokens)
      : dark
        ? { fill: colors.gray[100], on: colors.gray[900] }
        : { fill: colors.gray[900], on: colors.white }
  const ring = color === 'primary' ? colors.border[theme].focus : colors.text[theme].primary
  if (status === 'completed') {
    return { bg: accent.fill, border: accent.fill, ink: accent.on }
  }
  if (status === 'current') {
    return {
      bg: color === 'primary' ? colors.bg[theme].selected : colors.bg[theme].muted,
      border: ring,
      ink: color === 'primary' ? colors.text[theme].emphasis : colors.text[theme].primary,
    }
  }
  return { bg: 'transparent', border: colors.border[theme].default, ink: colors.text[theme].tertiary }
}

export function Step({
  status,
  stepNumber,
  label,
  description,
  color = 'primary',
  showDescription = false,
  interactive = false,
  onPress,
  disabled = false,
  style,
  labelStyle,
  descriptionStyle,
  wrap = false,
}: StepProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius, fontSize, lineHeight, typography } = tokens
  const { fontScale = 1 } = useWindowDimensions()
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(!interactive || disabled)
  const badge = badgeColors(status, color, theme, tokens)

  const labelColor =
    status === 'next'
      ? colors.text[theme].tertiary
      : status === 'completed'
        ? colors.text[theme].secondary
        : colors.text[theme].primary

  const labelStyles: TextStyle[] = [
    styles.label,
    {
      ...tokens.font('body', status === 'current' ? fontWeight.semibold : fontWeight.regular),
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      color: interactive && isHovered && !disabled ? colors.text[theme].emphasis : labelColor,
    },
  ]

  const content = (
    <>
      <View
        style={[
          styles.badge,
          // Wrapping labels top-align the row; sit the badge on the first line.
          wrap && { marginTop: Math.max(0, (lineHeight.sm * fontScale - BADGE) / 2) },
          { borderRadius: borderRadius.max, backgroundColor: badge.bg, borderColor: badge.border },
          status === 'current' && { borderWidth: 1.5 },
        ]}
      >
        {status === 'completed' ? (
          <CheckIcon size={14} color={badge.ink} />
        ) : (
          <Text
            style={[
              styles.badgeText,
              {
                ...tokens.font('body', fontWeight.semibold),
                fontSize: fontSize.xs,
                lineHeight: lineHeight.xs,
                color: badge.ink,
              },
            ]}
            allowFontScaling={false}
          >
            {stepNumber}
          </Text>
        )}
      </View>
      <View style={styles.textContainer}>
        <Text style={[...labelStyles, labelStyle]} numberOfLines={wrap ? undefined : 1}>
          {label}
        </Text>
        {showDescription && description && (
          <Text
            style={[
              styles.description,
              {
                fontFamily: typography.caption.fontFamily,
                fontSize: fontSize.xxs,
                lineHeight: lineHeight.xxs,
                color: colors.text[theme].tertiary,
              },
              descriptionStyle,
            ]}
            numberOfLines={wrap ? undefined : 1}
          >
            {description}
          </Text>
        )}
      </View>
    </>
  )

  const current = status === 'current' ? ({ 'aria-current': 'step' } as const) : {}
  const containerStyle: ViewStyle[] = [
    styles.container,
    { borderRadius: borderRadius.xxs },
    wrap ? { alignItems: 'flex-start', flexShrink: 1 } : {},
    disabled ? { opacity: 0.5 } : {},
  ]

  if (interactive) {
    return (
      <Pressable
        onPress={disabled ? undefined : onPress}
        disabled={disabled}
        accessibilityRole="button"
        {...a11yState({ disabled })}
        {...current}
        {...interactiveProps}
        style={({ pressed }) => [
          ...containerStyle,
          controlWebBase(disabled),
          pressed && !disabled && { opacity: 0.7 },
          isFocusVisible && focusRingStyle(theme, undefined, tokens),
          style,
        ]}
      >
        {content}
      </Pressable>
    )
  }

  return (
    <View style={[...containerStyle, style]} {...current}>
      {content}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Corners, typefaces and type sizes are added by Step, from the theme.
  badgeText: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  textContainer: {
    flexDirection: 'column',
    gap: spacing[2],
    flexShrink: 1,
  },
  label: {
    textAlign: 'left',
  },
  description: {
    textAlign: 'left',
  },
})
