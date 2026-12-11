/**
 * EditMenu under a brand: the style builder takes its colours from the theme
 * it is handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getEditMenuStyles } from '../EditMenu.styles'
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

describe('EditMenu and a brand', () => {
  it('is unchanged without one', () => {
    expect(getEditMenuStyles('light')).toEqual(getEditMenuStyles('light', 1, defaultTheme))
    expect(getEditMenuStyles('dark', 1.5)).toEqual(getEditMenuStyles('dark', 1.5, defaultTheme))
  })

  it('keeps its glass under a brand that only changes the ramps', () => {
    // The menu is drawn in the system materials (vibrant labels and fills, a
    // pill corner), none of which is a step of a ramp or of the corner scale.
    expect(getEditMenuStyles('light', 1, brand)).toEqual(getEditMenuStyles('light'))
  })

  it('follows a brand that names those tokens', () => {
    const named = createTheme({
      colors: {
        accents: { light: { red: '#c1121f' } },
        labelsVibrant: { light: { primary: '#101010' } },
      },
    })
    const styles = getEditMenuStyles('light', 1, named)
    expect(styles.destructiveLabel.color).toBe('#c1121f')
    expect(styles.actionLabel.color).toBe('#101010')
    expect(styles.moreIcon.color).toBe('#101010')
  })
})
