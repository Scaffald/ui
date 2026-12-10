/**
 * EmptyState and ErrorState under a brand: the shared metrics take their type sizes from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getStateMetrics, STATE_METRICS } from '../stateAnatomy'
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

describe('The state anatomy and a brand', () => {
  it('is unchanged without one', () => {
    expect(getStateMetrics()).toEqual(getStateMetrics(defaultTheme))
    expect(STATE_METRICS).toEqual(getStateMetrics(defaultTheme))
    expect(STATE_METRICS.md).toMatchObject({
      tile: 44,
      title: defaultTheme.fontSize.lg,
      titleLh: defaultTheme.lineHeight.lg,
      body: defaultTheme.fontSize.md,
    })
  })

  it('sets title and description on the brand type scale', () => {
    const metrics = getStateMetrics(brand)
    expect(metrics.sm.title).toBe(15)
    expect(metrics.sm.body).toBe(13)
    expect(metrics.lg.title).toBe(24)
    expect(metrics.lg.titleLh).toBe(brand.lineHeight.xl)
    expect(metrics.md.bodyLh).toBe(brand.lineHeight.md)
    // Tile, glyph and spacing are not for a brand to change.
    expect(metrics.md.tile).toBe(STATE_METRICS.md.tile)
    expect(metrics.md.padV).toBe(STATE_METRICS.md.padV)
  })
})
