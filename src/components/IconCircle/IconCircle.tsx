/**
 * IconCircle component
 * An icon centred in a circular disc, theme-aware, in a neutral or semantic
 * tone. The "icon in circle" treatment for preference cards, settings rows,
 * empty states and feature lists.
 *
 * Light: a soft tinted disc with a hairline ring. Dark: the tint deepens
 * (the 900 step of the ramp) and the icon moves to the light step, the same
 * inversion every themed token makes. The drop shadow it used to carry was
 * invisible in dark and made it look like a button in light — it is not one.
 *
 * @example
 * ```tsx
 * import { IconCircle } from '@scaffald/ui'
 * import { Plane } from 'lucide-react-native'
 *
 * <IconCircle icon={Plane} />
 * <IconCircle icon={Check} tone="success" size={32} />
 * ```
 */

import { Platform, View } from 'react-native'
import type { IconCircleProps, IconCircleTone } from './IconCircle.types'
import { useThemeContext } from '../../theme'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'

const DEFAULT_SIZE = 40
const ICON_SIZE_RATIO = 0.5

interface ToneColors {
  bg: string
  ring: string
  icon: string
}

/** Exported for stories and tests; not part of the package API. */
export function getIconCircleColors(
  tone: IconCircleTone,
  theme: ResolvedThemeMode,
  { colors }: Theme = defaultTheme
): ToneColors {
  const light = theme === 'light'
  if (tone === 'neutral') {
    return light
      ? { bg: colors.bg.light.muted, ring: colors.border.light.default, icon: colors.icon.light.subtle }
      : { bg: colors.bg.dark.muted, ring: colors.border.dark.subtle, icon: colors.icon.dark.subtle }
  }
  const ramp = {
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    info: colors.info,
  }[tone]
  return light
    ? { bg: ramp[50], ring: ramp[200], icon: tone === 'warning' ? ramp[700] : ramp[600] }
    : { bg: ramp[900], ring: ramp[800], icon: ramp[300] }
}

export function IconCircle({
  icon: Icon,
  size = DEFAULT_SIZE,
  tone = 'neutral',
  iconColor,
  accessibilityLabel,
  style,
}: IconCircleProps) {
  const { theme, tokens } = useThemeContext()
  const { borderRadius } = tokens
  const palette = getIconCircleColors(tone, theme, tokens)
  const iconSize = Math.round(size * ICON_SIZE_RATIO)

  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel }
    : Platform.OS === 'web'
      ? { 'aria-hidden': true }
      : {
          accessibilityElementsHidden: true,
          importantForAccessibility: 'no-hide-descendants' as const,
        }

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: borderRadius.max,
          backgroundColor: palette.bg,
          borderWidth: 1,
          borderColor: palette.ring,
          justifyContent: 'center',
          alignItems: 'center',
          flexShrink: 0,
        },
        style,
      ]}
      {...a11y}
    >
      <Icon size={iconSize} color={iconColor ?? palette.icon} />
    </View>
  )
}
