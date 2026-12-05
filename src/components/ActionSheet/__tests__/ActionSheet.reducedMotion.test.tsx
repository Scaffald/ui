/**
 * ActionSheet under reduced motion: it fades in place, without the slide or
 * the spring (Scaffald/SaaS#1547).
 */

import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Animated } from 'react-native'
import { ActionSheet } from '../ActionSheet'

const reducedMotion = vi.hoisted(() => ({ value: false }))
vi.mock('../../../animation/useReducedMotion', () => ({
  useReducedMotion: () => reducedMotion.value,
}))

const actions = [{ label: 'Delete', onPress: () => {} }]

beforeEach(() => {
  reducedMotion.value = false
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ActionSheet reduced motion', () => {
  it('springs up by default', () => {
    const spring = vi.spyOn(Animated, 'spring')
    render(<ActionSheet visible onClose={() => {}} actions={actions} />)
    expect(spring).toHaveBeenCalledTimes(1)
  })

  it('fades in place instead of sliding', () => {
    reducedMotion.value = true
    const spring = vi.spyOn(Animated, 'spring')
    const parallel = vi.spyOn(Animated, 'parallel')
    const timing = vi.spyOn(Animated, 'timing')

    render(<ActionSheet visible onClose={() => {}} actions={actions} />)

    expect(spring).not.toHaveBeenCalled()
    expect(parallel).not.toHaveBeenCalled()
    // One short fade to visible: the sheet still appears.
    expect(timing).toHaveBeenCalledTimes(1)
    expect(timing.mock.calls[0][1].toValue).toBe(1)
    expect(timing.mock.calls[0][1].duration).toBeLessThanOrEqual(150)
    expect(screen.getByText('Delete')).toBeTruthy()
  })
})
