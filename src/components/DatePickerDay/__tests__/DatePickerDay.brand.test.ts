/** A calendar day under a brand. */

import { describe, expect, it } from 'vitest'
import { getContainerStyles, getIndicatorStyles, getTextStyles } from '../DatePickerDay.styles'
import type { DatePickerDayState } from '../DatePickerDay.types'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { typography } from '../../../tokens/typography'
import { brand } from '../../Input/__tests__/fieldBrand'

const STATES: DatePickerDayState[] = [
  'default',
  'hover',
  'today',
  'selected',
  'selected-left',
  'selected-right',
  'middle',
  'empty',
]

describe('DatePickerDay and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const state of STATES) {
        expect(getContainerStyles(state, false, theme)).toEqual(
          getContainerStyles(state, false, theme, defaultTheme)
        )
        expect(getTextStyles(state, false, false, theme)).toEqual(
          getTextStyles(state, false, false, theme, defaultTheme)
        )
      }
      expect(getTextStyles('default', false, true, theme)).toEqual(
        getTextStyles('default', false, true, theme, defaultTheme)
      )
      expect(getIndicatorStyles(theme, true)).toEqual(getIndicatorStyles(theme, true, defaultTheme))
    }
    // The values the kit drew before the builders took a theme.
    expect(getContainerStyles('selected', false, 'light').backgroundColor).toBe(colors.fg.light.selected)
    expect(getTextStyles('selected', false, false, 'light')).toMatchObject({
      fontFamily: typography.paragraphSRegular.fontFamily,
      fontSize: typography.paragraphSRegular.fontSize,
      fontWeight: '600',
      color: colors.text.light.quaternary,
    })
    expect(getTextStyles('default', false, false, 'light').fontWeight).toBe('400')
  })

  it('fills the selection and the range with the brand', () => {
    expect(getContainerStyles('selected', false, 'light', brand).backgroundColor).toBe(
      brand.colors.fg.light.selected
    )
    expect(brand.colors.fg.light.selected).not.toBe(colors.fg.light.selected)
    expect(getContainerStyles('middle', false, 'dark', brand).backgroundColor).toBe(brand.colors.bg.dark.selected)
    expect(getContainerStyles('today', false, 'light', brand).borderColor).toBe(brand.colors.border.light.emphasis)
    expect(getContainerStyles('default', false, 'light', brand).borderRadius).toBe(13)
    expect(getIndicatorStyles('light', false, brand).backgroundColor).toBe(brand.colors.fg.light.success)
  })

  it('sets the numeral in the brand face for its weight', () => {
    expect(getTextStyles('selected', false, false, 'light', brand)).toMatchObject({
      fontFamily: 'Brand_600SemiBold',
      fontWeight: '400',
      fontSize: brand.typography.paragraphSRegular.fontSize,
    })
    expect(getTextStyles('default', false, false, 'light', brand)).toMatchObject({
      fontFamily: 'Brand_400Regular',
      fontWeight: '400',
      color: brand.colors.text.light.secondary,
    })
  })
})
