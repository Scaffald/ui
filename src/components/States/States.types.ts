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

/** A heading level, or `none` for a title that is not a heading. */
export type StateHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6 | 'none'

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
  /**
   * The title's place in the page's headings. Without it the title is a
   * heading of no stated level, which the web reads as a top-level one: pass
   * `2` (or `none`) on a page that has its own title. `sm` is never a heading
   * unless you ask.
   */
  headingLevel?: StateHeadingLevel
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
  /**
   * The title's place in the page's headings. Without it the title is a
   * heading of no stated level, which the web reads as a top-level one: pass
   * `2` (or `none`) on a page that has its own title. `sm` is never a heading
   * unless you ask.
   */
  headingLevel?: StateHeadingLevel
  /** Fill a sized parent and centre in it. `false` is as tall as its words. @default true */
  fill?: boolean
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
