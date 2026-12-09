/**
 * The dialog surface of Modal and Sheet (Scaffald/SaaS#1492, #1543).
 *
 * jsdom renders react-native-web, which ignores `accessible`, so the native
 * half is checked on the props the surface is given and on the source; the
 * web half is checked in the DOM.
 */

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Text } from 'react-native'
import { Modal, ModalHeader } from '../../components/Modal'
import { Sheet, SheetHeader } from '../../components/Sheet'
import { getDialogSurfaceProps, getOverlayKeyboardProps } from '../dialogSurface'

vi.mock('../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

const surface = () => screen.getAllByRole('dialog').at(-1) as HTMLElement

describe('getDialogSurfaceProps', () => {
  it('never marks the surface accessible, on any platform', () => {
    for (const os of ['ios', 'android', 'web'] as const) {
      expect(getDialogSurfaceProps(os)).not.toHaveProperty('accessible')
      expect(getDialogSurfaceProps(os)).not.toHaveProperty('accessibilityRole')
    }
  })

  it('keeps the screen reader inside the dialog on iOS', () => {
    expect(getDialogSurfaceProps('ios')).toEqual({ accessibilityViewIsModal: true })
  })

  it('marks the subtree important on Android', () => {
    expect(getDialogSurfaceProps('android')).toEqual({ importantForAccessibility: 'yes' })
  })

  it('is a modal dialog on the web', () => {
    expect(getDialogSurfaceProps('web')).toEqual({ role: 'dialog', 'aria-modal': 'true' })
  })
})

describe('getOverlayKeyboardProps', () => {
  it('pads the overlay by the keyboard on iOS', () => {
    expect(getOverlayKeyboardProps(true, 'ios')).toEqual({ behavior: 'padding', enabled: true })
  })

  it('leaves Android to resize the modal window', () => {
    expect(getOverlayKeyboardProps(true, 'android')).toEqual({ behavior: undefined, enabled: false })
  })

  it('does nothing on the web, or when turned off', () => {
    expect(getOverlayKeyboardProps(true, 'web').enabled).toBe(false)
    expect(getOverlayKeyboardProps(false, 'ios')).toEqual({ behavior: undefined, enabled: false })
  })
})

describe('Modal and Sheet surfaces', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const source = (file: string) => readFileSync(join(here, '..', '..', 'components', file), 'utf8')

  it.each(['Modal/Modal.tsx', 'Sheet/Sheet.tsx'])('%s does not set `accessible` on its surface', (file) => {
    const code = source(file).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    expect(code).not.toMatch(/\baccessible(=\{true\})?(?=[\s/>])/)
    expect(code).toContain('{...getDialogSurfaceProps()}')
  })

  it('Modal keeps its web DOM: role, aria-modal, and a name from the header title', () => {
    render(
      <Modal visible>
        <ModalHeader title="Invite a teammate" />
        <Text>Body</Text>
      </Modal>
    )
    const dialog = surface()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    const title = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
    expect(title?.textContent).toBe('Invite a teammate')
    // The body is in the tree under the dialog, not hidden from it.
    expect(dialog.contains(screen.getByText('Body'))).toBe(true)
    expect(screen.getByText('Body').closest('[aria-hidden="true"]')).toBeNull()
  })

  it('Sheet keeps its web DOM: role, aria-modal, and a name from the header title', () => {
    render(
      <Sheet visible animationDuration={0}>
        <SheetHeader title="Filters" />
        <Text>Body</Text>
      </Sheet>
    )
    const dialog = surface()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    const title = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
    expect(title?.textContent).toBe('Filters')
    expect(dialog.contains(screen.getByText('Body'))).toBe(true)
  })
})
