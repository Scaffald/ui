/**
 * Touch slop reaches a phone browser, not only native (Scaffald/SaaS#1540).
 *
 * `hitSlop={8}` does nothing under react-native-web. Scaffald/ui#80 and #92
 * moved the named controls to `hitTargetProps`; this pins the rest, and keeps
 * a bare `hitSlop` from coming back.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from '../../components/Alert'
import { PageControl } from '../../components/PageControl'
import { ScreenHeader } from '../../components/ScreenHeader'
import { TextLink } from '../../components/TextLink'

const src = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path)
    return /\.tsx$/.test(name) && !/\.(test|stories)\.tsx$/.test(name) ? [path] : []
  })
}

const slop = (el: HTMLElement) => ({
  y: Number(el.getAttribute('data-hit-y') ?? 0),
  x: Number(el.getAttribute('data-hit-x') ?? 0),
})

describe('no bare hitSlop in the kit', () => {
  it('every component spreads hitTargetProps or hitSlopProps instead', () => {
    // The Done bar above the iOS keyboard never renders on the web.
    const nativeOnly = new Set(['components/Input/KeyboardDoneAccessory.tsx'])
    const offenders = sourceFiles(join(src, 'components'))
      .filter((file) => !nativeOnly.has(relative(src, file)))
      .filter((file) => /\bhitSlop=/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(src, file))
    expect(offenders).toEqual([])
  })
})

describe('small controls carry their slop to the DOM', () => {
  it('ScreenHeader: the back link and the collapse caret', () => {
    render(
      <ScreenHeader
        title="Applicants"
        tip="Everyone who applied."
        back={{ label: 'Jobs', onPress: () => {} }}
        onToggleCollapsed={() => {}}
      />
    )
    expect(slop(screen.getByRole('link', { name: 'Back to Jobs' }))).toEqual({ y: 8, x: 8 })
    expect(slop(screen.getByRole('button', { name: 'Hide description' }))).toEqual({ y: 8, x: 8 })
  })

  it('TextLink', () => {
    render(<TextLink onPress={() => {}}>Use a one-time code</TextLink>)
    expect(slop(screen.getByRole('link', { name: 'Use a one-time code' }))).toEqual({ y: 6, x: 6 })
  })

  it('Alert: the 24px dismiss cross is padded to 44', () => {
    render(<Alert title="Saved" dismissible />)
    expect(slop(screen.getByRole('button', { name: 'Dismiss' }))).toEqual({ y: 10, x: 10 })
  })

  it('PageControl dots', () => {
    render(<PageControl totalPages={3} currentPage={0} onPageChange={() => {}} />)
    expect(slop(screen.getByRole('button', { name: 'Page 2 of 3' }))).toEqual({ y: 8, x: 8 })
  })
})
