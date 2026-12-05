/**
 * Toast under reduced motion: it fades in and out where it sits, with no
 * travel (Scaffald/SaaS#1547).
 */

import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Animated } from 'react-native'
import { Toast } from '../Toast'

const reducedMotion = vi.hoisted(() => ({ value: false }))
vi.mock('../../../animation/useReducedMotion', () => ({
  useReducedMotion: () => reducedMotion.value,
}))

beforeEach(() => {
  reducedMotion.value = false
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Toast reduced motion', () => {
  it('slides in by default', () => {
    const parallel = vi.spyOn(Animated, 'parallel')
    render(<Toast id="t" title="Saved" duration={0} onDismiss={() => {}} testID="toast" />)
    expect(parallel).toHaveBeenCalledTimes(1)
  })

  it('fades in where it sits, and fades out on dismiss', () => {
    reducedMotion.value = true
    const parallel = vi.spyOn(Animated, 'parallel')
    const timing = vi.spyOn(Animated, 'timing')

    render(<Toast id="t" title="Saved" duration={0} onDismiss={() => {}} testID="toast" />)

    expect(parallel).not.toHaveBeenCalled()
    expect(timing).toHaveBeenCalledTimes(1)
    expect(timing.mock.calls[0][1].toValue).toBe(1)
    // In place: no offset to travel from.
    expect(screen.getByTestId('toast').style.transform).toBe('translateY(0px)')

    act(() => screen.getByLabelText('Dismiss notification').click())
    expect(parallel).not.toHaveBeenCalled()
    expect(timing).toHaveBeenCalledTimes(2)
    expect(timing.mock.calls[1][1].toValue).toBe(0)
  })
})
