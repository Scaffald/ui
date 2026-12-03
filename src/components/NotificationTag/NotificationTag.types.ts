import type { ViewStyle } from 'react-native'
import type { ReactNode } from 'react'
import type { StatusTone } from '../StatusIndicator/statusTone'

export type NotificationTagSize = 'sm' | 'md'

/**
 * Colour job of the tag. `neutral` (default) is a quiet grey label; the
 * status tones are soft washes from the one data-display palette, so a
 * severity tag can read as severity without shouting. `accent` is teal
 * (counts, "new"), `attention` is amber (act on this) — see #983.
 */
export type NotificationTagTone = StatusTone

export interface NotificationTagProps {
  size?: NotificationTagSize
  /** Colour job. @default 'neutral' */
  tone?: NotificationTagTone
  children?: ReactNode
  style?: ViewStyle
  /** Accessible label when the visible text is abbreviated */
  accessibilityLabel?: string
  testID?: string
}
