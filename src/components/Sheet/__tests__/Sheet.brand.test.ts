/**
 * Sheet under a brand: the style builders take their colours and corners from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getSheetHeaderStyles, getSheetStyles } from '../Sheet.styles'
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

describe('Sheet and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getSheetStyles(theme, 400, false)).toEqual(getSheetStyles(theme, 400, false, defaultTheme))
      expect(getSheetHeaderStyles(theme)).toEqual(getSheetHeaderStyles(theme, defaultTheme))
    }
  })

  it('rounds its top edge on the brand card corner and draws the handle in its grey', () => {
    const styles = getSheetStyles('light', 400, false, brand)
    expect(styles.container.borderTopLeftRadius).toBe(12)
    expect(styles.container.borderTopRightRadius).toBe(12)
    expect(getSheetStyles('light', 400, false).container.borderTopLeftRadius).toBe(defaultTheme.borderRadius.l)
    expect(styles.handle.backgroundColor).toBe(brand.colors.border.light.muted)
    expect(styles.handle.backgroundColor).not.toBe(defaultTheme.colors.border.light.muted)
  })
})
