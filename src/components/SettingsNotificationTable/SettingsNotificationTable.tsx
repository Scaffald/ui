/**
 * SettingsNotificationTable component
 * Table for managing notification preferences
 *
 * @example
 * ```tsx
 * import { SettingsNotificationTable } from '@scaffald/ui'
 *
 * <SettingsNotificationTable
 *   preferences={notificationPreferences}
 *   onPreferenceChange={(id, channel, enabled) => {
 *     // Update preference
 *   }}
 * />
 * ```
 */

import { View, Text } from 'react-native'
import type {
  SettingsNotificationTableProps,
  NotificationPreference,
} from './SettingsNotificationTable.types'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { Toggle } from '../Toggle'
import { EmptyState } from '../States'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { fontSize, fontWeight, lineHeight, typography } from '../../tokens/typography'

type Channel = 'email' | 'mobile' | 'inbox' | 'browser'

const CHANNELS: Array<{ key: Channel; label: string }> = [
  { key: 'email', label: 'Email' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'inbox', label: 'Inbox' },
  { key: 'browser', label: 'Browser' },
]

/** Width of each channel column on a wide screen. */
const CHANNEL_COLUMN = 88

/**
 * One bordered table, a section per category. Each section's header row
 * names the category and the four channels, so the columns are labelled
 * wherever you are in a long list.
 *
 * Below the phone breakpoint the columns do not fit (the fixed 150px columns
 * pushed every switch off a 390 screen), so each preference becomes a block:
 * its name, then the four channels as labelled switches in a 2×2 grid.
 */
export function SettingsNotificationTable({
  preferences,
  onPreferenceChange,
  emptyState,
  style,
}: SettingsNotificationTableProps) {
  const { theme } = useThemeContext()
  const { width } = useResponsive()
  const compact = width > 0 && width < 640

  // Group preferences by category, in first-seen order.
  const groupedPreferences = preferences.reduce(
    (acc, pref) => {
      if (!acc[pref.category]) {
        acc[pref.category] = []
      }
      acc[pref.category].push(pref)
      return acc
    },
    {} as Record<string, NotificationPreference[]>
  )
  const categories = Object.keys(groupedPreferences)

  const handleToggleChange = (id: string, channel: Channel, enabled: boolean) => {
    onPreferenceChange?.(id, channel, enabled)
  }

  const borderColor = colors.border[theme].default
  const headerText = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.sm,
    color: colors.text[theme].tertiary,
  } as const
  const nameText = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.sm,
    color: colors.text[theme].primary,
  } as const

  // An empty table used to render an empty frame (#1555): say so instead.
  if (preferences.length === 0) {
    return (
      <View style={style}>
        {emptyState ?? (
          <EmptyState
            size="sm"
            title="No notification settings"
            description="Notification preferences will appear here once there is something to notify you about."
          />
        )}
      </View>
    )
  }

  return (
    <View
      style={[
        {
          borderRadius: borderRadius.l,
          borderWidth: 1,
          borderColor,
          backgroundColor: colors.bg[theme].default,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {categories.map((category, categoryIndex) => (
        <View key={category} accessibilityRole="none">
          {/* Section header: category + channel labels */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 36,
              paddingHorizontal: spacing[16],
              backgroundColor: colors.bg[theme].subtle,
              borderBottomWidth: 1,
              borderBottomColor: borderColor,
              ...(categoryIndex > 0 && { borderTopWidth: 1, borderTopColor: borderColor }),
            }}
          >
            <Text role="heading" aria-level={3} style={[headerText, { flex: 1 }]}>
              {category}
            </Text>
            {!compact &&
              CHANNELS.map((channel) => (
                <Text
                  key={channel.key}
                  style={[headerText, { width: CHANNEL_COLUMN, textAlign: 'center' }]}
                >
                  {channel.label}
                </Text>
              ))}
          </View>

          {groupedPreferences[category].map((pref, prefIndex) => {
            const last = prefIndex === groupedPreferences[category].length - 1
            return (
              <View
                key={pref.id}
                style={{
                  flexDirection: compact ? 'column' : 'row',
                  alignItems: compact ? 'stretch' : 'center',
                  gap: compact ? spacing[12] : 0,
                  minHeight: 52,
                  paddingHorizontal: spacing[16],
                  paddingVertical: compact ? spacing[12] : spacing[8],
                  borderBottomWidth: last ? 0 : 1,
                  borderBottomColor: colors.border[theme].subtle,
                }}
              >
                <Text style={[nameText, !compact && { flex: 1, paddingRight: spacing[16] }]}>
                  {pref.name}
                </Text>
                <View
                  style={
                    compact
                      ? { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing[10] }
                      : { flexDirection: 'row' }
                  }
                >
                  {CHANNELS.map((channel) => (
                    <View
                      key={channel.key}
                      style={
                        compact
                          ? {
                              width: '50%',
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              paddingRight: spacing[16],
                            }
                          : { width: CHANNEL_COLUMN, alignItems: 'center' }
                      }
                    >
                      {compact ? (
                        <Text style={[headerText, { color: colors.text[theme].secondary }]}>
                          {channel.label}
                        </Text>
                      ) : null}
                      <Toggle
                        checked={pref[channel.key]}
                        onChange={(enabled) => handleToggleChange(pref.id, channel.key, enabled)}
                        size="sm"
                        color="primary"
                        accessibilityLabel={`${pref.name}, ${channel.label}`}
                      />
                    </View>
                  ))}
                </View>
              </View>
            )
          })}
        </View>
      ))}
    </View>
  )
}
