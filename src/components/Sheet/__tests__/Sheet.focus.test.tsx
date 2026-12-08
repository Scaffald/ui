/**
 * Sheet focus on web (Scaffald/SaaS#1546): focus moves onto the sheet when it
 * opens, Tab stays inside it, and focus returns to where it was on close.
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Pressable, Text, TextInput } from 'react-native'
import { Sheet, SheetContent, SheetFooter, SheetHeader } from '../Sheet'

vi.mock('../../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

/** The sheet surface. react-native-web's Modal is a dialog too, and wraps it. */
const getSheet = () => screen.getAllByRole('dialog').at(-1) as HTMLElement

function Harness({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)}>
        <Text>Open sheet</Text>
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} animationDuration={0}>
        {children}
      </Sheet>
      <Pressable accessibilityRole="button" onPress={() => setOpen(false)}>
        <Text>Close from outside</Text>
      </Pressable>
    </>
  )
}

const opener = () => screen.getByRole('button', { name: 'Open sheet' })

function open() {
  act(() => opener().focus())
  fireEvent.click(opener())
}

const tab = (shiftKey = false) => fireEvent.keyDown(document.activeElement as Element, { key: 'Tab', shiftKey })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Sheet focus', () => {
  it('moves focus onto the sheet when it opens', () => {
    render(
      <Harness>
        <SheetHeader title="Filters" onClose={() => {}} />
        <SheetContent>
          <TextInput accessibilityLabel="Name" />
        </SheetContent>
      </Harness>
    )
    open()
    const sheet = getSheet()
    expect(sheet.getAttribute('aria-modal')).toBe('true')
    expect(document.activeElement).toBe(sheet)
  })

  it('takes focus with bare children and nothing focusable inside', () => {
    render(
      <Harness>
        <Text>Just words</Text>
      </Harness>
    )
    open()
    expect(document.activeElement).toBe(getSheet())
    // Nowhere to Tab to: the key is swallowed rather than let out of the sheet.
    expect(tab()).toBe(false)
    expect(document.activeElement).toBe(getSheet())
  })

  it('keeps Tab and Shift+Tab inside the sheet', () => {
    render(
      <Harness>
        <SheetContent>
          <TextInput accessibilityLabel="First" />
          <TextInput accessibilityLabel="Second" />
        </SheetContent>
        <SheetFooter>
          <Pressable accessibilityRole="button">
            <Text>Apply</Text>
          </Pressable>
        </SheetFooter>
      </Harness>
    )
    open()
    const first = screen.getByLabelText('First')
    const apply = screen.getByRole('button', { name: 'Apply' })

    // From the sheet itself, Tab steps to the first control, Shift+Tab to the last.
    expect(tab()).toBe(false)
    expect(document.activeElement).toBe(first)

    // Shift+Tab on the first control wraps to the last, not out to the scrim.
    expect(tab(true)).toBe(false)
    expect(document.activeElement).toBe(apply)

    // Tab on the last control wraps to the first.
    expect(tab()).toBe(false)
    expect(document.activeElement).toBe(first)

    // In the middle the browser's own Tab order is left alone.
    expect(tab()).toBe(true)
  })

  it('leaves focus on a field that asked for it with autoFocus', () => {
    render(
      <Harness>
        <SheetHeader title="Search" onClose={() => {}} />
        <SheetContent>
          <TextInput accessibilityLabel="Query" autoFocus />
        </SheetContent>
      </Harness>
    )
    open()
    expect(document.activeElement).toBe(screen.getByLabelText('Query'))
  })

  it('takes the scrim out of the tab order', () => {
    render(
      <Harness>
        <Text>Body</Text>
      </Harness>
    )
    open()
    expect(screen.getByRole('button', { name: 'Close sheet' }).getAttribute('tabindex')).toBe('-1')
  })

  it('returns focus to the opener when the sheet closes', () => {
    render(
      <Harness>
        <SheetHeader title="Filters" onClose={() => {}} />
      </Harness>
    )
    open()
    expect(document.activeElement).not.toBe(opener())
    fireEvent.click(screen.getByRole('button', { name: 'Close from outside', hidden: true }))
    expect(screen.queryByText('Filters')).toBeNull()
    expect(document.activeElement).toBe(opener())
  })

  it('returns focus after Escape', async () => {
    render(
      <Harness>
        <SheetHeader title="Filters" onClose={() => {}} />
      </Harness>
    )
    open()
    fireEvent.keyDown(document, { key: 'Escape' })
    await vi.waitFor(() => expect(screen.queryByText('Filters')).toBeNull())
    expect(document.activeElement).toBe(opener())
  })
})

describe('Sheet focus return with an autoFocus field (Scaffald/SaaS#1578)', () => {
  it('returns focus to the opener, not to the field that focused itself', () => {
    render(
      <Harness>
        <SheetContent>
          <TextInput accessibilityLabel="Search" autoFocus />
        </SheetContent>
      </Harness>
    )
    open()
    // The field took focus on mount, before the trap's effect ran.
    expect(document.activeElement).toBe(screen.getByLabelText('Search'))
    fireEvent.click(screen.getByRole('button', { name: 'Close from outside' }))
    expect(document.activeElement).toBe(opener())
  })
})

describe('Sheet accessible name (Scaffald/SaaS#1579)', () => {
  it('is named by its header title', () => {
    render(
      <Harness>
        <SheetHeader title="Filters" onClose={() => {}} />
      </Harness>
    )
    open()
    const sheet = getSheet()
    const id = sheet.getAttribute('aria-labelledby') as string
    expect(id).toBeTruthy()
    expect(document.getElementById(id)?.textContent).toBe('Filters')
  })

  it('takes accessibilityLabel when it has no header', () => {
    render(
      <>
        <Sheet visible onClose={() => {}} animationDuration={0} accessibilityLabel="Sort order">
          <Text>Newest first</Text>
        </Sheet>
      </>
    )
    const sheet = getSheet()
    expect(sheet.getAttribute('aria-label')).toBe('Sort order')
    expect(sheet.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('points at nothing when there is no title', () => {
    render(
      <Sheet visible onClose={() => {}} animationDuration={0}>
        <Text>Newest first</Text>
      </Sheet>
    )
    expect(getSheet().hasAttribute('aria-labelledby')).toBe(false)
  })
})
