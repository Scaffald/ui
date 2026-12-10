/**
 * Tabs component styles
 * All styles mapped from Figma Forsured Design System
 */

import { Platform } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import type { TabType, TabColor, TabSize, TabOrientation, TabStyleConfig } from './Tabs.types'
import { defaultTheme, type Theme } from '../../theme/createTheme'

/**
 * The size matrix. Height steps 32 / 36 / 44 (44 is the touch-comfortable
 * target); the label steps 12.5 → 14 → 14 and the glyph 14 → 16 → 18, so a
 * small strip reads as secondary navigation rather than a scaled-down large
 * one. Icon-to-label gap tracks the glyph.
 */
const sizeConfig = {
  sm: {
    height: 32,
    width: 115, // Vertical width
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    gap: spacing[6],
    iconSize: 14,
    text: 'sm', // 12.5
    leading: 'sm', // 19
    fontWeight: fontWeight.medium,
  },
  md: {
    height: 36,
    width: 125, // Vertical width
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    gap: spacing[6],
    iconSize: 16,
    text: 'md', // 14
    leading: 'sm', // 19 — a tab label is one line; the body 22 leaves it floating
    fontWeight: fontWeight.medium,
  },
  lg: {
    height: 44,
    width: 136, // Vertical width
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[10],
    gap: spacing[8],
    iconSize: 18,
    text: 'md', // 14
    leading: 'md', // 22
    fontWeight: fontWeight.medium,
  },
} as const

/** Glyph size for a tab of this size. */
export function getTabIconSize(size: TabSize): number {
  return sizeConfig[size].iconSize
}

/**
 * Get tab container styles for Tabs root component
 */
export function getTabsStyles(
  orientation: TabOrientation,
  fullWidth: boolean,
  _theme: ResolvedThemeMode = 'light'
): ViewStyle {
  return {
    flexDirection: orientation === 'horizontal' ? 'row' : 'column',
    ...(fullWidth && { width: '100%' }),
  }
}

/**
 * Get tab list container styles (for triggers only in horizontal layout)
 *
 * Every type draws one continuous rule for its strip, so the strip reads as a
 * single object rather than a row of separately underlined words:
 *
 * - default / line: a 1px hairline along the strip's edge; the selected tab's
 *   2px indicator overlaps it by a pixel.
 * - shadow: a recessed track (`bg.muted`) the selected tab sits raised in —
 *   a segmented control.
 * - folder: the hairline the folder tabs stand on (see the trigger).
 */
export function getTabListStyles(
  orientation: TabOrientation,
  theme: ResolvedThemeMode = 'light',
  options?: { gap?: number; wrap?: boolean; type?: TabType },
  /** From `useThemeContext().tokens`: the brand's colours and corners. */
  tokens: Theme = defaultTheme
): ViewStyle {
  const { colors, borderRadius } = tokens
  const isHorizontal = orientation === 'horizontal'
  const type = options?.type ?? 'default'
  const folder = type === 'folder' && isHorizontal
  const track = type === 'shadow'
  const ruled = type === 'default' || type === 'line'
  const gap =
    options?.gap ??
    (isHorizontal ? (folder || track ? spacing[2] : spacing[4]) : track ? spacing[2] : 0)
  return {
    flexDirection: isHorizontal ? 'row' : 'column',
    alignItems: isHorizontal ? (folder ? 'flex-end' : 'stretch') : 'stretch',
    width: isHorizontal && !track ? '100%' : undefined,
    ...(isHorizontal && track && { alignSelf: 'flex-start' as const }),
    // Folder tabs sit on a hairline; the selected tab paints over it so it
    // reads as attached to the panel beneath.
    ...(folder && { borderBottomWidth: 1, borderBottomColor: colors.border[theme].default }),
    ...(ruled &&
      (isHorizontal
        ? { borderBottomWidth: 1, borderBottomColor: colors.border[theme].default }
        : { borderRightWidth: 1, borderRightColor: colors.border[theme].default })),
    ...(track && {
      backgroundColor: colors.bg[theme].muted,
      borderRadius: borderRadius.l,
      padding: spacing[2],
    }),
    // Wrapping beats clipping. A row of five tabs on a 390px screen ran its
    // last one half off the right edge with nothing saying the strip
    // continued — so "Audit Log" read as the end of the list rather than a
    // tab you could reach. Two lines of tabs shows all five.
    //
    // Same call as the filter chip strip: an item scrolled out of frame is an
    // item the user does not know exists, and a tab is a navigation target.
    ...(options?.wrap && isHorizontal && { flexWrap: 'wrap' as const }),
    ...(gap > 0 && { gap }),
  }
}

/**
 * Get tab trigger styles based on variant, size, orientation, state, and theme
 */
export function getTabTriggerStyles(
  type: TabType,
  color: TabColor,
  size: TabSize,
  orientation: TabOrientation,
  isSelected: boolean,
  isDisabled: boolean,
  isHovered: boolean,
  iconOnly: boolean,
  theme: ResolvedThemeMode = 'light',
  triggerSizing: 'auto' | 'equal' | 'fixed' = 'auto',
  /** From `useControlScale()`: grows the height with the system text size. */
  controlScale: number = 1,
  /** From `useThemeContext().tokens`: the brand's colours, type and corners. */
  tokens: Theme = defaultTheme
): TabStyleConfig {
  const { colors, borderRadius, typography, boxShadows } = tokens
  const sizeStyles = {
    ...sizeConfig[size],
    height: sizeConfig[size].height * controlScale,
    // The label's size is a name on the theme's scale, so a brand's sizes reach it.
    fontSize: tokens.fontSize[sizeConfig[size].text],
    lineHeight: tokens.lineHeight[sizeConfig[size].leading],
  }
  const isHorizontal = orientation === 'horizontal'
  const selected = isSelected && !isDisabled
  const hovered = isHovered && !isSelected && !isDisabled

  // Base container styles
  const container: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: isHorizontal ? 'center' : 'flex-start',
    gap: sizeStyles.gap,
    paddingHorizontal: iconOnly ? spacing[8] : sizeStyles.paddingHorizontal,
    paddingVertical: sizeStyles.paddingVertical,
    // Prevent container from growing/shrinking based on content by default
    flexShrink: 0,
    flexGrow: 0,
    ...(isHorizontal
      ? {
          height: sizeStyles.height,
          minHeight: sizeStyles.height,
          // Width handling based on triggerSizing prop
          ...(triggerSizing === 'equal'
            ? {
                flex: 1, // Equal width for all tabs
                flexGrow: 1,
                flexShrink: 1,
              }
            : triggerSizing === 'fixed'
              ? {
                  // Fixed width based on size (horizontal only)
                  width: sizeStyles.width,
                  minWidth: sizeStyles.width,
                }
              : {
                  // Auto - width based on content, but with min constraint
                  minWidth: iconOnly ? sizeStyles.height : undefined,
                }),
        }
      : {
          width: sizeStyles.width,
          minWidth: sizeStyles.width,
          minHeight: sizeStyles.height,
        }),
  }

  // Text styles
  const text: TextStyle = {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: sizeStyles.fontSize,
    fontWeight: sizeStyles.fontWeight,
    lineHeight: sizeStyles.lineHeight,
    textAlign: isHorizontal ? 'center' : 'left',
    // Labels carry counts ("Completed · 0"). The folder tabs set them in the
    // serif, whose default old-style figures made 0 read as "o" and 1 as "ı"
    // (Scaffald/SaaS#1101); lining, tabular figures also keep a tab's width
    // steady as its count changes.
    fontVariant: ['lining-nums', 'tabular-nums'],
  }

  // Label colour. Unselected labels sit at `secondary` (tertiary read as
  // disabled against the warm ground); hover lifts them to `primary`, the
  // selected tab is `primary` or, for color="primary", the teal emphasis.
  let textColor: string
  if (isDisabled) {
    textColor = colors.text[theme].disabled
  } else if (isSelected) {
    textColor = color === 'primary' ? colors.text[theme].emphasis : colors.text[theme].primary
  } else if (hovered) {
    textColor = colors.text[theme].primary
  } else {
    textColor = colors.text[theme].secondary
  }

  // The selected indicator: teal for color="primary", the text colour for
  // gray, so the rule and the label always agree.
  const indicator = color === 'primary' ? colors.border[theme].focus : colors.text[theme].primary

  let backdrop: ViewStyle | undefined

  if (type === 'default' || type === 'line') {
    // Underline tabs. Every tab carries a 2px edge so selecting one never
    // shifts the row; unselected edges are transparent and the strip's 1px
    // hairline shows through (see getTabListStyles). The -1 margin lays the
    // 2px indicator over that hairline. Hover fills the tab with a quiet tint
    // so the target is legible before the click. `line` is the same tab
    // without the hover fill.
    const edge = selected ? indicator : hovered ? colors.border[theme].default : 'transparent'
    if (isHorizontal) {
      container.borderBottomWidth = 2
      container.borderBottomColor = edge
      container.marginBottom = -1
      container.borderTopLeftRadius = borderRadius.xs
      container.borderTopRightRadius = borderRadius.xs
    } else {
      container.borderRightWidth = 2
      container.borderRightColor = edge
      container.marginRight = -1
      container.borderTopLeftRadius = borderRadius.xs
      container.borderBottomLeftRadius = borderRadius.xs
    }
    container.backgroundColor =
      type === 'default' && hovered ? colors.bg[theme].subtle : 'transparent'
  } else if (type === 'folder') {
    // Folder type — the SCF prototype's tab: a bordered shape with rounded
    // top corners, leaning back very slightly (perspective 12px, 1.4° about
    // its bottom edge) so the row reads as index-card tabs rather than
    // buttons. The shape is a layer behind the label (`backdrop`), so the
    // label stays flat; the strip draws the hairline (see getTabListStyles),
    // the selected tab overlaps it by a pixel and paints its own bottom edge
    // in the panel colour, so tab and panel read as one surface. Unselected
    // tabs sit on the ground a step back, with an inset shadow at the foot on
    // web; hovering lifts one to the panel colour.
    //
    // Typography follows the prototype's folder tabs: the heading face at
    // body size, medium weight, accent when selected and the secondary text
    // colour otherwise.
    container.paddingHorizontal = size === 'sm' ? spacing[16] : spacing[20]
    container.paddingVertical = spacing[8]
    container.height = undefined
    container.minHeight = undefined
    container.marginBottom = -1
    container.zIndex = selected ? 2 : 1
    text.fontFamily = typography.h5.fontFamily
    text.fontWeight = fontWeight.medium
    // Accent-700 on the light panel; on the dark ground the same step is
    // near-invisible, so the selected label takes the ramp's light step.
    textColor = isDisabled
      ? colors.text[theme].disabled
      : selected
        ? theme === 'dark'
          ? colors.primary[300]
          : colors.primary[700]
        : hovered
          ? colors.text[theme].primary
          : colors.text[theme].secondary
    backdrop = {
      borderWidth: 1,
      borderColor: colors.border[theme].default,
      borderTopLeftRadius: borderRadius.l,
      borderTopRightRadius: borderRadius.l,
      borderBottomWidth: selected ? 1 : 0,
      borderBottomColor: colors.bg[theme].default,
      backgroundColor:
        selected || (isHovered && !isDisabled) ? colors.bg[theme].default : colors.bg[theme].subtle,
      transform: [{ perspective: 12 }, { rotateX: '1.4deg' }],
      transformOrigin: 'bottom',
      ...(Platform.OS === 'web' && {
        boxShadow: selected ? boxShadows.folderTabSelected : boxShadows.folderTab,
      }),
    }
    container.backgroundColor = 'transparent'
  } else if (type === 'shadow') {
    // Segmented: the selected tab is a raised chip inside the strip's
    // recessed track. Light raises it to white with the tabs shadow; dark
    // has no shadow to speak of, so it raises by tone (bg.emphasis).
    container.borderRadius = borderRadius.xs
    container.height = isHorizontal ? sizeStyles.height - spacing[4] : undefined
    container.minHeight = isHorizontal ? sizeStyles.height - spacing[4] : sizeStyles.height
    container.backgroundColor = selected
      ? theme === 'dark'
        ? colors.bg.dark.emphasis
        : colors.bg.light.default
      : hovered
        ? theme === 'dark'
          ? colors.bg.dark.subtle
          : colors.bg.light.subtle
        : 'transparent'
    if (selected && theme === 'light') {
      container.boxShadow = boxShadows.tabs
    }
  }

  text.color = textColor

  return {
    container,
    text,
    iconColor: textColor,
    ...(backdrop && { backdrop }),
  }
}

/**
 * Get styles for TabContent component
 */
export interface TabContentStyleConfig {
  container: ViewStyle
  content: TextStyle
  customContent: ViewStyle
}

export function getTabContentStyles(
  contentVariant: 'default' | 'bordered',
  theme: ResolvedThemeMode,
  tokens: Theme = defaultTheme
): TabContentStyleConfig {
  const { colors, borderRadius, typography } = tokens
  const container: ViewStyle = {
    paddingTop: spacing[12],
    gap: spacing[12],
  }

  // Add bordered variant styles
  if (contentVariant === 'bordered') {
    container.backgroundColor = colors.bg[theme].default
    container.borderWidth = 1
    container.borderColor = colors.border[theme].default
    container.borderRadius = borderRadius.l
    container.padding = spacing[16]
  }

  const content: TextStyle = {
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: typography.body.lineHeight,
    color: colors.text[theme].secondary,
  }

  const customContent: ViewStyle = {
    // Allow custom content to define its own styles
  }

  return {
    container,
    content,
    customContent,
  }
}
