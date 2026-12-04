import { describe, expect, it } from 'vitest'
import { hitSlopFor, MIN_HIT_TARGET } from '../hitTarget'

describe('hitSlopFor', () => {
  it('brings a 36px control up to the 44pt target, vertically only', () => {
    expect(hitSlopFor(36)).toEqual({ top: 4, bottom: 4, left: 0, right: 0 })
  })

  it('pads both axes when a width is given', () => {
    expect(hitSlopFor(24, 24)).toEqual({ top: 10, bottom: 10, left: 10, right: 10 })
  })

  it('rounds an odd shortfall up so the target is never under 44', () => {
    const slop = hitSlopFor(31, 31)
    expect(slop).toEqual({ top: 7, bottom: 7, left: 7, right: 7 })
    expect(31 + (slop?.top ?? 0) + (slop?.bottom ?? 0)).toBeGreaterThanOrEqual(MIN_HIT_TARGET)
  })

  it('returns nothing for a control that already meets the target', () => {
    expect(hitSlopFor(44)).toBeUndefined()
    expect(hitSlopFor(52, 120)).toBeUndefined()
  })

  it('returns nothing when the size is unknown', () => {
    expect(hitSlopFor(undefined)).toBeUndefined()
    expect(hitSlopFor(Number.NaN)).toBeUndefined()
  })

  it('pads only the axis that falls short', () => {
    expect(hitSlopFor(52, 30)).toEqual({ top: 0, bottom: 0, left: 7, right: 7 })
  })
})
