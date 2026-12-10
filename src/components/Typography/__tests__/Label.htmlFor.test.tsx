/**
 * `<Label htmlFor>` names the field with that id (Scaffald/SaaS#1485).
 *
 * The label used to take `htmlFor` as its own id: two elements with one id,
 * and nothing associated.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input, TextArea } from '../../Input'
import { Label } from '../Label'

function idCounts(container: HTMLElement): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const el of Array.from(container.querySelectorAll('[id]'))) {
    counts[el.id] = (counts[el.id] ?? 0) + 1
  }
  return counts
}

describe('Label htmlFor', () => {
  it('gives the label its own id and names the input from it', () => {
    const { container } = render(
      <>
        <Label htmlFor="team-invite-email">Email</Label>
        <Input id="team-invite-email" value="" onChangeText={() => {}} />
      </>
    )

    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input.id).toBe('team-invite-email')
    expect(input.getAttribute('aria-labelledby')).toBe('team-invite-email-label')
    expect(screen.getByText('Email').id).toBe('team-invite-email-label')

    // One element per id.
    for (const [id, count] of Object.entries(idCounts(container))) {
      expect(`${id}:${count}`).toBe(`${id}:1`)
    }
  })

  it('names a TextArea the same way, and leaves the asterisk out of the name', () => {
    render(
      <>
        <Label htmlFor="team-invite-message" required>
          Message
        </Label>
        <TextArea id="team-invite-message" value="" onChangeText={() => {}} />
      </>
    )
    const field = screen.getByRole('textbox', { name: /^Message/ })
    expect(field.getAttribute('aria-labelledby')).toBe('team-invite-message-label')
  })

  it('finds a label that mounts after the field, and lets go of one that unmounts', () => {
    const field = <Input id="late" value="" onChangeText={() => {}} />
    const { rerender } = render(<>{field}</>)
    expect(screen.getByRole('textbox').hasAttribute('aria-labelledby')).toBe(false)

    rerender(
      <>
        <Label htmlFor="late">Site name</Label>
        {field}
      </>
    )
    expect(screen.getByRole('textbox', { name: 'Site name' })).toBeTruthy()

    rerender(<>{field}</>)
    // No dangling IDREF once the label is gone.
    expect(screen.getByRole('textbox').hasAttribute('aria-labelledby')).toBe(false)
  })

  it('an id with no Label points at nothing', () => {
    render(<Input id="lonely" value="" onChangeText={() => {}} accessibilityLabel="Search" />)
    const input = screen.getByRole('textbox', { name: 'Search' })
    expect(input.hasAttribute('aria-labelledby')).toBe(false)
  })

  it("the field's own label still wins", () => {
    render(
      <>
        <Label htmlFor="both">Outside</Label>
        <Input id="both" label="Inside" value="" onChangeText={() => {}} />
      </>
    )
    expect(screen.getByRole('textbox', { name: 'Inside' })).toBeTruthy()
  })

  it('a Label with no htmlFor has no id', () => {
    render(<Label>Plain</Label>)
    expect(screen.getByText('Plain').hasAttribute('id')).toBe(false)
  })
})
