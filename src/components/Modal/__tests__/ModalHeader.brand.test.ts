/**
 * ModalHeader under a brand: the style builder takes its colours, type and corners from the theme
 * it is handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getModalHeaderStyles } from '../ModalHeader.styles'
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

describe('ModalHeader and a brand', () => {
  it('is unchanged without one', () => {
    expect(getModalHeaderStyles()).toEqual(getModalHeaderStyles('left', 'light', defaultTheme))
    expect(getModalHeaderStyles('center', 'dark')).toEqual(getModalHeaderStyles('center', 'dark', defaultTheme))
  })

  it('sets the title and description in the brand face, size and ink', () => {
    const base = getModalHeaderStyles('left', 'light')
    const styles = getModalHeaderStyles('left', 'light', brand)
    // The title asks for 500; 400 and 600 are registered and the tie goes lighter.
    expect(styles.title).toMatchObject({ fontFamily: 'Brand_400Regular', fontWeight: '400', fontSize: 24 })
    expect(base.title).toMatchObject({
      fontFamily: defaultTheme.fontFamily.body,
      fontSize: defaultTheme.typography.subtitleMedium.fontSize,
    })
    expect(styles.title.lineHeight).toBe(brand.typography.subtitleMedium.lineHeight)
    expect(styles.title.color).toBe(brand.colors.text.light.primary)
    expect(styles.description.fontSize).toBe(15)
    expect(styles.description.color).toBe(brand.colors.text.light.secondary)
    expect(styles.closeIconColor).toBe(brand.colors.icon.light.muted)
    expect(styles.closeIconColor).not.toBe(base.closeIconColor)
  })

  it('rounds the icon tile and the close target on the brand corners', () => {
    const styles = getModalHeaderStyles('left', 'light', brand)
    expect(styles.iconContainer.borderRadius).toBe(12)
    expect(styles.closeButton.borderRadius).toBe(8)
  })
})
