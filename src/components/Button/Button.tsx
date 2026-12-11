/**
 * Button component
 * Fully-featured button component mapped from Figma Forsured Design System
 *
 * Use the `loading` prop for loading state; do not put a Spinner or other
 * large indicator in children, or the indicator may overflow the button.
 *
 * @example
 * ```tsx
 * import { Button } from '@scaffald/ui'
 *
 * // Primary filled button
 * <Button color="primary" variant="filled" onPress={() => console.log('Pressed')}>
 *   Click me
 * </Button>
 *
 * // Button with icon
 * <Button iconStart={MyIcon} color="primary">
 *   With Icon
 * </Button>
 *
 * // Loading state (use the prop, not a Spinner in children): the button
 * // keeps its colours and label and shows a spinner in the label's colour
 * <Button variant="filled" loading={isSaving} loadingText="Saving…">
 *   Save changes
 * </Button>
 *
 * // Icon-only button
 * <Button iconStart={MyIcon} iconOnly />
 *
 * // With ref
 * const buttonRef = useRef<View>(null)
 * <Button ref={buttonRef}>Click me</Button>
 * ```
 */

import { forwardRef, useMemo } from 'react'
import { Pressable, Text, View, ActivityIndicator, Platform, StyleSheet, type ViewStyle } from 'react-native'
import type { ButtonProps } from './Button.types'
import { getButtonStyles, getButtonIconSize, getButtonPadding } from './Button.styles'
import { useThemeContext } from '../../theme'
import { useControlScale } from '../../hooks/useControlScale'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { a11yState } from '../../accessibility/a11yState'
import { hitTargetProps } from '../../accessibility/hitTarget'
import { webStyle } from '../../utils/webStyles'
import { controlWebBase, focusRingStyle, useControlInteraction } from './interaction'
import { useLink } from '../../navigation/link'

const isWeb = Platform.OS === 'web'

const hiddenFromAT = {
  'aria-hidden': true,
  importantForAccessibility: 'no-hide-descendants',
  accessibilityElementsHidden: true,
} as const

/** Turns a fixed height into a minimum, so a wrapped label is not cut off. */
function growWithLabel(container: ViewStyle | object): ViewStyle {
  const { height } = StyleSheet.flatten(container) as ViewStyle
  return { height: 'auto', minHeight: height, paddingVertical: 6, maxWidth: '100%' }
}

function isIOSVariant(variant: string): boolean {
  return variant === 'bordered-prominent' || variant === 'bordered' || variant === 'borderless'
}

export const Button = forwardRef<View, ButtonProps>(function Button(
  {
    children,
    color: colorProp,
    // Outlined by default: the prototype draws actions as a 1px outline on
    // transparent and reserves a solid fill for the one or two CTAs a screen
    // genuinely leads with. Pass `variant="filled"` for those.
    variant = 'outline',
    size = 'md',
    disabled = false,
    fullWidth = false,
    iconStart: IconStart,
    iconEnd: IconEnd,
    iconOnly = false,
    loading = false,
    loadingText,
    numberOfLines = 1,
    destructive = false,
    style,
    textStyle,
    iconColor: iconColorOverride,
    onPress,
    href,
    target,
    rel,
    ...pressableProps
  },
  ref
) {
  const isDisabled = disabled || loading
  const { theme, tokens } = useThemeContext()
  // A solid fill is reserved for the one CTA a screen leads with, which is
  // always the primary action — so an unspecified colour on a filled button
  // means primary. It used to default to gray for every variant, and each
  // filled button that forgot `color` rendered near-black (#1105, #1166).
  // Outline and text buttons keep the neutral default.
  const color = colorProp ?? (variant === 'filled' ? 'primary' : 'gray')
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(isDisabled)
  // With `href` the button is a link that looks like a button.
  const link = useLink({ href, target, rel, disabled: isDisabled, onPress })

  // A loading button keeps its own colours: it is busy, not unavailable, and
  // a filled CTA that greys out mid-save reads as an error (#471). Only an
  // explicit `disabled` paints the disabled treatment.
  // Height follows the system text size as far as the label is allowed to (#1548).
  const controlScale = useControlScale()
  const styles = useMemo(
    () =>
      getButtonStyles(
        color,
        variant,
        size,
        disabled,
        iconOnly,
        theme,
        destructive,
        controlScale,
        tokens
      ),
    [color, variant, size, disabled, iconOnly, theme, destructive, controlScale, tokens]
  )

  const iconSize = getButtonIconSize(size)
  // A 36px `sm` (or a 28 / 34px iOS pill) still takes a 44pt touch, on native
  // and under a touch browser: the slop makes up the difference without
  // changing how it is drawn (#1540).
  const hitTarget = useMemo(() => {
    const box = StyleSheet.flatten(styles.container) as ViewStyle
    const height = typeof box.height === 'number' ? box.height : undefined
    const width = iconOnly && typeof box.minWidth === 'number' ? box.minWidth : undefined
    return hitTargetProps(height, width)
  }, [styles.container, iconOnly])
  const resolvedIconColor = iconColorOverride ?? styles.iconColor
  const ios = isIOSVariant(variant)
  // The icon-side trim is written as paddingLeft/paddingRight, which beat a
  // caller's `padding` / `paddingHorizontal` whatever the order. A caller that
  // sets any horizontal padding owns it, as it did before the trim existed.
  const callerPadsX = useMemo(() => {
    const flat = StyleSheet.flatten(style) as ViewStyle | undefined
    if (!flat) return false
    return (
      flat.padding !== undefined ||
      flat.paddingHorizontal !== undefined ||
      flat.paddingLeft !== undefined ||
      flat.paddingRight !== undefined ||
      flat.paddingStart !== undefined ||
      flat.paddingEnd !== undefined
    )
  }, [style])
  const padding =
    iconOnly || ios || callerPadsX
      ? null
      : getButtonPadding(size, !!IconStart || loading, !!IconEnd && !loading)

  // Derive an accessible name from string children so web/AT tooling always
  // sees a label (explicit accessibilityLabel in pressableProps wins via
  // the spread below). Icon-only buttons must pass accessibilityLabel.
  const derivedLabel =
    typeof children === 'string'
      ? children
      : Array.isArray(children)
        ? children
            .filter((child): child is string => typeof child === 'string')
            .join(' ')
            .trim() || undefined
        : undefined

  const label = loading && loadingText ? loadingText : children
  // An empty string is "no label" (icon buttons written as `{''}`): rendering
  // it would add an empty Text and a stray gap beside the icon.
  const showLabel =
    !iconOnly && label !== undefined && label !== null && label !== false && label !== ''

  const iconBox: ViewStyle = {
    width: iconSize,
    height: iconSize,
    alignItems: 'center',
    justifyContent: 'center',
  }

  return link.wrap(
    <Pressable
      ref={ref}
      disabled={isDisabled}
      onPress={onPress}
      {...hitTarget}
      accessibilityRole="button"
      accessibilityLabel={derivedLabel}
      {...a11yState({ disabled: isDisabled, busy: loading || undefined })}
      {...interactiveProps}
      style={({ pressed }) => [
        styles.container,
        // A label on two lines needs the room: the height becomes a minimum.
        numberOfLines !== 1 && growWithLabel(styles.container),
        padding,
        controlWebBase(isDisabled),
        loading && webStyle({ cursor: 'progress' }),
        fullWidth && { width: '100%', alignSelf: 'stretch' },
        // Hover (web) and pressed shift the ground, never the opacity.
        isHovered && !isDisabled && styles.hover,
        pressed && !isDisabled && styles.pressed,
        isFocusVisible && focusRingStyle(theme, undefined, tokens),
        style,
      ]}
      {...pressableProps}
      {...link.linkProps}
    >
      {loading ? (
        // The button already says it is busy; the spinner is a picture of that.
        <View style={iconBox} {...hiddenFromAT}>
          <ActivityIndicator
            size={isWeb ? iconSize - 2 : 'small'}
            color={resolvedIconColor}
          />
        </View>
      ) : (
        IconStart && (
          <View style={iconBox}>
            <IconStart size={iconSize} color={resolvedIconColor} />
          </View>
        )
      )}

      {showLabel && (
        <Text
          style={[styles.text, numberOfLines !== 1 && { flexShrink: 1 }, textStyle]}
          numberOfLines={numberOfLines || undefined}
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        >
          {label}
        </Text>
      )}

      {IconEnd && !iconOnly && !loading && (
        <View style={iconBox}>
          <IconEnd size={iconSize} color={resolvedIconColor} />
        </View>
      )}
    </Pressable>
  )
})

Button.displayName = 'Button'

// Export types
export type { ButtonProps, ButtonColor, ButtonVariant, ButtonSize } from './Button.types'
