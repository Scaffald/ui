/**
 * Rows stack once the text has outgrown them (Scaffald/SaaS#1580).
 *
 * jsdom has no font scale, so these pin the switch and the styles it picks;
 * whether the result fits is checked on a device.
 */

import { render, renderHook, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Platform, StyleSheet } from 'react-native'
import * as ReactNative from 'react-native'
import { useLargeTextLayout } from '../useLargeTextLayout'
import { maxFontSizeMultiplier } from '../../tokens/typography'
import { getSettingsToggleCardStyles } from '../../components/SettingsToggleCard/SettingsToggleCard.styles'
import { getTableStyles } from '../../components/Table/Table.styles'
import { Stepper } from '../../components/Stepper'
import { ListItem } from '../../components/ListItem'
import { getActionSheetStyles } from '../../components/ActionSheet/ActionSheet.styles'
import { getAlertStyles } from '../../components/Alert/Alert.styles'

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

const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>

describe('useLargeTextLayout', () => {
  it('is false on web, where the browser zooms text', () => {
    expect(renderHook(() => useLargeTextLayout()).result.current).toBe(false)
  })

  it('is false up to the ceiling control labels are held to', () => {
    onNative(maxFontSizeMultiplier.control)
    expect(renderHook(() => useLargeTextLayout()).result.current).toBe(false)
  })

  it('is true at the accessibility sizes', () => {
    onNative(1.64)
    expect(renderHook(() => useLargeTextLayout()).result.current).toBe(true)
  })
})

describe('what stacks', () => {
  it('SettingsToggleCard puts the switch under the text', () => {
    const row = getSettingsToggleCardStyles('light', false, false)
    const stacked = getSettingsToggleCardStyles('light', false, false, true)
    expect(flat(row.container).flexDirection).toBe('row')
    expect(flat(stacked.container).flexDirection).toBe('column')
    // `flex: 1` in a column collapses the text to nothing.
    expect(flat(stacked.textContainer).flex).toBeUndefined()
  })

  it('a stacked Table card puts the label above the value', () => {
    expect(flat(getTableStyles('light').stackedLine).flexDirection).toBe('row')
    const large = getTableStyles('light', true)
    expect(flat(large.stackedLine).flexDirection).toBeUndefined()
    expect(flat(large.stackedValue).alignItems).toBe('flex-start')
  })

  it('Stepper lists one step per line and lets the labels wrap', () => {
    onNative(3.1)
    render(
      <Stepper
        steps={[{ label: 'Company details' }, { label: 'Background check consent' }]}
        currentStep={0}
      />
    )
    const label = screen.getByText('Background check consent')
    // numberOfLines={1} is what react-native-web turns into nowrap.
    expect(label.style.whiteSpace).not.toBe('nowrap')
  })

  it('ListItem user-profile rows put the text and the action under the avatar', () => {
    onNative(3.1)
    render(
      <ListItem
        variant="user-profile-01"
        name="Tina Hernandez"
        username="@tinahernan90"
        avatarInitials="TH"
        onFollowPress={() => {}}
      />
    )
    const row = screen.getByText('Tina Hernandez').parentElement?.parentElement?.parentElement
    expect(row && getComputedStyle(row).flexDirection).toBe('column')
  })
})

describe('overlay buttons grow with their label', () => {
  it('ActionSheet actions have a minimum height, not a fixed one', () => {
    const action = flat(getActionSheetStyles('light').actionButton)
    expect(action.height).toBeUndefined()
    expect(action.minHeight).toBe(48)
  })

  it('Alert buttons have a minimum height; its text field follows the control scale', () => {
    const base = getAlertStyles('light')
    expect(flat(base.buttonBase).height).toBeUndefined()
    expect(flat(base.buttonBase).minHeight).toBe(48)
    expect(flat(getAlertStyles('light', 1.5).textFieldInput).height).toBe(78)
  })
})
