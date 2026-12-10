/**
 * Breadcrumb follows a brand: what a brand can change comes from the theme, and
 * without one every value is the kit's own.
 */

import { describe, expect, it } from 'vitest'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { getBreadcrumbTextColor } from '../BreadcrumbItem'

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

const states = [
  { active: false, hovered: false, disabled: false },
  { active: true, hovered: false, disabled: false },
  { active: false, hovered: true, disabled: false },
  { active: false, hovered: false, disabled: true },
]

describe('Breadcrumb text colour', () => {
  it('is the same without tokens as with the default theme', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const state of states) {
        expect(getBreadcrumbTextColor(theme, state)).toBe(getBreadcrumbTextColor(theme, state, defaultTheme))
      }
    }
  })

  it('follows a brand', () => {
    expect(getBreadcrumbTextColor('light', states[3], brand)).toBe('#222222')
    expect(getBreadcrumbTextColor('light', states[1], brand)).toBe(brand.colors.text.light.primary)
  })
})
