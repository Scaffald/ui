/**
 * Escape with focus in a text field (Scaffald/SaaS#1581).
 *
 * react-native-web's TextInput stops its keydown from propagating, so every
 * key here is fired on the focused input itself, the way a browser sends it.
 * Fired on `document`, these passed while the real thing was broken.
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Pressable, Text, TextInput } from 'react-native'
import { Modal } from '../../components/Modal'
import { Popover } from '../../components/Popover'
import { Sheet, SheetContent } from '../../components/Sheet'
import { pushEscapeLayer } from '../escapeLayers'

vi.mock('../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

const escapeOn = (element: Element | Document) => fireEvent.keyDown(element, { key: 'Escape' })

afterEach(() => {
  vi.restoreAllMocks()
})

describe('escape layer stack', () => {
  it('tells only the topmost layer', () => {
    const under = vi.fn()
    const over = vi.fn()
    const popUnder = pushEscapeLayer(under)
    const popOver = pushEscapeLayer(over)

    escapeOn(document.body)
    expect(over).toHaveBeenCalledTimes(1)
    expect(under).not.toHaveBeenCalled()

    popOver()
    escapeOn(document.body)
    expect(under).toHaveBeenCalledTimes(1)

    popUnder()
    escapeOn(document.body)
    expect(under).toHaveBeenCalledTimes(1)
  })

  it('a layer with no handler shuts out the ones beneath it', () => {
    const under = vi.fn()
    const popUnder = pushEscapeLayer(under)
    const popBlocker = pushEscapeLayer(null)

    escapeOn(document.body)
    expect(under).not.toHaveBeenCalled()

    popBlocker()
    popUnder()
  })

  it('leaves Escape alone while an IME is composing', () => {
    const handler = vi.fn()
    const pop = pushEscapeLayer(handler)
    fireEvent.keyDown(document.body, { key: 'Escape', isComposing: true })
    expect(handler).not.toHaveBeenCalled()
    pop()
  })

  it('ignores other keys', () => {
    const handler = vi.fn()
    const pop = pushEscapeLayer(handler)
    fireEvent.keyDown(document.body, { key: 'Enter' })
    expect(handler).not.toHaveBeenCalled()
    pop()
  })
})

describe('Escape pressed inside a text field closes the overlay', () => {
  it('Popover', () => {
    render(
      <Popover content={<TextInput accessibilityLabel="Search" autoFocus />}>
        <Pressable accessibilityRole="button">
          <Text>Options</Text>
        </Pressable>
      </Popover>
    )
    const trigger = screen.getByRole('button', { name: 'Options' })
    act(() => trigger.focus())
    fireEvent.click(trigger)

    const field = screen.getByLabelText('Search')
    expect(document.activeElement).toBe(field)
    escapeOn(field)
    expect(screen.queryByLabelText('Search')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('Sheet', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <Sheet visible={open} onClose={() => setOpen(false)} animationDuration={0}>
          <SheetContent>
            <TextInput accessibilityLabel="Search" />
          </SheetContent>
        </Sheet>
      )
    }
    render(<Harness />)
    const field = screen.getByLabelText('Search')
    act(() => field.focus())
    escapeOn(field)
    await vi.waitFor(() => expect(screen.queryByLabelText('Search')).toBeNull())
  })

  it('Modal', async () => {
    const onClose = vi.fn()
    render(
      <Modal visible onClose={onClose}>
        <TextInput accessibilityLabel="Search" />
      </Modal>
    )
    const field = screen.getByLabelText('Search')
    act(() => field.focus())
    escapeOn(field)
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it('Modal with closeOnEscapeKey={false} stays open', () => {
    const onClose = vi.fn()
    render(
      <Modal visible onClose={onClose} closeOnEscapeKey={false}>
        <TextInput accessibilityLabel="Search" />
      </Modal>
    )
    const field = screen.getByLabelText('Search')
    act(() => field.focus())
    escapeOn(field)
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('one Escape closes one layer', () => {
  it('a Popover opened inside a Sheet closes first, the Sheet second', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <Sheet visible={open} onClose={() => setOpen(false)} animationDuration={0}>
          <SheetContent>
            <Popover content={<TextInput accessibilityLabel="Search" autoFocus />}>
              <Pressable accessibilityRole="button">
                <Text>Options</Text>
              </Pressable>
            </Popover>
          </SheetContent>
        </Sheet>
      )
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Options' }))
    const field = screen.getByLabelText('Search')

    escapeOn(field)
    expect(screen.queryByLabelText('Search')).toBeNull()
    expect(screen.getByRole('button', { name: 'Options' })).toBeTruthy()

    escapeOn(document.activeElement ?? document.body)
    await vi.waitFor(() => expect(screen.queryByRole('button', { name: 'Options' })).toBeNull())
  })
})
