/** The toolbar search field under a brand. */

import { describe, expect, it } from 'vitest'
import { getToolbarSearchBarStyles } from '../ToolbarSearchBar.styles'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { brand } from '../../Input/__tests__/fieldBrand'

describe('ToolbarSearchBar and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getToolbarSearchBarStyles(theme, true, false, 1.2)).toEqual(
        getToolbarSearchBarStyles(theme, true, false, 1.2, defaultTheme)
      )
    }
    expect(getToolbarSearchBarStyles('light').iconColor).toBe(colors.icon.light.muted)
  })

  it('draws the field from the brand', () => {
    const styles = getToolbarSearchBarStyles('light', true, false, 1, brand)
    expect(styles.container.borderColor).toBe(brand.colors.border.light.focus)
    expect(styles.container.borderColor).not.toBe(colors.border.light.focus)
    expect(styles.container.borderRadius).toBe(13)
    expect(styles.iconButton.borderRadius).toBe(9)
    expect(styles.input.fontFamily).toBe('Brand_400Regular')
    expect(styles.placeholderColor).toBe(brand.colors.text.light.tertiary)
    // The box height is not the brand's to change.
    expect(styles.container.height).toBe(getToolbarSearchBarStyles('light').container.height)
  })
})
