/**
 * TradeControls under a brand: the container builder takes its ground, edge
 * and corners from the theme it is handed, and from the kit's own when it is
 * handed none.
 */

import { describe, expect, it } from 'vitest'
import { getContainerStyles } from '../TradeControls.styles'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { borderRadius } from '../../../tokens/borders'

describe('TradeControls and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getContainerStyles(theme)).toEqual(getContainerStyles(theme, defaultTheme))
      expect(getContainerStyles(theme).backgroundColor).toBe(colors.bg[theme].default)
      expect(getContainerStyles(theme).borderColor).toBe(colors.border[theme].default)
    }
    expect(getContainerStyles().borderRadius).toBe(borderRadius.l)
  })

  it('sits on the brand ground with the brand corners', () => {
    const step = (Object.keys(defaultTheme.radiusScale) as (keyof typeof defaultTheme.radiusScale)[]).find(
      (key) => defaultTheme.radiusScale[key] === borderRadius.l
    ) as 'sm' | 'md' | 'lg'
    expect(step).toBeDefined()
    const brand = createTheme({
      colors: { bg: { light: { default: '#f6f4ef' } }, border: { light: { default: '#d9d2c3' } } },
      radii: { [step]: 12 },
    })
    const box = getContainerStyles('light', brand)
    expect(box.backgroundColor).toBe('#f6f4ef')
    expect(box.borderColor).toBe('#d9d2c3')
    expect(box.borderRadius).toBe(12)
    // Dark was not named, so it keeps the kit's.
    expect(getContainerStyles('dark', brand).backgroundColor).toBe(colors.bg.dark.default)
  })
})
