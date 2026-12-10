/**
 * Tooltip under a brand: the style builders take their colours, type and corners from the theme
 * they are handed, and from the kit's own when handed none. Asserts the
 * builder directly, as Button.brand.test does.
 */

import { describe, expect, it } from 'vitest'
import { getDefaultTooltipTextStyle, getTooltipColors, getTooltipStyles } from '../Tooltip.styles'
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

describe('Tooltip and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const color of ['gray', 'primary'] as const) {
        expect(getTooltipColors(color, theme)).toEqual(getTooltipColors(color, theme, defaultTheme))
        expect(getTooltipStyles('rich', color, theme)).toEqual(getTooltipStyles('rich', color, theme, defaultTheme))
        expect(getTooltipStyles('default', color, theme)).toEqual(
          getTooltipStyles('default', color, theme, defaultTheme)
        )
        expect(getDefaultTooltipTextStyle(color, theme)).toEqual(
          getDefaultTooltipTextStyle(color, theme, defaultTheme)
        )
      }
    }
  })

  it('tints the primary tooltip from the brand ramp', () => {
    expect(getTooltipColors('primary', 'light', brand)).toMatchObject({
      background: brand.colors.primary[50],
      text: brand.colors.primary[900],
      border: brand.colors.primary[100],
    })
    expect(getTooltipColors('primary', 'dark', brand).border).toBe(brand.colors.primary[700])
    expect(getTooltipColors('gray', 'light', brand).background).toBe(brand.colors.gray[900])
    expect(getTooltipColors('gray', 'light').background).toBe(defaultTheme.colors.gray[900])
  })

  it('sets its text in the brand face and size, on the brand corners', () => {
    const rich = getTooltipStyles('rich', 'primary', 'light', brand)
    expect(rich.content.backgroundColor).toBe(brand.colors.primary[50])
    expect(rich.content.borderRadius).toBe(12)
    expect(rich.actionButton.borderRadius).toBe(8)
    expect(rich.richTitle).toMatchObject({ fontFamily: 'Brand_400Regular', fontWeight: '400', fontSize: 13 })
    expect(getTooltipStyles('default', 'gray', 'light', brand).content.borderRadius).toBe(8)
    const text = getDefaultTooltipTextStyle('primary', 'light', brand)
    expect(text).toMatchObject({ fontFamily: 'Brand_400Regular', fontSize: 13, color: brand.colors.primary[900] })
    expect(getDefaultTooltipTextStyle('primary', 'light').fontSize).toBe(
      defaultTheme.typographyVariants.captionRegular.fontSize
    )
  })
})
