/**
 * Folder tabs on a phone are one scrolling line, not two wrapped rows
 * (Scaffald/SaaS#1534), and vertical tabs keep their panels out of the tab
 * list (Scaffald/SaaS#1497).
 *
 * jsdom has no layout, so the scroll position is checked on the function that
 * works it out and the structure is checked in the DOM.
 */

import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Text } from 'react-native'
import { Tabs } from '../index'
import { getEdgeFadeMask, getOverflowEdges, getRevealOffset, TAB_STRIP_PEEK } from '../TabStrip'
import type { TabType } from '../Tabs.types'

const viewport = vi.hoisted(() => ({ width: 1280 }))
vi.mock('../../../hooks/useResponsive', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../hooks/useResponsive')>()
  return {
    ...actual,
    useResponsive: () => ({ ...actual.useResponsive(), width: viewport.width }),
  }
})

const FIVE = ['All', 'Submitted', 'In review', 'Interview', 'Completed']
const EIGHT = [...FIVE, 'Offer', 'Hired', 'Withdrawn']

function Example({
  labels = FIVE,
  type = 'folder',
  width,
  ...props
}: { labels?: string[]; type?: TabType; width: number } & Partial<React.ComponentProps<typeof Tabs>>) {
  viewport.width = width
  return (
    <Tabs type={type} defaultValue={labels[0]} {...props}>
      {labels.map((label) => (
        <Tabs.Item key={label} value={label}>
          <Tabs.Trigger>{label}</Tabs.Trigger>
          <Tabs.Content>
            <Text>{`${label} panel`}</Text>
          </Tabs.Content>
        </Tabs.Item>
      ))}
    </Tabs>
  )
}

const list = () => screen.getByRole('tablist')
/** react-native-web's ScrollView sets its overflow from a class, not inline. */
const scrolls = () => getComputedStyle(list()).overflowX === 'auto'
/** The element that lays the tabs out in a row. */
const row = () => screen.getAllByRole('tab')[0].parentElement?.parentElement as HTMLElement

describe('folder tabs at a phone width', () => {
  it.each([
    ['five', FIVE],
    ['eight', EIGHT],
  ])('%s tabs are one line that scrolls, in one tab list', (_name, labels) => {
    render(<Example labels={labels} width={375} />)
    expect(screen.getAllByRole('tablist')).toHaveLength(1)
    expect(within(list()).getAllByRole('tab')).toHaveLength(labels.length)
    // The scroller, not a wrapping row.
    expect(scrolls()).toBe(true)
    for (const tab of screen.getAllByRole('tab')) {
      let el: HTMLElement | null = tab
      while (el && el !== list()) {
        expect(el.style.flexWrap).not.toBe('wrap')
        el = el.parentElement
      }
    }
  })

  it('draws each tab at the 44px touch target, since a scroller clips slop', () => {
    render(<Example width={375} />)
    for (const tab of screen.getAllByRole('tab')) {
      expect(tab.style.minHeight).toBe('44px')
      expect(tab.hasAttribute('data-hit-y')).toBe(false)
    }
  })

  it('the frame draws the hairline, so it spans the width and does not scroll away', () => {
    render(<Example width={375} />)
    const frame = list().parentElement as HTMLElement
    expect(frame.style.borderBottomWidth).toBe('1px')
    // The scroller sits a pixel over the line; the tabs stand on it.
    expect(list().style.marginBottom).toBe('-1px')
    expect(screen.getAllByRole('tab')[0].style.marginBottom).toBe('0px')
  })

  it('still shows the selected panel, outside the tab list', () => {
    render(<Example width={375} />)
    const panel = screen.getByRole('tabpanel')
    expect(panel.textContent).toBe('All panel')
    expect(list().contains(panel)).toBe(false)
  })

  it('at a desktop width folder tabs are a plain row again', () => {
    render(<Example width={1280} />)
    expect(scrolls()).toBe(false)
    expect(screen.getAllByRole('tab')[0].style.minHeight).not.toBe('44px')
  })

  it('wrapBelow={0} opts out: no strip and no wrap at any width', () => {
    render(<Example width={375} wrapBelow={0} />)
    expect(scrolls()).toBe(false)
    expect(list().style.flexWrap).not.toBe('wrap')
  })
})

describe('the other types', () => {
  it('underline tabs still wrap at a phone width', () => {
    render(<Example type="default" width={375} />)
    expect(list().style.flexWrap).toBe('wrap')
  })

  it('`scrollable` gives any type the scrolling line at any width', () => {
    render(<Example type="line" width={1280} scrollable />)
    expect(scrolls()).toBe(true)
    expect(row().style.flexWrap).not.toBe('wrap')
    // A mouse is the pointer here: the tab keeps its compact height.
    expect(screen.getAllByRole('tab')[0].style.minHeight).toBe('36px')
  })
})

describe('keeping the selected tab in view', () => {
  const base = { viewport: 343, content: 620 }

  it('leaves a tab that is already in view alone', () => {
    expect(getRevealOffset({ ...base, offset: 0, tab: { x: 80, width: 96 } })).toBeNull()
  })

  it('scrolls right to a tab past the right edge, with a peek of the next', () => {
    const tab = { x: 360, width: 110 }
    expect(getRevealOffset({ ...base, offset: 0, tab })).toBe(360 + 110 + TAB_STRIP_PEEK - 343)
  })

  it('scrolls back to a tab past the left edge, with a peek of the previous', () => {
    const tab = { x: 96, width: 104 }
    expect(getRevealOffset({ ...base, offset: 240, tab })).toBe(96 - TAB_STRIP_PEEK)
  })

  it('never scrolls past either end', () => {
    expect(getRevealOffset({ ...base, offset: 100, tab: { x: 0, width: 60 } })).toBe(0)
    expect(getRevealOffset({ ...base, offset: 0, tab: { x: 520, width: 100 } })).toBe(620 - 343)
  })

  it('shows the start of a tab wider than the window', () => {
    expect(getRevealOffset({ viewport: 200, content: 900, offset: 0, tab: { x: 300, width: 320 } })).toBe(
      300 + 320 - 200
    )
  })

  it('does nothing before the strip has been measured', () => {
    expect(getRevealOffset({ viewport: 0, content: 0, offset: 0, tab: { x: 0, width: 80 } })).toBeNull()
  })
})

describe('the edge fade', () => {
  it('marks only the edges with tabs past them', () => {
    expect(getOverflowEdges(343, 0, 620)).toEqual({ start: false, end: true })
    expect(getOverflowEdges(343, 120, 620)).toEqual({ start: true, end: true })
    expect(getOverflowEdges(343, 277, 620)).toEqual({ start: true, end: false })
    expect(getOverflowEdges(343, 0, 300)).toEqual({ start: false, end: false })
  })

  it('fades nothing when everything fits', () => {
    expect(getEdgeFadeMask({ start: false, end: false })).toBeUndefined()
  })

  it('fades the trailing edge only at the start of the list', () => {
    const mask = getEdgeFadeMask({ start: false, end: true }) as string
    expect(mask).toContain('#000 0')
    expect(mask).toContain('transparent 100%')
  })
})

describe('vertical tabs', () => {
  function Vertical() {
    viewport.width = 1280
    return (
      <Tabs orientation="vertical" defaultValue="profile">
        <Tabs.Item value="profile">
          <Tabs.Trigger>Profile</Tabs.Trigger>
          <Tabs.Content>
            <Text>Profile panel</Text>
          </Tabs.Content>
        </Tabs.Item>
        <Tabs.Item value="team">
          <Tabs.Trigger>Team</Tabs.Trigger>
          <Tabs.Content>
            <Text>Team panel</Text>
          </Tabs.Content>
        </Tabs.Item>
      </Tabs>
    )
  }

  it('the tab list owns the tabs and nothing else', () => {
    render(<Vertical />)
    expect(list().getAttribute('aria-orientation')).toBe('vertical')
    expect(within(list()).getAllByRole('tab')).toHaveLength(2)
    expect(within(list()).queryByRole('tabpanel')).toBeNull()
  })

  it('the panel sits beside the list and is tied to its tab', () => {
    render(<Vertical />)
    const panel = screen.getByRole('tabpanel')
    expect(panel.textContent).toBe('Profile panel')
    const tab = screen.getByRole('tab', { name: 'Profile' })
    expect(tab.getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.getAttribute('aria-labelledby')).toBe(tab.id)
    expect(list().parentElement?.style.flexDirection).toBe('row')
  })

  it('the list draws the rail the selected indicator sits on', () => {
    render(<Vertical />)
    expect(list().style.borderRightWidth).toBe('1px')
    const selected = screen.getByRole('tab', { name: 'Profile' })
    expect(selected.style.borderRightWidth).toBe('2px')
    expect(selected.style.marginRight).toBe('-1px')
  })
})
