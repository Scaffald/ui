/**
 * BreadcrumbItem component
 * Individual breadcrumb link with states (default, hover, active)
 *
 * @example
 * ```tsx
 * import { BreadcrumbItem } from '@scaffald/ui'
 *
 * <BreadcrumbItem
 *   label="Home"
 *   icon={<HomeIcon />}
 *   state="default"
 *   interactive
 *   onPress={() => navigate('/')}
 * />
 * ```
 */

import { useMemo } from 'react'
import { useLink } from '../../navigation/link'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import type { BreadcrumbItemProps } from './Breadcrumb.types'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import {
  navA11yState,
  navFocusRing,
  navWebBase,
  useNavInteraction,
} from '../Tabs/navInteraction'
import { defaultTheme, type Theme } from '../../theme/createTheme'

/**
 * Text colour for a crumb. Ancestors sit at `secondary` (tertiary at 12.5px
 * read as disabled on the warm ground), hover lifts them to `primary`, and the
 * current page is `primary` at semibold — weight, not colour, says "you are
 * here".
 */
export function getBreadcrumbTextColor(
  theme: 'light' | 'dark',
  state: { active: boolean; hovered: boolean; disabled: boolean },
  { colors }: Theme = defaultTheme
): string {
  if (state.disabled) return colors.text[theme].tertiary
  if (state.active || state.hovered) return colors.text[theme].primary
  return colors.text[theme].secondary
}

/**
 * BreadcrumbItem component
 */
export function BreadcrumbItem({
  label,
  icon,
  state,
  interactive = true,
  disabled = false,
  onPress,
  href,
  style,
  labelStyle,
}: BreadcrumbItemProps) {
  const { theme, tokens } = useThemeContext()

  const isActive = state === 'active'
  // Determine if item should be interactive
  const shouldBeInteractive = interactive && !disabled && !isActive
  const { isHovered, isFocusVisible, interactiveProps } = useNavInteraction(!shouldBeInteractive)
  const link = useLink({ href, disabled: !shouldBeInteractive, onPress })

  const textColor = getBreadcrumbTextColor(theme, {
    active: isActive,
    hovered: isHovered,
    disabled,
  }, tokens)
  const themed = useMemo(() => getThemedStyles(tokens), [tokens])

  // Handle press
  const handlePress = () => {
    if (!shouldBeInteractive) return
    onPress?.()
  }

  const content = (
    <View style={[styles.container, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}

      <Text
        // A long final crumb — "Review Background Checks" — is wider than a
        // 390px screen on its own, so the trail's `flexWrap` had nothing to
        // wrap and the text was cut mid-word at the viewport edge. Truncating
        // keeps the crumb inside the screen and says it was shortened.
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[
          themed.label,
          { flexShrink: 1 },
          {
            color: textColor,
            fontWeight: isActive ? fontWeight.semibold : fontWeight.regular,
          },
          labelStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  )

  // Not a link: the current page, a disabled crumb, or a static trail.
  if (!shouldBeInteractive) {
    return (
      <View
        style={styles.wrapper}
        aria-current={isActive ? 'page' : undefined}
        accessibilityLabel={label}
        {...(disabled ? navA11yState({ disabled: true }) : {})}
      >
        {content}
      </View>
    )
  }

  // Interactive breadcrumb item
  return link.wrap(
    <Pressable
      onPress={handlePress}
      {...interactiveProps}
      style={({ pressed }) => [
        styles.wrapper,
        themed.link,
        navWebBase(),
        pressed && { opacity: 0.72 },
        navFocusRing(theme, isFocusVisible, undefined, tokens),
      ]}
      role="link"
      accessibilityRole="link"
      accessibilityLabel={label}
      {...link.linkProps}
    >
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    // Shrinkable for the same reason as `container` below: this is the direct
    // child of the trail row, so it is the one the row asks to give way first.
    flexShrink: 1,
    minWidth: 0,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6], // 6px between icon and text
    // The label truncates rather than overflowing, which needs the row to be
    // shrinkable and its minimum lifted — flexShrink on the Text alone does
    // nothing while its parent's intrinsic width is the floor.
    flexShrink: 1,
    minWidth: 0,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})

/** The parts of the crumb a brand can change: its corner and its text style. */
function getThemedStyles({ radius, typography }: Theme) {
  return StyleSheet.create({
    link: {
      // Room for the focus ring to clear the label.
      borderRadius: radius.xs,
    },
    label: {
      fontFamily: typography.small.fontFamily,
      fontSize: typography.small.fontSize,
      lineHeight: typography.small.lineHeight,
    },
  })
}
