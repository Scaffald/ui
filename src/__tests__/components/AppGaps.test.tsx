/**
 * What adopting the kit in a web app turned up: keys that did nothing,
 * descriptions nobody heard, a drop zone nothing could be dropped on.
 */
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Chip } from '../../components/Chip'
import { FileUploadDropZone } from '../../components/FileUpload/FileUploadDropZone.web'
import { Input } from '../../components/Input'
import { Modal, ModalHeader } from '../../components/Modal'
import { Radio } from '../../components/Radio'
import { SegmentedControl } from '../../components/SegmentedControl'
import { SelectionCard } from '../../components/SelectionCard'
import { EmptyState, ErrorState, LoadingState } from '../../components/States'
import { StatusIndicator } from '../../components/StatusIndicator'
import { Tabs } from '../../components/Tabs'
import { Toggle } from '../../components/Toggle'
import { setUnnamedDialogHandler } from '../../accessibility/useDialogName'

/** Press and release Space; returns whether the page was kept from scrolling. */
function space(el: Element): boolean {
  const down = createEvent.keyDown(el, { key: ' ' })
  fireEvent(el, down)
  fireEvent.keyUp(el, { key: ' ' })
  return down.defaultPrevented
}

describe('the space bar', () => {
  const change = vi.fn()
  beforeEach(() => change.mockReset())

  it.each([
    ['switch', <Toggle key="t" label="On" onChange={change} />],
    ['checkbox', <Checkbox key="c" label="On" onChange={change} />],
    ['radio', <Radio key="r" label="On" onChange={change} />],
    ['checkbox', <SelectionCard key="s" title="On" onChange={change} />],
  ])('presses a %s once and does not scroll the page', (role, element) => {
    render(element)
    expect(space(screen.getByRole(role))).toBe(true)
    expect(change).toHaveBeenCalledTimes(1)
    expect(change).toHaveBeenCalledWith(true)
  })

  it('leaves a disabled control alone', () => {
    render(<Toggle label="On" disabled onChange={change} />)
    space(screen.getByRole('switch'))
    expect(change).not.toHaveBeenCalled()
  })

  it('does not toggle again and again while it is held', () => {
    render(<Toggle label="On" checked={false} onChange={change} />)
    const el = screen.getByRole('switch')
    fireEvent.keyDown(el, { key: ' ' })
    fireEvent.keyDown(el, { key: ' ', repeat: true })
    expect(change).toHaveBeenCalledTimes(1)
  })

  it('chooses a segment', () => {
    render(<SegmentedControl segments={['Day', 'Week']} selectedIndex={0} onSelectionChange={change} />)
    expect(space(screen.getByRole('tab', { name: 'Week' }))).toBe(true)
    expect(change).toHaveBeenCalledWith(1)
  })

  it('selects a tab', () => {
    render(
      <Tabs defaultValue="a" onValueChange={change}>
        <Tabs.Item value="a">
          <Tabs.Trigger>A</Tabs.Trigger>
          <Tabs.Content>1</Tabs.Content>
        </Tabs.Item>
        <Tabs.Item value="b">
          <Tabs.Trigger>B</Tabs.Trigger>
          <Tabs.Content>2</Tabs.Content>
        </Tabs.Item>
      </Tabs>
    )
    expect(space(screen.getByRole('tab', { name: 'B' }))).toBe(true)
    expect(change).toHaveBeenCalledTimes(1)
    expect(change).toHaveBeenCalledWith('b')
  })
})

describe('descriptions', () => {
  it.each([
    ['switch', <Toggle key="t" label="On" helperText="Why" />],
    ['checkbox', <Checkbox key="c" label="On" error errorMessage="Why" />],
    ['radio', <Radio key="r" label="On" helperText="Why" />],
  ])('ties the line under a %s to it', (role, element) => {
    render(element)
    const id = screen.getByRole(role).getAttribute('aria-describedby')
    expect(id && document.getElementById(id)?.textContent).toBe('Why')
  })

  it("keeps the caller's description of a field beside the field's own", () => {
    render(<Input label="Name" helperText="Why" {...({ 'aria-describedby': 'mine' } as object)} />)
    const ids = screen.getByRole('textbox').getAttribute('aria-describedby')?.split(' ') ?? []
    expect(ids).toContain('mine')
    expect(ids.some((id) => document.getElementById(id)?.textContent === 'Why')).toBe(true)
  })

  it('lets a field be narrower than a browser would make it', () => {
    render(<Input label="Name" />)
    expect(getComputedStyle(screen.getByRole('textbox')).minWidth).toBe('0px')
  })
})

describe('SegmentedControl', () => {
  it('is a named group of radios when it sets a value', () => {
    render(
      <SegmentedControl role="radiogroup" accessibilityLabel="Range" segments={['Day', 'Week']} selectedIndex={1} onSelectionChange={() => {}} />
    )
    expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Week' }).getAttribute('aria-checked')).toBe('true')
    expect(screen.getByRole('radio', { name: 'Day' }).getAttribute('aria-checked')).toBe('false')
  })
})

describe('FileUploadDropZone', () => {
  const file = new File(['x'], 'x.txt')
  const drop = { dataTransfer: { files: [file], items: [{}] } }

  it('takes a dropped file, and only once', () => {
    const onFiles = vi.fn()
    render(<FileUploadDropZone onFilesSelected={onFiles} />)
    fireEvent.drop(screen.getByRole('button'), drop)
    expect(onFiles).toHaveBeenCalledTimes(1)
    expect(onFiles).toHaveBeenCalledWith([file])
  })

  it('takes one of several dropped files when it wants one', () => {
    const onFiles = vi.fn()
    render(<FileUploadDropZone onFilesSelected={onFiles} multiple={false} />)
    fireEvent.drop(screen.getByRole('button'), { dataTransfer: { files: [file, file], items: [{}] } })
    expect(onFiles.mock.calls[0][0]).toHaveLength(1)
  })

  it('uses the newest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(<FileUploadDropZone onFilesSelected={first} />)
    rerender(<FileUploadDropZone onFilesSelected={second} />)
    fireEvent.drop(screen.getByRole('button'), drop)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('is busy, and takes nothing, while files upload', () => {
    const onFiles = vi.fn()
    render(<FileUploadDropZone onFilesSelected={onFiles} loading />)
    const zone = screen.getByRole('button')
    expect(zone.getAttribute('aria-busy')).toBe('true')
    expect(zone.textContent).toContain('Uploading')
    fireEvent.drop(zone, drop)
    expect(onFiles).not.toHaveBeenCalled()
  })
})

describe('Chip', () => {
  it('that is only a tag does not mark its close button unavailable', () => {
    const onClose = vi.fn()
    const { container } = render(<Chip closeIcon onClose={onClose} closeLabel="Remove the tag lake">lake</Chip>)
    expect(container.querySelector('[aria-disabled]')).toBeNull()
    const close = screen.getByRole('button', { name: 'Remove the tag lake' })
    fireEvent.click(close)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(Number.parseFloat(getComputedStyle(close).width)).toBeGreaterThanOrEqual(24)
  })
})

describe('busy', () => {
  it('has no unnamed spinner inside a button', () => {
    render(<Button loading>Save</Button>)
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-busy')).toBe('true')
  })

  it('is one progress bar in a loading state', () => {
    render(<LoadingState message="Loading events" />)
    expect(screen.getAllByRole('progressbar')).toHaveLength(1)
  })
})

describe('state titles', () => {
  it('take the heading level they are given', () => {
    render(
      <>
        <EmptyState title="Nothing" headingLevel={2} />
        <ErrorState title="Broken" headingLevel="none" />
      </>
    )
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Nothing')
    expect(screen.getAllByRole('heading')).toHaveLength(1)
  })

  it('can be as tall as their words', () => {
    render(<ErrorState title="Broken" fill={false} />)
    expect(getComputedStyle(screen.getByRole('alert')).flexGrow).not.toBe('1')
  })
})

it('a status carries no name on an element that has no role', () => {
  const { container } = render(<StatusIndicator label="Draft" />)
  expect(container.querySelector('[aria-label]')).toBeNull()
  expect(container.textContent).toBe('Draft')
})

describe('Modal', () => {
  it('without a header takes its name from the caller', () => {
    render(<Modal visible accessibilityLabel="Confirm">x</Modal>)
    expect(screen.getByRole('dialog', { name: 'Confirm' })).toBeTruthy()
  })

  it('with a header is named by its title', async () => {
    render(<Modal visible><ModalHeader title="Delete it?" /></Modal>)
    expect(await screen.findByRole('dialog', { name: 'Delete it?' })).toBeTruthy()
  })

  it('that has no name is reported', async () => {
    vi.useFakeTimers()
    const unnamed = vi.fn()
    setUnnamedDialogHandler(unnamed)
    render(<Modal visible>x</Modal>)
    act(() => { vi.advanceTimersByTime(1000) })
    expect(unnamed).toHaveBeenCalledWith('Modal')
    setUnnamedDialogHandler(null)
    vi.useRealTimers()
  })

  it('stays open when a touch ends on it', () => {
    const onClose = vi.fn()
    render(<Modal visible accessibilityLabel="Confirm" onClose={onClose}>x</Modal>)
    const overlay = screen.getByRole('dialog').parentElement as Element
    const touch = { identifier: 0, target: overlay, pageX: 0, pageY: 0, force: 0 }
    fireEvent.touchEnd(overlay, { touches: [], changedTouches: [touch] })
    expect(onClose).not.toHaveBeenCalled()
  })
})

it('a button label wraps when asked', () => {
  render(<Button numberOfLines={0}>A long label</Button>)
  const el = screen.getByRole('button')
  expect(getComputedStyle(el).height).toBe('auto')
})

it.each([
  ['switch', <Toggle key="t" label="Long" />],
  ['checkbox', <Checkbox key="c" label="Long" />],
  ['radio', <Radio key="r" label="Long" />],
])('a %s gives way in a narrow column, so its label wraps', (role, element) => {
  render(element)
  expect(getComputedStyle(screen.getByRole(role)).flexShrink).toBe('1')
})
