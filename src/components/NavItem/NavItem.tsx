/**
 * NavItem — one item of a menu: a site header, a section's own menu, a bar
 * along the bottom of a phone, a sidebar.
 *
 * An item with `href` is a real link, never a tab: it changes the address, so
 * it can be opened in a new tab and is announced as a link. Where the visitor
 * is, is said with `aria-current` and shown by weight and a bar on one edge.
 * (For panels that swap in place, use `Tabs`.)
 *
 * The bar itself is the app's: a `View` with `role="navigation"`, a name, and
 * these inside it.
 *
 * @example
 * ```tsx
 * <NavItem href="/events" label="Events" current marker="bottom" />
 * <NavItem href="/guides" label="Guides" icon={Book} stacked marker="top" />
 * <NavItem icon={Search} accessibilityLabel="Search" href="/search" />
 * ```
 */

import { useState } from 'react'
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native'
import { useLink } from '../../navigation/link'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { navFocusRing, navWebBase, useNavInteraction } from '../Tabs/navInteraction'
import type { NavItemProps } from './NavItem.types'

const MARKER = 3

/** The bar, and the same room on the edge across from it, so the words stay centred. */
const markerRoom: Record<NonNullable<NavItemProps['marker']>, ViewStyle> = {
  top: { borderTopWidth: MARKER },
  bottom: { borderTopWidth: MARKER, borderBottomWidth: MARKER },
  start: { borderStartWidth: MARKER },
  none: {},
}

export function NavItem({
  label,
  icon: Icon,
  iconSize = 24,
  children,
  current = false,
  marker = 'none',
  stacked = false,
  expanded,
  disabled = false,
  onPress,
  onPressIn,
  accessibilityLabel,
  color,
  currentColor,
  markerColor,
  ringColor,
  style,
  labelStyle,
  currentLabelStyle,
  href,
  target,
  rel,
  id,
  testID,
}: NavItemProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize } = tokens
  const { isHovered, isFocusVisible, interactiveProps } = useNavInteraction(disabled)
  const [isPressed, setIsPressed] = useState(false)
  const link = useLink({ href, target, rel, disabled, onPress })

  const isCurrent = current !== false
  const ink = isCurrent
    ? (currentColor ?? colors.text[theme].primary)
    : (color ?? colors.text[theme].secondary)
  const bar = isCurrent ? (markerColor ?? colors.border[theme].focus) : 'transparent'

  return link.wrap(
    <Pressable
      accessibilityRole={link.isLink ? 'link' : 'button'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        disabled,
        ...(isCurrent && { selected: true }),
        ...(expanded !== undefined && { expanded }),
      }}
      // Not allowed on a link or a button; the web hears aria-current instead.
      aria-selected={undefined}
      aria-current={isCurrent ? (current === 'section' ? 'true' : 'page') : undefined}
      aria-expanded={expanded}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      nativeID={id}
      testID={testID}
      onPress={onPress}
      onPressIn={(event) => {
        setIsPressed(true)
        onPressIn?.(event)
      }}
      onPressOut={() => setIsPressed(false)}
      {...interactiveProps}
      style={[
        styles.item,
        stacked ? styles.stacked : styles.row,
        markerRoom[marker],
        marker !== 'none' && styles.unmarked,
        marker === 'top' && { borderTopColor: bar },
        marker === 'bottom' && { borderBottomColor: bar },
        marker === 'start' && { borderStartColor: bar },
        navWebBase(disabled),
        disabled && styles.disabled,
        style,
        isPressed && !disabled && styles.pressed,
        // Inside the edge: a bar's items sit flush against each other and it.
        navFocusRing(theme, isFocusVisible, { inset: true }, tokens),
        isFocusVisible && ringColor ? ({ outlineColor: ringColor } as ViewStyle) : null,
      ]}
      {...link.linkProps}
    >
      {children ?? (
        <>
          {Icon ? <Icon size={iconSize} color={ink} /> : null}
          {label ? (
            <Text
              numberOfLines={1}
              style={[
                {
                  ...tokens.font('body', isCurrent ? fontWeight.bold : fontWeight.medium),
                  fontSize: fontSize.md,
                  color: ink,
                },
                labelStyle,
                isCurrent && currentLabelStyle,
                isHovered && !isCurrent && styles.hovered,
              ]}
            >
              {label}
            </Text>
          ) : null}
        </>
      )}
    </Pressable>,
  )
}

const styles = StyleSheet.create({
  item: { minHeight: 44, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing[8] },
  stacked: { alignItems: 'center', justifyContent: 'center', gap: spacing[4] },
  unmarked: {
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderStartColor: 'transparent',
  },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
  hovered: { textDecorationLine: 'underline' },
})
