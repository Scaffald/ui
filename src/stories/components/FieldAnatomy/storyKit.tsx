/**
 * Small layout helpers for the form-field stories: titled sections on a
 * fixed-width column, drawn in the active theme's colours.
 */

import type { ReactNode } from 'react'
import { Text, View, type ViewStyle } from 'react-native'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { typography } from '../../../tokens/typography'

export function Showcase({ children, width = 720 }: { children: ReactNode; width?: number | '100%' }) {
  return <View style={{ width, maxWidth: '100%', gap: spacing[32], padding: spacing[8] }}>{children}</View>
}

export function Section({
  title,
  note,
  children,
  row = false,
  style,
}: {
  title: string
  note?: string
  children: ReactNode
  row?: boolean
  style?: ViewStyle
}) {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: spacing[12] }}>
      <View style={{ gap: spacing[2] }}>
        <Text
          style={{
            ...typography.captionMedium,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
            color: colors.text[theme].tertiary,
          }}
        >
          {title}
        </Text>
        {note ? (
          <Text style={{ ...typography.small, color: colors.text[theme].tertiary }}>{note}</Text>
        ) : null}
      </View>
      <View
        style={[
          row
            ? { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[16], alignItems: 'flex-start' }
            : { gap: spacing[16] },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  )
}

/** A fixed-width cell for a matrix row. */
export function Cell({ children, width = 220 }: { children: ReactNode; width?: number }) {
  return <View style={{ width }}>{children}</View>
}
