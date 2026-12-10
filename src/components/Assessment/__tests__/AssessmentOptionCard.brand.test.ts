/**
 * AssessmentOptionCard under a brand: the style builder takes its colours,
 * label size and corners from the theme it is handed, and from the kit's own
 * when it is handed none.
 */

import { describe, expect, it } from 'vitest'
import { getAssessmentOptionCardStyles } from '../AssessmentOptionCard.styles'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { borderRadius } from '../../../tokens/borders'
import { fontSize } from '../../../tokens/typography'

const brand = createTheme({
  colors: { primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' } },
})

describe('AssessmentOptionCard and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const selected of [true, false]) {
        expect(getAssessmentOptionCardStyles(selected, false, theme)).toEqual(
          getAssessmentOptionCardStyles(selected, false, theme, defaultTheme)
        )
      }
    }
    const chosen = getAssessmentOptionCardStyles(true, false, 'light')
    expect(chosen.container.borderColor).toBe(colors.border.light.selected)
    expect(chosen.container.backgroundColor).toBe(colors.bg.light.selected)
    expect(chosen.container.borderRadius).toBe(borderRadius.xl)
    expect(chosen.text.fontSize).toBe(fontSize.md)
    expect(getAssessmentOptionCardStyles(false, false, 'dark').container.borderColor).toBe(colors.border.dark.muted)
  })

  it('marks the chosen card in the brand', () => {
    const chosen = getAssessmentOptionCardStyles(true, false, 'light', brand)
    expect(chosen.container.borderColor).toBe(brand.colors.border.light.selected)
    expect(chosen.container.borderColor).not.toBe(colors.border.light.selected)
    expect(chosen.container.backgroundColor).toBe(brand.colors.bg.light.selected)
    // The resting card is neutral: the brand's primary does not reach it.
    expect(getAssessmentOptionCardStyles(false, false, 'light', brand).container.borderColor).toBe(
      colors.border.light.default
    )
  })

  it('takes its label size and corners from the theme', () => {
    const sizeStep = stepOf(defaultTheme.fontScale, fontSize.md)
    const cornerStep = stepOf(defaultTheme.radiusScale, borderRadius.xl) as 'sm' | 'md' | 'lg'
    const roomy = createTheme({ fontScale: { [sizeStep]: 19 }, radii: { [cornerStep]: 14 } })
    const card = getAssessmentOptionCardStyles(false, false, 'light', roomy)
    expect(card.text.fontSize).toBe(19)
    expect(card.container.borderRadius).toBe(14)
  })
})

/** The step a value sits on, looked up so the test follows the kit's scales. */
function stepOf<T extends Record<string, number>>(scale: T, value: number): keyof T & string {
  const step = Object.keys(scale).find((key) => scale[key] === value)
  if (!step) throw new Error(`no step is ${value}`)
  return step
}
