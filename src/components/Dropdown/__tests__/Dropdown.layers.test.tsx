/**
 * A Dropdown opened inside another overlay: one Escape closes one layer.
 * Sheet and Modal each listen for Escape on the document, and
 * react-native-web's Modal closes on Escape keyup once it is the active one
 * (see ResponsiveSelect.nested.test.tsx for why `settle()` exists).
 */

import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Text } from 'react-native'
import { Dropdown, DropdownItem } from '../index'
import { Sheet } from '../../Sheet/Sheet'
import { Modal } from '../../Modal/Modal'

vi.mock('../../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

function Menu() {
  const [open, setOpen] = useState(false)
  return (
    <Dropdown trigger="Actions" open={open} onOpenChange={setOpen} testID="trigger">
      <DropdownItem onPress={() => setOpen(false)}>Rename</DropdownItem>
      <DropdownItem onPress={() => setOpen(false)}>Archive</DropdownItem>
    </Dropdown>
  )
}

function InSheet() {
  const [open, setOpen] = useState(true)
  return (
    <Sheet visible={open} onClose={() => setOpen(false)} animationDuration={0}>
      <Text>Sheet body</Text>
      <Menu />
    </Sheet>
  )
}

function InModal() {
  const [open, setOpen] = useState(true)
  return (
    <Modal visible={open} onClose={() => setOpen(false)}>
      <Text>Modal body</Text>
      <Menu />
    </Modal>
  )
}

function settle() {
  for (const portal of Array.from(document.body.children)) {
    const layer = portal.firstElementChild
    if (layer?.querySelector('[aria-modal]')) fireEvent.animationEnd(layer)
  }
}

const trigger = () => screen.getByTestId('trigger')
const press = (key: string) => {
  fireEvent.keyDown(document.activeElement as Element, { key })
  fireEvent.keyUp(document.activeElement as Element, { key })
}

function openMenu() {
  settle()
  act(() => trigger().focus())
  press('ArrowDown')
  settle()
}

describe.each([
  ['Sheet', InSheet, 'Sheet body'],
  ['Modal', InModal, 'Modal body'],
] as const)('Dropdown inside a %s', (_name, Host, bodyText) => {
  it('takes focus and the arrow keys', () => {
    render(<Host />)
    openMenu()
    expect(document.activeElement).toBe(screen.getByRole('menu'))
    press('ArrowDown')
    const activeId = screen.getByRole('menu').getAttribute('aria-activedescendant')
    expect(document.getElementById(activeId ?? '')?.textContent).toContain('Rename')
  })

  it('Escape closes the menu and leaves the layer under it open', async () => {
    render(<Host />)
    openMenu()
    press('Escape')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(screen.queryByText(bodyText)).not.toBeNull()
    expect(document.activeElement).toBe(trigger())

    press('Escape')
    await vi.waitFor(() => expect(screen.queryByText(bodyText)).toBeNull())
  })

  it('Enter chooses and leaves the layer under it open', () => {
    render(<Host />)
    openMenu()
    press('ArrowDown')
    press('Enter')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(screen.queryByText(bodyText)).not.toBeNull()
    expect(document.activeElement).toBe(trigger())
  })
})
