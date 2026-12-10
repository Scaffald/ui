/**
 * Popover under a brand: the style builder takes its inner corner from the theme
 * it is handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getPopoverStyles } from '../Popover.styles'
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

describe('Popover and a brand', () => {
  it('is unchanged without one', () => {
    expect(getPopoverStyles('light', 320)).toEqual(
      getPopoverStyles('light', 320, undefined, undefined, 'default', defaultTheme)
    )
    expect(getPopoverStyles('dark', 320, 'trigger', 200, 'glass')).toEqual(
      getPopoverStyles('dark', 320, 'trigger', 200, 'glass', defaultTheme)
    )
  })

  it('clips its content one pixel inside the brand card corner', () => {
    expect(getPopoverStyles('light', 320, undefined, undefined, 'default', brand).content.borderRadius).toBe(11)
    expect(getPopoverStyles('light', 320).content.borderRadius).toBe(defaultTheme.borderRadius.l - 1)
  })
})
