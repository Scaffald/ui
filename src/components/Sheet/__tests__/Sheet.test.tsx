/**
 * Sheet: live window height, the bottom safe area, a pan handler that reads
 * current props (Scaffald/SaaS#1549), and reduced motion (Scaffald/SaaS#1547).
 */

import type { ReactNode } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Animated, PanResponder, Text } from 'react-native'
import type { PanResponderCallbacks, PanResponderGestureState } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Sheet, SheetContent, SheetFooter } from '../Sheet'
import { spacing } from '../../../tokens/spacing'

const reducedMotion = vi.hoisted(() => ({ value: false }))
vi.mock('../../../animation/useReducedMotion', () => ({
  useReducedMotion: () => reducedMotion.value,
}))

const HOME_INDICATOR = 34

function WithInsets({ bottom, children }: { bottom: number; children: ReactNode }) {
  return (
    <SafeAreaInsetsContext.Provider value={{ top: 0, left: 0, right: 0, bottom }}>
      {children}
    </SafeAreaInsetsContext.Provider>
  )
}

function resizeWindow(height: number) {
  act(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: height })
    window.dispatchEvent(new Event('resize'))
  })
}

/** The sheet surface. react-native-web's Modal is a dialog too, and wraps it. */
const getSheet = () => screen.getAllByRole('dialog').at(-1) as HTMLElement

const px = (el: HTMLElement, prop: 'height' | 'paddingBottom') =>
  Number.parseFloat(window.getComputedStyle(el)[prop])

const originalHeight = window.innerHeight

beforeEach(() => {
  reducedMotion.value = false
})

afterEach(() => {
  resizeWindow(originalHeight)
  vi.restoreAllMocks()
})

describe('Sheet height', () => {
  it('follows the window when it changes size', () => {
    render(
      <Sheet visible height="half">
        <Text>Body</Text>
      </Sheet>
    )
    const dialog = getSheet()
    resizeWindow(800)
    expect(px(dialog, 'height')).toBe(400)

    // A module-level Dimensions.get('window') would still say 400 here.
    resizeWindow(1000)
    expect(px(dialog, 'height')).toBe(500)
  })
})

describe('Sheet bottom safe area', () => {
  it('pads the footer by the inset, and the content only by its own padding', () => {
    render(
      <WithInsets bottom={HOME_INDICATOR}>
        <Sheet visible>
          <SheetContent testID="content" scrollable={false}>
            <Text>Body</Text>
          </SheetContent>
          <SheetFooter testID="footer">
            <Text>Done</Text>
          </SheetFooter>
        </Sheet>
      </WithInsets>
    )
    expect(px(screen.getByTestId('footer'), 'paddingBottom')).toBe(spacing[12] + HOME_INDICATOR)
    // The footer already clears the home indicator; the inset is not paid twice.
    expect(px(screen.getByTestId('content'), 'paddingBottom')).toBe(spacing[16])
  })

  it('pads the content by the inset when there is no footer', () => {
    render(
      <WithInsets bottom={HOME_INDICATOR}>
        <Sheet visible>
          <SheetContent testID="content" scrollable={false}>
            <Text>Last option</Text>
          </SheetContent>
        </Sheet>
      </WithInsets>
    )
    expect(px(screen.getByTestId('content'), 'paddingBottom')).toBe(spacing[16] + HOME_INDICATOR)
  })

  it('pads the sheet itself when its children are neither part', () => {
    render(
      <WithInsets bottom={HOME_INDICATOR}>
        <Sheet visible height="auto">
          <Text>Sign out</Text>
        </Sheet>
      </WithInsets>
    )
    expect(px(getSheet(), 'paddingBottom')).toBe(HOME_INDICATOR)
  })

  it('leaves the sheet unpadded once a part pays the inset', () => {
    render(
      <WithInsets bottom={HOME_INDICATOR}>
        <Sheet visible>
          <SheetContent scrollable={false}>
            <Text>Last option</Text>
          </SheetContent>
        </Sheet>
      </WithInsets>
    )
    expect(px(getSheet(), 'paddingBottom')).toBe(0)
  })

  it('renders without a SafeAreaProvider, with no inset', () => {
    render(
      <Sheet visible>
        <SheetFooter testID="footer">
          <Text>Done</Text>
        </SheetFooter>
      </Sheet>
    )
    expect(px(screen.getByTestId('footer'), 'paddingBottom')).toBe(spacing[12])
  })
})

describe('Sheet drag-to-dismiss', () => {
  it('reads the current props, not the ones it mounted with', async () => {
    const create = vi.spyOn(PanResponder, 'create')
    const staleClose = vi.fn()
    const currentClose = vi.fn()

    const { rerender } = render(
      <Sheet visible enableDragToDismiss={false} onClose={staleClose} animationDuration={0}>
        <Text>Body</Text>
      </Sheet>
    )
    const handlers = create.mock.calls[0][0] as Required<PanResponderCallbacks>
    const noEvent = {} as Parameters<typeof handlers.onPanResponderRelease>[0]
    const drag = (dy: number) => ({ dy }) as PanResponderGestureState

    expect(handlers.onStartShouldSetPanResponder(noEvent, drag(0))).toBe(false)
    expect(handlers.onMoveShouldSetPanResponder(noEvent, drag(50))).toBe(false)

    rerender(
      <Sheet visible enableDragToDismiss onClose={currentClose} animationDuration={0}>
        <Text>Body</Text>
      </Sheet>
    )
    expect(handlers.onStartShouldSetPanResponder(noEvent, drag(0))).toBe(true)
    expect(handlers.onMoveShouldSetPanResponder(noEvent, drag(50))).toBe(true)

    // Past a quarter of the sheet: dismiss, through the handler passed last.
    act(() => handlers.onPanResponderRelease(noEvent, drag(5000)))
    await waitFor(() => expect(currentClose).toHaveBeenCalledTimes(1))
    expect(staleClose).not.toHaveBeenCalled()
  })

  it('measures the drag against the current sheet height', async () => {
    const create = vi.spyOn(PanResponder, 'create')
    const onClose = vi.fn()
    render(
      <Sheet visible height="half" onClose={onClose} animationDuration={0}>
        <Text>Body</Text>
      </Sheet>
    )
    const handlers = create.mock.calls[0][0] as Required<PanResponderCallbacks>
    const noEvent = {} as Parameters<typeof handlers.onPanResponderRelease>[0]

    // The window grows after mount and the sheet is now 1000px tall: a 240px
    // drag is short of a quarter of it, though it was well past a quarter of
    // the height the sheet mounted with.
    resizeWindow(2000)
    expect(px(getSheet(), 'height')).toBe(1000)
    act(() => handlers.onPanResponderRelease(noEvent, { dy: 240 } as PanResponderGestureState))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(onClose).not.toHaveBeenCalled()

    act(() => handlers.onPanResponderRelease(noEvent, { dy: 260 } as PanResponderGestureState))
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })
})

describe('Sheet reduced motion', () => {
  it('slides in by default', () => {
    const parallel = vi.spyOn(Animated, 'parallel')
    render(
      <Sheet visible>
        <Text>Body</Text>
      </Sheet>
    )
    expect(parallel).toHaveBeenCalledTimes(1)
  })

  it('fades in place instead of sliding', () => {
    reducedMotion.value = true
    const parallel = vi.spyOn(Animated, 'parallel')
    const spring = vi.spyOn(Animated, 'spring')
    const timing = vi.spyOn(Animated, 'timing')
    const create = vi.spyOn(PanResponder, 'create')

    render(
      <Sheet visible>
        <Text>Body</Text>
      </Sheet>
    )

    // No slide: only short opacity fades run, and the sheet is already in place.
    expect(parallel).not.toHaveBeenCalled()
    expect(timing).toHaveBeenCalled()
    for (const [, config] of timing.mock.calls) {
      expect(config.toValue).toBe(1)
      expect(config.duration).toBeLessThanOrEqual(150)
    }
    expect(getSheet().style.transform).toBe('translateY(0px)')

    // A drag that is let go snaps back without the spring.
    const handlers = create.mock.calls[0][0] as Required<PanResponderCallbacks>
    const noEvent = {} as Parameters<typeof handlers.onPanResponderRelease>[0]
    act(() => handlers.onPanResponderRelease(noEvent, { dy: 5 } as PanResponderGestureState))
    expect(spring).not.toHaveBeenCalled()
  })
})

describe('SheetContent in an auto-height sheet', () => {
  it('takes its own height instead of flex: 1, which collapses on native', async () => {
    const { getSheetContentStyles } = await import('../Sheet.styles')
    const fixed = getSheetContentStyles('light', 0, false)
    const auto = getSheetContentStyles('light', 0, true)
    expect(fixed.contentScroll.flex).toBe(1)
    expect(auto.contentScroll.flex).toBeUndefined()
    expect(auto.contentScroll).toMatchObject({ flexGrow: 0, flexShrink: 1, flexBasis: 'auto' })
    expect(auto.content).toMatchObject({ flexGrow: 0, flexShrink: 1, flexBasis: 'auto' })
  })
})
