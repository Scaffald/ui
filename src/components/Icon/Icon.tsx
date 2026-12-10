/**
 * Icon wrapper component
 *
 * Renders any `{ size, color }` icon (Lucide and the like) in a box of exactly
 * `size`, coloured from the theme's `icon.*` tokens, and decorative unless you
 * give it a label.
 *
 * @example
 * ```tsx
 * import { Icon } from '@scaffald/ui'
 * import { Bell } from 'lucide-react-native'
 *
 * <Icon component={Bell} />                       // 20px, icon.muted, decorative
 * <Icon component={Bell} size="sm" tone="active" />
 * <Icon component={Bell} accessibilityLabel="Notifications" />
 * ```
 */

import { Platform, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import type { IconComponent } from '../types'
import { useThemeContext } from '../../theme'
import type { IconColorToken } from '../../tokens/colors'

/** Named icon sizes, on the 4px grid: 12 · 16 · 20 · 24 · 32 */
export type IconSizeName = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export const iconSizes: Record<IconSizeName, number> = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
}

export interface IconProps {
  /**
   * Icon component to render (must accept size and color props)
   */
  component: IconComponent

  /**
   * Icon size: a name on the icon scale or pixels.
   * @default 20 ('md')
   */
  size?: number | IconSizeName

  /**
   * Explicit colour. Wins over `tone`.
   */
  color?: string

  /**
   * Semantic colour from the theme's `icon.*` tokens. Ignored when `color` is
   * set.
   * @default 'muted' (gray[500] light / gray[400] dark)
   */
  tone?: IconColorToken

  /**
   * Stroke width passed through to stroke icons (Lucide). Omit to keep the
   * icon set's own default.
   */
  strokeWidth?: number

  /**
   * Accessible name. Without one the icon is decorative and hidden from
   * assistive tech, which is right when a visible label sits beside it.
   */
  accessibilityLabel?: string

  /**
   * Custom container style
   */
  style?: StyleProp<ViewStyle>
}

/**
 * Icon wrapper component
 * Wraps icon components with consistent sizing and styling
 */
export function Icon({
  component: Component,
  size = 'md',
  color,
  tone = 'muted',
  strokeWidth,
  accessibilityLabel,
  style,
}: IconProps) {
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const px = typeof size === 'number' ? size : iconSizes[size]
  const resolvedColor = color ?? colors.icon[theme][tone]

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
        { width: px, height: px, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
        style,
      ]}
      {...a11y}
    >
      <Component
        size={px}
        color={resolvedColor}
        {...(strokeWidth !== undefined ? { strokeWidth } : null)}
      />
    </View>
  )
}
