/**
 * MapTooltip – popover content for a map pin (title, location, optional extras).
 */

import { memo } from 'react'
import { Text, View } from 'react-native'
import { MapPin as MapPinGlyph } from 'lucide-react-native'
import type { MapTooltipProps } from './Maps.types'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { borderRadius } from '../../tokens/borders'
import { fontSize, fontWeight, lineHeight } from '../../tokens/typography'

function MapTooltipComponent({ data, visible, position, style }: MapTooltipProps) {
  const { theme } = useThemeContext()
  if (!visible) return null

  const left = position?.x ?? 0
  const top = position?.y ?? 0
  const meta = {
    fontSize: fontSize.xxs,
    lineHeight: lineHeight.xxs,
    color: colors.text[theme].tertiary,
    fontVariant: ['tabular-nums' as const],
  }

  return (
    <View
      style={[
        {
          position: 'absolute',
          minWidth: 200,
          maxWidth: 280,
          gap: spacing[4],
          backgroundColor: colors.bg[theme].default,
          borderWidth: 1,
          borderColor: colors.border[theme].default,
          borderRadius: borderRadius.l,
          padding: spacing[12],
          zIndex: 1000,
          left,
          top,
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme === 'dark' ? 0.4 : 0.1,
          shadowRadius: 12,
          elevation: 4,
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: fontSize.md,
          lineHeight: lineHeight.sm,
          fontWeight: fontWeight.semibold,
          color: colors.text[theme].primary,
        }}
      >
        {data.title}
      </Text>
      {data.location != null && data.location !== '' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[4] }}>
          <MapPinGlyph size={12} strokeWidth={2} color={colors.icon[theme].muted} />
          <Text
            style={{
              fontSize: fontSize.xs,
              lineHeight: lineHeight.xs,
              color: colors.text[theme].secondary,
            }}
          >
            {data.location}
          </Text>
        </View>
      )}
      {(data.score != null || data.experienceYears != null || data.hourlyRate != null) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[8] }}>
          {data.score != null && <Text style={meta}>Score: {data.score}</Text>}
          {data.experienceYears != null && (
            <Text style={meta}>Experience: {data.experienceYears}y</Text>
          )}
          {data.hourlyRate != null && <Text style={meta}>${data.hourlyRate}/hr</Text>}
        </View>
      )}
      {data.extras != null &&
        Object.entries(data.extras).map(([k, v]) => (
          <Text key={k} style={meta}>
            {k}: {String(v)}
          </Text>
        ))}
    </View>
  )
}

export const MapTooltip = memo(MapTooltipComponent)
MapTooltip.displayName = 'MapTooltip'
