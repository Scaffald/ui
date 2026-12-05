/**
 * The iOS focus border eases in over 150ms. Under reduced motion it changes at
 * once (Scaffald/SaaS#1547).
 */

import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Animated, Platform } from 'react-native'
import { Input } from '../Input'

const reducedMotion = vi.hoisted(() => ({ value: false }))
vi.mock('../../../animation/useReducedMotion', () => ({
  useReducedMotion: () => reducedMotion.value,
}))

const originalOS = Platform.OS

beforeEach(() => {
  reducedMotion.value = false
  // The animated border is the iOS path; other platforms set state instead.
  Platform.OS = 'ios'
})

afterEach(() => {
  Platform.OS = originalOS
  vi.restoreAllMocks()
})

describe('Input focus border on iOS', () => {
  it('eases by default', () => {
    const timing = vi.spyOn(Animated, 'timing')
    render(<Input placeholder="Email" />)
    fireEvent.focus(screen.getByPlaceholderText('Email'))
    expect(timing).toHaveBeenCalledTimes(1)
    expect(timing.mock.calls[0][1]).toMatchObject({ toValue: 1, duration: 150 })
  })

  it('changes at once under reduced motion, on focus and on blur', () => {
    reducedMotion.value = true
    const timing = vi.spyOn(Animated, 'timing')
    render(<Input placeholder="Email" />)
    const field = screen.getByPlaceholderText('Email')

    fireEvent.focus(field)
    fireEvent.blur(field)

    expect(timing).toHaveBeenCalledTimes(2)
    // The border still changes: same targets, no easing.
    expect(timing.mock.calls[0][1]).toMatchObject({ toValue: 1, duration: 0 })
    expect(timing.mock.calls[1][1]).toMatchObject({ toValue: 0, duration: 0 })
  })
})
