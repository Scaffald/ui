/**
 * A full-width Input fills its column without claiming a whole row
 * (Scaffald/SaaS#1491).
 *
 * jsdom does no layout, so this pins the flex inputs to the layout rather
 * than measured boxes: no `min-width: 100%` and no `flex-shrink: 0` on the
 * wrapper, which are what pushed a sibling Button out of a row and what
 * `style={{ flex: 1 }}` could not undo.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { View } from 'react-native'
import { Button } from '../../Button'
import { FULL_WIDTH_STYLE, Input } from '../Input'

/** The Input's outer wrapper: the element that is the flex item in a row. */
function wrapperOf(testID: string): HTMLElement {
  let el = screen.getByTestId(testID) as HTMLElement
  const row = screen.queryByTestId('row') ?? screen.getByTestId('column')
  while (el.parentElement && el.parentElement !== row) el = el.parentElement
  return el
}

const css = (el: HTMLElement) => window.getComputedStyle(el)

describe('Input fullWidth', () => {
  it('adds a width, not a floor', () => {
    expect(FULL_WIDTH_STYLE).toMatchObject({ width: '100%', alignSelf: 'stretch' })
    expect(FULL_WIDTH_STYLE).not.toHaveProperty('minWidth')
    expect(FULL_WIDTH_STYLE).not.toHaveProperty('flexShrink')
  })

  it('a default Input in a column fills it', () => {
    render(
      <View testID="column">
        <Input testID="field" value="" onChangeText={() => {}} />
      </View>
    )
    const wrapper = wrapperOf('field')
    expect(css(wrapper).width).toBe('100%')
    expect(css(wrapper).alignSelf).toBe('stretch')
    expect(css(wrapper).minWidth).not.toBe('100%')
  })

  it('shares a row with a button: it can shrink, and flex: 1 takes hold', () => {
    render(
      <View testID="row" style={{ flexDirection: 'row' }}>
        <Input testID="field" value="" onChangeText={() => {}} style={{ flex: 1 }} />
        <Button>Export</Button>
      </View>
    )
    const wrapper = wrapperOf('field')
    expect(css(wrapper).minWidth).not.toBe('100%')
    expect(css(wrapper).flexShrink).toBe('1')
    expect(css(wrapper).flexGrow).toBe('1')
    expect(css(wrapper).flexBasis).toBe('0%')
  })

  it('a default Input beside a button gives way rather than pushing it out', () => {
    render(
      <View testID="row" style={{ flexDirection: 'row' }}>
        <Input testID="field" value="" onChangeText={() => {}} />
        <Button>Export</Button>
      </View>
    )
    const wrapper = wrapperOf('field')
    expect(css(wrapper).minWidth).not.toBe('100%')
    expect(css(wrapper).flexShrink).toBe('1')
  })

  it('fullWidth={false} keeps the caller’s width (the AddressForm row)', () => {
    render(
      <View testID="row" style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Input testID="zip" value="" onChangeText={() => {}} fullWidth={false} style={{ width: 136 }} />
      </View>
    )
    expect(css(wrapperOf('zip')).width).toBe('136px')
  })
})
