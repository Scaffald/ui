/**
 * SaaSSectionHeader follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import {
  getDescriptionStyles,
  getFeaturedIconStyles,
  getSubHeaderTextStyles,
  getTitleStyles,
} from '../SaaSSectionHeader.styles'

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

describe('SaaSSectionHeader styles', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getFeaturedIconStyles(theme)).toEqual(getFeaturedIconStyles(theme, defaultTheme))
      expect(getTitleStyles(theme)).toEqual(getTitleStyles(theme, defaultTheme))
      expect(getDescriptionStyles(theme)).toEqual(getDescriptionStyles(theme, defaultTheme))
      expect(getSubHeaderTextStyles(theme)).toEqual(getSubHeaderTextStyles(theme, defaultTheme))
    }
  })

  it('follow a brand', () => {
    expect(getFeaturedIconStyles('light', brand)).toMatchObject({ borderRadius: 13, borderColor: '#111111' })
    expect(getTitleStyles('light', brand).fontFamily).toBe('Inter')
    expect(getDescriptionStyles('light', brand).color).toBe('#222222')
  })
})
