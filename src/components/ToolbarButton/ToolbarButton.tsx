/**
 * ToolbarButton — iOS 26 toolbar action button
 *
 * Supports icon, text, filled (tinted), and back-chevron variants.
 * Used as an atomic building block inside NavigationBar and BottomToolbar.
 *
 * @example
 * ```tsx
 * <ToolbarButton icon={<Plus size={22} />} onPress={handleAdd} />
 * <ToolbarButton variant="text" label="Edit" onPress={handleEdit} />
 * <ToolbarButton variant="filled" label="Done" onPress={handleDone} />
 * <ToolbarButton variant="back" label="Back" onPress={handleBack} />
 * ```
 */

import type React from 'react'
import { Pressable, View } from 'react-native'
import { ChevronLeft } from 'lucide-react-native'
import { Text } from '../Typography'
import type { ToolbarButtonProps } from './ToolbarButton.types'
import { getToolbarButtonStyles } from './ToolbarButton.styles'
import { useStyles } from '../../hooks'
import { useThemeContext } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import { controlWebBase, focusRingStyle, useControlInteraction } from '../Button/interaction'

export function ToolbarButton({
  icon,
  label,
  variant = 'icon',
  onPress,
  disabled = false,
  tintColor,
  style,
  accessibilityLabel,
  testID,
}: ToolbarButtonProps): React.ReactElement {
  const { theme, tokens } = useThemeContext()
  const styles = useStyles(getToolbarButtonStyles, [theme, tokens] as const)
  const effectiveTint = tintColor ?? styles.tintColor
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(disabled)
  const filled = variant === 'filled'

  const renderContent = (pressed: boolean) => {
    const ground = pressed
      ? filled ? styles.filledPressedBg : styles.pressedBg
      : isHovered
        ? filled ? styles.filledHoverBg : styles.hoverBg
        : undefined
    const state = !disabled && ground ? { backgroundColor: ground } : undefined
    const ring = isFocusVisible ? focusRingStyle(theme, undefined, tokens) : undefined
    switch (variant) {
      case 'icon':
        return <View style={[styles.iconButton, controlWebBase(disabled), state, ring]}>{icon}</View>
      case 'text':
        return (
          <View style={[styles.textButton, controlWebBase(disabled), state, ring]}>
            <Text style={{ ...styles.textLabel, ...(tintColor ? { color: tintColor } : undefined) }}>
              {label}
            </Text>
          </View>
        )
      case 'filled':
        return (
          <View
            style={[
              styles.filledButton,
              controlWebBase(disabled),
              tintColor ? { backgroundColor: tintColor } : undefined,
              state,
              ring,
            ]}
          >
            <Text style={styles.filledLabel}>{label}</Text>
          </View>
        )
      case 'back':
        return (
          <View style={[styles.backButton, controlWebBase(disabled), state, ring]}>
            <ChevronLeft size={22} color={effectiveTint} strokeWidth={2} />
            {label != null && (
              <Text style={{ ...styles.backLabel, ...(tintColor ? { color: effectiveTint } : undefined) }}>
                {label}
              </Text>
            )}
          </View>
        )
    }
  }

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      {...a11yState({ disabled })}
      {...interactiveProps}
      testID={testID}
      style={[{ opacity: disabled ? 0.4 : 1 }, controlWebBase(disabled), style]}
    >
      {({ pressed }) => renderContent(pressed && !disabled)}
    </Pressable>
  )
}
