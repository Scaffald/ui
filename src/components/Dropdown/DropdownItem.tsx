/**
 * Dropdown Item component
 * Individual menu item for Dropdown component
 * Mapped from Figma Forsured Design System
 */

import { useId } from 'react'
import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native'
import { Check, ChevronRight } from 'lucide-react-native'
import type { DropdownItemProps, DropdownItemState } from './Dropdown.types'
import { getDropdownStyles } from './Dropdown.styles'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { useThemeContext, useThemeTokens } from '../../theme'
import { a11yState } from '../../accessibility/a11yState'
import { spaceKeyProps } from '../../accessibility/spaceKey'
import { useDropdownMenuContext } from './DropdownMenuContext'

/**
 * Compact switch for menu rows. Theme-aware; the track uses the interactive
 * teal when on (#983).
 */
function PlaceholderToggle({
  value,
  onValueChange,
  disabled,
  theme,
}: {
  value: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
  theme: ResolvedThemeMode
}) {
  const { colors, borderRadius } = useThemeTokens()
  return (
    <Pressable
      onPress={() => !disabled && onValueChange?.(!value)}
      disabled={disabled}
      {...spaceKeyProps(() => onValueChange?.(!value), disabled)}
      accessibilityRole="switch"
      {...a11yState({ checked: value, disabled })}
      style={{ padding: spacing[2] }}
    >
      <View
        style={[
          {
            width: 28,
            height: 16,
            borderRadius: borderRadius.max,
            backgroundColor: value ? colors.fg[theme].selected : colors.bg[theme].active,
            justifyContent: 'center' as const,
            paddingHorizontal: spacing[2],
          },
          disabled && { opacity: 0.5 },
        ]}
      >
        <View
          style={[
            {
              width: 12,
              height: 12,
              borderRadius: borderRadius.max,
              backgroundColor: colors.white, // the thumb is white on either track
            },
            value && { transform: [{ translateX: 12 }] },
            Platform.OS === 'web' && ({ transition: 'transform 120ms ease-out' } as unknown as ViewStyle),
          ]}
        />
      </View>
    </Pressable>
  )
}

export function DropdownItem({
  children,
  type = 'menu-item',
  state: controlledState,
  checked = false,
  checkable = false,
  selected = false,
  disabled = false,
  icon: Icon,
  avatar,
  flag,
  showToggle = false,
  toggleValue = false,
  onToggleChange,
  badge,
  shortcut,
  hasSubmenu = false,
  onPress,
  onHoverIn,
  style,
  textStyle,
  ...pressableProps
}: DropdownItemProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const styles = getDropdownStyles(theme, tokens)

  // Inside an open DropdownMenu on web the menu holds focus and lights the
  // row the keyboard is on (Scaffald/SaaS#1546); `menu` is null elsewhere.
  const menu = useDropdownMenuContext()
  const generatedId = `dropdown-item-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const rowId = pressableProps.id ?? generatedId
  const isKeyboardActive = menu != null && menu.activeId === rowId

  // Determine actual state
  const actualState: DropdownItemState = disabled
    ? 'disabled'
    : controlledState || (selected ? 'active' : 'default')

  const isDisabled = actualState === 'disabled' || disabled
  const isSelected = selected || checked || actualState === 'active'

  const textStyles = [
    styles.itemText,
    isSelected && !checked && { color: colors.text[theme].emphasis },
    isDisabled && { color: colors.text[theme].disabled },
    textStyle,
  ]

  // Leading content (priority: flag > avatar > icon > checkbox). Nothing is
  // reserved when there is none: a text-only menu should not carry a blank
  // 20px gutter.
  const renderLeadingContent = () => {
    if (flag) {
      return <View style={{ width: 20, height: 20 }}>{flag}</View>
    }
    if (avatar) {
      return <View style={styles.avatar}>{avatar}</View>
    }
    if (Icon) {
      return <Icon size={16} color={isDisabled ? colors.icon[theme].disabled : styles.iconColor} />
    }
    if (checkable && !checked) {
      return <View style={[styles.checkbox, isDisabled && { borderColor: colors.border[theme].disabled }]} />
    }
    if (checked) {
      return (
        <View style={[styles.checkbox, styles.checkboxChecked]}>
          <Check size={12} strokeWidth={3} color={colors.text[theme].quaternary} />
        </View>
      )
    }
    return null
  }

  // Trailing content (toggle, badge, shortcut, submenu arrow, or the
  // selected check of a select menu)
  const renderTrailingContent = () => {
    if (showToggle) {
      return (
        <PlaceholderToggle
          value={toggleValue}
          onValueChange={onToggleChange}
          disabled={isDisabled}
          theme={theme}
        />
      )
    }
    if (badge) {
      return (
        <View style={styles.badge}>
          {typeof badge === 'string' ? <Text style={styles.badgeText}>{badge}</Text> : badge}
        </View>
      )
    }
    if (shortcut) {
      return <Text style={styles.shortcut}>{shortcut}</Text>
    }
    if (hasSubmenu) {
      return (
        <View style={styles.submenuArrow}>
          <ChevronRight size={16} color={styles.iconColor} />
        </View>
      )
    }
    if (selected && !checked) {
      return <Check size={16} strokeWidth={2.25} color={colors.fg[theme].selected} />
    }
    return null
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="menuitem"
      accessibilityState={{
        disabled: isDisabled,
        selected: checkable ? undefined : isSelected,
        checked: checkable ? checked : checked || undefined,
      }}
      {...(checkable &&
        Platform.OS === 'web' &&
        ({ role: 'menuitemcheckbox', 'aria-checked': checked } as object))}
      {...(menu && {
        id: rowId,
        // One stop for the whole menu: the arrow keys reach the rows.
        tabIndex: -1 as const,
        role: (menu.role === 'listbox' ? 'option' : checkable ? 'menuitemcheckbox' : 'menuitem') as 'menuitem',
        ...(menu.role === 'listbox' && { 'aria-selected': isSelected }),
      })}
      onHoverIn={(event) => {
        if (menu && !isDisabled) menu.setActiveId(rowId)
        onHoverIn?.(event)
      }}
      style={(state) => {
        const { pressed, hovered, focused } = state as {
          pressed: boolean
          hovered?: boolean
          focused?: boolean
        }
        return [
          styles.item,
          // In a keyboard-driven menu one row is lit: the one the keys or the
          // pointer last landed on. Elsewhere, hover and focus light the row.
          (actualState === 'hover' ||
            ((menu ? isKeyboardActive : hovered || focused) || pressed) && !isDisabled) &&
            styles.itemHover,
          isSelected && type === 'menu-item' && checked && !checkable && styles.itemActive,
          isDisabled && Platform.OS === 'web' && ({ cursor: 'not-allowed' } as unknown as ViewStyle),
          style,
        ]
      }}
      {...pressableProps}
    >
      {renderLeadingContent()}

      <Text style={textStyles} numberOfLines={1}>
        {children}
      </Text>

      {renderTrailingContent()}
    </Pressable>
  )
}
