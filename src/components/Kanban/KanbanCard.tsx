import { View } from 'react-native'
import { colors } from '../../tokens/colors'
import { useThemeContext } from '../../theme'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { shadows } from '../../tokens/shadows'
import type { KanbanCardProps } from './Kanban.types'

/**
 * A card on the column's subtle ground. 12px inside (it was 4, so content ran
 * into the edge), the kit's 7px radius, and a hairline that reads the theme.
 * Light lifts it with the faintest shadow; dark separates by the lighter fill
 * and the hairline alone, where a black shadow on warm black is invisible.
 * Dragging lifts it rather than fading it.
 */
export function KanbanCard({ id, isDragging = false, children }: KanbanCardProps) {
  const { theme } = useThemeContext()
  const dark = theme === 'dark'
  return (
    <View
      style={[
        {
          padding: spacing[12],
          backgroundColor: dark ? colors.bg.dark.muted : colors.bg.light.default,
          borderRadius: borderRadius.l,
          borderWidth: 1,
          borderColor: dark ? colors.border.dark.subtle : colors.border.light.default,
        },
        !dark && shadows.xs,
        isDragging && (dark ? { borderColor: colors.border.dark.focus } : shadows.m),
      ]}
      testID={`kanban-card-${id}`}
    >
      {children}
    </View>
  )
}
