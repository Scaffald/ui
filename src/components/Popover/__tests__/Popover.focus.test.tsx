/**
 * Popover focus on web (Scaffald/SaaS#1546): focus moves into the popover when
 * it opens, Tab stays inside it, and focus returns to the trigger on close.
 */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Pressable, Text, TextInput } from 'react-native'
import { Popover, PopoverHeader } from '../Popover'

function Example({ content }: { content: React.ReactNode }) {
  return (
    <Popover content={content}>
      <Pressable accessibilityRole="button">
        <Text>Options</Text>
      </Pressable>
    </Popover>
  )
}

const trigger = () => screen.getByRole('button', { name: 'Options' })
/** The popover surface. react-native-web's Modal is a dialog too, and wraps it. */
const surface = () => screen.getAllByRole('dialog').at(-1) as HTMLElement

function open() {
  act(() => trigger().focus())
  fireEvent.click(trigger())
}

const tab = (shiftKey = false) =>
  fireEvent.keyDown(document.activeElement as Element, { key: 'Tab', shiftKey })

describe('Popover focus', () => {
  it('moves focus to the first control inside when it opens', () => {
    render(
      <Example
        content={
          <>
            <TextInput accessibilityLabel="Name" />
            <Pressable accessibilityRole="button">
              <Text>Save</Text>
            </Pressable>
          </>
        }
      />
    )
    open()
    expect(surface().getAttribute('aria-modal')).toBe('true')
    expect(document.activeElement).toBe(screen.getByLabelText('Name'))
  })

  it('focuses the popover itself when it has no control inside', () => {
    render(<Example content={<Text>Read-only details</Text>} />)
    open()
    expect(document.activeElement).toBe(surface())
    expect(tab()).toBe(false)
    expect(document.activeElement).toBe(surface())
  })

  it('keeps Tab and Shift+Tab inside the popover', () => {
    render(
      <Example
        content={
          <>
            <TextInput accessibilityLabel="Name" />
            <Pressable accessibilityRole="button">
              <Text>Save</Text>
            </Pressable>
          </>
        }
      />
    )
    open()
    const name = screen.getByLabelText('Name')
    const save = screen.getByRole('button', { name: 'Save' })

    expect(tab(true)).toBe(false)
    expect(document.activeElement).toBe(save)
    expect(tab()).toBe(false)
    expect(document.activeElement).toBe(name)
  })

  it('returns focus to the trigger on Escape', () => {
    render(
      <Example
        content={
          <Pressable accessibilityRole="button">
            <Text>Save</Text>
          </Pressable>
        }
      />
    )
    open()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Save' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByText('Save')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('takes the backdrop out of the tab order', () => {
    render(<Example content={<Text>Details</Text>} />)
    open()
    const backdrop = surface().previousElementSibling as HTMLElement
    expect(backdrop.getAttribute('tabindex')).toBe('-1')
  })
})

describe('Popover focus return with an autoFocus field (Scaffald/SaaS#1578)', () => {
  it('returns focus to the trigger, not to the field that focused itself', () => {
    render(<Example content={<TextInput accessibilityLabel="Search" autoFocus />} />)
    open()
    expect(document.activeElement).toBe(screen.getByLabelText('Search'))
    // On the field itself, as a browser sends it (Scaffald/SaaS#1581).
    fireEvent.keyDown(screen.getByLabelText('Search'), { key: 'Escape' })
    expect(screen.queryByLabelText('Search')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })
})

describe('Popover accessible name (Scaffald/SaaS#1579)', () => {
  it('is named by its header title', () => {
    render(<Example content={<PopoverHeader title="Settings" />} />)
    open()
    const id = surface().getAttribute('aria-labelledby') as string
    expect(id).toBeTruthy()
    expect(document.getElementById(id)?.textContent).toBe('Settings')
  })

  it('takes accessibilityLabel when it has no header', () => {
    render(
      <Popover content={<Text>Details</Text>} accessibilityLabel="Shift details">
        <Pressable accessibilityRole="button">
          <Text>Options</Text>
        </Pressable>
      </Popover>
    )
    open()
    expect(surface().getAttribute('aria-label')).toBe('Shift details')
    expect(surface().hasAttribute('aria-labelledby')).toBe(false)
  })

  it('points at nothing when there is no title', () => {
    render(<Example content={<Text>Details</Text>} />)
    open()
    expect(surface().hasAttribute('aria-labelledby')).toBe(false)
  })
})
