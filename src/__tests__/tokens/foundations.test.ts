/**
 * Foundation token invariants (Scaffald/SaaS#1004, #1005, #1006, #1483).
 *
 * These pin the relationships, not the hexes: a focus ring that clears 3:1 on
 * every page ground, icon aliases that move with their fg twins, a radius
 * alias set that never leaves the three-step scale, and tracking that tightens
 * as type grows.
 */

import { describe, it, expect } from 'vitest'
import { colors } from '../../tokens/colors'
import { focusRing, themedBoxShadows, boxShadows } from '../../tokens/shadows'
import { borderRadius, radiusScale } from '../../tokens/borders'
import { fontScale, letterSpacing } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const grounds = {
  light: [colors.bg.light.default, colors.bg.light.subtle, colors.bg.light.muted],
  dark: [colors.bg.dark.default, colors.bg.dark.subtle, colors.bg.dark.muted],
} as const

describe('focus ring (#1004)', () => {
  it.each(['light', 'dark'] as const)('clears 3:1 on every %s page ground', (theme) => {
    for (const ground of grounds[theme]) {
      expect(contrast(focusRing[theme].color, ground)).toBeGreaterThanOrEqual(3)
    }
  })

  it('the theme-neutral focusBase ring clears 3:1 on both themes', () => {
    // boxShadows.focusBase is primary[400] as rgba.
    expect(boxShadows.focusBase).toContain('rgba(30, 150, 168, 1)')
    for (const ground of [...grounds.light, ...grounds.dark]) {
      expect(contrast(colors.primary[400], ground)).toBeGreaterThanOrEqual(3)
    }
  })

  it('gap is the page colour, ring is outermost', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(focusRing[theme].gap).toBe(colors.bg[theme].default)
      expect(focusRing[theme].boxShadow).toBe(
        `0 0 0 2px ${focusRing[theme].gap}, 0 0 0 4px ${focusRing[theme].color}`,
      )
    }
  })
})

describe('icon aliases follow fg (#1005)', () => {
  it.each(['light', 'dark'] as const)('%s active/selected/warning/disabled match fg', (theme) => {
    for (const key of ['active', 'selected', 'warning', 'disabled'] as const) {
      expect(colors.icon[theme][key]).toBe(colors.fg[theme][key])
    }
  })

  it('no icon colour is off the ramps', () => {
    const ramp = new Set(
      [colors.primary, colors.gray, colors.success, colors.warning, colors.error, colors.info]
        .flatMap((r) => Object.values(r))
        .concat(['#ffffff']),
    )
    for (const theme of ['light', 'dark'] as const) {
      for (const value of Object.values(colors.icon[theme])) {
        expect(ramp.has(value)).toBe(true)
      }
    }
  })
})

describe('radius scale (#1006)', () => {
  it('every interface alias lands on a radiusScale step', () => {
    const steps = new Set<number>([0, ...Object.values(radiusScale)])
    const interfaceKeys = ['none', 'xxxs', 'xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', 'xxxl', 'xxxxl', 'max'] as const
    for (const key of interfaceKeys) {
      expect(steps.has(borderRadius[key])).toBe(true)
    }
  })
})

describe('type scale', () => {
  it('tracking tightens as size grows', () => {
    const bySize = [
      [fontScale.display, letterSpacing.largeTitle],
      [fontScale.step6, letterSpacing.title1],
      [fontScale.step5, letterSpacing.title2],
      [fontScale.step4, letterSpacing.title3],
      [fontScale.step3, letterSpacing.body],
    ] as const
    for (let i = 1; i < bySize.length; i++) {
      expect(bySize[i - 1][1]).toBeLessThanOrEqual(bySize[i][1])
    }
    expect(letterSpacing.largeTitle).toBeLessThan(0)
  })
})

describe('text contrast', () => {
  it.each(['light', 'dark'] as const)('%s primary/secondary/tertiary clear 4.5:1 on the page', (theme) => {
    for (const key of ['primary', 'secondary', 'tertiary', 'emphasis', 'attention'] as const) {
      expect(contrast(colors.text[theme][key], colors.bg[theme].default)).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('themed elevation', () => {
  it('has the same names in both themes', () => {
    expect(Object.keys(themedBoxShadows.dark)).toEqual(Object.keys(themedBoxShadows.light))
  })
})

describe('spacing', () => {
  it('keys are their own px value', () => {
    for (const [k, v] of Object.entries(spacing)) expect(Number(k)).toBe(v)
  })
})
