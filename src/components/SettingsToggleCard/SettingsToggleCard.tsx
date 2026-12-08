/**
 * SettingsToggleCard component
 * Card with icon, title, description, and toggle switch
 *
 * @example
 * ```tsx
 * import { SettingsToggleCard } from '@scaffald/ui'
 * import { MessageSquare } from 'lucide-react-native'
 *
 * <SettingsToggleCard
 *   icon={MessageSquare}
 *   title="Text message SMS"
 *   description="Receive a one-time passcode via SMS each time you log in."
 *   enabled={smsEnabled}
 *   onToggleChange={setSmsEnabled}
 * />
 * ```
 */

import { View, Text, Pressable } from 'react-native'
import type { SettingsToggleCardProps } from './SettingsToggleCard.types'
import { getSettingsToggleCardStyles } from './SettingsToggleCard.styles'
import { useThemeContext } from '../../theme'
import { navWebBase, useNavInteraction } from '../Tabs/navInteraction'
import { Toggle } from '../Toggle'
import { colors } from '../../tokens/colors'
import { useLargeTextLayout } from '../../hooks/useLargeTextLayout'

export function SettingsToggleCard({
  icon: Icon,
  title,
  description,
  enabled = false,
  onToggleChange,
  disabled = false,
  style,
  onPress,
  ...pressableProps
}: SettingsToggleCardProps) {
  const { theme } = useThemeContext()
  const { isHovered, interactiveProps } = useNavInteraction(disabled)
  const stacked = useLargeTextLayout()
  const styles = getSettingsToggleCardStyles(theme, enabled, disabled, stacked)
  const iconColor = colors.icon[theme].subtle

  const handlePress = () => {
    if (disabled) return
    onPress?.(undefined as unknown as import('react-native').GestureResponderEvent)
    onToggleChange?.(!enabled)
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      // The card is a <label>-style hit area: a click anywhere flips the
      // switch, but the Toggle is the one control assistive tech and the
      // keyboard meet ("Two-factor authentication, switch, on"), so the card
      // itself is neither focusable nor announced.
      accessible={false}
      focusable={false}
      {...interactiveProps}
      style={({ pressed }) => [
        styles.container,
        navWebBase(disabled),
        isHovered && {
          borderColor: colors.border[theme].emphasis,
          backgroundColor: colors.bg[theme].subtle,
        },
        pressed && !disabled && { backgroundColor: colors.bg[theme].muted },
        style,
      ]}
      {...pressableProps}
    >
      <View style={styles.content}>
        {Icon && (
          <View style={styles.iconContainer}>
            <Icon size={18} strokeWidth={2} color={iconColor} />
          </View>
        )}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          {description && <Text style={styles.description}>{description}</Text>}
        </View>
      </View>
      <Toggle
        checked={enabled}
        onChange={onToggleChange}
        size="sm"
        color="primary"
        disabled={disabled}
        accessibilityLabel={pressableProps.accessibilityLabel ?? title}
        style={stacked ? undefined : { marginTop: 2 }}
      />
    </Pressable>
  )
}
