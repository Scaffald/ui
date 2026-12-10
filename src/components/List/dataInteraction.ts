/**
 * Shared interaction and surface treatment for the data-display family
 * (Table, List, ListItem, Pagination, Lane, Kanban, NotificationListItem).
 * Scaffald/SaaS#1483.
 *
 * - **Rows are ruled, not boxed.** A data row sits on the page ground with a
 *   hairline beneath it. `ruleColor` is that hairline: `border.light.default`
 *   on light, the quieter `border.dark.subtle` on dark, where
 *   `border.dark.default` (a 3.4:1 control edge) turns a table into a grid of
 *   bright stripes.
 * - **Hover / press are washes**, not opacity: `bg.subtle` on hover and
 *   `bg.muted` on press, so the text never fades while you press it.
 * - **Focus** is a 2px teal ring offset by 2px of ground (`border.focus`,
 *   the interactive accent — #983), on keyboard focus only.
 * - **Motion** is colour only, 100ms ease-out.
 * - **Figures** are tabular and lining, so columns of numbers align.
 */

import { useMemo } from 'react'
import { Platform, type TextStyle, type ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import { duration, easing } from '../../tokens/animations'
import { useInteractiveState } from '../../hooks/useInteractiveState'
import { useFocusVisible } from '../../platform/web/useFocusVisible'
import { webStyle } from '../../utils/webStyles'

const isWeb = Platform.OS === 'web'

const curve = `${duration.fastest}ms ${easing.easeOut}`
const MOTION = ['background-color', 'border-color', 'color', 'box-shadow']
  .map((prop) => `${prop} ${curve}`)
  .join(', ')

/** Lining, tabular figures — every number in a data view. */
export const tabularNums: TextStyle = { fontVariant: ['lining-nums', 'tabular-nums'] }

/** The hairline under a ruled row. */
export function ruleColor(theme: ResolvedThemeMode, { colors }: Theme = defaultTheme): string {
  return theme === 'dark' ? colors.border.dark.subtle : colors.border.light.default
}

/** Row washes: resting, hovered (web), pressed, selected. */
export function rowSurface(
  theme: ResolvedThemeMode,
  { hovered = false, pressed = false, selected = false }: { hovered?: boolean; pressed?: boolean; selected?: boolean } = {},
  { colors }: Theme = defaultTheme
): string {
  if (selected) return colors.bg[theme].selected
  if (pressed) return colors.bg[theme].muted
  if (hovered) return colors.bg[theme].subtle
  return 'transparent'
}

export interface DataInteraction {
  isHovered: boolean
  isFocusVisible: boolean
  interactiveProps: {
    onMouseEnter?: () => void
    onMouseLeave?: () => void
    onFocus?: () => void
    onBlur?: () => void
  }
}

/** Hover + keyboard-only focus for one pressable row or control. */
export function useDataInteraction(disabled = false): DataInteraction {
  const { isHovered, interactiveProps } = useInteractiveState(disabled)
  const { isFocusVisible, focusVisibleProps } = useFocusVisible()

  const merged = useMemo(() => {
    if (!isWeb) return {}
    return {
      onMouseEnter: interactiveProps.onMouseEnter,
      onMouseLeave: interactiveProps.onMouseLeave,
      onFocus: () => {
        interactiveProps.onFocus?.()
        focusVisibleProps.onFocus?.()
      },
      onBlur: () => {
        interactiveProps.onBlur?.()
        focusVisibleProps.onBlur?.()
      },
    }
  }, [interactiveProps, focusVisibleProps])

  return {
    isHovered: isWeb && isHovered && !disabled,
    isFocusVisible: isWeb && isFocusVisible && !disabled,
    interactiveProps: merged,
  }
}

/** 2px of ground, then 2px of teal. Web only. `inset` keeps it inside a row. */
export function focusRing(
  theme: ResolvedThemeMode,
  { inset = false, ground }: { inset?: boolean; ground?: string } = {},
  { colors }: Theme = defaultTheme
): ViewStyle {
  if (!isWeb) return {}
  const focus = colors.border[theme].focus
  if (inset) return { boxShadow: `inset 0 0 0 2px ${focus}` } as ViewStyle
  const gap = ground ?? colors.bg[theme].default
  return { boxShadow: `0 0 0 2px ${gap}, 0 0 0 4px ${focus}` } as ViewStyle
}

/** No browser outline (the ring replaces it), a pointer, and the colour transition. */
export function interactiveWebBase(disabled = false): ViewStyle {
  return webStyle({
    outlineStyle: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: MOTION,
  })
}
