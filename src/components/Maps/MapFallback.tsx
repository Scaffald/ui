/**
 * MapFallback – shown when the map is unavailable or failed to load.
 */

import { Text, View } from 'react-native'
import { MapPin as MapPinGlyph } from 'lucide-react-native'
import type { MapFallbackProps } from './Maps.types'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { fontSize, fontWeight, lineHeight } from '../../tokens/typography'

export function MapFallback({ message, pinsCount, style }: MapFallbackProps) {
  const { theme } = useThemeContext()
  return (
    <View
      accessibilityRole="summary"
      style={[
        {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing[4],
          backgroundColor: colors.bg[theme].subtle,
          borderWidth: 1,
          borderColor: colors.border[theme].default,
          borderRadius: borderRadius.l,
          padding: spacing[24],
        },
        style,
      ]}
    >
      <View
        style={{
          width: 36,
          height: 36,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing[4],
          borderRadius: borderRadius.l,
          backgroundColor: colors.bg[theme].muted,
        }}
      >
        <MapPinGlyph size={18} strokeWidth={2} color={colors.icon[theme].muted} />
      </View>
      <Text
        style={{
          fontSize: fontSize.md,
          lineHeight: lineHeight.sm,
          fontWeight: fontWeight.semibold,
          color: colors.text[theme].primary,
        }}
      >
        Map
      </Text>
      <Text
        style={{
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          color: colors.text[theme].secondary,
          textAlign: 'center',
        }}
      >
        {message}
      </Text>
      {pinsCount != null && (
        <Text
          style={{
            fontSize: fontSize.xs,
            lineHeight: lineHeight.xs,
            color: colors.text[theme].tertiary,
            textAlign: 'center',
            fontVariant: ['tabular-nums'],
          }}
        >
          {pinsCount} pin{pinsCount !== 1 ? 's' : ''} ready to display
        </Text>
      )}
    </View>
  )
}
