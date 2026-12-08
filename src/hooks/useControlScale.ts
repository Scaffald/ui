/**
 * useControlScale
 *
 * The factor a control's fixed height grows by so its label still fits when
 * the system text size is raised: the system font scale, never below 1 and
 * never above the ceiling control labels are held to
 * (`maxFontSizeMultiplier.control`). 1 on web, where text is zoomed by the
 * browser rather than by a font scale.
 *
 * A scaled `height` rather than `minHeight`, so a control in a row keeps its
 * own height instead of stretching to its tallest neighbour.
 */

import { Platform, useWindowDimensions } from 'react-native'
import { maxFontSizeMultiplier } from '../tokens/typography'

export function useControlScale(): number {
  const { fontScale } = useWindowDimensions()
  if (Platform.OS === 'web') return 1
  if (!fontScale || fontScale <= 1) return 1
  return Math.min(fontScale, maxFontSizeMultiplier.control)
}
