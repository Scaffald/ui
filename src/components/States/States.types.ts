/**
 * EmptyState, ErrorState, LoadingState type definitions
 */

import type { ComponentType, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { ButtonProps } from '../Button'

/**
 * The one size scale for empty, error and loading states.
 * - `sm` — inside a table, a card or a list: a quiet line of text and a glyph.
 * - `md` — a panel or a section (default).
 * - `lg` — a whole page with nothing on it yet.
 */
export type StateSize = 'sm' | 'md' | 'lg'

export interface EmptyStateProps {
  /** Icon component (receives size and color props) */
  icon?: ComponentType<{ size?: number; color?: string }>
  /** Primary message */
  title: string
  /** Optional description */
  description?: string
  /** Primary action */
  action?: {
    label: string
    onPress: () => void
  } & Partial<Pick<ButtonProps, 'variant' | 'size' | 'color'>>
  /** Secondary action */
  secondaryAction?: {
    label: string
    onPress: () => void
  } & Partial<Pick<ButtonProps, 'variant' | 'size' | 'color'>>
  /** Custom content below description */
  children?: ReactNode
  /** Scale of the state. @default 'md' */
  size?: StateSize
  style?: StyleProp<ViewStyle>
  testID?: string
}

export interface ErrorStateProps {
  /** Custom icon (defaults to error icon) */
  icon?: ReactNode
  /** Primary error message */
  title: string
  /** Optional description */
  description?: string
  /** Error for technical details (message shown) */
  error?: Error | string
  /** Retry callback */
  retry?: () => void
  /** Retry button label */
  retryText?: string
  /** Scale of the state. @default 'md' */
  size?: StateSize
  style?: StyleProp<ViewStyle>
  testID?: string
}

export interface LoadingStateProps {
  /** Optional loading message */
  message?: string
  /** Spinner size */
  size?: 'sm' | 'md' | 'lg'
  /** Fullscreen layout */
  fullScreen?: boolean
  style?: StyleProp<ViewStyle>
  testID?: string
}
