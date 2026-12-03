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
import { useFocusVisible } from '../../platform/web/useFocusVisible'
import { navFocusRing, navWebBase } from './navInteraction'

export function TabTrigger({
  children,
  iconStart: IconStart,
  iconEnd: IconEnd,
  iconOnly = false,
  containerStyle,
  textStyle,
  onPress: onPressProp,
  ...pressableProps
}: TabTriggerProps) {
  const tabsContext = useTabsContext()
  const itemContext = useTabItemContext()
  const { theme } = useThemeContext()
  const { isFocusVisible, focusVisibleProps } = useFocusVisible()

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
    tabsContext.triggerSizing
  )

  const iconSize = getTabIconSize(tabsContext.size)
  const triggerProps = itemContext.getTriggerProps(onPressProp)
  // An icon-only tab has no visible text, so it needs a name: the caller's
  // accessibilityLabel, or the string child it was given.
  const label =
    pressableProps.accessibilityLabel ??
    (iconOnly && typeof children === 'string' ? children : undefined)

  return (
    <Pressable
      {...triggerProps}
      onFocus={focusVisibleProps.onFocus}
      onBlur={focusVisibleProps.onBlur}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.container,
        navWebBase(itemContext.disabled),
        pressed && !itemContext.disabled && !itemContext.isSelected && { opacity: 0.72 },
        navFocusRing(theme, isFocusVisible && !itemContext.disabled, {
          inset: tabsContext.type !== 'shadow',
        }),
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
