/**
 * The phone trigger must not claim a percentage width: in a content-sized
 * wrapper native resolves it against the whole row, so the select pushed the
 * field beside it off the screen (Scaffald/SaaS#1681).
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ResponsiveSelect } from '../ResponsiveSelect'

vi.mock('../../../hooks/useWindowDimensions', () => ({
  useWindowDimensions: () => ({ width: 390, height: 800, scale: 1, fontScale: 1 }),
}))

describe('ResponsiveSelect on a phone', () => {
  it('lets its column set the trigger width', () => {
    render(
      <ResponsiveSelect
        testID="country"
        options={[{ value: 'us', label: '+1' }]}
        value="us"
        onValueChange={() => {}}
      />
    )
    expect(window.getComputedStyle(screen.getByTestId('country')).width).not.toBe('100%')
  })
})
