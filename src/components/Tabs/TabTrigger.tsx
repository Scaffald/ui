/**
 * TabTrigger component
 * Clickable tab button
 */

import { View, Pressable, StyleSheet, Text } from 'react-native'
import type { TabTriggerProps } from './Tabs.types'
import { useTabsContext } from './TabsContext'
import { useTabItemContext } from './TabItem'
import { getTabIconSize, getTabTriggerStyles } from './Tabs.styles'
import { useThemeContext } from '../../theme'
import { useControlScale } from '../../hooks/useControlScale'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { useFocusVisible } from '../../platform/web/useFocusVisible'
import { navFocusRing, navWebBase } from './navInteraction'
import { spaceKeyProps } from '../../accessibility/spaceKey'
import { hitTargetProps, MIN_HIT_TARGET } from '../../accessibility/hitTarget'

export function TabTrigger({
  children,
  iconStart: IconStart,
  iconEnd: IconEnd,
  iconOnly = false,
  containerStyle,
  textStyle,
  onPress: onPressProp,
  onFocus: onFocusProp,
  onBlur: onBlurProp,
  ...pressableProps
}: TabTriggerProps) {
  const tabsContext = useTabsContext()
  const itemContext = useTabItemContext()
  const { theme, tokens } = useThemeContext()
  const { isFocusVisible, focusVisibleProps } = useFocusVisible()

  // Height follows the system text size as far as the label is allowed to (#1548).
  const controlScale = useControlScale()
  const styles = getTabTriggerStyles(
    tabsContext.type,
    tabsContext.color,
    tabsContext.size,
    tabsContext.orientation,
    itemContext.isSelected,
    itemContext.disabled,
    itemContext.isHovered,
    iconOnly,
    theme,
    tabsContext.triggerSizing,
    controlScale,
    tokens
  )

  const iconSize = getTabIconSize(tabsContext.size)
  // Tabs at `sm` (32) and `md` (36) take a 44pt touch on native (#1540).
  const triggerHeight = (StyleSheet.flatten(styles.container) as { height?: unknown } | undefined)
    ?.height
  // In the scrolling strip the scroller clips that slop and the strip's frame
  // draws the hairline: the tab is drawn at the target instead, and stands on
  // the frame's line rather than overlapping its own list's.
  const strip = tabsContext.strip
  const stripStyle = strip
    ? {
        marginBottom: 0,
        ...(strip.touch && {
          minHeight: MIN_HIT_TARGET,
          ...(typeof triggerHeight === 'number' &&
            triggerHeight < MIN_HIT_TARGET && { height: MIN_HIT_TARGET }),
        }),
      }
    : null
  const hitTarget = strip?.touch
    ? {}
    : hitTargetProps(typeof triggerHeight === 'number' ? triggerHeight : undefined)
  const {
    onFocus: onFocusNav,
    onBlur: onBlurNav,
    onKeyDown: onKeyDownNav,
    ...triggerProps
  } = itemContext.getTriggerProps(onPressProp)
  const { onKeyDown: onSpace } = spaceKeyProps(
    triggerProps.onPress as (() => void) | undefined,
    itemContext.disabled
  )
  // An icon-only tab has no visible text, so it needs a name: the caller's
  // accessibilityLabel, or the string child it was given.
  const label =
    pressableProps.accessibilityLabel ??
    (iconOnly && typeof children === 'string' ? children : undefined)

  return (
    <Pressable
      {...hitTarget}
      {...triggerProps}
      // Composed, not replaced: a caller's onFocus/onBlur still runs and the
      // focus ring still tracks the keyboard.
      onFocus={(e) => {
        focusVisibleProps.onFocus?.()
        onFocusNav?.()
        onFocusProp?.(e)
      }}
      onBlur={(e) => {
        focusVisibleProps.onBlur?.()
        onBlurNav?.(e)
        onBlurProp?.(e)
      }}
      // The arrow keys, Home and End move along the tab list (web only; the
      // prop is not in React Native's Pressable types, hence the spread).
      // Space selects, as Enter does.
      {...(onKeyDownNav
        ? {
            onKeyDown: (e: Parameters<typeof onKeyDownNav>[0]) => {
              onKeyDownNav(e)
              onSpace?.(e as Parameters<NonNullable<typeof onSpace>>[0])
            },
          }
        : null)}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.container,
        stripStyle,
        navWebBase(itemContext.disabled),
        pressed && !itemContext.disabled && !itemContext.isSelected && { opacity: 0.72 },
        navFocusRing(theme, isFocusVisible && !itemContext.disabled, {
          inset: tabsContext.type !== 'shadow',
        }, tokens),
        containerStyle,
      ]}
      {...pressableProps}
    >
      {styles.backdrop ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.backdrop]} />
      ) : null}

      {IconStart && (
        <View style={{ width: iconSize, height: iconSize }}>
          <IconStart size={iconSize} color={styles.iconColor} />
        </View>
      )}

      {!iconOnly && children != null && (
        <Text
          style={[styles.text, textStyle]}
          numberOfLines={tabsContext.orientation === 'horizontal' ? 1 : undefined}
          maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        >
          {children}
        </Text>
      )}

      {IconEnd && !iconOnly && (
        <View style={{ width: iconSize, height: iconSize }}>
          <IconEnd size={iconSize} color={styles.iconColor} />
        </View>
      )}
    </Pressable>
  )
}
