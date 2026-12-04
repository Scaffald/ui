/**
 * Story scaffolding for the navigation & layout family (Scaffald/SaaS#1483).
 *
 * Every label, caption and frame here reads the theme, so a story renders the
 * same in light and dark. Stories used to hard-code `colors.text.light.*`
 * and white boxes, which turned their headings invisible in dark mode and
 * left the component under test sitting on a white card.
 */

import type { ReactNode } from 'react'
import { Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { borderRadius } from '../../../tokens/borders'
import { fontSize, fontWeight, lineHeight } from '../../../tokens/typography'

/** A titled group of examples. */
export function StorySection({
  title,
  description,
  children,
  style,
}: {
  title: string
  description?: string
  children: ReactNode
  style?: ViewStyle
}) {
  const { theme } = useThemeContext()
  return (
    <View style={[{ gap: spacing[12] }, style]}>
      <View style={{ gap: spacing[2] }}>
        <Text
          style={{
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
        {description ? (
          <Text
            style={{
              fontSize: fontSize.sm,
              lineHeight: lineHeight.sm,
              color: colors.text[theme].secondary,
            }}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  )
}

/** Vertical stack of sections with the family's section rhythm. */
export function StoryStack({
  children,
  gap = spacing[40],
  style,
}: {
  children: ReactNode
  gap?: number
  style?: ViewStyle
}) {
  return <View style={[{ gap, width: '100%' }, style]}>{children}</View>
}

/** Small themed caption, e.g. "Selected: tab2". */
export function StoryNote({ children }: { children: ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <Text
      style={{
        fontSize: fontSize.sm,
        lineHeight: lineHeight.sm,
        color: colors.text[theme].tertiary,
        fontVariant: ['tabular-nums'],
      }}
    >
      {children}
    </Text>
  )
}

/** Body copy for placeholder panel content. */
export function StoryText({ children }: { children: ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <Text
      style={{
        fontSize: fontSize.md,
        lineHeight: lineHeight.md,
        color: colors.text[theme].secondary,
      }}
    >
      {children}
    </Text>
  )
}

/** A hairline frame on the page ground — stands in for a page or a panel. */
export function StoryFrame({
  children,
  style,
  padded = true,
}: {
  children: ReactNode
  style?: ViewStyle
  padded?: boolean
}) {
  const { theme } = useThemeContext()
  return (
    <View
      style={[
        {
          borderWidth: 1,
          borderColor: colors.border[theme].default,
          borderRadius: borderRadius.l,
          backgroundColor: colors.bg[theme].default,
          overflow: 'hidden',
          ...(padded && { padding: spacing[16] }),
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}

/** A filled placeholder block for layout demos. */
export function StoryBlock({
  label,
  tone = 'muted',
  style,
}: {
  label?: string
  tone?: 'muted' | 'subtle' | 'selected' | 'emphasis'
  style?: ViewStyle
}) {
  const { theme } = useThemeContext()
  return (
    <View
      style={[
        {
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing[12],
          borderRadius: borderRadius.l,
          backgroundColor: colors.bg[theme][tone],
          borderWidth: 1,
          borderColor: colors.border[theme].subtle,
        },
        style,
      ]}
    >
      {label ? (
        <Text
          style={{
            fontSize: fontSize.sm,
            lineHeight: lineHeight.sm,
            fontWeight: fontWeight.medium,
            color: tone === 'selected' ? colors.text[theme].emphasis : colors.text[theme].secondary,
          }}
        >
          {label}
        </Text>
      ) : null}
    </View>
  )
}

type TextTone = 'primary' | 'secondary' | 'tertiary'

/**
 * A story's own `Text` (a heading, a caption) in a themed tone. It keeps the
 * story's StyleSheet for size and weight and adds only the colour, so a story
 * can drop a hard-coded `colors.text.light.*` or slate hex without
 * restructuring (#1554).
 */
export function ToneText({
  tone = 'primary',
  style,
  children,
}: {
  tone?: TextTone
  style?: StyleProp<TextStyle>
  children?: ReactNode
}) {
  const { theme } = useThemeContext()
  return <Text style={[style, { color: colors.text[theme][tone] }]}>{children}</Text>
}

/** A story's own panel on a themed ground, for the same reason as ToneText. */
export function ToneView({
  ground = 'default',
  bordered = false,
  style,
  children,
}: {
  /** `none` keeps the parent's ground, for a themed border alone. */
  ground?: 'default' | 'subtle' | 'muted' | 'none'
  bordered?: boolean
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}) {
  const { theme } = useThemeContext()
  return (
    <View
      style={[
        style,
        ground !== 'none' && { backgroundColor: colors.bg[theme][ground] },
        bordered && { borderColor: colors.border[theme].subtle },
      ]}
    >
      {children}
    </View>
  )
}
