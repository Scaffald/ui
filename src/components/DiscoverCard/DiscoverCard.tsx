/**
 * DiscoverCard – Pressable card for discover/search results
 * Used for job cards, organization cards, employer cards, etc.
 */

import { forwardRef } from 'react'
import { View } from 'react-native'
import { Card } from '../Card'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { Stack } from '../Layout'
import type { GapValue } from '../Layout'

export type DiscoverCardVariant = 'neutral' | 'info' | 'warning'

export interface DiscoverCardProps {
  children: React.ReactNode
  onPress?: () => void
  variant?: DiscoverCardVariant
  isSelected?: boolean
  interactive?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  gap?: GapValue | number
  style?: object
  testID?: string
}

export const DiscoverCard = forwardRef<React.ComponentRef<typeof View>, DiscoverCardProps>(
  (
    {
      children,
      onPress,
      variant = 'neutral',
      isSelected = false,
      interactive = true,
      padding = 'md',
      gap = 12,
      style,
      testID,
    },
    ref
  ) => {
    const { theme } = useThemeContext()
    const cardVariant = isSelected ? 'elevated' : 'surface'
    const isPressable = interactive && !!onPress
    // Tone edges from the theme, not web-only CSS variables (which did nothing
    // on native): info is the info slate, warning is the amber attention rule
    // (#983), and a selected card takes the interactive teal.
    const toneBorder =
      isSelected
        ? colors.border[theme].selected
        : variant === 'info'
          ? colors.border[theme].info
          : variant === 'warning'
            ? colors.border[theme].attention
            : undefined
    return (
      <View ref={ref} style={{ gap: 0 }}>
        <Card
          pressable={isPressable}
          onPress={onPress}
          padding={padding}
          variant={cardVariant}
          style={[style, toneBorder ? { borderColor: toneBorder } : null]}
          testID={testID}
        >
          <Stack gap={typeof gap === 'number' ? gap : 12}>{children}</Stack>
        </Card>
      </View>
    )
  }
)

DiscoverCard.displayName = 'DiscoverCard'
