/**
 * IconCircle follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getIconCircleColors } from '../IconCircle'

const brand = createTheme({
  colors: {
    primary: { 50: '#fff1e6', 300: '#f4b27a', 500: '#c96a14', 600: '#b4530a' },
    gray: { 200: '#111111', 500: '#222222' },
    bg: { light: { default: '#fffaf5' } },
    accents: { light: { blue: '#b4530a' } },
  },
  fonts: { body: 'Inter' },
  fontScale: { step2: 13, step3: 15 },
  radii: { sm: 3, md: 7, lg: 13 },
})

const tones = ['neutral', 'primary', 'success', 'warning', 'error', 'info'] as const

describe('IconCircle colours', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const tone of tones) {
        expect(getIconCircleColors(tone, theme)).toEqual(getIconCircleColors(tone, theme, defaultTheme))
      }
    }
  })

  it('follow a brand', () => {
    expect(getIconCircleColors('primary', 'light', brand)).toMatchObject({ bg: '#fff1e6', icon: '#b4530a' })
    expect(getIconCircleColors('primary', 'dark', brand).icon).toBe('#f4b27a')
    expect(getIconCircleColors('neutral', 'light', brand).ring).toBe('#111111')
  })
})
