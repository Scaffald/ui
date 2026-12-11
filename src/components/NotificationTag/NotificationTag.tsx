/**
 * NotificationTag – small badge/tag for notification counts or labels.
 *
 * Reads the theme: the wash and text come from the shared status palette, so
 * the tag is a quiet grey chip in light and a quiet dark chip in dark — it was
 * a fixed `gray[100]` box with `text.dark.secondary` on it, a near-white box
 * with near-white text in dark mode (Scaffald/SaaS#1137).
 */

import { Row } from '../Layout'
import { Text } from '../Typography'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import { useThemeContext } from '../../theme'
import type { Theme } from '../../theme/createTheme'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { getStatusTone } from '../StatusIndicator/statusTone'
import type { NotificationTagProps } from './NotificationTag.types'

function getSizeStyles({ fontSize, lineHeight }: Theme) {
  return {
    sm: {
      paddingHorizontal: spacing[6],
      minHeight: 20,
      fontSize: fontSize.xxs,
      lineHeight: lineHeight.xxs,
      letterSpacing: 0.4,
    },
    md: {
      paddingHorizontal: spacing[8],
      minHeight: 24,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      letterSpacing: 0,
    },
  }
}

export function NotificationTag({
  size = 'sm',
  tone = 'neutral',
  children,
  style,
  accessibilityLabel,
  testID,
}: NotificationTagProps) {
  const { theme, tokens } = useThemeContext()
  const c = getStatusTone(tone, theme, tokens)
  const s = getSizeStyles(tokens)[size]
  return (
    <Row
      align="center"
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={{
        alignSelf: 'flex-start',
        backgroundColor: c.softBg,
        borderRadius: tokens.borderRadius.xs,
        paddingHorizontal: s.paddingHorizontal,
        minHeight: s.minHeight,
        ...style,
      }}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={maxFontSizeMultiplier.control}
        style={{
          fontSize: s.fontSize,
          lineHeight: s.lineHeight,
          letterSpacing: s.letterSpacing,
          fontWeight: fontWeight.semibold,
          fontVariant: ['tabular-nums'],
          color: c.softFg,
        }}
      >
        {children}
      </Text>
    </Row>
  )
}
