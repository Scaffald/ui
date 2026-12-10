/** The calendar header under a brand. */

import { describe, expect, it } from 'vitest'
import { getIconColor, getMonthYearTextStyles } from '../DatePickerHeader.styles'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { brand } from '../../Input/__tests__/fieldBrand'

describe('DatePickerHeader and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getMonthYearTextStyles(theme)).toEqual(getMonthYearTextStyles(theme, defaultTheme))
      expect(getIconColor(false, theme)).toBe(getIconColor(false, theme, defaultTheme))
      expect(getIconColor(true, theme)).toBe(getIconColor(true, theme, defaultTheme))
    }
    expect(getMonthYearTextStyles('light').color).toBe(colors.text.light.primary)
  })

  it('sets the month in the brand type and colour', () => {
    expect(getMonthYearTextStyles('light', brand)).toMatchObject({
      fontFamily: 'Brand_600SemiBold',
      fontWeight: '400',
      fontSize: 17,
      color: brand.colors.text.light.primary,
    })
    expect(getIconColor(false, 'dark', brand)).toBe(brand.colors.icon.dark.muted)
    expect(brand.colors.icon.light.muted).not.toBe(colors.icon.light.muted)
  })
})
