/**
 * SettingsSectionHeader follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getSettingsSectionHeaderStyles } from '../SettingsSectionHeader.styles'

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

describe('SettingsSectionHeader styles', () => {
  it('are the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getSettingsSectionHeaderStyles(theme)).toEqual(getSettingsSectionHeaderStyles(theme, defaultTheme))
    }
  })

  it('follow a brand', () => {
    const styles = getSettingsSectionHeaderStyles('light', brand)
    expect(styles.iconContainer).toMatchObject({ borderRadius: 13, borderColor: '#111111' })
    expect(styles.title.fontFamily).toBe('Inter')
    expect(styles.description).toMatchObject({ fontSize: 15, color: '#222222' })
  })
})
