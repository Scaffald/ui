import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LaneSkeleton } from '../LaneSkeleton'

describe('LaneSkeleton (Scaffald/SaaS#1531)', () => {
  it('says what is loading, as one busy region', () => {
    render(<LaneSkeleton label="Loading applications" testID="sk" />)
    const region = screen.getByTestId('sk')
    expect(region).toHaveAttribute('aria-label', 'Loading applications')
    expect(region).toHaveAttribute('aria-busy', 'true')
  })

  it('holds a place for the rows asked for', () => {
    const { rerender } = render(<LaneSkeleton rows={2} columns={0} showAge={false} showHeader={false} testID="sk" />)
    const two = screen.getByTestId('sk').querySelectorAll('*').length
    rerender(<LaneSkeleton rows={5} columns={0} showAge={false} showHeader={false} testID="sk" />)
    expect(screen.getByTestId('sk').querySelectorAll('*').length).toBeGreaterThan(two)
  })
})
