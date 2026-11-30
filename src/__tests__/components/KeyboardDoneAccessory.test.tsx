/**
 * The Done bar for iOS pads without a return key (Scaffald/SaaS#1462).
 */

import { describe, expect, it } from 'vitest'
import { needsDoneAccessory } from '../../components/Input'

describe('needsDoneAccessory', () => {
  it('is on for the iOS number, decimal and phone pads', () => {
    for (const keyboardType of ['numeric', 'number-pad', 'decimal-pad', 'phone-pad'] as const) {
      expect(needsDoneAccessory({ platformOS: 'ios', keyboardType })).toBe(true)
    }
  })

  it('is on for the inputMode equivalents when no keyboardType is set', () => {
    for (const inputMode of ['numeric', 'decimal', 'tel'] as const) {
      expect(needsDoneAccessory({ platformOS: 'ios', inputMode })).toBe(true)
    }
  })

  it('is off for keyboards that have a return key', () => {
    for (const keyboardType of ['default', 'email-address', 'url', 'numbers-and-punctuation'] as const) {
      expect(needsDoneAccessory({ platformOS: 'ios', keyboardType })).toBe(false)
    }
    expect(needsDoneAccessory({ platformOS: 'ios' })).toBe(false)
  })

  it('is off on Android and web, whose pads carry an action key', () => {
    expect(needsDoneAccessory({ platformOS: 'android', keyboardType: 'numeric' })).toBe(false)
    expect(needsDoneAccessory({ platformOS: 'web', keyboardType: 'numeric' })).toBe(false)
  })

  it('is off for multiline inputs', () => {
    expect(needsDoneAccessory({ platformOS: 'ios', keyboardType: 'numeric', multiline: true })).toBe(
      false
    )
  })
})
