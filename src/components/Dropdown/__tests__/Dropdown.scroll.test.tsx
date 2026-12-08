/**
 * A long Dropdown scrolls inside the menu instead of running off the screen.
 * On iPad, ResponsiveSelect draws this menu for the State field, and App
 * Review could not reach most of the 50 states (Scaffald/SaaS#1586).
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dropdown, DropdownItem } from '../index'
import { menuMaxHeight } from '../DropdownMenu'

vi.mock('../../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

const STATES = Array.from({ length: 50 }, (_, i) => `State ${i + 1}`)

function LongMenu() {
  const [open, setOpen] = useState(false)
  return (
    <Dropdown trigger="State" open={open} onOpenChange={setOpen} testID="trigger">
      {STATES.map((s) => (
        <DropdownItem key={s} onPress={() => setOpen(false)}>
          {s}
        </DropdownItem>
      ))}
    </Dropdown>
  )
}

describe('menuMaxHeight', () => {
  it('opening downward, caps to the room below the menu top', () => {
    expect(menuMaxHeight({ top: 300 }, { y: 260 }, 1000)).toBe(1000 - 300 - 16)
  })

  it('opening upward on web (anchored by bottom), caps to the room above', () => {
    expect(menuMaxHeight({ bottom: 400 }, { y: 600 }, 1000)).toBe(1000 - 400 - 16)
  })

  it('opening upward on native (top placed above the trigger), stops at the trigger', () => {
    expect(menuMaxHeight({ top: 396 }, { y: 600 }, 1000)).toBe(204)
  })

  it('never goes below the minimum on a short window', () => {
    expect(menuMaxHeight({ top: 700 }, { y: 660 }, 720)).toBe(160)
  })
})

describe('Dropdown with a long list (#1586)', () => {
  it('renders every option inside a height-capped scroll container', async () => {
    render(<LongMenu />)
    await act(async () => {
      fireEvent.click(screen.getByTestId('trigger'))
    })
    const scroller = await screen.findByTestId('dropdown-menu-scroll')
    const maxHeight = parseFloat(getComputedStyle(scroller).maxHeight)
    expect(Number.isFinite(maxHeight)).toBe(true)
    expect(maxHeight).toBeGreaterThanOrEqual(160)
    expect(maxHeight).toBeLessThanOrEqual(window.innerHeight)
    expect(scroller.textContent).toContain('State 1')
    expect(scroller.textContent).toContain('State 50')
  })
})
