/**
 * SettingsTeamTable component
 * Table for managing team members
 *
 * @example
 * ```tsx
 * import { SettingsTeamTable } from '@scaffald/ui'
 *
 * <SettingsTeamTable
 *   members={teamMembers}
 *   onSelectionChange={(selectedIds) => {
 *     // Handle selection
 *   }}
 *   onEdit={(memberId) => {
 *     // Handle edit
 *   }}
 *   onDelete={(memberId) => {
 *     // Handle delete
 *   }}
 * />
 * ```
 */

import { View, Text, Pressable } from 'react-native'
import type { SettingsTeamTableProps, TeamMember } from './SettingsTeamTable.types'
import type { IconComponent } from '../types'
import { useThemeContext } from '../../theme'
import { useResponsive } from '../../hooks/useResponsive'
import { Checkbox } from '../Checkbox'
import { Avatar } from '../Avatar'
import { Edit2, Trash2 } from 'lucide-react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { navFocusRing, navWebBase, useNavInteraction } from '../Tabs/navInteraction'
import { hitSlopProps } from '../../accessibility/hitTarget'
import { defaultTheme, type Theme } from '../../theme/createTheme'

/** Column widths on a wide screen; the name column takes the rest. */
const COL = { select: 44, date: 140, role: 128, actions: 84 } as const

/**
 * A role tag. Tonal, not solid: an owner is not an error, so the red fill
 * it used to wear said the wrong thing. Admins and owners take the teal
 * selection tint (they hold the keys); everyone else is neutral.
 */
function roleTone(role: string, theme: ResolvedThemeMode, { colors }: Theme = defaultTheme) {
  const r = role.toLowerCase()
  if (r.includes('admin') || r.includes('owner')) {
    return { bg: colors.bg[theme].selected, fg: colors.text[theme].emphasis }
  }
  return { bg: colors.bg[theme].muted, fg: colors.text[theme].secondary }
}

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

/**
 * A bordered, full-width member table. Below the phone breakpoint the date
 * and role columns fold into the name cell (the fixed 300/200/150px columns
 * used to scroll everything but the name off a 390 screen), and the row
 * keeps its select box and actions.
 */
export function SettingsTeamTable({
  members,
  onSelectionChange,
  onEdit,
  onDelete,
  style,
}: SettingsTeamTableProps) {
  const { theme, tokens } = useThemeContext()
  const { colors, typography, fontSize, lineHeight, borderRadius } = tokens
  const { width } = useResponsive()
  const compact = width > 0 && width < 640

  const selectedIds = members.filter((m) => m.selected).map((m) => m.id)
  const allSelected = members.length > 0 && selectedIds.length === members.length
  const someSelected = selectedIds.length > 0 && selectedIds.length < members.length

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange?.(members.map((m) => m.id))
    } else {
      onSelectionChange?.([])
    }
  }

  const handleSelectMember = (memberId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange?.([...selectedIds, memberId])
    } else {
      onSelectionChange?.(selectedIds.filter((id) => id !== memberId))
    }
  }

  const borderColor = colors.border[theme].default
  const headerText = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.sm,
    color: colors.text[theme].tertiary,
  } as const
  const hasActions = onEdit != null || onDelete != null

  const roleTag = (member: TeamMember) => {
    const tone = roleTone(member.role, theme, tokens)
    return (
      <View
        style={{
          alignSelf: 'flex-start',
          paddingHorizontal: spacing[8],
          paddingVertical: spacing[2],
          borderRadius: borderRadius.xs,
          backgroundColor: tone.bg,
        }}
      >
        <Text
          numberOfLines={1}
          style={{
            fontFamily: typography.bodyMedium.fontFamily,
            fontSize: fontSize.xs,
            fontWeight: fontWeight.medium,
            lineHeight: lineHeight.xs,
            color: tone.fg,
          }}
        >
          {member.role}
        </Text>
      </View>
    )
  }

  return (
    <View
      style={[
        {
          width: '100%',
          borderRadius: borderRadius.l,
          borderWidth: 1,
          borderColor,
          backgroundColor: colors.bg[theme].default,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {/* Header row */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 40,
          paddingHorizontal: spacing[12],
          backgroundColor: colors.bg[theme].subtle,
          borderBottomWidth: members.length > 0 ? 1 : 0,
          borderBottomColor: borderColor,
        }}
      >
        <View style={{ width: COL.select }}>
          <Checkbox
            checked={allSelected}
            indeterminate={someSelected}
            onChange={handleSelectAll}
            size="sm"
            color="primary"
            accessibilityLabel="Select all members"
          />
        </View>
        <Text style={[headerText, { flex: 1 }]}>Name</Text>
        {!compact ? (
          <>
            <Text style={[headerText, { width: COL.date }]}>Date added</Text>
            <Text style={[headerText, { width: COL.role }]}>Role</Text>
          </>
        ) : null}
        {hasActions ? (
          <Text style={[headerText, { width: COL.actions, textAlign: 'right' }]}>
            {compact ? '' : 'Actions'}
          </Text>
        ) : null}
      </View>

      {members.map((member, index) => {
        const isLastRow = index === members.length - 1
        return (
          <View
            key={member.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 64,
              paddingHorizontal: spacing[12],
              paddingVertical: spacing[10],
              backgroundColor: member.selected ? colors.bg[theme].subtle : 'transparent',
              borderBottomWidth: isLastRow ? 0 : 1,
              borderBottomColor: colors.border[theme].subtle,
            }}
          >
            <View style={{ width: COL.select }}>
              <Checkbox
                checked={member.selected || false}
                onChange={(checked) => handleSelectMember(member.id, checked)}
                size="sm"
                color="primary"
                accessibilityLabel={`Select ${member.name}`}
              />
            </View>

            <View
              style={{
                flex: 1,
                minWidth: 0,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing[12],
              }}
            >
              <Avatar
                size={36}
                src={member.avatar}
                initials={getInitials(member.name)}
                alt={member.name}
              />
              <View style={{ flex: 1, minWidth: 0, gap: spacing[2] }}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: typography.bodyMedium.fontFamily,
                    fontSize: fontSize.md,
                    fontWeight: fontWeight.medium,
                    lineHeight: lineHeight.sm,
                    color: colors.text[theme].primary,
                  }}
                >
                  {member.name}
                </Text>
                {member.email ? (
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: typography.body.fontFamily,
                      fontSize: fontSize.sm,
                      lineHeight: lineHeight.sm,
                      color: colors.text[theme].tertiary,
                    }}
                  >
                    {member.email}
                  </Text>
                ) : null}
                {compact ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing[8],
                      marginTop: spacing[4],
                    }}
                  >
                    {roleTag(member)}
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: fontSize.xs,
                        lineHeight: lineHeight.xs,
                        color: colors.text[theme].tertiary,
                        fontVariant: ['tabular-nums'],
                      }}
                    >
                      Added {member.dateAdded}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {!compact ? (
              <>
                <Text
                  style={{
                    width: COL.date,
                    fontFamily: typography.body.fontFamily,
                    fontSize: fontSize.md,
                    lineHeight: lineHeight.sm,
                    color: colors.text[theme].secondary,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {member.dateAdded}
                </Text>
                <View style={{ width: COL.role }}>{roleTag(member)}</View>
              </>
            ) : null}

            {hasActions ? (
              <View
                style={{
                  width: COL.actions,
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  gap: spacing[4],
                }}
              >
                {onEdit && (
                  <ActionButton
                    icon={Edit2}
                    onPress={() => onEdit(member.id)}
                    label={`Edit ${member.name}`}
                  />
                )}
                {onDelete && (
                  <ActionButton
                    icon={Trash2}
                    destructive
                    onPress={() => onDelete(member.id)}
                    label={`Remove ${member.name}`}
                  />
                )}
              </View>
            ) : null}
          </View>
        )
      })}
    </View>
  )
}

function ActionButton({
  icon: Icon,
  onPress,
  label,
  destructive = false,
}: {
  icon: IconComponent
  onPress: () => void
  label: string
  destructive?: boolean
}) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius } = tokens
  const { isHovered, isFocusVisible, interactiveProps } = useNavInteraction()
  const color = isHovered
    ? destructive
      ? colors.icon[theme].error
      : colors.icon[theme].default
    : colors.icon[theme].muted

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      {...hitSlopProps(6)}
      {...interactiveProps}
      style={({ pressed }) => [
        {
          width: 32,
          height: 32,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: borderRadius.l,
          backgroundColor: pressed
            ? colors.bg[theme].emphasis
            : isHovered
              ? colors.bg[theme].muted
              : 'transparent',
        },
        navWebBase(),
        navFocusRing(theme, isFocusVisible, undefined, tokens),
      ]}
    >
      <Icon size={16} strokeWidth={2} color={color} />
    </Pressable>
  )
}
