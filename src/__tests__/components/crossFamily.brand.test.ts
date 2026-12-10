/**
 * Helpers shared across component families, under a brand.
 *
 * Each family's helpers take the theme as an optional last argument. These
 * check the builders and helpers that call into ANOTHER family (overlays into
 * the surface helpers, pagers into the data-view focus ring, the rich text
 * editor into the field anatomy) hand the brand on, and that with no theme
 * they return exactly what the kit's own tokens give.
 */

import { describe, expect, it } from 'vitest'
import { Platform } from 'react-native'
import { createTheme, defaultTheme } from '../../theme/createTheme'
import { colors } from '../../tokens/colors'
import { getModalStyles } from '../../components/Modal/Modal.styles'
import { getModalContentStyles } from '../../components/Modal/ModalContent.styles'
import { getModalActionsStyles } from '../../components/Modal/ModalActions.styles'
import { getModalHeaderStyles } from '../../components/Modal/ModalHeader.styles'
import {
  getPopoverFooterStyles,
  getPopoverHeaderStyles,
  getPopoverStyles,
} from '../../components/Popover/Popover.styles'
import { getSheetFooterStyles, getSheetHeaderStyles, getSheetStyles } from '../../components/Sheet/Sheet.styles'
import { getBackgroundColor, getBorderColor } from '../../components/Alert/Alert.utils'
import { getAlertStyles } from '../../components/Alert/Alert.styles'
import { getEditMenuStyles } from '../../components/EditMenu/EditMenu.styles'
import { getAppearanceThemeCardStyles } from '../../components/AppearanceThemeCard/AppearanceThemeCard.styles'
import { getActionSheetStyles } from '../../components/ActionSheet/ActionSheet.styles'
import { getBottomBarStyles } from '../../components/BottomBar/BottomBar.styles'
import { getBottomToolbarStyles } from '../../components/BottomToolbar/BottomToolbar.styles'
import { getStatusTone } from '../../components/StatusIndicator/statusTone'
import { focusRing } from '../../components/List/dataInteraction'
import { navFocusRing } from '../../components/Tabs/navInteraction'
import { getMenuItemStyle } from '../../components/AnchoredOverlay/menuSurface'
import {
  getFieldBoxStyle,
  getFieldHelperStyle,
  getFieldPalette,
  getFieldTextStyle,
} from '../../components/Input/field'
import { getFocusRingStyle as getSurfaceFocusRing } from '../../components/Card/surface'
import { quietPanel, quietStrip } from '../../tokens/surfaces'
import { getFocusRingStyles } from '../../accessibility/useFocusRing'
import { getCombinedFocusStyle, getFocusRingStyle } from '../../utils/focusRing'

const ramp = (hue: string) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [
      step,
      `#${hue}${String(step).padStart(4, '0')}`,
    ])
  )

const brand = createTheme({ colors: { primary: ramp('aa'), gray: ramp('99') } })

/**
 * The light surface fill is white, which is on no ramp, so ramps alone leave it
 * alone. This brand also names it, to show the fill is handed on too.
 */
const tinted = createTheme({
  colors: { primary: ramp('aa'), gray: ramp('99'), bg: { light: { default: '#fffaf5' } } },
})

/** The brand's value, which must not be the kit's: otherwise the test proves nothing. */
function differs<T>(brandValue: T, kitValue: T): T {
  expect(brandValue).not.toEqual(kitValue)
  return brandValue
}

const fill = differs(tinted.colors.bg.light.default, colors.bg.light.default)
const hairline = differs(brand.colors.border.light.default, colors.border.light.default)
const divider = differs(brand.colors.border.light.subtle, colors.border.light.subtle)
const scrim = brand.colors.bg.light.overlay
const focus = differs(brand.colors.border.light.focus, colors.border.light.focus)

describe('surface helpers called from other families', () => {
  it('Modal: the dialog, its header, content and actions take the brand surface', () => {
    const darkHairline = differs(brand.colors.border.dark.muted, colors.border.dark.muted)
    expect(getModalStyles('dark', 520, brand).container.borderColor).toBe(darkHairline)
    expect(getModalStyles('dark', 520).container.borderColor).toBe(colors.border.dark.muted)
    const modal = getModalStyles('light', 520, tinted)
    expect(modal.container.backgroundColor).toBe(fill)
    expect(modal.overlay.backgroundColor).toBe(scrim)
    expect(getModalContentStyles('default', 'light', tinted).container.backgroundColor).toBe(fill)
    const actions = getModalActionsStyles('center', 'light', tinted).container
    expect(actions.backgroundColor).toBe(fill)
    expect(actions.borderTopColor).toBe(divider)
    expect(getModalActionsStyles('center', 'light', brand).container.borderTopColor).toBe(divider)
    const header = JSON.stringify(getModalHeaderStyles('horizontal', 'light', tinted))
    expect(header).toContain(fill)
    expect(header).toContain(divider)

    expect(getModalStyles('light', 520)).toEqual(getModalStyles('light', 520, defaultTheme))
    expect(getModalStyles('light', 520).container.backgroundColor).toBe(colors.bg.light.default)
    expect(getModalStyles('dark').container.backgroundColor).toBe(colors.bg.dark.muted)
    expect(getModalContentStyles('default', 'light')).toEqual(getModalContentStyles('default', 'light', defaultTheme))
    expect(getModalContentStyles().container.backgroundColor).toBe(colors.bg.light.default)
    expect(getModalActionsStyles('center', 'dark')).toEqual(getModalActionsStyles('center', 'dark', defaultTheme))
    expect(getModalActionsStyles().container.borderTopColor).toBe(colors.border.light.subtle)
    expect(getModalHeaderStyles('horizontal', 'light')).toEqual(
      getModalHeaderStyles('horizontal', 'light', defaultTheme)
    )
  })

  it('Popover: the panel and its header and footer rules', () => {
    expect(getPopoverStyles('light', 320, undefined, undefined, 'default', tinted).container.backgroundColor).toBe(fill)
    expect(getPopoverStyles('light', 320, undefined, undefined, 'default', brand).container.borderColor).toBe(hairline)
    expect(getPopoverHeaderStyles('light', brand).header.borderBottomColor).toBe(divider)
    expect(getPopoverFooterStyles('light', 'right', brand).footer.borderTopColor).toBe(divider)

    expect(getPopoverStyles('light', 320).container.backgroundColor).toBe(colors.bg.light.default)
    expect(getPopoverStyles('light', 320).container.borderColor).toBe(colors.border.light.default)
    expect(getPopoverHeaderStyles('light')).toEqual(getPopoverHeaderStyles('light', defaultTheme))
    expect(getPopoverHeaderStyles('light').header.borderBottomColor).toBe(colors.border.light.subtle)
    expect(getPopoverFooterStyles('dark', 'left')).toEqual(getPopoverFooterStyles('dark', 'left', defaultTheme))
    expect(getPopoverFooterStyles('light', 'left').footer.borderTopColor).toBe(colors.border.light.subtle)
  })

  it('Sheet: the body, scrim and rules', () => {
    expect(getSheetStyles('light', 400, false, tinted).container.backgroundColor).toBe(fill)
    expect(getSheetStyles('dark', 400, false, brand).container.borderColor).toBe(brand.colors.border.dark.muted)
    expect(getSheetStyles('dark', 400, false).container.borderColor).toBe(colors.border.dark.muted)
    expect(getSheetHeaderStyles('light', brand).header.borderBottomColor).toBe(divider)
    expect(getSheetFooterStyles('light', 'right', 0, brand).footer.borderTopColor).toBe(divider)

    expect(getSheetStyles('light', 400, false).container.backgroundColor).toBe(colors.bg.light.default)
    expect(getSheetHeaderStyles('light').header.borderBottomColor).toBe(colors.border.light.subtle)
    expect(getSheetFooterStyles('light', 'right')).toEqual(getSheetFooterStyles('light', 'right', 0, defaultTheme))
    expect(getSheetFooterStyles('light', 'right').footer.borderTopColor).toBe(colors.border.light.subtle)
  })

  it('Alert, EditMenu and AppearanceThemeCard: fills and hairlines', () => {
    expect(getBackgroundColor('info', 'outline', 'light', tinted)).toBe(fill)
    expect(getBorderColor('info', 'outline', 'light', brand)).toBe(hairline)
    expect(getBackgroundColor('info', 'outline', 'light')).toBe(colors.bg.light.default)
    expect(getBorderColor('info', 'outline', 'light')).toBe(colors.border.light.default)

    expect(JSON.stringify(getAlertStyles('light', false, brand))).toContain(hairline)
    expect(getAlertStyles('light', false)).toEqual(getAlertStyles('light', false, defaultTheme))

    const darkHairline = differs(brand.colors.border.dark.muted, colors.border.dark.muted)
    expect(JSON.stringify(getEditMenuStyles('dark', undefined, brand))).toContain(darkHairline)
    expect(getEditMenuStyles('dark')).toEqual(getEditMenuStyles('dark', undefined, defaultTheme))

    const card = getAppearanceThemeCardStyles('light', false, false, tinted)
    expect(JSON.stringify(card)).toContain(fill)
    expect(JSON.stringify(card)).toContain(hairline)
    expect(getAppearanceThemeCardStyles('light', false, false)).toEqual(
      getAppearanceThemeCardStyles('light', false, false, defaultTheme)
    )
  })

  it('the quiet panel and strip (ActionSheet, BottomBar, BottomToolbar)', () => {
    expect(quietPanel('light', tinted).backgroundColor).toBe(fill)
    expect(quietPanel('light', brand).borderColor).toBe(hairline)
    expect(quietStrip('light', 'bottom', brand).borderTopColor).toBe(divider)
    expect(quietPanel('light')).toEqual(quietPanel('light', defaultTheme))
    expect(quietPanel('dark').backgroundColor).toBe(colors.bg.dark.default)
    expect(quietStrip('light', 'top')).toEqual(quietStrip('light', 'top', defaultTheme))
    expect(quietStrip('light', 'bottom').borderTopColor).toBe(colors.border.light.subtle)

    expect(JSON.stringify(getActionSheetStyles('light', brand))).toContain(hairline)
    expect(getActionSheetStyles('light')).toEqual(getActionSheetStyles('light', defaultTheme))
    expect(getBottomBarStyles('light', 'page', 0, brand).pill.borderTopColor).toBe(divider)
    expect(getBottomBarStyles('light', 'page', 0).pill.borderTopColor).toBe(colors.border.light.subtle)
    expect(getBottomToolbarStyles('light', brand).pill.borderTopColor).toBe(divider)
    expect(getBottomToolbarStyles('light')).toEqual(getBottomToolbarStyles('light', defaultTheme))
    expect(getBottomToolbarStyles('light').pill.borderTopColor).toBe(colors.border.light.subtle)
  })
})

describe('status tone (DeltaBadge, NotificationTag)', () => {
  // Neither caller has a style builder, so this is the helper as they call it.
  it('reads the brand ramp, and the kit ramp with no theme', () => {
    const kit = getStatusTone('accent', 'light')
    const branded = getStatusTone('accent', 'light', brand)
    expect(kit).toEqual(getStatusTone('accent', 'light', defaultTheme))
    expect(branded).not.toEqual(kit)
    expect(Object.values(branded)).toContain(brand.colors.primary[600])
    expect(Object.values(kit)).toContain(colors.primary[600])
    expect(Object.values(kit)).not.toContain(brand.colors.primary[600])

    const neutral = getStatusTone('neutral', 'light', brand)
    expect(neutral.softBg).toBe(differs(brand.colors.bg.light.muted, colors.bg.light.muted))
    expect(getStatusTone('neutral', 'light').softBg).toBe(colors.bg.light.muted)
  })
})

describe('focus rings (Pagination, CarouselPager, ListToolbar, SelectionCard)', () => {
  // These rings are drawn on web only; say so if the test platform is not web.
  const web = Platform.OS === 'web'

  it('runs on web, where the rings exist', () => {
    expect(web).toBe(true)
  })

  it('the data-view ring the pagers use', () => {
    // As Pagination and CarouselPager call it: no options, then the theme.
    expect(focusRing('light', undefined, brand)).toEqual({
      boxShadow: `0 0 0 2px ${brand.colors.bg.light.default}, 0 0 0 4px ${focus}`,
    })
    expect(focusRing('light', undefined, tinted)).toEqual({ boxShadow: `0 0 0 2px ${fill}, 0 0 0 4px ${focus}` })
    expect(focusRing('light')).toEqual({
      boxShadow: `0 0 0 2px ${colors.bg.light.default}, 0 0 0 4px ${colors.border.light.focus}`,
    })
    expect(focusRing('light')).toEqual(focusRing('light', undefined, defaultTheme))
  })

  it('the navigation ring ListToolbar uses', () => {
    expect(navFocusRing('light', true, undefined, brand)).toMatchObject({ outlineColor: focus, outlineOffset: 2 })
    expect(navFocusRing('light', true)).toMatchObject({ outlineColor: colors.border.light.focus, outlineOffset: 2 })
    expect(navFocusRing('light', true)).toEqual(navFocusRing('light', true, undefined, defaultTheme))
  })

  it('the surface ring SelectionCard and AppearanceThemeCard use', () => {
    const kit = getSurfaceFocusRing('light', true)
    const branded = getSurfaceFocusRing('light', true, undefined, brand)
    expect(kit).toEqual(getSurfaceFocusRing('light', true, 'none', defaultTheme))
    expect(branded).not.toEqual(kit)
    expect(JSON.stringify(branded)).toContain(focus)
  })

  it('the older focus helpers in utils and accessibility', () => {
    const brandPrimary = differs(brand.colors.primary[500], colors.primary[500])
    expect(getFocusRingStyles(true, {}, brand)).toEqual({ boxShadow: `0 0 0 2px ${brandPrimary}` })
    expect(getFocusRingStyles(true)).toEqual({ boxShadow: `0 0 0 2px ${colors.primary[500]}` })

    expect(getFocusRingStyle(true, false, 'base', 'light', brand)).toEqual({
      boxShadow: brand.focusRing.light.boxShadow,
    })
    expect(brand.focusRing.light.boxShadow).not.toBe(defaultTheme.focusRing.light.boxShadow)
    expect(getFocusRingStyle(true, false, 'base', 'light')).toEqual({
      boxShadow: defaultTheme.focusRing.light.boxShadow,
    })
    expect(getFocusRingStyle(true)).toEqual({ boxShadow: defaultTheme.boxShadows.focusBase })
    expect(getCombinedFocusStyle(true, false, 'card', 'light')).toEqual(
      getCombinedFocusStyle(true, false, 'card', 'light', defaultTheme)
    )
    expect(getCombinedFocusStyle(true, false, 'card', 'light', brand)).toEqual({
      boxShadow: `${brand.focusRing.light.boxShadow}, ${brand.boxShadows.s}`,
    })
  })
})

describe('field and menu helpers called from outside their family', () => {
  it('the field anatomy RichTextEditor wears', () => {
    const state = { focused: false, hovered: false, error: false, disabled: false }
    const kitPalette = getFieldPalette('light')
    const brandPalette = getFieldPalette('light', brand)
    expect(kitPalette).toEqual(getFieldPalette('light', defaultTheme))
    expect(brandPalette).not.toEqual(kitPalette)

    const box = getFieldBoxStyle('light', 'md', state, { multiline: true }, brand)
    expect(box.borderColor).toBe(differs(brandPalette.border, kitPalette.border))
    expect(box.backgroundColor).toBe(brandPalette.background)
    expect(getFieldBoxStyle('light', 'md', state, { multiline: true }, tinted).backgroundColor).toBe(fill)
    const kitBox = getFieldBoxStyle('light', 'md', state, { multiline: true })
    expect(kitBox).toEqual(getFieldBoxStyle('light', 'md', state, { multiline: true }, defaultTheme))
    expect(kitBox.borderColor).toBe(kitPalette.border)

    expect(getFieldTextStyle('light', 'md', { disabled: false }, brand).color).toBe(
      differs(brandPalette.text, kitPalette.text)
    )
    expect(getFieldTextStyle('light', 'md', { disabled: false }).color).toBe(kitPalette.text)
    expect(getFieldHelperStyle('light', undefined, brand).color).toBe(differs(brandPalette.helper, kitPalette.helper))
    expect(getFieldHelperStyle('light')).toEqual(getFieldHelperStyle('light', 'default', defaultTheme))
  })

  it('the menu row AddressAutocomplete uses', () => {
    const state = { active: true, pressed: false }
    const kit = getMenuItemStyle('light', state)
    expect(kit).toEqual(getMenuItemStyle('light', state, defaultTheme))
    expect(getMenuItemStyle('light', state, brand)).not.toEqual(kit)
  })
})
