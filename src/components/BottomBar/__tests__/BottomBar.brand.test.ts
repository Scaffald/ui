/**
 * BottomBar follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getBottomBarStyles } from '../BottomBar.styles'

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

describe('BottomBar styles', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getBottomBarStyles(theme, 'page', 34)).toEqual(getBottomBarStyles(theme, 'page', 34, defaultTheme))
    }
  })

  it('paint the home-indicator inset in the brand\'s ground', () => {
    expect(getBottomBarStyles('light', 'page', 34, brand).wrapper.backgroundColor).toBe('#fffaf5')
  })
})
