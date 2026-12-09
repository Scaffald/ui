import { Platform, type PlatformOSType, type TextStyle } from 'react-native'
import { breakpoints } from '../../tokens/breakpoints'
import { useResponsive } from '../../hooks/useResponsive'

/** iOS Safari zooms the page when a focused field's text is smaller than this. */
export const PHONE_WEB_INPUT_FONT_SIZE = 16

/**
 * The text override for an editable field under a phone browser
 * (Scaffald/SaaS#1540).
 *
 * The field scale sets its value at 14px (12.5px at `sm`). iOS Safari zooms
 * the whole page into any focused input, select or textarea whose text is
 * under 16px, and does not zoom back out, so every sign-in on a phone started
 * with a sideways-scrolling page. Below the 800px breakpoint on the web the
 * typed text is 16px; the box keeps its height (the line-height is the body
 * one, 22px), so forms keep their rhythm.
 *
 * Native is untouched: there is no zoom there, and the text follows the
 * system text size instead. Returns `null` when nothing changes, so it can
 * sit in a style array.
 */
export function getPhoneInputText(
  width: number,
  os: PlatformOSType = Platform.OS
): Pick<TextStyle, 'fontSize' | 'lineHeight'> | null {
  if (os !== 'web' || width <= 0 || width >= breakpoints.sm) return null
  return { fontSize: PHONE_WEB_INPUT_FONT_SIZE, lineHeight: 22 }
}

/** `getPhoneInputText` for the current viewport. */
export function usePhoneInputText(): Pick<TextStyle, 'fontSize' | 'lineHeight'> | null {
  const { width } = useResponsive()
  return getPhoneInputText(width)
}
