/**
 * Toast under a brand: the status tints come from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getToastColors } from '../Toast'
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

describe('Toast and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const variant of ['info', 'success', 'warning', 'error'] as const) {
        expect(getToastColors(theme, variant)).toEqual(getToastColors(theme, variant, defaultTheme))
      }
    }
  })

  it('tints each variant from the brand ramp', () => {
    expect(getToastColors('light', 'error', brand)).toEqual({
      bg: brand.colors.error[50],
      border: brand.colors.error[200],
      icon: brand.colors.error[600],
    })
    expect(getToastColors('dark', 'success', brand).bg).toBe(brand.colors.success[900])
    expect(getToastColors('light', 'error').bg).toBe(defaultTheme.colors.error[50])
  })
})
