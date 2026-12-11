/**
 * StatusIndicator component
 * Compact status badge with icon and label
 *
 * @example
 * ```tsx
 * import { StatusIndicator } from '@scaffald/ui'
 *
 * // Basic status indicator
 * <StatusIndicator type="success" label="Success" />
 *
 * // With filled style
 * <StatusIndicator type="error" variant="filled" label="Error" />
 *
 * // With linear icon
 * <StatusIndicator type="caution" iconType="linear" label="Caution Minor" />
 *
 * // With dot icon
 * <StatusIndicator type="in-progress" iconType="dot" label="In Progress" />
 * ```
 */

import { Platform, View, Text, StyleSheet } from 'react-native'
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  HelpCircle,
  CircleDot,
} from 'lucide-react-native'
import { useMemo } from 'react'
import type { StatusIndicatorProps } from './StatusIndicator.types'
import { useThemeContext } from '../../theme'
import { getStatusColors } from './StatusIndicator.utils'
import type { Theme } from '../../theme/createTheme'
import { spacing } from '../../tokens/spacing'
import { borderWidth } from '../../tokens/borders'
import { fontWeight } from '../../tokens/typography'

const ICONS = {
  caution: AlertTriangle,
  success: CheckCircle,
  error: XCircle,
  'in-progress': AlertCircle,
  help: HelpCircle,
  undefined: CircleDot,
} as const

/** 14px glyph on a 12.5px label: the icon's optical centre sits on the x-height. */
const ICON_SIZE = 14

export function StatusIndicator({
  type = 'success',
  variant = 'blank',
  iconType = 'filled',
  label,
  style,
  labelStyle,
}: StatusIndicatorProps) {
  const { theme, tokens } = useThemeContext()
  const themed = useMemo(() => themedStyles(tokens), [tokens])
  const colors = getStatusColors(type, variant, theme, tokens)
  // What the glyph is knocked out of when the icon is filled: the chip's own
  // surface, or the page ground for a transparent chip.
  const surface = colors.bg === 'transparent' ? tokens.colors.bg[theme].default : colors.bg

  const renderIcon = () => {
    if (iconType === 'dot') {
      return <View style={[styles.dot, themed.dot, { backgroundColor: colors.icon }]} />
    }
    const Icon = ICONS[type] ?? CheckCircle
    if (iconType === 'linear') {
      return <Icon size={ICON_SIZE} color={colors.icon} strokeWidth={2} />
    }
    // Filled: a solid disc in the tone with the glyph cut out of it. A
    // zero-width stroke (the old rendering) erased the check / cross itself,
    // leaving every "filled" status as an anonymous dot.
    return <Icon size={ICON_SIZE} color={surface} fill={colors.icon} strokeWidth={2} />
  }

  const isBlank = variant === 'blank'

  return (
    <View
      // Native reads the pair as one element. On the web the words are there
      // already, and a name on an element with no role is not allowed.
      {...(Platform.OS === 'web'
        ? null
        : { accessibilityRole: 'text' as const, accessibilityLabel: label })}
      style={[
        styles.container,
        themed.container,
        isBlank && styles.containerBlank,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderWidth: variant === 'outline' ? borderWidth.thin : 0,
        },
        // An outline chip draws its edge inside the same box a filled one does.
        variant === 'outline' && styles.containerOutline,
        style,
      ]}
    >
      <View style={styles.iconContainer} aria-hidden>
        {renderIcon()}
      </View>
      <Text style={[themed.label, { color: colors.text }, labelStyle]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[2],
    minHeight: 24,
    alignSelf: 'flex-start',
  },
  // A bare status sits on the text column it labels: no inset.
  containerBlank: {
    paddingHorizontal: 0,
  },
  containerOutline: {
    paddingHorizontal: spacing[8] - borderWidth.thin,
    paddingVertical: spacing[2] - borderWidth.thin,
  },
  iconContainer: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
  },
})

/** The parts a brand can change: corners, typeface and type size. */
function themedStyles(tokens: Theme) {
  return StyleSheet.create({
    container: { borderRadius: tokens.borderRadius.xs },
    dot: { borderRadius: tokens.borderRadius.max },
    label: {
      ...tokens.font('body', fontWeight.medium),
      fontSize: tokens.fontSize.sm,
      lineHeight: tokens.lineHeight.sm,
    },
  })
}
