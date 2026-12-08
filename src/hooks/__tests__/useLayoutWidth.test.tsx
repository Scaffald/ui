/**
 * useLayoutWidth answers with the window width until layout runs, then with
 * the component's own — the switch that keeps a row beside an iPad's sidebar
 * from drawing its wide layout in a narrow column (Scaffald/SaaS#1601–#1603).
 */
import { act, renderHook } from '@testing-library/react'
import type { LayoutChangeEvent } from 'react-native'
import { describe, expect, it, vi } from 'vitest'
import { useLayoutWidth } from '../useLayoutWidth'

vi.mock('../useResponsive', () => ({
  useResponsive: () => ({ width: 1032 }),
}))

const layout = (width: number) =>
  ({
    nativeEvent: { layout: { x: 0, y: 0, width, height: 40 } },
  } as LayoutChangeEvent)

describe('useLayoutWidth', () => {
  it('falls back to the window width before the first layout', () => {
    const { result } = renderHook(() => useLayoutWidth())
    expect(result.current.width).toBe(1032)
    expect(result.current.measured).toBe(false)
  })

  it('reports the measured width once layout has run', () => {
    const { result } = renderHook(() => useLayoutWidth())
    act(() => result.current.onLayout(layout(700.4)))
    expect(result.current.width).toBe(700)
    expect(result.current.measured).toBe(true)
  })

  it('rounds to whole points', () => {
    const { result } = renderHook(() => useLayoutWidth())
    act(() => result.current.onLayout(layout(700)))
    act(() => result.current.onLayout(layout(700.2)))
    expect(result.current.width).toBe(700)
    act(() => result.current.onLayout(layout(1031.6)))
    expect(result.current.width).toBe(1032)
  })
})
