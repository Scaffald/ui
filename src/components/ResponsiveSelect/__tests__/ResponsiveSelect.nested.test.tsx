/**
 * A desktop ResponsiveSelect inside a Popover: two react-native-web Modals,
 * each with its own focus trap and its own Escape listener.
 *
 * jsdom never fires `animationend`, and react-native-web only marks a Modal
 * "active" (trap live, Escape-on-keyup live) when its fade ends. `settle()`
 * fires that event by hand, which is what makes these tests reproduce what a
 * browser does: the outer trap pulling focus off the listbox, the inner trap
 * dropping it on the backdrop, and the outer Modal closing on Escape keyup.
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Pressable, Text } from 'react-native'
import { Popover } from '../../Popover/Popover'
import { ResponsiveSelect } from '../ResponsiveSelect'

vi.mock('../../../hooks/useWindowDimensions', () => ({
  useWindowDimensions: () => ({ width: 1440, height: 900, scale: 1, fontScale: 1 }),
}))

const OPTIONS = [
  { value: 'new', label: 'Newest' },
  { value: 'old', label: 'Oldest' },
  { value: 'pay', label: 'Pay rate' },
]

function Filters({ onChange = () => {} }: { onChange?: (v: string) => void }) {
  const [value, setValue] = useState('new')
  return (
    <Popover
      content={
        <ResponsiveSelect
          label="Sort"
          testID="sort"
          options={OPTIONS}
          value={value}
          onValueChange={(next) => {
            setValue(next)
            onChange(next)
          }}
        />
      }
    >
      <Pressable accessibilityRole="button">
        <Text>Filters and sort</Text>
      </Pressable>
    </Popover>
  )
}

/** react-native-web's per-Modal animation wrapper: body > portal > this. */
function modalLayers(): HTMLElement[] {
  return Array.from(document.body.children)
    .map((portal) => portal.firstElementChild as HTMLElement | null)
    .filter((el): el is HTMLElement => el != null && el.querySelector('[aria-modal]') != null)
}

/** End every open Modal's fade, oldest first, as a browser would. */
function settle() {
  for (const layer of modalLayers()) fireEvent.animationEnd(layer)
}

const filtersButton = () => screen.getByRole('button', { name: 'Filters and sort', hidden: true })
const selectTrigger = () => screen.getByTestId('sort')
const listbox = () => screen.getByRole('listbox')
const option = (name: string) => screen.getByRole('option', { name })
const active = () => {
  const id = listbox().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}
/** Keys go wherever focus really is, as they do in a browser. */
const press = (key: string) => {
  const target = document.activeElement as Element
  const down = fireEvent.keyDown(target, { key })
  fireEvent.keyUp(document.activeElement as Element, { key })
  return down
}

function openPopover() {
  act(() => filtersButton().focus())
  fireEvent.click(filtersButton())
  settle()
}

function openSelect() {
  act(() => selectTrigger().focus())
  press('ArrowDown')
  settle()
}

describe('ResponsiveSelect inside a Popover', () => {
  it('ends up with focus on the listbox once both layers have settled', () => {
    render(<Filters />)
    openPopover()
    expect(document.activeElement).toBe(selectTrigger())
    openSelect()
    expect(document.activeElement).toBe(listbox())
    expect(active()).toBe(option('Newest'))
  })

  it('arrow keys move the highlight', () => {
    render(<Filters />)
    openPopover()
    openSelect()
    press('ArrowDown')
    expect(active()).toBe(option('Oldest'))
    press('ArrowDown')
    expect(active()).toBe(option('Pay rate'))
    press('ArrowUp')
    expect(active()).toBe(option('Oldest'))
  })

  it('arrow keys work before the select has settled, while focus is still held outside it', () => {
    render(<Filters />)
    openPopover()
    act(() => selectTrigger().focus())
    press('ArrowDown') // opens; the popover's trap still owns focus
    expect(screen.getByRole('listbox')).toBeTruthy()
    expect(document.activeElement).not.toBe(listbox())
    press('ArrowDown')
    expect(active()).toBe(option('Oldest'))
  })

  it('Enter chooses: the popover stays open, focus is on the select trigger, the value changed', () => {
    const onChange = vi.fn()
    render(<Filters onChange={onChange} />)
    openPopover()
    openSelect()
    press('ArrowDown')
    press('Enter')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('old')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(selectTrigger())
    expect(selectTrigger().textContent).toContain('Oldest')
  })

  it('Escape closes only the select; a second Escape closes the popover', () => {
    const onChange = vi.fn()
    render(<Filters onChange={onChange} />)
    openPopover()
    openSelect()

    press('Escape')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByTestId('sort')).not.toBeNull() // popover still open
    expect(document.activeElement).toBe(selectTrigger())

    press('Escape')
    expect(screen.queryByTestId('sort')).toBeNull()
    expect(document.activeElement).toBe(filtersButton())
  })

  it('Tab closes only the select', () => {
    render(<Filters />)
    openPopover()
    openSelect()
    expect(press('Tab')).toBe(false)
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(selectTrigger())
  })
})
