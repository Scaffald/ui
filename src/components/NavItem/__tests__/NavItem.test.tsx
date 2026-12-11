import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NavItem } from '../NavItem'

const Icon = () => null

describe('NavItem', () => {
  it('is a real link, never a tab', () => {
    render(<NavItem href="/events" label="Events" />)
    const link = screen.getByRole('link', { name: 'Events' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/events')
    expect(link.getAttribute('aria-current')).toBeNull()
  })

  it.each([
    [true, 'page'],
    ['page', 'page'],
    ['section', 'true'],
  ] as const)('says where the visitor is (%s)', (current, expected) => {
    render(<NavItem href="/events" label="Events" current={current} marker="bottom" />)
    const link = screen.getByRole('link', { name: 'Events' })
    expect(link.getAttribute('aria-current')).toBe(expected)
    expect(link.getAttribute('aria-selected')).toBeNull()
  })

  it('marks the current item with a bar that takes no room of its own', () => {
    render(
      <>
        <NavItem href="/a" label="A" current marker="bottom" markerColor="#ff0000" />
        <NavItem href="/b" label="B" marker="bottom" markerColor="#ff0000" />
      </>,
    )
    const [a, b] = ['A', 'B'].map((name) => getComputedStyle(screen.getByRole('link', { name })))
    expect(a.borderBottomWidth).toBe(b.borderBottomWidth)
    expect(a.borderBottomColor).not.toBe(b.borderBottomColor)
  })

  it('is a button that says whether its menu is open when it goes nowhere', () => {
    const press = vi.fn()
    render(<NavItem icon={Icon} accessibilityLabel="Account" expanded={false} onPress={press} />)
    const button = screen.getByRole('button', { name: 'Account' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(button)
    expect(press).toHaveBeenCalledOnce()
  })

  it('does nothing while disabled', () => {
    const press = vi.fn()
    render(<NavItem label="Up" disabled onPress={press} />)
    fireEvent.click(screen.getByRole('button', { name: 'Up' }))
    expect(press).not.toHaveBeenCalled()
  })
})
