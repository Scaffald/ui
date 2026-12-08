/**
 * Dropdown keyboard pattern on web (Scaffald/SaaS#1546): focus moves into the
 * menu, the arrow keys and type-ahead move a highlight, Enter or Space choose,
 * Escape and Tab close, and focus returns to the trigger.
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dropdown, DropdownItem, DropdownSection } from '../index'

function Menu({ onPick = () => {} }: { onPick?: (name: string) => void }) {
  const [open, setOpen] = useState(false)
  const pick = (name: string) => () => {
    onPick(name)
    setOpen(false)
  }
  return (
    <Dropdown trigger="Actions" open={open} onOpenChange={setOpen} testID="trigger">
      <DropdownSection heading="File">
        <DropdownItem onPress={pick('Open')}>Open</DropdownItem>
        <DropdownItem onPress={pick('Duplicate')}>Duplicate</DropdownItem>
        <DropdownItem onPress={pick('Delete')} disabled>
          Delete
        </DropdownItem>
      </DropdownSection>
      <DropdownSection heading="Share">
        <DropdownItem onPress={pick('Download')}>Download</DropdownItem>
        <DropdownItem onPress={pick('Export')}>Export</DropdownItem>
      </DropdownSection>
    </Dropdown>
  )
}

const trigger = () => screen.getByTestId('trigger')
const menu = () => screen.getByRole('menu')
const row = (name: string) => screen.getByRole('menuitem', { name })
const active = () => {
  const id = menu().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}
const key = (name: string, init: Record<string, unknown> = {}) =>
  fireEvent.keyDown(menu(), { key: name, ...init })

function openMenu() {
  act(() => trigger().focus())
  fireEvent.click(trigger())
}

describe('Dropdown focus', () => {
  it('moves focus into the menu on open and names it by the trigger', () => {
    render(<Menu />)
    openMenu()
    expect(document.activeElement).toBe(menu())
    expect(menu().getAttribute('aria-labelledby')).toBe(trigger().id)
    expect(trigger().getAttribute('aria-controls')).toBe(menu().id)
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
  })

  it('keeps the rows and the backdrop out of the tab order', () => {
    render(<Menu />)
    openMenu()
    for (const el of screen.getAllByRole('menuitem')) {
      expect(el.getAttribute('tabindex')).toBe('-1')
    }
    expect(menu().parentElement?.getAttribute('tabindex')).toBe('-1')
  })

  it('opens from the closed trigger with ArrowDown', () => {
    render(<Menu />)
    act(() => trigger().focus())
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(menu())
  })

  it('Escape closes and returns focus to the trigger', () => {
    render(<Menu />)
    openMenu()
    key('Escape')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
  })

  it('Tab closes and returns focus to the trigger', () => {
    render(<Menu />)
    openMenu()
    key('Tab')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })
})

describe('Dropdown arrow keys', () => {
  it('ArrowDown and ArrowUp step through the rows, over a disabled one, and wrap', () => {
    render(<Menu />)
    openMenu()
    expect(active()).toBeNull()

    key('ArrowDown')
    expect(active()).toBe(row('Open'))
    key('ArrowDown')
    expect(active()).toBe(row('Duplicate'))
    key('ArrowDown')
    expect(active()).toBe(row('Download')) // Delete is disabled
    key('ArrowDown')
    key('ArrowDown')
    expect(active()).toBe(row('Open')) // wrapped

    key('ArrowUp')
    expect(active()).toBe(row('Export'))
  })

  it('Home and End jump to the first and last row', () => {
    render(<Menu />)
    openMenu()
    key('End')
    expect(active()).toBe(row('Export'))
    key('Home')
    expect(active()).toBe(row('Open'))
  })

  it('Enter chooses the highlighted row and focus returns to the trigger', () => {
    const onPick = vi.fn()
    render(<Menu onPick={onPick} />)
    openMenu()
    key('ArrowDown')
    key('ArrowDown')
    key('Enter')
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith('Duplicate')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('Space chooses too', () => {
    const onPick = vi.fn()
    render(<Menu onPick={onPick} />)
    openMenu()
    key('ArrowDown')
    key(' ')
    expect(onPick).toHaveBeenCalledWith('Open')
  })

  it('Enter with nothing highlighted chooses nothing and leaves the menu open', () => {
    const onPick = vi.fn()
    render(<Menu onPick={onPick} />)
    openMenu()
    key('Enter')
    expect(onPick).not.toHaveBeenCalled()
    expect(screen.queryByRole('menu')).not.toBeNull()
  })

  it('the row under the pointer takes the highlight', () => {
    render(<Menu />)
    openMenu()
    key('ArrowDown')
    fireEvent.pointerEnter(row('Export'), { pointerType: 'mouse' })
    fireEvent.mouseEnter(row('Export'))
    expect(active()).toBe(row('Export'))
    key('ArrowUp')
    expect(active()).toBe(row('Download'))
  })
})

describe('Dropdown type-ahead', () => {
  it('moves to the next row starting with the typed letter, cycling on repeats', () => {
    render(<Menu />)
    openMenu()
    key('d')
    expect(active()).toBe(row('Duplicate'))
    key('d')
    expect(active()).toBe(row('Download')) // Delete is disabled
    key('d')
    expect(active()).toBe(row('Duplicate'))
  })

  it('narrows on a longer run of letters', () => {
    render(<Menu />)
    openMenu()
    key('d')
    key('o')
    expect(active()).toBe(row('Download'))
  })

  it('starts over after a pause', () => {
    vi.useFakeTimers()
    try {
      render(<Menu />)
      openMenu()
      key('d')
      vi.advanceTimersByTime(1000)
      key('e')
      expect(active()).toBe(row('Export'))
    } finally {
      vi.useRealTimers()
    }
  })

  it('leaves shortcuts alone', () => {
    render(<Menu />)
    openMenu()
    key('d', { ctrlKey: true })
    expect(active()).toBeNull()
  })
})
