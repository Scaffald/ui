/**
 * A multi-select row draws its box whether or not it is checked
 * (Scaffald/SaaS#1490), and the focus-ring helpers follow the theme when they
 * are given one (Scaffald/SaaS#1484).
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DropdownItem } from '../../components/Dropdown/DropdownItem'
import { boxShadows, focusRing } from '../../tokens/shadows'
import { getCombinedFocusStyle, getFocusRingStyle } from '../../utils/focusRing'

describe('DropdownItem checkable', () => {
  it('is a menuitemcheckbox with an empty box when unchecked', () => {
    render(<DropdownItem checkable>Weekends</DropdownItem>)
    const row = screen.getByRole('menuitemcheckbox', { name: 'Weekends' })
    expect(row.getAttribute('aria-checked')).toBe('false')
    // The box is the row's first child, ahead of the label.
    const box = row.firstElementChild as HTMLElement
    expect(box.textContent).toBe('')
    expect(getComputedStyle(box).width).toBe('16px')
  })

  it('reports checked and takes no selected wash', () => {
    render(
      <>
        <DropdownItem checkable checked>
          Weekdays
        </DropdownItem>
        <DropdownItem checked>Legacy</DropdownItem>
      </>
    )
    const row = screen.getByRole('menuitemcheckbox', { name: 'Weekdays' })
    expect(row.getAttribute('aria-checked')).toBe('true')
    const legacy = screen.getByRole('menuitem', { name: 'Legacy' })
    expect(getComputedStyle(row).backgroundColor).not.toBe(getComputedStyle(legacy).backgroundColor)
  })

  it('leaves a plain row without a box', () => {
    render(<DropdownItem>Plain</DropdownItem>)
    const row = screen.getByRole('menuitem', { name: 'Plain' })
    expect(row.children.length).toBe(1)
  })
})

describe('focus-ring helpers', () => {
  it('use the themed ring when given a theme', () => {
    expect(getFocusRingStyle(true, false, 'base', 'dark')).toEqual({ boxShadow: focusRing.dark.boxShadow })
    expect(String(getCombinedFocusStyle(true, false, 'card', 'light').boxShadow)).toContain(
      focusRing.light.boxShadow
    )
  })

  it('keep the neutral ring without one', () => {
    expect(getFocusRingStyle(true)).toEqual({ boxShadow: boxShadows.focusBase })
    expect(getFocusRingStyle(false, false, 'base', 'light')).toEqual({})
  })
})
