import { Platform, type PlatformOSType } from 'react-native'
import { breakpoints } from '../tokens/breakpoints'
import { useResponsive } from './useResponsive'

/**
 * Whether controls are sized for a finger here: on native always, and on the
 * web below the 800px breakpoint, where the drawer is not persistent and the
 * layout is the phone one.
 */
export function isTouchSizing(width: number, os: PlatformOSType = Platform.OS): boolean {
  if (os !== 'web') return true
  return width > 0 && width < breakpoints.sm
}

/**
 * True where a control should be **drawn** at the 44px touch target rather
 * than given invisible slop (Scaffald/SaaS#1540).
 *
 * Slop (`hitTargetProps`) is the first choice: it keeps dense layouts dense.
 * It does not work for a control whose parent clips: a segment inside the
 * segmented control's rounded box, a tab inside a scrolling strip. Those read
 * this hook and grow to `MIN_HIT_TARGET` on touch layouts, and keep their
 * compact size on a desktop browser.
 *
 * ```tsx
 * const touch = useTouchSizing()
 * <Pressable style={{ minHeight: touch ? MIN_HIT_TARGET : 32 }} />
 * ```
 */
export function useTouchSizing(): boolean {
  const { width } = useResponsive()
  return isTouchSizing(width)
}
