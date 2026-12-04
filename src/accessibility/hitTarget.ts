import type { Insets } from 'react-native'

/**
 * The smallest touch target the system allows: 44pt, the iOS guideline and the
 * product's own commitment (PRODUCT.md, "Touch targets are 44px").
 */
export const MIN_HIT_TARGET = 44

/**
 * The `hitSlop` that brings a control up to the minimum touch target without
 * changing how it is drawn (Scaffald/SaaS#1540).
 *
 * A 36px button stays 36px tall on screen and takes touches 4px above and
 * below it. Pass the drawn height, and the drawn width when the control can be
 * narrower than the target (an icon button, a close cross). A width left out
 * is treated as wide enough.
 *
 * Returns `undefined` when the control already meets the target, so it can be
 * spread or passed straight to `hitSlop`.
 *
 * `hitSlop` only reaches native: react-native-web ignores it. A control that
 * must also be 44px under a phone browser needs its drawn size raised there.
 */
export function hitSlopFor(height: number | undefined, width?: number): Insets | undefined {
  const vertical = slopFor(height)
  const horizontal = slopFor(width)
  if (vertical === 0 && horizontal === 0) return undefined
  return { top: vertical, bottom: vertical, left: horizontal, right: horizontal }
}

function slopFor(size: number | undefined): number {
  if (typeof size !== 'number' || !Number.isFinite(size) || size >= MIN_HIT_TARGET) return 0
  return Math.ceil((MIN_HIT_TARGET - size) / 2)
}
