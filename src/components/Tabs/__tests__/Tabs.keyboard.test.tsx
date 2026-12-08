/**
 * Tabs keyboard pattern on web (Scaffald/SaaS#1546): one tab stop, the arrow
 * keys move focus along the list and step over disabled tabs, Home and End
 * jump to the ends, and each tab and panel name each other.
 */

import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Tabs } from '../index'
import type { TabsProps } from '../Tabs.types'

function Example(props: Partial<TabsProps>) {
  return (
    <Tabs defaultValue="two" {...props}>
      <Tabs.Item value="one">
        <Tabs.Trigger>One</Tabs.Trigger>
        <Tabs.Content>Panel one</Tabs.Content>
      </Tabs.Item>
      <Tabs.Item value="two">
        <Tabs.Trigger>Two</Tabs.Trigger>
        <Tabs.Content>Panel two</Tabs.Content>
      </Tabs.Item>
      <Tabs.Item value="three" disabled>
        <Tabs.Trigger>Three</Tabs.Trigger>
        <Tabs.Content>Panel three</Tabs.Content>
      </Tabs.Item>
      <Tabs.Item value="four">
        <Tabs.Trigger>Four</Tabs.Trigger>
        <Tabs.Content>Panel four</Tabs.Content>
      </Tabs.Item>
    </Tabs>
  )
}

const tab = (name: string) => screen.getByRole('tab', { name })
const focus = (el: HTMLElement) => act(() => el.focus())
const tabStops = () =>
  screen.getAllByRole('tab').filter((el) => el.getAttribute('tabindex') === '0')

describe('Tabs roving tabindex', () => {
  it('puts only the selected tab in the tab order', () => {
    render(<Example />)
    expect(tabStops()).toEqual([tab('Two')])
    expect(tab('One').getAttribute('tabindex')).toBe('-1')
    expect(tab('Four').getAttribute('tabindex')).toBe('-1')
  })

  it('falls back to the first enabled tab when nothing is selected', () => {
    render(<Example defaultValue={undefined} />)
    expect(tabStops()).toEqual([tab('One')])
  })

  it('follows the selection', () => {
    render(<Example />)
    fireEvent.click(tab('Four'))
    expect(tabStops()).toEqual([tab('Four')])
  })
})

describe('Tabs arrow keys', () => {
  it('ArrowRight and ArrowLeft move focus, stepping over a disabled tab and wrapping', () => {
    render(<Example />)
    focus(tab('Two'))

    fireEvent.keyDown(tab('Two'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tab('Four')) // Three is disabled

    fireEvent.keyDown(tab('Four'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tab('One')) // wraps

    fireEvent.keyDown(tab('One'), { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(tab('Four'))
  })

  it('Home and End jump to the first and last enabled tab', () => {
    render(<Example />)
    focus(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'End' })
    expect(document.activeElement).toBe(tab('Four'))
    fireEvent.keyDown(tab('Four'), { key: 'Home' })
    expect(document.activeElement).toBe(tab('One'))
  })

  it('moves focus without changing the selection; a press selects', () => {
    const onValueChange = vi.fn()
    render(<Example onValueChange={onValueChange} />)
    focus(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'ArrowRight' })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(tab('Two').getAttribute('aria-selected')).toBe('true')

    fireEvent.click(tab('Four'))
    expect(onValueChange).toHaveBeenCalledWith('four')
    expect(tab('Four').getAttribute('aria-selected')).toBe('true')
  })

  it('returns the tab stop to the selected tab when focus leaves the list', () => {
    render(<Example />)
    focus(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'ArrowRight' })
    expect(tabStops()).toEqual([tab('Four')])
    fireEvent.blur(tab('Four'))
    expect(tabStops()).toEqual([tab('Two')])
  })

  it('ignores Up and Down in a horizontal list', () => {
    render(<Example />)
    focus(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(tab('Two'))
  })

  it('uses Up and Down in a vertical list', () => {
    render(<Example orientation="vertical" />)
    expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe('vertical')
    focus(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(tab('Four'))
    fireEvent.keyDown(tab('Four'), { key: 'ArrowUp' })
    expect(document.activeElement).toBe(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tab('Two'))
  })

  it('works in a scrollable strip too', () => {
    render(<Example scrollable />)
    focus(tab('Two'))
    fireEvent.keyDown(tab('Two'), { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(tab('One'))
  })
})

describe('Tabs relationships', () => {
  it('points each tab at its panel and names the panel by its tab', () => {
    render(<Example />)
    const panel = screen.getByRole('tabpanel')
    expect(panel.id).not.toBe('')
    expect(tab('Two').getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.getAttribute('aria-labelledby')).toBe(tab('Two').id)

    const ids = screen.getAllByRole('tab').map((el) => el.id)
    expect(new Set(ids).size).toBe(4)
    const controls = screen.getAllByRole('tab').map((el) => el.getAttribute('aria-controls'))
    expect(new Set(controls).size).toBe(4)
  })

  it('leaves aria-controls off a tab that has no panel', () => {
    render(
      <Tabs defaultValue="a">
        <Tabs.Item value="a">
          <Tabs.Trigger>A</Tabs.Trigger>
        </Tabs.Item>
        <Tabs.Item value="b">
          <Tabs.Trigger>B</Tabs.Trigger>
        </Tabs.Item>
      </Tabs>
    )
    expect(tab('A').hasAttribute('aria-controls')).toBe(false)
    expect(tab('A').id).not.toBe('')
  })

  it('keeps ids apart between two tab sets', () => {
    render(
      <>
        <Example />
        <Example />
      </>
    )
    const ids = screen.getAllByRole('tab').map((el) => el.id)
    expect(new Set(ids).size).toBe(8)
  })
})
