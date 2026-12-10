/** The dropdown trigger, menu and rows under a brand. */

import { describe, expect, it } from 'vitest'
import { getDropdownDarkStyles, getDropdownStyles } from '../Dropdown.styles'
import { defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'
import { brand } from '../../Input/__tests__/fieldBrand'

describe('Dropdown and a brand', () => {
  it('is unchanged without one', () => {
    expect(getDropdownStyles()).toEqual(getDropdownStyles('light', defaultTheme))
    expect(getDropdownStyles('dark')).toEqual(getDropdownStyles('dark', defaultTheme))
    expect(getDropdownDarkStyles()).toEqual(getDropdownStyles('dark'))
    expect(getDropdownStyles('light').itemActive.backgroundColor).toBe(colors.bg.light.selected)
  })

  it('takes its colours, type and corners from the brand', () => {
    const styles = getDropdownStyles('light', brand)
    expect(styles.trigger.backgroundColor).toBe(brand.colors.fg.light.default)
    expect(styles.menu.borderColor).toBe(brand.colors.border.light.default)
    expect(styles.menu.borderRadius).toBe(13)
    expect(styles.item.borderRadius).toBe(9)
    expect(styles.itemActive.backgroundColor).toBe(brand.colors.bg.light.selected)
    expect(styles.itemActive.backgroundColor).not.toBe(colors.bg.light.selected)
    expect(styles.checkboxChecked.backgroundColor).toBe(brand.colors.fg.light.selected)
    expect(styles.itemText).toMatchObject({ fontFamily: 'Brand_400Regular', fontSize: 17 })
    expect(styles.triggerText).toMatchObject({ fontFamily: 'Brand_500Medium', fontWeight: '400' })
    expect(styles.iconColor).toBe(brand.colors.icon.light.muted)
    expect(getDropdownDarkStyles(brand).menu.backgroundColor).toBe(brand.colors.bg.dark.muted)
  })
})
