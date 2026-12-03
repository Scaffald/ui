/**
 * Layout helpers for the actions & controls stories (Scaffald/SaaS#1483).
 *
 * Every label and rule reads the theme, so a story is legible in both the
 * light and the dark toolbar setting — the old stories hard-coded grey labels
 * that vanished on the dark ground.
 */

import type { ReactNode } from 'react'
import { View, Text } from 'react-native'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { borderRadius } from '../../../tokens/borders'
import { fontSize, fontWeight, lineHeight, typography } from '../../../tokens/typography'

/** A titled block of a story. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <View style={{ gap: spacing[12], marginBottom: spacing[32] }}>
      <Text
        style={{
          fontFamily: typography.bodyMedium.fontFamily,
          fontSize: fontSize.xxs,
          lineHeight: lineHeight.xxs,
          fontWeight: fontWeight.semibold,
          letterSpacing: 0.6,
          textTransform: 'uppercase',
          color: colors.text[theme].tertiary,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  )
}

/** A labelled row: a fixed-width caption on the left, the specimens on the right. */
export function SpecimenRow({ label, children, wrap = true }: { label?: string; children: ReactNode; wrap?: boolean }) {
  const { theme } = useThemeContext()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[16] }}>
      {label !== undefined && (
        <Text
          style={{
            width: 96,
            fontFamily: typography.body.fontFamily,
            fontSize: fontSize.sm,
            lineHeight: lineHeight.sm,
            color: colors.text[theme].secondary,
          }}
        >
          {label}
        </Text>
      )}
      <View
        style={{
          flexDirection: 'row',
          flexWrap: wrap ? 'wrap' : 'nowrap',
          alignItems: 'center',
          gap: spacing[12],
          flexShrink: 1,
        }}
      >
        {children}
      </View>
    </View>
  )
}

/** A vertical stack of specimens with the family's rhythm. */
export function Stack({ children, gap = spacing[16] }: { children: ReactNode; gap?: number }) {
  return <View style={{ gap }}>{children}</View>
}

/** A panel on the subtle ground, to show a control on a raised surface. */
export function Panel({ children, width }: { children: ReactNode; width?: number }) {
  const { theme } = useThemeContext()
  return (
    <View
      style={{
        padding: spacing[20],
        gap: spacing[12],
        borderWidth: 1,
        borderColor: colors.border[theme].subtle,
        backgroundColor: colors.bg[theme].subtle,
        borderRadius: borderRadius.l,
        width,
      }}
    >
      {children}
    </View>
  )
}
