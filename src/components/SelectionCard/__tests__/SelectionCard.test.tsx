/**
 * SelectionCard is one control, not two (Scaffald/SaaS#1493).
 *
 * The card used to render a live Checkbox / Radio / Toggle inside its own
 * Pressable, each with `onChange`: a press on the control could reach both
 * handlers, and the DOM had a checkbox inside a checkbox.
 */

import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../../Checkbox'
import { Radio } from '../../Radio'
import { Toggle } from '../../Toggle'
import { SelectionCard } from '../SelectionCard'
import type { SelectionCardProps } from '../SelectionCard.types'

const TYPES = [
  ['checkbox', 'checkbox'],
  ['radio', 'radio'],
  ['toggle', 'switch'],
] as const

function Controlled({ onChange, ...props }: Partial<SelectionCardProps> & { onChange: (v: boolean) => void }) {
  const [selected, setSelected] = useState(false)
  return (
    <SelectionCard
      title="Background check"
      description="Order a check for this candidate"
      {...props}
      selected={selected}
      onChange={(value) => {
        setSelected(value)
        onChange(value)
      }}
    />
  )
}

describe.each(TYPES)('SelectionCard type="%s"', (type, role) => {
  it('is the only interactive element: one role, nothing focusable inside it', () => {
    render(<Controlled type={type} onChange={() => {}} />)
    const cards = screen.getAllByRole(role)
    expect(cards).toHaveLength(1)
    const card = cards[0]
    expect(card.getAttribute('aria-label')).toBe('Background check')
    // No nested checkbox, radio, switch or button, and no tab stop.
    expect(card.querySelector('[role="checkbox"],[role="radio"],[role="switch"],[role="button"]')).toBeNull()
    expect(card.querySelector('[tabindex]')).toBeNull()
  })

  it('one press on the card calls onChange once, with the toggled value', () => {
    const onChange = vi.fn()
    render(<Controlled type={type} onChange={onChange} />)
    const card = screen.getByRole(role)
    fireEvent.click(card)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith(true)
    expect(card.getAttribute('aria-checked')).toBe('true')
  })

  it('one press on the control area calls onChange once, with the toggled value', () => {
    const onChange = vi.fn()
    render(<Controlled type={type} onChange={onChange} />)
    const card = screen.getByRole(role)
    const control = card.querySelector('[aria-hidden="true"]') as HTMLElement
    expect(control).not.toBeNull()
    // The picture takes no pointer events of its own, so the press is the card's.
    expect(getComputedStyle(control).pointerEvents).toBe('none')
    fireEvent.click(control)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith(true)
    fireEvent.click(control)
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(false)
  })

  it('a disabled card does not change', () => {
    const onChange = vi.fn()
    render(<Controlled type={type} disabled onChange={onChange} />)
    fireEvent.click(screen.getByRole(role))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('decorative controls', () => {
  it.each([
    ['Checkbox', <Checkbox key="c" decorative checked onChange={() => {}} />, 'checkbox'],
    ['Radio', <Radio key="r" decorative checked onChange={() => {}} />, 'radio'],
    ['Toggle', <Toggle key="t" decorative checked onChange={() => {}} />, 'switch'],
  ] as const)('%s decorative has no role, no tab stop and is hidden from AT', (_name, element, role) => {
    const { container } = render(element)
    expect(screen.queryByRole(role)).toBeNull()
    expect(container.querySelector('[tabindex]')).toBeNull()
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('a decorative control never calls onChange', () => {
    const onChange = vi.fn()
    const { container } = render(<Checkbox decorative checked={false} onChange={onChange} />)
    fireEvent.click(container.querySelector('[aria-hidden="true"]') as HTMLElement)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('without `decorative` the control is unchanged', () => {
    const onChange = vi.fn()
    render(<Checkbox checked={false} onChange={onChange} label="Remember me" />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Remember me' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
