import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Platform } from 'react-native'
import * as ReactNative from 'react-native'
import { useControlScale } from '../useControlScale'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { getButtonStyles } from '../../components/Button/Button.styles'
import { getChipStyles } from '../../components/Chip/Chip.styles'
import { getTabTriggerStyles } from '../../components/Tabs/Tabs.styles'
import { StyleSheet } from 'react-native'

const originalOS = Platform.OS

function onNative(fontScale: number) {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' })
  vi.spyOn(ReactNative, 'useWindowDimensions').mockReturnValue({
    width: 402,
    height: 874,
    scale: 3,
    fontScale,
  })
}

afterEach(() => {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: originalOS })
  vi.restoreAllMocks()
})

describe('useControlScale (Scaffald/SaaS#1548)', () => {
  it('is 1 on web, where the browser zooms text', () => {
    expect(renderHook(() => useControlScale()).result.current).toBe(1)
  })

  it('follows the system text size on native', () => {
    onNative(1.3)
    expect(renderHook(() => useControlScale()).result.current).toBe(1.3)
  })

  it('stops at the ceiling control labels are held to', () => {
    onNative(3.1)
    expect(renderHook(() => useControlScale()).result.current).toBe(maxFontSizeMultiplier.control)
  })

  it('never shrinks a control below its designed height', () => {
    onNative(0.85)
    expect(renderHook(() => useControlScale()).result.current).toBe(1)
  })
})

describe('control heights grow with the control scale', () => {
  const height = (style: unknown) => (StyleSheet.flatten(style as never) as { height?: number }).height

  it('Button', () => {
    const base = getButtonStyles('primary', 'filled', 'md', false, false, 'light', false)
    const scaled = getButtonStyles('primary', 'filled', 'md', false, false, 'light', false, 1.5)
    expect(height(scaled.container)).toBe((height(base.container) as number) * 1.5)
  })

  it('an icon-only Button stays square', () => {
    const scaled = getButtonStyles('gray', 'outline', 'md', false, true, 'light', false, 1.5)
    const flat = StyleSheet.flatten(scaled.container as never) as { height: number; width: number }
    expect(flat.width).toBe(flat.height)
  })

  it('Chip', () => {
    const base = getChipStyles('md', 'light', false, false, false, false)
    const scaled = getChipStyles('md', 'light', false, false, false, false, 'neutral', false, 1.5)
    expect(height(scaled)).toBe((height(base) as number) * 1.5)
  })

  it('Tabs trigger', () => {
    const args = ['line', 'primary', 'md', 'horizontal', false, false, false, false, 'light', 'auto'] as const
    const base = getTabTriggerStyles(...(args as unknown as Parameters<typeof getTabTriggerStyles>))
    const scaled = getTabTriggerStyles(
      ...([...args, 1.5] as unknown as Parameters<typeof getTabTriggerStyles>)
    )
    expect(height(scaled.container)).toBe((height(base.container) as number) * 1.5)
  })
})
