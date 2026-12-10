/**
 * Table under a brand: the table, its cells, headings and expanded rows take
 * their colours, faces, sizes and corners from the theme the builders are
 * handed, and the kit's own when they are handed none.
 */

import { describe, expect, it } from 'vitest'
import { getTableStyles } from '../Table.styles'
import { getIconCellStyles, getSelectionCellStyles, getTableCellStyles, getTextCellStyles } from '../TableCell.styles'
import { getTableColumnHeaderStyles } from '../TableColumnHeader.styles'
import { getExpandedTableRowStyles } from '../ExpandedTableRow.styles'
import { createTheme, defaultTheme } from '../../../theme/createTheme'
import { colors } from '../../../tokens/colors'

const brand = createTheme({
  colors: {
    primary: { 300: '#6bbfb3', 400: '#39a497', 500: '#07877a', 600: '#056f64', 700: '#04574f', 800: '#033f39' },
    text: { light: { primary: '#1d1b16', secondary: '#4c483f', tertiary: '#7a7468' } },
    bg: { light: { default: '#fffdf8', subtle: '#f6f4ef' } },
    border: { light: { default: '#d9d4c7' } },
    icon: { light: { muted: '#9a9486' } },
  },
  fonts: { body: { 400: 'Barlow_400Regular', 500: 'Barlow_500Medium' } },
  fontScale: { step2: 13 },
  radii: { md: 8 },
})

describe('Table and a brand', () => {
  it('is unchanged without one', () => {
    for (const theme of ['light', 'dark'] as const) {
      expect(getTableStyles(theme)).toEqual(getTableStyles(theme, false, defaultTheme))
      expect(getTableStyles(theme, true)).toEqual(getTableStyles(theme, true, defaultTheme))
      for (const type of ['text-default', 'interactive-default', 'interactive-focused', 'interactive-error', 'actions', 'icon-open'] as const) {
        expect(getTableCellStyles(type, 'default', 'left', theme, 120)).toEqual(
          getTableCellStyles(type, 'default', 'left', theme, 120, defaultTheme)
        )
      }
      expect(getTableCellStyles('interactive-default', 'disabled', 'left', theme)).toEqual(
        getTableCellStyles('interactive-default', 'disabled', 'left', theme, undefined, defaultTheme)
      )
      expect(getTableColumnHeaderStyles('default', 'left', theme, 120)).toEqual(
        getTableColumnHeaderStyles('default', 'left', theme, 120, defaultTheme)
      )
      for (const variant of ['default', 'variant2'] as const) {
        expect(getExpandedTableRowStyles(variant, theme)).toEqual(getExpandedTableRowStyles(variant, theme, defaultTheme))
      }
    }
    expect(getTableStyles('light').container.backgroundColor).toBe(colors.bg.light.default)
    expect(getTableStyles('light').container.borderRadius).toBe(defaultTheme.borderRadius.m)
    expect(getTableCellStyles('text-default').text?.color).toBe(colors.text.light.primary)
  })

  it('grounds, rules and rounds the table with the brand', () => {
    const table = getTableStyles('light', false, brand)
    expect(table.container.backgroundColor).toBe('#fffdf8')
    expect(table.container.borderRadius).toBe(8)
    expect(table.stackedContainer.borderRadius).toBe(8)
    expect(table.header.borderBottomColor).toBe('#d9d4c7')
    expect(table.footer.backgroundColor).toBe('#fffdf8')
  })

  it('sets cells in the brand ink, face and size', () => {
    const cell = getTableCellStyles('text-default', 'default', 'left', 'light', undefined, brand)
    expect(cell.container.borderBottomColor).toBe('#d9d4c7')
    expect(cell.text).toMatchObject({ color: '#1d1b16', fontFamily: 'Barlow_400Regular', fontWeight: '400', fontSize: 13 })
    expect(cell.descriptionText?.color).toBe('#7a7468')
    expect(getTableCellStyles('text-default').text?.fontSize).toBe(defaultTheme.fontSize.sm)
    expect(getTextCellStyles('default', 'left', 'light', undefined, brand).text?.color).toBe('#1d1b16')
    expect(getIconCellStyles('icon-open', 'light', undefined, brand).iconColor).toBe('#9a9486')
    expect(getSelectionCellStyles('checkbox-only', 'light', undefined, brand).container.borderBottomColor).toBe('#d9d4c7')
  })

  it('draws interactive cell states from the brand', () => {
    const hover = getTableCellStyles('interactive-hover', 'default', 'left', 'light', undefined, brand)
    expect(hover.container.backgroundColor).toBe('#f6f4ef')
    // The focus edge is a ring on web and a border on native; either way it is the brand's.
    const focused = JSON.stringify(getTableCellStyles('interactive-focused', 'default', 'left', 'light', undefined, brand).container)
    expect(focused).toContain(brand.colors.border.light.focus)
    expect(brand.colors.border.light.focus).not.toBe(colors.border.light.focus)
  })

  it('sets headings in the brand face for their weight', () => {
    const header = getTableColumnHeaderStyles('default', 'left', 'light', undefined, brand)
    expect(header.text).toMatchObject({ color: '#7a7468', fontFamily: 'Barlow_500Medium', fontWeight: '400' })
    expect(header.container.borderBottomColor).toBe('#d9d4c7')
    expect(header.iconColor).toBe('#9a9486')
    expect(getTableColumnHeaderStyles().text).toMatchObject({ fontFamily: defaultTheme.fontFamily.body, fontWeight: '500' })
  })

  it('carries the brand into an expanded row', () => {
    const row = getExpandedTableRowStyles('variant2', 'light', brand)
    expect(row.container.backgroundColor).toBe('#f6f4ef')
    expect(row.container.borderBottomColor).toBe('#d9d4c7')
    expect(row.title).toMatchObject({ color: '#1d1b16', fontFamily: 'Barlow_500Medium' })
    expect(row.infoLabel?.color).toBe('#7a7468')
    expect(getExpandedTableRowStyles('default', 'light', brand).fieldValue?.color).toBe('#4c483f')
  })
})
