/**
 * The menu surface under a brand: the surface and its rows take their colours, corner and shadow from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getMenuItemStyle, getMenuSurfaceStyle } from '../menuSurface'
import { createTheme, defaultTheme } from '../../../theme/createTheme'

const ramp = (hue: string) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [
      step,
      `#${hue}${String(step).padStart(4, '0')}`,
    ])
  )

const brand = createTheme({
  colors: { primary: ramp('aa'), error: ramp('ee'), success: ramp('55'), gray: ramp('99') },
  fonts: { body: { 400: 'Brand_400Regular', 600: 'Brand_600SemiBold' } },
  fontScale: { step2: 13, step3: 15, step5: 24 },
  radii: { md: 8, lg: 12 },
})

describe('The menu surface and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getMenuSurfaceStyle(theme)).toEqual(getMenuSurfaceStyle(theme, defaultTheme))
      expect(getMenuItemStyle(theme, { selected: true })).toEqual(
        getMenuItemStyle(theme, { selected: true }, defaultTheme)
      )
      expect(getMenuItemStyle(theme)).toEqual(getMenuItemStyle(theme, {}, defaultTheme))
    }
  })

  it('takes its edge and corner from the brand', () => {
    const surface = getMenuSurfaceStyle('light', brand)
    expect(surface.borderColor).toBe(brand.colors.border.light.default)
    expect(surface.borderColor).not.toBe(defaultTheme.colors.border.light.default)
    expect(surface.borderRadius).toBe(12)
    expect(getMenuSurfaceStyle('light').borderRadius).toBe(defaultTheme.borderRadius.l)
  })

  it('highlights the selected row in the brand wash', () => {
    const row = getMenuItemStyle('light', { selected: true }, brand)
    expect(row.backgroundColor).toBe(brand.colors.bg.light.selected)
    expect(row.backgroundColor).not.toBe(defaultTheme.colors.bg.light.selected)
  })
})
