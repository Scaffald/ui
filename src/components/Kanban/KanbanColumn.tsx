import { View, Text } from 'react-native'
import { Plus, MoreHorizontal } from 'lucide-react-native'
import { Stack } from '../Layout'
import { Row } from '../Layout'
import { Button } from '../Button'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { fontSize, fontWeight, lineHeight } from '../../tokens/typography'
import type { KanbanColumnProps } from './Kanban.types'

export function KanbanColumn({
  id,
  title,
  color,
  count,
  onAdd,
  onMenuClick,
  emptyMessage = 'No items',
  children,
}: KanbanColumnProps) {
  const { theme: __theme } = useThemeContext()
  const t = __theme === 'dark' ? 'dark' : 'light'
  const accentColor = color ?? colors.icon[t].muted
  const childArray = Array.isArray(children) ? children : children ? [children] : []
  const hasItems = childArray.length > 0

  return (
    <View
      style={{
        width: 320,
        minHeight: 200,
        backgroundColor: colors.bg[t].subtle,
        borderRadius: borderRadius.l,
        padding: spacing[8],
        gap: spacing[8],
      }}
      testID={`kanban-column-${id}`}
    >
      <Row justify="space-between" align="center" style={{ paddingLeft: spacing[4], minHeight: 32 }}>
        <Row align="center" gap={spacing[8]}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: accentColor,
            }}
          />
          <Text
            accessibilityRole="header"
            style={{
              fontSize: fontSize.md,
              lineHeight: lineHeight.md,
              fontWeight: fontWeight.semibold,
              color: colors.text[t].primary,
            }}
          >
            {title}
          </Text>
          {count !== undefined && (
            <Text
              style={{
                fontSize: fontSize.sm,
                lineHeight: lineHeight.sm,
                color: colors.text[t].tertiary,
                fontVariant: ['lining-nums', 'tabular-nums'],
              }}
            >
              {count}
            </Text>
          )}
        </Row>
        <Row gap={spacing[2]}>
          {onAdd && (
            <Button
              variant="text"
              color="gray"
              size="sm"
              onPress={onAdd}
              iconStart={Plus}
              accessibilityLabel={`Add to ${title}`}
            />
          )}
          {onMenuClick && (
            <Button
              variant="text"
              color="gray"
              size="sm"
              onPress={onMenuClick}
              iconStart={MoreHorizontal}
              accessibilityLabel={`${title} options`}
            />
          )}
        </Row>
      </Row>
      <Stack gap={spacing[8]} style={{ flex: 1, minHeight: 120 }}>
        {hasItems ? children : (
          <View
            style={{
              flex: 1,
              minHeight: 120,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: borderRadius.l,
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: t === 'dark' ? colors.border.dark.muted : colors.border.light.muted,
            }}
          >
            <Text style={{ fontSize: fontSize.sm, color: colors.text[t].tertiary }}>{emptyMessage}</Text>
          </View>
        )}
      </Stack>
    </View>
  )
}
