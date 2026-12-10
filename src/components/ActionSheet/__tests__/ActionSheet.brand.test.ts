/**
 * ActionSheet under a brand: the style builder takes its colours and corners from the theme
 * it is handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getActionSheetStyles } from '../ActionSheet.styles'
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

describe('ActionSheet and a brand', () => {
  it('is unchanged without one', () => {
    expect(getActionSheetStyles('light')).toEqual(getActionSheetStyles('light', defaultTheme))
    expect(getActionSheetStyles('dark')).toEqual(getActionSheetStyles('dark', defaultTheme))
  })

  it('draws Cancel in the brand accent and a destructive action in its error ink', () => {
    const styles = getActionSheetStyles('light', brand)
    expect(styles.cancelText.color).toBe(brand.colors.fg.light.active)
    expect(styles.cancelText.color).not.toBe(defaultTheme.colors.fg.light.active)
    expect(styles.destructiveText.color).toBe(brand.colors.fg.light.error)
    expect(styles.destructiveText.color).not.toBe(defaultTheme.colors.fg.light.error)
  })
})
