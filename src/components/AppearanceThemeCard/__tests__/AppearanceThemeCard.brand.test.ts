/**
 * AppearanceThemeCard follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getAppearanceThemeCardStyles } from '../AppearanceThemeCard.styles'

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

describe('AppearanceThemeCard styles', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const selected of [true, false]) {
        expect(getAppearanceThemeCardStyles(theme, 'light', selected)).toEqual(
          getAppearanceThemeCardStyles(theme, 'light', selected, defaultTheme)
        )
      }
    }
  })

  it('follow a brand', () => {
    const styles = getAppearanceThemeCardStyles('light', 'light', true, brand)
    expect(styles.container.borderRadius).toBe(13)
    expect(styles.container.borderColor).toBe('#c96a14')
    expect(styles.label).toMatchObject({ color: '#b4530a', fontFamily: 'Inter', fontSize: 15 })
  })
})
