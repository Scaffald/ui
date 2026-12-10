/**
 * StatusIndicator under a brand: the status tones and the colours of the chip come from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getStatusColors } from '../StatusIndicator.utils'
import { getStatusTone, type StatusTone } from '../statusTone'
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

const TONES: StatusTone[] = ['neutral', 'accent', 'info', 'success', 'warning', 'attention', 'error']

describe('StatusIndicator and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const tone of TONES) {
        expect(getStatusTone(tone, theme)).toEqual(getStatusTone(tone, theme, defaultTheme))
      }
      for (const variant of ['blank', 'light', 'outline', 'filled'] as const) {
        expect(getStatusColors('success', variant, theme)).toEqual(
          getStatusColors('success', variant, theme, defaultTheme)
        )
      }
    }
  })

  it('reads each tone from the brand ramp, step for step', () => {
    expect(getStatusTone('accent', 'light', brand)).toMatchObject({
      icon: brand.colors.primary[500],
      fg: brand.colors.primary[700],
      softBg: brand.colors.primary[50],
      solidBg: brand.colors.primary[600],
    })
    expect(getStatusTone('accent', 'dark', brand).softBg).toBe(brand.colors.bg.dark.selected)
    expect(getStatusTone('error', 'dark', brand).softBg).toBe(brand.colors.error[900])
    expect(getStatusTone('neutral', 'light', brand).solidBg).toBe(brand.colors.gray[700])
    expect(getStatusTone('accent', 'light').solidBg).toBe(defaultTheme.colors.primary[600])
  })

  it('colours the chip from the brand', () => {
    expect(getStatusColors('success', 'light', 'light', brand)).toMatchObject({
      icon: brand.colors.success[500],
      bg: brand.colors.success[50],
      text: brand.colors.success[700],
    })
    expect(getStatusColors('error', 'filled', 'light', brand).bg).toBe(brand.colors.error[600])
    expect(getStatusColors('success', 'outline', 'light', brand).text).toBe(brand.colors.text.light.secondary)
  })
})
