/**
 * Small, theme-aware layout helpers for the surfaces stories (Scaffald/SaaS#1483).
 * Not a story file: the Storybook glob only picks up `*.stories.tsx`.
 */

import type { ReactNode } from 'react'
import { Text, View, type ViewStyle } from 'react-native'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { fontFamily, fontSize, fontWeight, lineHeight } from '../../../tokens/typography'

/** A labelled section: an uppercase kicker over its content. */
export function Section({ title, children, style }: { title: string; children: ReactNode; style?: ViewStyle }) {
  const { theme } = useThemeContext()
  return (
    <View style={[{ gap: spacing[12] }, style]}>
      <Text
        style={{
          fontFamily: fontFamily.body,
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

/** Body copy in the current theme. */
export function Copy({ children, muted, strong }: { children: ReactNode; muted?: boolean; strong?: boolean }) {
  const { theme } = useThemeContext()
  return (
    <Text
      style={{
        fontFamily: fontFamily.body,
        fontSize: fontSize.md,
        lineHeight: lineHeight.md,
        fontWeight: strong ? fontWeight.semibold : fontWeight.regular,
        color: muted ? colors.text[theme].secondary : colors.text[theme].primary,
      }}
    >
      {children}
    </Text>
  )
}

/** A wrapping row of equal-width cells. */
export function Grid({ children, min = 240 }: { children: ReactNode; min?: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[16] }}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static story layout
            <View key={i} style={{ flexGrow: 1, flexBasis: min, minWidth: min, maxWidth: 420 }}>
              {child}
            </View>
          ))
        : children}
    </View>
  )
}

/** The page frame every showcase sits in. */
export function Page({ children, maxWidth = 960 }: { children: ReactNode; maxWidth?: number }) {
  return <View style={{ gap: spacing[32], maxWidth, width: '100%' }}>{children}</View>
}

/**
 * A photographic-feeling backdrop for the glass components, which are built to
 * sit over a wallpaper or a map, never over a flat page. Web-only gradient.
 */
export function Wallpaper({ children, minHeight = 360 }: { children: ReactNode; minHeight?: number }) {
  return (
    <View
      style={
        {
          padding: spacing[32],
          minHeight,
          borderRadius: 7,
          overflow: 'hidden',
          background:
            'radial-gradient(circle at 20% 20%, #3fb5c7 0%, transparent 45%), radial-gradient(circle at 80% 30%, #e1ad66 0%, transparent 40%), radial-gradient(circle at 50% 90%, #3a7d4c 0%, transparent 50%), linear-gradient(135deg, #16110d 0%, #3c352c 100%)',
        } as unknown as ViewStyle
      }
    >
      {children}
    </View>
  )
}
