/**
 * One dialog per overlay, and it has a name (Scaffald/SaaS#1623).
 *
 * react-native-web's Modal wrapper is `role="dialog"` with no name; the kit's
 * surface inside it is the named one. Two nested dialogs is one too many, and
 * ActionSheet had only the unnamed wrapper.
 */

import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Modal as RNModal, Pressable, Text } from 'react-native'
import { ActionSheet } from '../../components/ActionSheet'
import { Alert } from '../../components/Alert'
import { Modal, ModalHeader } from '../../components/Modal'
import { Popover } from '../../components/Popover'
import { Sheet, SheetHeader } from '../../components/Sheet'
import { stripModalHostRole, useModalHostRef } from '../modalHost'

vi.mock('../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

const dialogs = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]'))

/** The accessible name, the way a screen reader works it out. */
function nameOf(el: HTMLElement): string {
  const labelledBy = el.getAttribute('aria-labelledby')
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim()
  }
  return el.getAttribute('aria-label') ?? ''
}

/** react-native-web sets the wrapper's role when the Modal becomes active. */
const settle = () => act(async () => {})

function Hosted({ strip }: { strip: boolean }) {
  const hostRef = useModalHostRef()
  return (
    <RNModal ref={strip ? hostRef : undefined} visible transparent animationType="none" testID="host">
      <Text>Body</Text>
    </RNModal>
  )
}

describe('useModalHostRef', () => {
  it('without it, the wrapper is an unnamed dialog (the bug)', async () => {
    render(<Hosted strip={false} />)
    await settle()
    const host = screen.getByTestId('host')
    expect(host.getAttribute('role')).toBe('dialog')
    expect(nameOf(host)).toBe('')
  })

  it('with it, the wrapper is a plain container, and stays one', async () => {
    render(<Hosted strip />)
    await settle()
    const host = screen.getByTestId('host')
    expect(host.hasAttribute('role')).toBe(false)
    expect(host.hasAttribute('aria-modal')).toBe(false)

    // Written again later (a second Modal closing makes this one active again).
    host.setAttribute('role', 'dialog')
    host.setAttribute('aria-modal', 'true')
    await settle()
    expect(host.hasAttribute('role')).toBe(false)
    expect(host.hasAttribute('aria-modal')).toBe(false)
  })

  it('leaves any other role alone', () => {
    const el = document.createElement('div')
    el.setAttribute('role', 'menu')
    stripModalHostRole(el)
    expect(el.getAttribute('role')).toBe('menu')
    stripModalHostRole(null)
  })
})

describe('kit overlays render one named dialog', () => {
  it('ActionSheet: named by its visible title, described by its description', async () => {
    render(
      <ActionSheet
        visible
        onClose={() => {}}
        title="Sort by"
        description="Choose an order"
        actions={[{ label: 'Newest', onPress: () => {} }]}
      />
    )
    await settle()
    expect(dialogs()).toHaveLength(1)
    const [dialog] = dialogs()
    expect(nameOf(dialog)).toBe('Sort by')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    const describedBy = dialog.getAttribute('aria-describedby') as string
    expect(document.getElementById(describedBy)?.textContent).toBe('Choose an order')
    // The actions are inside the dialog.
    expect(dialog.contains(screen.getByText('Newest'))).toBe(true)
  })

  it('ActionSheet: accessibilityLabel wins, and a bare sheet is still named', async () => {
    const { rerender } = render(
      <ActionSheet
        visible
        onClose={() => {}}
        title="Sort by"
        accessibilityLabel="Sort jobs"
        actions={[{ label: 'Newest', onPress: () => {} }]}
      />
    )
    await settle()
    expect(dialogs().map(nameOf)).toEqual(['Sort jobs'])

    rerender(<ActionSheet visible onClose={() => {}} actions={[{ label: 'Newest', onPress: () => {} }]} />)
    await settle()
    expect(dialogs().map(nameOf)).toEqual(['Actions'])
  })

  it('Sheet', async () => {
    render(
      <Sheet visible>
        <SheetHeader title="Filters" />
        <Text>Body</Text>
      </Sheet>
    )
    await settle()
    expect(dialogs().map(nameOf)).toEqual(['Filters'])
  })

  it('Modal', async () => {
    render(
      <Modal visible onClose={() => {}}>
        <ModalHeader title="Invite a teammate" />
        <Text>Body</Text>
      </Modal>
    )
    await settle()
    expect(dialogs().map(nameOf)).toEqual(['Invite a teammate'])
  })

  it('Popover', async () => {
    render(
      <Popover defaultOpen accessibilityLabel="Column options" content={<Text>Body</Text>}>
        <Pressable>
          <Text>Open</Text>
        </Pressable>
      </Popover>
    )
    await settle()
    expect(dialogs().map(nameOf)).toEqual(['Column options'])
  })

  it('a modal Alert is one alertdialog, named by its title', async () => {
    render(
      <Alert
        variant="modal"
        visible
        title="Delete this job?"
        description="This cannot be undone."
        primaryAction={{ label: 'Delete', onPress: () => {} }}
      />
    )
    await settle()
    expect(dialogs()).toHaveLength(1)
    const [dialog] = dialogs()
    expect(dialog.getAttribute('role')).toBe('alertdialog')
    expect(nameOf(dialog)).toBe('Delete this job?')
    const describedBy = dialog.getAttribute('aria-describedby') as string
    expect(document.getElementById(describedBy)?.textContent).toBe('This cannot be undone.')
  })
})
