/**
 * Every Sheet and Popover has an accessible name (Scaffald/SaaS#1579, #1612).
 *
 * Three guards, because the console warning alone let eight call sites ship
 * unnamed:
 *   1. the unnamed case can be made to fail (`setUnnamedDialogHandler`);
 *   2. the library's own filter popover is named;
 *   3. no Sheet or Popover in the library's source is written without a name.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Pressable, Text } from 'react-native'
import { ListToolbar } from '../../components/ListToolbar'
import { Popover, PopoverHeader } from '../../components/Popover'
import { Sheet, SheetHeader } from '../../components/Sheet'
import { setUnnamedDialogHandler } from '../useDialogName'

vi.mock('../../animation/useReducedMotion', () => ({ useReducedMotion: () => false }))

const handler = vi.fn()
const surface = () => screen.getAllByRole('dialog').at(-1) as HTMLElement
/** The check runs from a timer, after a header has had the chance to register. */
const settle = () => act(() => vi.runAllTimers())

beforeEach(() => {
  vi.useFakeTimers()
  handler.mockClear()
  setUnnamedDialogHandler(handler)
})

afterEach(() => {
  setUnnamedDialogHandler(null)
  vi.useRealTimers()
})

function PopoverExample(props: { accessibilityLabel?: string; content: React.ReactNode }) {
  return (
    <Popover defaultOpen {...props}>
      <Pressable accessibilityRole="button">
        <Text>Options</Text>
      </Pressable>
    </Popover>
  )
}

describe('unnamed dialog handler', () => {
  it('reports a Popover that has neither a label nor a titled header', () => {
    render(<PopoverExample content={<Text>Details</Text>} />)
    settle()
    expect(handler).toHaveBeenCalledWith('Popover')
  })

  it('reports a Sheet that has neither a label nor a titled header', () => {
    render(
      <Sheet visible animationDuration={0}>
        <Text>Details</Text>
      </Sheet>
    )
    settle()
    expect(handler).toHaveBeenCalledWith('Sheet')
  })

  it('reports every unnamed dialog, not only the first of its kind', () => {
    const first = render(<PopoverExample content={<Text>One</Text>} />)
    settle()
    first.unmount()
    render(<PopoverExample content={<Text>Two</Text>} />)
    settle()
    expect(handler).toHaveBeenCalledTimes(2)
  })

  it('is silent for a labelled Popover and names the dialog', () => {
    render(<PopoverExample accessibilityLabel="Row options" content={<Text>Details</Text>} />)
    settle()
    expect(handler).not.toHaveBeenCalled()
    expect(surface().getAttribute('aria-label')).toBe('Row options')
  })

  it('is silent for a Popover and a Sheet named by their header title', () => {
    render(<PopoverExample content={<PopoverHeader title="Row options" />} />)
    render(
      <Sheet visible animationDuration={0}>
        <SheetHeader title="Filters" />
      </Sheet>
    )
    settle()
    expect(handler).not.toHaveBeenCalled()
  })
})

describe('ListToolbar filter popover', () => {
  it('opens a dialog named "Filters and sort"', () => {
    render(<ListToolbar showSearch={false} filterContent={<Text>Trade</Text>} />)
    fireEvent.click(screen.getByRole('button', { name: 'Filters and sort' }))
    settle()
    expect(surface().getAttribute('aria-label')).toBe('Filters and sort')
    expect(handler).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------
// Source check
// ---------------------------------------------------------------------------

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === '__tests__' || name === 'stories' || name === 'playground') continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) sourceFiles(path, out)
    else if (/\.tsx$/.test(name) && !/\.(test|stories)\.tsx$/.test(name)) out.push(path)
  }
  return out
}

/** A name: a label on the overlay, or a header that renders a title inside it. */
const NAMED = /\baccessibilityLabel=|<(?:Sheet|Popover)Header\b[^>]*\btitle=/

/** `<Sheet …>…</Sheet>` and `<Popover …>…</Popover>` elements with no name in them. */
function unnamedDialogs(source: string): string[] {
  const found: string[] = []
  // Comments first: the doc blocks carry `<Sheet …>` examples.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  for (const match of code.matchAll(/<(Sheet|Popover)(?=[\s>])/g)) {
    const start = match.index ?? 0
    const close = code.indexOf(`</${match[1]}>`, start)
    const element = code.slice(start, close < 0 ? start + 400 : close)
    if (!NAMED.test(element)) found.push(element.split('\n')[0].trim())
  }
  return found
}

describe('source check', () => {
  it('finds an unnamed Sheet and Popover, and passes named ones', () => {
    expect(unnamedDialogs('<Sheet visible>\n<SheetContent />\n</Sheet>')).toHaveLength(1)
    expect(unnamedDialogs('<Popover content={<A />}>\n<B />\n</Popover>')).toHaveLength(1)
    expect(unnamedDialogs('<Sheet visible>\n<SheetHeader title={title} />\n</Sheet>')).toEqual([])
    expect(
      unnamedDialogs('<Popover\n accessibilityLabel="Filters"\n content={<A />}>\n</Popover>')
    ).toEqual([])
  })

  it('no Sheet or Popover in the library is written without a name', () => {
    const offenders = sourceFiles(SRC).flatMap((file) =>
      unnamedDialogs(readFileSync(file, 'utf8')).map((tag) => `${relative(SRC, file)}: ${tag}`)
    )
    expect(offenders).toEqual([])
  })
})
