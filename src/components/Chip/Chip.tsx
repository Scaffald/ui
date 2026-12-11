/**
 * Chip component
 * Interactive chip element for selections, filters, and actions
 *
 * @example
 * ```tsx
 * import { Chip } from '@scaffald/ui'
 *
 * // Basic chip
 * <Chip onPress={() => console.log('Pressed')}>
 *   Filter
 * </Chip>
 *
 * // Chip with icon and close button
 * <Chip
 *   type="icon"
 *   icon={FilterIcon}
 *   closeIcon
 *   onClose={() => console.log('Closed')}
 * >
 *   Active Filter
 * </Chip>
 *
 * // Selected chip
 * <Chip
 *   selected={isSelected}
 *   onPress={() => setIsSelected(!isSelected)}
 * >
 *   Selected Option
 * </Chip>
 * ```
 */

import { Pressable, View, Text, type GestureResponderEvent, type ViewProps } from 'react-native'
import { X } from 'lucide-react-native'
import { spacing } from '../../tokens/spacing'
import type { ChipProps } from './Chip.types'
import { useThemeContext } from '../../theme'
import { useControlScale } from '../../hooks/useControlScale'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { a11yState } from '../../accessibility/a11yState'
import { hitTargetProps } from '../../accessibility/hitTarget'
import { controlWebBase, neutralStates, useControlInteraction } from '../Button/interaction'
import { getChipStyles, getChipTextStyles, getChipSizeConfig, getChipPalette, staticStyles as styles } from './Chip.styles'

export function Chip({
  children,
  type = 'default',
  size = 'md',
  disabled = false,
  selected = false,
  tone = 'neutral',
  onPress,
  closeIcon = false,
  onClose,
  closeLabel,
  icon: Icon,
  avatar,
  flag,
  brandIcon,
  crypto,
  style,
  textStyle,
  ...pressableProps
}: ChipProps) {
  const { theme, tokens } = useThemeContext()
  const interactive = !!onPress
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(disabled || !interactive)
  const sizeConfig = getChipSizeConfig(size, tokens)
  // Height follows the system text size as far as the label is allowed to (#1548).
  const controlScale = useControlScale()
  const ink = getChipPalette(theme, selected, tone, tokens).ink
  const textStyles = getChipTextStyles(size, theme, selected, disabled, tone, tokens)

  const handlePress = () => {
    if (disabled) return
    onPress?.()
  }

  const handleClose = (e: GestureResponderEvent) => {
    e.stopPropagation()
    if (disabled) return
    onClose?.()
  }

  const box = { width: sizeConfig.iconSize, height: sizeConfig.iconSize, alignItems: 'center', justifyContent: 'center' } as const

  // Render leading content based on type
  const renderLeadingContent = () => {
    if (type === 'icon' && Icon) {
      // The icon takes the chip's own ink, so it stays visible on the
      // selected (tinted) ground — it used to turn white there.
      return (
        <View style={box}>
          <Icon size={sizeConfig.iconSize} color={ink} />
        </View>
      )
    }
    const slot = type === 'avatar' ? avatar : type === 'flag' ? flag : type === 'brand-icon' ? brandIcon : type === 'crypto' ? crypto : null
    return slot ? <View style={box}>{slot}</View> : null
  }

  const renderCloseIcon = () => {
    if (!closeIcon) return null
    const drawn = sizeConfig.iconSize + 4
    // At least 24px to press (WCAG 2.5.8), drawn no larger: the margin gives
    // back what the box takes.
    const hit = Math.max(24, drawn)
    const inset = (drawn - hit) / 2
    return (
      <Pressable
        onPress={handleClose}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={closeLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove')}
        {...hitTargetProps(hit, hit)}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          styles.closeButton,
          controlWebBase(disabled),
          { width: hit, height: hit, marginVertical: inset, marginLeft: inset, marginRight: inset - spacing[4], borderRadius: tokens.borderRadius.xxs },
          (hovered || pressed) && !disabled && { backgroundColor: neutralStates(theme, tokens).pressed },
        ]}
      >
        <X size={sizeConfig.iconSize} color={ink} strokeWidth={2} />
      </Pressable>
    )
  }

  // Expose a real role + name so chips are not anonymous generics for AT.
  // A chip with an onPress is a toggle button: its selection reaches the DOM
  // as aria-pressed (#638). A chip without one is a static tag and is not
  // focusable.
  const derivedLabel = typeof children === 'string' ? children : undefined
  const state = a11yState({ disabled, pressed: selected })
  state.accessibilityState.selected = selected

  const content = (
    <>
      {renderLeadingContent()}

      {typeof children === 'string' ? (
        <Text
          style={[...textStyles, textStyle]}
          numberOfLines={1}
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        >
          {children}
        </Text>
      ) : (
        children
      )}

      {renderCloseIcon()}
    </>
  )

  // A static tag is not a control: as a disabled Pressable it told a screen
  // reader that it, and the close button inside it, were unavailable.
  if (!interactive) {
    return (
      <View
        {...(pressableProps as ViewProps)}
        style={[
          ...getChipStyles(size, theme, selected, false, false, disabled, tone, false, controlScale, tokens),
          style,
        ]}
      >
        {content}
      </View>
    )
  }

  return (
    <Pressable
      onPress={handlePress}
      {...hitTargetProps(sizeConfig.height)}
      disabled={disabled}
      focusable={!disabled}
      accessibilityRole="button"
      accessibilityLabel={derivedLabel}
      {...state}
      {...interactiveProps}
      style={({ pressed }) => {
        const base = getChipStyles(size, theme, selected, isHovered, isFocusVisible, disabled, tone, pressed && !disabled, controlScale, tokens)
        return [
          ...base,
          controlWebBase(disabled),
          ...(style ? [style] : []),
        ]
      }}
      {...pressableProps}
    >
      {content}
    </Pressable>
  )
}
