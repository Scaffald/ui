/**
 * The field anatomy and Input under a brand: every helper in `field.ts` and
 * `getInputStyles` take the theme as an optional last argument, and draw the
 * kit's own look without it.
 */

import { describe, expect, it } from 'vitest'
import {
  fieldRadius,
  fieldSizes,
  getFieldBorderColor,
  getFieldBoxStyle,
  getFieldFocusRing,
  getFieldHelperStyle,
  getFieldLabelStyle,
  getFieldPalette,
  getFieldRadius,
  getFieldSizes,
  getFieldTextStyle,
} from '../field'
import { getFocusBoxShadow, getInputStyles } from '../Input.styles'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { borderRadius } from '../../../tokens/borders'
import { typography } from '../../../tokens/typography'
import { brand } from './fieldBrand'

const input = (tokens?: typeof brand) =>
  getInputStyles('default', 'classic', false, false, 'light', 'md', false, false, false, false, tokens)

describe('field anatomy and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getFieldPalette(theme)).toEqual(getFieldPalette(theme, defaultTheme))
      expect(getFieldFocusRing(theme, true)).toBe(getFieldFocusRing(theme, true, defaultTheme))
      expect(getFieldBorderColor(theme, { focused: true })).toBe(
        getFieldBorderColor(theme, { focused: true }, defaultTheme)
      )
      for (const size of ['sm', 'md', 'lg'] as const) {
        expect(getFieldBoxStyle(theme, size, { focused: true })).toEqual(
          getFieldBoxStyle(theme, size, { focused: true }, {}, defaultTheme)
        )
        expect(getFieldTextStyle(theme, size)).toEqual(getFieldTextStyle(theme, size, {}, defaultTheme))
      }
      expect(getFieldLabelStyle(theme)).toEqual(getFieldLabelStyle(theme, false, defaultTheme))
      expect(getFieldHelperStyle(theme, 'error')).toEqual(getFieldHelperStyle(theme, 'error', defaultTheme))
    }
    // The constants other components import are still the kit's own values.
    expect(fieldRadius).toBe(borderRadius.l)
    expect(getFieldRadius()).toBe(fieldRadius)
    expect(getFieldSizes()).toBe(fieldSizes)
    expect(fieldSizes.md.text).toBe(typography.body)
    expect(fieldSizes.sm.text).toBe(typography.small)
    expect(getFieldPalette('light').borderFocus).toBe(colors.border.light.focus)
  })

  it('takes its colours from the brand', () => {
    const palette = getFieldPalette('light', brand)
    expect(palette.borderFocus).toBe(brand.colors.border.light.focus)
    expect(palette.borderFocus).not.toBe(colors.border.light.focus)
    expect(palette.error).toBe(brand.colors.fg.light.error)
    expect(palette.label).toBe(brand.colors.text.light.secondary)
    expect(getFieldBorderColor('light', { error: true }, brand)).toBe(brand.colors.border.light.error)
    expect(getFieldFocusRing('light', false, brand)).not.toBe(getFieldFocusRing('light'))
    expect(getFieldHelperStyle('dark', 'error', brand).color).toBe(brand.colors.fg.dark.error)
  })

  it('takes its type, sizes and corners from the brand', () => {
    expect(getFieldRadius(brand)).toBe(brand.borderRadius.l)
    expect(getFieldBoxStyle('light', 'md', {}, {}, brand).borderRadius).toBe(13)
    expect(getFieldSizes(brand).md.text.fontSize).toBe(17)
    // Heights and paddings are not the brand's to change.
    expect(getFieldSizes(brand).md.height).toBe(fieldSizes.md.height)
    expect(getFieldTextStyle('light', 'md', {}, brand)).toMatchObject({
      fontFamily: 'Brand_400Regular',
      fontSize: 17,
    })
    // One face per weight: the label is the medium face at weight 400.
    expect(getFieldLabelStyle('light', false, brand)).toMatchObject({
      fontFamily: 'Brand_500Medium',
      fontWeight: '400',
    })
  })
})

describe('Input and a brand', () => {
  it('is unchanged without one', () => {
    expect(input()).toEqual(input(defaultTheme))
    expect(getFocusBoxShadow('focused', 'dark')).toBe(getFocusBoxShadow('focused', 'dark', defaultTheme))
  })

  it('draws the box, text, label and helper from the brand', () => {
    const styles = input(brand)
    expect(styles.input.borderColor).toBe(brand.colors.border.light.default)
    expect(styles.input.borderRadius).toBe(13)
    expect(styles.inputText.color).toBe(brand.colors.text.light.primary)
    expect(styles.inputText.fontFamily).toBe('Brand_400Regular')
    expect(styles.label.color).toBe(brand.colors.text.light.secondary)
    expect(styles.iconColor).toBe(brand.colors.icon.light.muted)
    const errored = getInputStyles('error', 'classic', false, false, 'light', 'md', false, false, false, false, brand)
    expect(errored.helperText.color).toBe(brand.colors.fg.light.error)
    expect(errored.input.borderColor).toBe(brand.colors.border.light.error)
  })

  it('joins an addon with the brand corners', () => {
    const styles = getInputStyles('default', 'classic', false, true, 'light', 'md', false, false, false, false, brand)
    expect(styles.externalAddonContainer?.borderTopLeftRadius).toBe(13)
    expect(styles.externalAddonContainer?.backgroundColor).toBe(brand.colors.bg.light.muted)
  })
})
