/**
 * Touch targets on every platform (Scaffald/SaaS#1540).
 *
 * `hitSlop` never reached the web, so a 36px button was a 36px target under a
 * phone browser. `hitTargetProps` gives native its slop and the web a data
 * attribute that a touch-only stylesheet turns into the same margin.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Text } from 'react-native'
import { Button } from '../../components/Button'
import { Chip } from '../../components/Chip'
import { Toggle } from '../../components/Toggle'
import { SegmentedControl } from '../../components/SegmentedControl'
import {
  getSegmentedControlStyles,
  SEGMENT_HEIGHT,
} from '../../components/SegmentedControl/SegmentedControl.styles'
import { getPhoneInputText } from '../../components/Input/usePhoneInputText'
import { Input } from '../../components/Input'
import { isTouchSizing } from '../../hooks/useTouchSizing'
import { getHitTargetCss, hitSlopProps, hitTargetProps, MIN_HIT_TARGET } from '../hitTarget'

const viewport = vi.hoisted(() => ({ width: 1280 }))
vi.mock('../../hooks/useResponsive', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../hooks/useResponsive')>()
  return {
    ...actual,
    useResponsive: () => ({ ...actual.useResponsive(), width: viewport.width }),
  }
})

describe('hitTargetProps', () => {
  it('is hitSlop on native', () => {
    expect(hitTargetProps(36, undefined, 'ios')).toEqual({
      hitSlop: { top: 4, bottom: 4, left: 0, right: 0 },
    })
    expect(hitTargetProps(24, 24, 'android')).toEqual({
      hitSlop: { top: 10, bottom: 10, left: 10, right: 10 },
    })
  })

  it('is a data attribute on the web, one per axis that falls short', () => {
    expect(hitTargetProps(36, undefined, 'web')).toEqual({ dataSet: { hitY: 4 } })
    expect(hitTargetProps(24, 24, 'web')).toEqual({ dataSet: { hitY: 10, hitX: 10 } })
    expect(hitTargetProps(52, 30, 'web')).toEqual({ dataSet: { hitX: 7 } })
  })

  it('is nothing for a control that already meets the target', () => {
    for (const os of ['ios', 'android', 'web'] as const) {
      expect(hitTargetProps(MIN_HIT_TARGET, MIN_HIT_TARGET, os)).toEqual({})
      expect(hitTargetProps(undefined, undefined, os)).toEqual({})
    }
  })

  it('hitSlopProps carries a fixed margin to both platforms', () => {
    expect(hitSlopProps(8, 'ios')).toEqual({ hitSlop: { top: 8, bottom: 8, left: 8, right: 8 } })
    expect(hitSlopProps(8, 'web')).toEqual({ dataSet: { hitY: 8, hitX: 8 } })
    expect(hitSlopProps(0, 'web')).toEqual({})
  })
})

describe('the touch stylesheet', () => {
  const css = getHitTargetCss()

  it('applies to touch pointers only, so a mouse keeps the drawn size', () => {
    expect(css.startsWith('@media (pointer: coarse){')).toBe(true)
  })

  it('has a rule for every slop a control can ask for', () => {
    for (let n = 1; n <= MIN_HIT_TARGET / 2; n++) {
      expect(css).toContain(`[data-hit-y="${n}"]::after{top:-${n}px;bottom:-${n}px}`)
      expect(css).toContain(`[data-hit-x="${n}"]::after{left:-${n}px;right:-${n}px}`)
    }
  })

  it('sits behind the control’s children, so a nested button keeps its own touches', () => {
    expect(css).toContain('z-index:-1')
  })

  it('is in the document once a control has asked for slop', () => {
    render(<Button size="sm">Save</Button>)
    expect(document.getElementById('scaffald-hit-target')?.textContent).toBe(css)
  })
})

describe('controls under 44px carry their slop to the DOM', () => {
  it('Button sm (36px) asks for 4px above and below', () => {
    render(<Button size="sm">Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('data-hit-y')).toBe('4')
  })

  it('Button md (44px) asks for none', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('data-hit-y')).toBe(false)
  })

  it('an icon-only sm Button is padded on both axes', () => {
    render(
      <Button size="sm" iconOnly accessibilityLabel="Edit">
        <Text>e</Text>
      </Button>
    )
    const button = screen.getByRole('button', { name: 'Edit' })
    expect(button.getAttribute('data-hit-y')).toBe('4')
    expect(button.getAttribute('data-hit-x')).toBe('4')
  })

  it('Toggle is padded up from its track height', () => {
    render(<Toggle checked={false} onChange={() => {}} accessibilityLabel="Email me" />)
    const slop = Number(screen.getByRole('switch').getAttribute('data-hit-y'))
    expect(slop).toBeGreaterThanOrEqual(10)
  })

  it('a removable Chip’s cross is a 44px target round a small glyph', () => {
    render(
      <Chip closeIcon onClose={() => {}}>
        Carpentry
      </Chip>
    )
    const remove = screen.getByRole('button', { name: 'Remove Carpentry' })
    const y = Number(remove.getAttribute('data-hit-y'))
    const x = Number(remove.getAttribute('data-hit-x'))
    expect(y).toBeGreaterThan(0)
    expect(x).toBe(y)
  })
})

describe('touch sizing', () => {
  it('is on for native, and for the web below 800px', () => {
    expect(isTouchSizing(1280, 'ios')).toBe(true)
    expect(isTouchSizing(1280, 'android')).toBe(true)
    expect(isTouchSizing(375, 'web')).toBe(true)
    expect(isTouchSizing(799, 'web')).toBe(true)
    expect(isTouchSizing(800, 'web')).toBe(false)
    // An unmeasured viewport is not a phone.
    expect(isTouchSizing(0, 'web')).toBe(false)
  })

  it('SegmentedControl segments are 32px on a desktop browser and 44px on touch', () => {
    expect(getSegmentedControlStyles('light').segment.minHeight).toBe(SEGMENT_HEIGHT)
    expect(getSegmentedControlStyles('light', true).segment.minHeight).toBe(MIN_HIT_TARGET)
    expect(getSegmentedControlStyles('dark', true).segment.minHeight).toBe(MIN_HIT_TARGET)
  })

  it('SegmentedControl draws the touch height at a phone width', () => {
    viewport.width = 375
    render(<SegmentedControl segments={['Sign in', 'Create account']} selectedIndex={0} onSelectionChange={() => {}} />)
    expect(screen.getByRole('tab', { name: 'Sign in' }).style.minHeight).toBe('44px')
    viewport.width = 1280
  })

  it('SegmentedControl keeps 32px at a desktop width', () => {
    render(<SegmentedControl segments={['Day', 'Week']} selectedIndex={0} onSelectionChange={() => {}} />)
    expect(screen.getByRole('tab', { name: 'Day' }).style.minHeight).toBe('32px')
  })
})

describe('input text under a phone browser', () => {
  it('is 16px on the web below 800px, and unchanged elsewhere', () => {
    expect(getPhoneInputText(375, 'web')).toEqual({ fontSize: 16, lineHeight: 22 })
    expect(getPhoneInputText(799, 'web')?.fontSize).toBe(16)
    expect(getPhoneInputText(800, 'web')).toBeNull()
    expect(getPhoneInputText(375, 'ios')).toBeNull()
    expect(getPhoneInputText(375, 'android')).toBeNull()
    expect(getPhoneInputText(0, 'web')).toBeNull()
  })

  it('Input renders 16px typed text at 375px and 14px at 1280px', () => {
    viewport.width = 375
    const phone = render(<Input label="Email" value="" onChangeText={() => {}} />)
    expect((screen.getByLabelText('Email') as HTMLInputElement).style.fontSize).toBe('16px')
    phone.unmount()
    viewport.width = 1280
    render(<Input label="Email" value="" onChangeText={() => {}} />)
    expect((screen.getByLabelText('Email') as HTMLInputElement).style.fontSize).toBe('14px')
  })
})
