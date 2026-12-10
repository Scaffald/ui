/**
 * The actions & controls family puts its state on the DOM (#638, #1483).
 *
 * React Native Web drops `accessibilityState`, so these read the rendered
 * attribute — aria-checked, aria-selected, aria-pressed, aria-disabled,
 * aria-busy, aria-valuenow — never the prop.
 */
import React from 'react'
import { render } from '@testing-library/react-native'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../../components/Button'
import { getButtonStyles } from '../../components/Button/Button.styles'
import { Checkbox } from '../../components/Checkbox'
import { Radio } from '../../components/Radio'
import { Toggle } from '../../components/Toggle'
import { Chip } from '../../components/Chip'
import { SegmentedControl } from '../../components/SegmentedControl'
import { Slider } from '../../components/Slider'
import { a11yState } from '../../accessibility/a11yState'
import { colors } from '../../tokens/colors'

const attr = (el: Element | null, name: string) => el?.getAttribute(name) ?? null

describe('a11yState', () => {
  it('emits accessibilityState and the matching aria-* props from one input', () => {
    const props = a11yState({ checked: 'mixed', disabled: true, selected: false })
    expect(props.accessibilityState).toEqual({ checked: 'mixed', disabled: true, selected: false })
    expect(props['aria-checked']).toBe('mixed')
    expect(props['aria-disabled']).toBe(true)
    expect(props['aria-selected']).toBe(false)
  })

  it('leaves out keys that were not given', () => {
    const props = a11yState({ disabled: false })
    expect(props).not.toHaveProperty('aria-checked')
    expect(props).not.toHaveProperty('aria-pressed')
  })
})

describe('controls state reaches the DOM', () => {
  it('Button: aria-disabled and aria-busy', () => {
    const { getAllByRole } = render(
      <>
        <Button disabled>Off</Button>
        <Button loading>Busy</Button>
      </>,
    )
    const [off, busy] = getAllByRole('button')
    expect(attr(off, 'aria-disabled')).toBe('true')
    expect(attr(busy, 'aria-busy')).toBe('true')
  })

  it('Checkbox: aria-checked true / false / mixed', () => {
    const { getAllByRole } = render(
      <>
        <Checkbox checked label="a" />
        <Checkbox checked={false} label="b" />
        <Checkbox checked={false} indeterminate label="c" />
      </>,
    )
    const boxes = getAllByRole('checkbox')
    expect(boxes.map((b) => attr(b, 'aria-checked'))).toEqual(['true', 'false', 'mixed'])
  })

  it('Radio: aria-checked', () => {
    const { getAllByRole } = render(
      <>
        <Radio checked label="Yes" />
        <Radio checked={false} label="No" />
      </>,
    )
    expect(getAllByRole('radio').map((r) => attr(r, 'aria-checked'))).toEqual(['true', 'false'])
  })

  it('Toggle: role switch with aria-checked', () => {
    const { getByRole } = render(<Toggle checked label="Notifications" />)
    expect(attr(getByRole('switch'), 'aria-checked')).toBe('true')
  })

  it('Chip: a pressable chip reports aria-pressed', () => {
    const { getByRole } = render(
      <Chip selected onPress={vi.fn()}>
        Remote
      </Chip>,
    )
    expect(attr(getByRole('button'), 'aria-pressed')).toBe('true')
  })

  it('SegmentedControl: aria-selected on the chosen tab only', () => {
    const { getAllByRole } = render(
      <SegmentedControl segments={['Day', 'Week']} selectedIndex={1} onSelectionChange={vi.fn()} />,
    )
    expect(getAllByRole('tab').map((t) => attr(t, 'aria-selected'))).toEqual(['false', 'true'])
  })

  it('Slider: the thumb is a slider with its value on the DOM', () => {
    const { getByRole } = render(<Slider value={30} min={0} max={100} accessibilityLabel="Rate" />)
    const thumb = getByRole('slider')
    expect(attr(thumb, 'aria-valuenow')).toBe('30')
    expect(attr(thumb, 'aria-valuemin')).toBe('0')
    expect(attr(thumb, 'aria-valuemax')).toBe('100')
  })
})

describe('Button disabled ink (#1000)', () => {
  it.each(['primary', 'success', 'error', 'gray'] as const)(
    'a disabled filled %s button does not paint white on a pale ground',
    (color) => {
      for (const theme of ['light', 'dark'] as const) {
        const styles = getButtonStyles(color, 'filled', 'md', true, false, theme)
        expect(styles.text.color).not.toBe(colors.white)
        expect(styles.text.color).toBe(colors.text[theme].tertiary)
      }
    },
  )

  it.each(['primary', 'success', 'error', 'gray'] as const)(
    'a disabled filled %s label clears 3:1 on its ground in both themes',
    (color) => {
      const luminance = (hex: string) => {
        const [r, g, b] = [1, 3, 5].map((i) => {
          const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      for (const theme of ['light', 'dark'] as const) {
        const styles = getButtonStyles(color, 'filled', 'md', true, false, theme)
        const ink = String(styles.text.color)
        const ground = String(styles.container.backgroundColor)
        expect(ink).toMatch(/^#[0-9a-f]{6}$/i)
        expect(ground).toMatch(/^#[0-9a-f]{6}$/i)
        const [hi, lo] = [luminance(ink), luminance(ground)].sort((a, b) => b - a)
        expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(3)
      }
    },
  )

  it('a loading filled button keeps its enabled colours', () => {
    // Button passes `disabled` (not `disabled || loading`) to the style factory.
    const styles = getButtonStyles('primary', 'filled', 'md', false, false, 'light')
    expect(styles.text.color).toBe(colors.white)
  })
})
