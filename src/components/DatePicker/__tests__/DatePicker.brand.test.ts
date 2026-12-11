/** DatePicker's panel under a brand. */

import { describe, expect, it } from 'vitest'
import {
  getActionsContainerStyles,
  getContainerStyles,
  getPresetButtonsContainerStyles,
} from '../DatePicker.styles'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { brand } from '../../Input/__tests__/fieldBrand'

describe('DatePicker and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getContainerStyles('small', theme)).toEqual(getContainerStyles('small', theme, defaultTheme))
      expect(getContainerStyles('expanded', theme)).toEqual(getContainerStyles('expanded', theme, defaultTheme))
      expect(getPresetButtonsContainerStyles(theme)).toEqual(getPresetButtonsContainerStyles(theme, defaultTheme))
      expect(getActionsContainerStyles(theme)).toEqual(getActionsContainerStyles(theme, defaultTheme))
    }
    expect(getContainerStyles('small', 'light').borderColor).toBe(colors.border.light.default)
  })

  it('takes its border, rules and corners from the brand', () => {
    const panel = getContainerStyles('small', 'light', brand)
    expect(panel.borderColor).toBe(brand.colors.border.light.default)
    expect(panel.borderColor).not.toBe(colors.border.light.default)
    expect(panel.borderRadius).toBe(13)
    expect(getContainerStyles('small', 'dark', brand).backgroundColor).toBe(brand.colors.bg.dark.muted)
    expect(getPresetButtonsContainerStyles('light', brand).borderRightColor).toBe(brand.colors.border.light.subtle)
    expect(getActionsContainerStyles('dark', brand).borderTopColor).toBe(brand.colors.border.dark.subtle)
  })
})
