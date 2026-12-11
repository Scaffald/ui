/**
 * Button component types
 * Mapped from Figma Forsured Design System Button CTA component
 */

import type { LinkProps } from '../../navigation/link'
import type { ViewStyle, TextStyle, PressableProps } from 'react-native'
import type { IconComponent } from '../types'

/**
 * Button color variants
 */
export type ButtonColor = 'gray' | 'primary' | 'success' | 'error'

/**
 * Button style variants
 *
 * Classic variants, from loudest to quietest:
 * - 'filled': the one solid CTA a screen leads with
 * - 'outline' (default): a 1px rule on transparent — most actions
 * - 'subtle': a tinted ground, no rule (`'light'` is the older name)
 * - 'ghost': no ground until hovered (`'text'` is the older name)
 * - 'glass': Liquid Glass, for media/hero surfaces
 *
 * Pass `destructive` with any of them for the error colour.
 *
 * iOS 26 variants (from Apple HIG):
 * - 'bordered-prominent': Solid accent fill with white text (maps to iOS Bordered Prominent)
 * - 'bordered': Subtle fill with accent text (maps to iOS Bordered)
 * - 'borderless': No background, accent text only (maps to iOS Borderless)
 */
export type ButtonVariant =
  | 'filled'
  | 'outline'
  | 'subtle'
  | 'ghost'
  /** @deprecated Use `'subtle'` — same treatment, the kit's name for it. */
  | 'light'
  /** @deprecated Use `'ghost'` — same treatment, the kit's name for it. */
  | 'text'
  | 'glass'
  | 'bordered-prominent'
  | 'bordered'
  | 'borderless'

/**
 * Button size variants
 *
 * Classic sizes: sm 36px, md 44px (default, the 44pt touch target), lg 52px.
 *
 * iOS 26 sizes (when using iOS variants):
 * - 'sm': 28px height, 15px font
 * - 'md': 34px height, 15px font
 * - 'lg': 50px height, 17px font
 */
export type ButtonSize = 'sm' | 'md' | 'lg'

/**
 * Button props
 */
export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'>, LinkProps {
  /**
   * Button text content
   */
  children?: React.ReactNode

  /**
   * Color variant
   * @default 'primary' when variant is 'filled', otherwise 'gray'
   */
  color?: ButtonColor

  /**
   * Style variant
   * @default 'filled'
   */
  variant?: ButtonVariant

  /**
   * Size variant
   * @default 'md'
   */
  size?: ButtonSize

  /**
   * Disabled state
   * @default false
   */
  disabled?: boolean

  /**
   * Full width button
   * @default false
   */
  fullWidth?: boolean

  /**
   * Icon to display at the start
   */
  iconStart?: IconComponent

  /**
   * Icon to display at the end
   */
  iconEnd?: IconComponent

  /**
   * Icon-only button (no text)
   * @default false
   */
  iconOnly?: boolean

  /**
   * Loading state. The button keeps its colours and its label, shows a
   * spinner in the label's own colour, ignores presses and reports
   * `aria-busy`. Use this rather than a Spinner in children (#471).
   * @default false
   */
  loading?: boolean

  /**
   * Label to show while `loading` ("Saving…"). Defaults to the children.
   */
  loadingText?: string

  /**
   * Lines the label may take. `0` lets it wrap as far as it needs, and the
   * button grows with it: for a long label on a narrow screen.
   * @default 1
   */
  numberOfLines?: number

  /**
   * Destructive action. On the classic variants it is the error colour
   * (filled: red ground; outline/subtle/ghost: red ink). On the iOS 26
   * variants bordered-prominent shows a red ground, the others red text.
   * @default false
   */
  destructive?: boolean

  /**
   * Custom button container style
   */
  style?: ViewStyle

  /**
   * Custom text style
   */
  textStyle?: TextStyle

  /**
   * Override the computed icon color (e.g. to force white icons on a dark background)
   */
  iconColor?: string

  /**
   * Press handler
   */
  onPress?: () => void
}

/**
 * Button style configuration
 */
export interface ButtonStyleConfig {
  container: ViewStyle
  text: TextStyle
  iconColor: string
  hover: ViewStyle
  pressed: ViewStyle
}
