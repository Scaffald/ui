import { describe, expect, it } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { useState } from 'react'
import { useStableComponent } from './useStableComponent'

describe('useStableComponent', () => {
  it('keeps one component identity while drawing the latest render', () => {
    const seen = new Set<unknown>()
    function Host() {
      const [value, setValue] = useState('')
      const Field = useStableComponent(() => (
        <input aria-label="q" value={value} onChange={(e) => setValue(e.target.value)} />
      ))
      seen.add(Field)
      return <Field />
    }
    const { getByLabelText } = render(<Host />)
    const input = getByLabelText('q') as HTMLInputElement
    input.focus()
    fireEvent.change(input, { target: { value: 'we' } })
    fireEvent.change(input, { target: { value: 'weld' } })
    // Same DOM node (not remounted), still focused, showing the latest value.
    expect(getByLabelText('q')).toBe(input)
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe('weld')
    expect(seen.size).toBe(1)
  })
})
