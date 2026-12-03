/**
 * Design Tokens
 *
 * The Scaffald design tokens: colour ramps and themed semantic aliases, the
 * spacing grid, the six-step type scale, the three-step radius scale,
 * elevation, focus ring and motion.
 * Import tokens individually or use the complete tokens object.
 *
 * @example
 * ```typescript
 * import { colors, spacing, typography } from '@scaffald/ui/tokens'
 *
 * // Use individual tokens
 * const primaryColor = colors.primary[600]
 * const mediumSpacing = spacing[16] // numeric keys ARE the px value: 0, 2, 4, 6, 8, 10, 12, 16…
 *
 * // Or use the complete tokens object
 * import { tokens } from '@scaffald/ui/tokens'
 * const primaryColor = tokens.colors.primary[600]
 * ```
 */

// Re-export all tokens
export * from './colors'
export * from './spacing'
export * from './typography'
export * from './borders'
export * from './shadows'
export * from './animations'
export * from './breakpoints'
export * from './columns'
export * from './gradients'
export * from './dividers'
export * from './patterns'
export * from './glass'
export * from './dynamicType'

// Import all for the complete tokens object
import { colors } from './colors'
import { spacing, namedSpacing, padding, gap, inset } from './spacing'
import {
  fontFamily,
  fontScale,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  typography,
  typographyVariants,
} from './typography'
import { borderRadius, radius, radiusScale, borderWidth, borderStyle, borders } from './borders'
import { shadows, boxShadows, elevation, themedBoxShadows, focusRing } from './shadows'
import { duration, easing, transitions, delay, animations, springs } from './animations'
import {
  breakpoints,
  mediaQueries,
  mediaQueriesMax,
  mediaQueriesRange,
  devices,
  containerMaxWidths,
} from './breakpoints'
import { columns } from './columns'
import { gradients } from './gradients'
import {
  dividers,
  dividerStyles,
  dividerColor,
  dividerColors,
  dividerWidth,
  dividerGap,
} from './dividers'
import {
  patterns,
  backgroundGradients,
  blocksPattern,
  netPattern,
  patternOpacity,
} from './patterns'
import {
  glassMaterials,
  glassVibrantColors,
  glassControlCenter,
  glassBlur,
} from './glass'
import {
  dynamicTypeFontSize,
  dynamicTypeLineHeight,
} from './dynamicType'

/**
 * Complete design tokens object
 * Contains all design tokens organized by category
 */
export const tokens = {
  // Colors
  colors,

  // Spacing
  spacing,
  namedSpacing,
  padding,
  gap,
  inset,

  // Typography
  fontFamily,
  fontScale,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  typography,
  typographyVariants,

  // Borders
  borderRadius,
  radius,
  radiusScale,
  borderWidth,
  borderStyle,
  borders,

  // Shadows & Elevation
  shadows,
  boxShadows,
  elevation,
  themedBoxShadows,
  focusRing,

  // Animations
  duration,
  easing,
  transitions,
  delay,
  animations,
  springs,

  // Breakpoints
  breakpoints,
  mediaQueries,
  mediaQueriesMax,
  mediaQueriesRange,
  devices,
  containerMaxWidths,

  // Columns & Grid System
  columns,

  // Gradients
  gradients,

  // Dividers
  dividers,
  dividerStyles,
  dividerColor,
  dividerColors,
  dividerWidth,
  dividerGap,

  // Background Patterns
  patterns,
  backgroundGradients,
  blocksPattern,
  netPattern,
  patternOpacity,

  // Liquid Glass (iOS 26)
  glassMaterials,
  glassVibrantColors,
  glassControlCenter,
  glassBlur,

  // Dynamic Type (iOS accessibility scaling)
  dynamicTypeFontSize,
  dynamicTypeLineHeight,
} as const

export type Tokens = typeof tokens
export { quietPanel, quietStrip } from './surfaces'
