/**
 * useLargeTextLayout
 *
 * True once the system text size has outgrown a side-by-side row: past the
 * ceiling control labels are held to (`maxFontSizeMultiplier.control`), which
 * on iOS is the accessibility sizes (AX1 and up).
 *
 * At those sizes a column of text squeezed beside an avatar, a button or a
 * switch is a few characters wide, so words break mid-word and rows run
 * thousands of points tall (Scaffald/SaaS#1580). A component that reads this
 * stacks instead: the text takes the full width and the control moves under
 * it, the way the system's own lists do.
 *
 * Always false on web, where text is zoomed by the browser and the viewport
 * shrinks with it.
 */

import { Platform, useWindowDimensions } from 'react-native'
import { maxFontSizeMultiplier } from '../tokens/typography'

export function useLargeTextLayout(): boolean {
  const { fontScale } = useWindowDimensions()
  if (Platform.OS === 'web') return false
  return !!fontScale && fontScale > maxFontSizeMultiplier.control
}
