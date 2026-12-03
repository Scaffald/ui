/**
 * Toast surfaces follow the theme (#1466).
 *
 * The title and message are theme-aware `Text`, so in dark mode they turn
 * light. The surface used to be the light 50-step tint in both themes, which put
 * near-white text on cream. Every variant's text must meet WCAG AA (4.5:1)
 * against its own surface, in both themes.
 */

import { describe, it, expect } from 'vitest'
import { getToastColors } from '../Toast'
import { colors } from '../../../tokens/colors'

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

const VARIANTS = ['info', 'success', 'warning', 'error'] as const
const THEMES = ['light', 'dark'] as const

describe('getToastColors', () => {
  for (const theme of THEMES) {
    for (const variant of VARIANTS) {
      it(`${theme} ${variant}: title, message and dismiss text meet AA on the surface`, () => {
        const { bg } = getToastColors(theme, variant)
        // title = primary, message = secondary, dismiss ✕ = secondary; tertiary is the floor
        for (const role of ['primary', 'secondary', 'tertiary'] as const) {
          expect(contrast(colors.text[theme][role], bg)).toBeGreaterThanOrEqual(4.5)
        }
      })
    }
  }

  it('dark surfaces are dark, not the light tint', () => {
    for (const variant of VARIANTS) {
      expect(getToastColors('dark', variant).bg).not.toBe(getToastColors('light', variant).bg)
      expect(luminance(getToastColors('dark', variant).bg)).toBeLessThan(0.05)
    }
  })

  // The icon is an outline glyph drawn straight on the tinted surface (#1483),
  // so it needs the 3:1 WCAG asks of meaningful graphics against that surface.
  it('the status glyph meets 3:1 on its surface', () => {
    for (const theme of THEMES) {
      for (const variant of VARIANTS) {
        const { icon, bg } = getToastColors(theme, variant)
        expect(contrast(icon, bg)).toBeGreaterThanOrEqual(3)
      }
    }
  })
})
