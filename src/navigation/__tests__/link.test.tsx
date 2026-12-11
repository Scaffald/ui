/**
 * A control with `href` is a real link: an anchor on the web, through the
 * app's router when it has handed one over, and never when disabled.
 */

import { cloneElement } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Breadcrumb } from '../../components/Breadcrumb'
import { Button } from '../../components/Button'
import { TextLink } from '../../components/TextLink'
import { LinkProvider, type LinkComponentProps } from '../link'

/** What an app's router link does with `asChild`: href and a press handler onto the child. */
const navigate = vi.fn()
const rendered = vi.fn()
function RouterLink({ href, target, children }: LinkComponentProps) {
  rendered(href)
  const child = children.props as { style?: unknown }
  return cloneElement(children, {
    href,
    hrefAttrs: target ? { target } : undefined,
    // Slot-style merging, as expo-router's Link does: style becomes an array.
    style: [undefined, child.style],
    onPress: () => navigate(href),
  } as Record<string, unknown>)
}

describe('Button with href', () => {
  it('is an anchor with the address, and reads as a link', () => {
    render(<Button href="/events">See events</Button>)
    const link = screen.getByRole('link', { name: 'See events' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/events')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('stays a button without one', () => {
    render(<Button onPress={() => {}}>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' }).tagName).not.toBe('A')
  })

  it('opens a new tab safely', () => {
    render(
      <Button href="https://example.org" target="_blank">
        Example
      </Button>
    )
    const link = screen.getByRole('link', { name: 'Example' })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('is not a link while disabled or loading: it has nowhere to go', () => {
    const { rerender } = render(
      <Button href="/events" disabled>
        See events
      </Button>
    )
    expect(screen.queryByRole('link')).toBeNull()
    expect(document.querySelector('a')).toBeNull()
    rerender(
      <Button href="/events" loading>
        See events
      </Button>
    )
    expect(document.querySelector('a')).toBeNull()
  })

  it('still calls onPress', () => {
    const onPress = vi.fn()
    render(
      <Button href="/events" onPress={onPress}>
        See events
      </Button>
    )
    fireEvent.click(screen.getByRole('link', { name: 'See events' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('LinkProvider', () => {
  it('hands the kit pressable to the app router link', () => {
    navigate.mockClear()
    rendered.mockClear()
    render(
      <LinkProvider component={RouterLink}>
        <Button href="/events">See events</Button>
      </LinkProvider>
    )
    const link = screen.getByRole('link', { name: 'See events' })
    expect(rendered).toHaveBeenCalledWith('/events')
    expect(link.getAttribute('href')).toBe('/events')
    fireEvent.click(link)
    expect(navigate).toHaveBeenCalledWith('/events')
  })

  it('keeps the control\'s look and its own handler under a router that merges props', () => {
    navigate.mockClear()
    const onPress = vi.fn()
    const { container } = render(
      <>
        <Button onPress={() => {}}>Plain</Button>
        <LinkProvider component={RouterLink}>
          <Button href="/events" onPress={onPress}>
            Linked
          </Button>
        </LinkProvider>
      </>
    )
    const plain = screen.getByRole('button', { name: 'Plain' })
    const linked = screen.getByRole('link', { name: 'Linked' })
    // Same classes and inline style as the same button without a link.
    expect(linked.className).toBe(plain.className)
    expect(linked.getAttribute('style')).toBe(plain.getAttribute('style'))
    fireEvent.click(linked)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith('/events')
    expect(container).toBeTruthy()
  })

  it('is not used for a control with no href', () => {
    rendered.mockClear()
    render(
      <LinkProvider component={RouterLink}>
        <Button onPress={() => {}}>Save</Button>
      </LinkProvider>
    )
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy()
    expect(rendered).not.toHaveBeenCalled()
  })
})

describe('TextLink and Breadcrumb', () => {
  it('TextLink with href is an anchor', () => {
    render(<TextLink href="/news">All news</TextLink>)
    const link = screen.getByRole('link', { name: 'All news' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/news')
  })

  it('a crumb with href is an anchor; the current page is not', () => {
    render(
      <Breadcrumb
        items={[{ label: 'Home', href: '/' }, { label: 'Government', href: '/government' }, { label: 'Minutes' }]}
        currentIndex={2}
      />
    )
    expect(screen.getByRole('link', { name: 'Government' }).getAttribute('href')).toBe('/government')
    expect(screen.getAllByRole('link')).toHaveLength(2)
  })
})
