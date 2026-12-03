/**
 * NumericStepper component
 * A bordered minus / value / plus control — the SegmentedControl's box, with
 * the number it changes sitting between the two buttons.
 *
 * @example
 * ```tsx
 * <NumericStepper value={count} onChange={setCount} min={0} max={10} accessibilityLabel="Seats" />
 * ```
 */

import { useCallback } from 'react'
import { View, Text, Pressable, Platform, type ViewStyle } from 'react-native'
import { Minus, Plus } from 'lucide-react-native'
import type { NumericStepperProps } from './NumericStepper.types'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { borderRadius } from '../../tokens/borders'
import { spacing } from '../../tokens/spacing'
import { fontSize, fontWeight, lineHeight, typography } from '../../tokens/typography'
import { webStyle } from '../../utils/webStyles'
import { a11yState } from '../../accessibility/a11yState'
import { controlWebBase, neutralStates, useControlInteraction } from '../Button/interaction'

const SIZES = {
  sm: { height: 32, button: 32, icon: 14, valueMin: 36 },
  md: { height: 44, button: 44, icon: 16, valueMin: 44 },
} as const

function StepButton({
  kind,
  enabled,
  onPress,
  theme,
  size,
  label,
}: {
  kind: 'minus' | 'plus'
  enabled: boolean
  onPress: () => void
  theme: ResolvedThemeMode
  size: keyof typeof SIZES
  label: string
}) {
  const { isFocusVisible, interactiveProps } = useControlInteraction(!enabled)
  const cfg = SIZES[size]
  const ink = enabled ? colors.icon[theme].default : colors.icon[theme].disabled
  const Icon = kind === 'minus' ? Minus : Plus
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      {...a11yState({ disabled: !enabled })}
      {...interactiveProps}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        {
          width: cfg.button,
          height: cfg.height - 2,
          alignItems: 'center',
          justifyContent: 'center',
        } as ViewStyle,
        controlWebBase(!enabled),
        enabled && hovered && { backgroundColor: neutralStates(theme).hover },
        enabled && pressed && { backgroundColor: neutralStates(theme).pressed },
        isFocusVisible && webStyle({ boxShadow: `inset 0 0 0 2px ${colors.border[theme].focus}` }),
      ]}
    >
      <Icon size={cfg.icon} color={ink} strokeWidth={2} />
    </Pressable>
  )
}

export function NumericStepper({
  value,
  min = -Infinity,
  max = Infinity,
  step = 1,
  onChange,
  disabled = false,
  style,
  showValue = true,
  formatValue,
  size = 'sm',
  accessibilityLabel,
}: NumericStepperProps) {
  const { theme } = useThemeContext()
  const cfg = SIZES[size]

  const canDecrement = !disabled && value - step >= min
  const canIncrement = !disabled && value + step <= max

  const handleDecrement = useCallback(() => {
    if (canDecrement) onChange(value - step)
  }, [canDecrement, onChange, value, step])

  const handleIncrement = useCallback(() => {
    if (canIncrement) onChange(value + step)
  }, [canIncrement, onChange, value, step])

  const hairline = colors.border[theme].default
  const shown = formatValue ? formatValue(value) : String(value)
  const noun = accessibilityLabel ? ` ${accessibilityLabel.toLowerCase()}` : ''

  return (
    <View
      role="group"
      accessibilityLabel={accessibilityLabel}
      {...a11yState({ disabled: disabled || undefined })}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          height: cfg.height,
          borderWidth: 1,
          borderColor: hairline,
          borderRadius: borderRadius.xs,
          overflow: 'hidden',
          backgroundColor: colors.bg[theme].default,
        },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <StepButton kind="minus" enabled={canDecrement} onPress={handleDecrement} theme={theme} size={size} label={`Decrease${noun}`} />
      <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: hairline }} />
      {showValue && (
        <>
          <Text
            {...(Platform.OS === 'web' ? { 'aria-live': 'polite' as const } : {})}
            style={{
              minWidth: cfg.valueMin,
              paddingHorizontal: spacing[8],
              textAlign: 'center',
              fontFamily: typography.bodyMedium.fontFamily,
              fontSize: size === 'md' ? fontSize.md : fontSize.sm,
              lineHeight: size === 'md' ? lineHeight.md : lineHeight.sm,
              fontWeight: fontWeight.medium,
              fontVariant: ['tabular-nums'],
              color: colors.text[theme].primary,
            }}
          >
            {shown}
          </Text>
          <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: hairline }} />
        </>
      )}
      <StepButton kind="plus" enabled={canIncrement} onPress={handleIncrement} theme={theme} size={size} label={`Increase${noun}`} />
    </View>
  )
}

NumericStepper.displayName = 'NumericStepper'
