/**
 * Desktop ResponsiveSelect is a Dropdown underneath; it takes the same
 * keyboard pattern, as a listbox of options (Scaffald/SaaS#1546).
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ResponsiveSelect } from '../ResponsiveSelect'

const windowWidth = vi.hoisted(() => ({ value: 1280 }))
vi.mock('../../../hooks/useWindowDimensions', () => ({
  useWindowDimensions: () => ({ width: windowWidth.value, height: 800, scale: 1, fontScale: 1 }),
}))

const OPTIONS = [
  { value: 'ca', label: 'California' },
  { value: 'co', label: 'Colorado' },
  { value: 'nv', label: 'Nevada', disabled: true },
  { value: 'ny', label: 'New York' },
]

function Field({ onChange = () => {}, initial = '' }: { onChange?: (v: string) => void; initial?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <ResponsiveSelect
      label="State"
      testID="state"
      options={OPTIONS}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

const trigger = () => screen.getByTestId('state')
const listbox = () => screen.getByRole('listbox')
const option = (name: string) => screen.getByRole('option', { name })
const active = () => {
  const id = listbox().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}
const key = (name: string) => fireEvent.keyDown(listbox(), { key: name })

function open() {
  act(() => trigger().focus())
  fireEvent.click(trigger())
}

beforeEach(() => {
  windowWidth.value = 1280
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ResponsiveSelect on desktop', () => {
  it('opens a listbox of options and focuses it', () => {
    render(<Field />)
    expect(trigger().getAttribute('aria-haspopup')).toBe('listbox')
    open()
    expect(document.activeElement).toBe(listbox())
    expect(screen.getAllByRole('option')).toHaveLength(4)
  })

  it('opens on the current value', () => {
    render(<Field initial="co" />)
    open()
    expect(option('Colorado').getAttribute('aria-selected')).toBe('true')
    expect(option('California').getAttribute('aria-selected')).toBe('false')
    expect(active()).toBe(option('Colorado'))
  })

  it('arrow keys move over the enabled options and Enter chooses', () => {
    const onChange = vi.fn()
    render(<Field initial="co" onChange={onChange} />)
    open()
    key('ArrowDown')
    expect(active()).toBe(option('New York')) // Nevada is disabled
    key('Enter')
    expect(onChange).toHaveBeenCalledWith('ny')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('type-ahead finds an option, including one with a space in it', () => {
    const onChange = vi.fn()
    render(<Field onChange={onChange} />)
    open()
    for (const char of 'new y') key(char)
    expect(active()).toBe(option('New York'))
    expect(onChange).not.toHaveBeenCalled() // the space was typed, not a choice
    key('Enter')
    expect(onChange).toHaveBeenCalledWith('ny')
  })

  it('Escape closes without choosing and returns focus to the trigger', () => {
    const onChange = vi.fn()
    render(<Field onChange={onChange} />)
    open()
    key('ArrowDown')
    key('Escape')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })
})
