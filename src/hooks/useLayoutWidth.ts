/**
 * useLayoutWidth — the width a component was actually given.
 *
 * Layout switches that read the window width (useResponsive) answer the wrong
 * question wherever the component sits in a column narrower than the window.
 * On an iPad the permanent sidebar takes ~300pt, so a 1032pt window leaves a
 * ~700pt content column; components that only checked the window drew their
 * wide layout there and overlapped themselves (Scaffald/SaaS#1601–#1603).
 *
 * Returns the measured width once layout has run and the window width until
 * then, so the server render and the first paint match what they were before.
 *
 * @example
 * ```tsx
 * const { width, onLayout } = useLayoutWidth()
 * const stacked = width > 0 && width < 768
 * return <View onLayout={onLayout}>…</View>
 * ```
 */

import { useCallback, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { useResponsive } from './useResponsive'

export function useLayoutWidth(): {
  /** Measured width, or the window width before the first layout. */
  width: number
  /** Whether `width` is the measured width rather than the window's. */
  measured: boolean
  onLayout: (event: LayoutChangeEvent) => void
} {
  const { width: viewportWidth } = useResponsive()
  const [ownWidth, setOwnWidth] = useState(0)

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const next = Math.round(event.nativeEvent.layout.width)
    // Whole points only: sub-pixel jitter must not re-render a list.
    setOwnWidth((prev) => (prev === next ? prev : next))
  }, [])

  const measured = ownWidth > 0
  return { width: measured ? ownWidth : viewportWidth, measured, onLayout }
}
