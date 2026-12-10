/**
 * ActivityView follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getActivityViewStyles } from '../ActivityView.styles'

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

describe('ActivityView styles', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getActivityViewStyles(theme)).toEqual(getActivityViewStyles(theme, defaultTheme))
    }
  })

  it('follow a brand', () => {
    // The sheet is drawn in the system palette, which a brand sets by name.
    expect(getActivityViewStyles('light', brand).collaborateText.color).toBe('#b4530a')
    expect(getActivityViewStyles('light').collaborateText.color).toBe(defaultTheme.colors.accents.light.blue)
  })
})
