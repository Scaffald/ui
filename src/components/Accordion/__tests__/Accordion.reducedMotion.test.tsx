/**
 * The Accordion's expand and collapse are animated by `useLayoutAnimation`
 * (AccordionContent only mounts and unmounts). Under reduced motion no layout
 * animation is configured, so the content appears at once (Scaffald/SaaS#1547).
 */

import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LayoutAnimation, Platform } from 'react-native'
import { Accordion } from '../index'

const reducedMotion = vi.hoisted(() => ({ value: false }))
vi.mock('../../../animation/useReducedMotion', () => ({
  useReducedMotion: () => reducedMotion.value,
}))

const originalOS = Platform.OS

function Example() {
  return (
    <Accordion mode="single">
      <Accordion.Item value="one">
        <Accordion.Trigger>Section one</Accordion.Trigger>
        <Accordion.Content>Body one</Accordion.Content>
      </Accordion.Item>
    </Accordion>
  )
}

beforeEach(() => {
  reducedMotion.value = false
  // LayoutAnimation is native-only; the hook is a no-op on web.
  Platform.OS = 'ios'
})

afterEach(() => {
  Platform.OS = originalOS
  vi.restoreAllMocks()
})

describe('Accordion layout animation', () => {
  it('is configured before the item opens', () => {
    const configureNext = vi.spyOn(LayoutAnimation, 'configureNext').mockImplementation(() => {})
    render(<Example />)
    fireEvent.click(screen.getByText('Section one'))
    expect(configureNext).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Body one')).toBeTruthy()
  })

  it('is skipped under reduced motion, and the item still opens', () => {
    reducedMotion.value = true
    const configureNext = vi.spyOn(LayoutAnimation, 'configureNext').mockImplementation(() => {})
    render(<Example />)
    fireEvent.click(screen.getByText('Section one'))
    expect(configureNext).not.toHaveBeenCalled()
    expect(screen.getByText('Body one')).toBeTruthy()
  })
})

describe('Accordion chevron (web)', () => {
  const chevron = () => screen.getByRole('img', { name: /Expand|Collapse/ }) as unknown as SVGElement

  it('turns with a transition by default', () => {
    render(<Example />)
    expect(chevron().style.transition).toContain('transform')
  })

  it('flips at once under reduced motion', () => {
    reducedMotion.value = true
    render(<Example />)
    expect(chevron().style.transition).toBe('none')
    fireEvent.click(screen.getByText('Section one'))
    expect(chevron().style.transform).toBe('rotate(180deg)')
    expect(chevron().style.transition).toBe('none')
  })
})
