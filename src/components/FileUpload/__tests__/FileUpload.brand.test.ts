/** The file upload label and drop zone under a brand. */

import { describe, expect, it } from 'vitest'
import { getDropZoneStyle, getDropZoneTextStyles, getFileUploadStyles } from '../FileUpload.styles'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { typography } from '../../../tokens/typography'
import { brand } from '../../Input/__tests__/fieldBrand'

describe('FileUpload and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getFileUploadStyles(theme, false)).toEqual(getFileUploadStyles(theme, false, defaultTheme))
      for (const state of [{}, { dragging: true }, { hovered: true }, { disabled: true }, { focused: true }]) {
        expect(getDropZoneStyle(theme, state)).toEqual(getDropZoneStyle(theme, state, defaultTheme))
      }
    }
    expect(getDropZoneTextStyles()).toEqual(getDropZoneTextStyles(defaultTheme))
    // What the drop zones drew from their module-level stylesheet before.
    expect(getDropZoneTextStyles()).toEqual({
      message: {
        fontFamily: typography.smallMedium.fontFamily,
        fontSize: typography.body.fontSize,
        fontWeight: typography.smallMedium.fontWeight,
        lineHeight: typography.body.lineHeight,
        textAlign: 'center',
      },
      helperText: {
        fontFamily: typography.small.fontFamily,
        fontSize: typography.small.fontSize,
        lineHeight: typography.small.lineHeight,
        textAlign: 'center',
      },
    })
  })

  it('takes its colours, type and corners from the brand', () => {
    expect(getFileUploadStyles('light', false, brand).label).toMatchObject({
      fontFamily: 'Brand_500Medium',
      color: brand.colors.text.light.secondary,
    })
    expect(getFileUploadStyles('dark', false, brand).error.color).toBe(brand.colors.fg.dark.error)
    const held = getDropZoneStyle('light', { dragging: true }, brand)
    expect(held.container.borderColor).toBe(brand.colors.border.light.focus)
    expect(held.container.borderColor).not.toBe(colors.border.light.focus)
    expect(held.container.borderRadius).toBe(13)
    expect(held.iconColor).toBe(brand.colors.fg.light.selected)
    expect(getDropZoneTextStyles(brand).message).toMatchObject({ fontFamily: 'Brand_500Medium', fontSize: 17 })
  })
})
