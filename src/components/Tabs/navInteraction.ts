/**
 * Shared interaction treatment for the navigation & layout family
 * (Tabs, Sidebar, Breadcrumb, ListToolbar, ScreenHeader, BottomToolbar).
 * Scaffald/SaaS#1483.
 *
 * - **Focus** is a 2px ring offset by 2px, in `border[theme].focus` (teal, the
 *   interactive accent — #983). It shows on keyboard focus only
 *   (`:focus-visible` semantics), never on a click or a tap.
 * - **Motion** is colour only, 100ms ease-out. Nothing slides or scales.
 * - **State reaches the DOM.** React Native Web 0.21 ignores
 *   `accessibilityState`; it maps `aria-*` props. `navA11yState` emits both,
 *   so a selected tab is announced as selected on web as well as native.
 *
 * Mirrors the controls family's treatment so a tab and a button answer the
 * keyboard the same way.
 */

import { useMemo } from 'react'
import { Platform, type AccessibilityState, type ViewStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { duration, easing } from '../../tokens/animations'
import { useInteractiveState } from '../../hooks/useInteractiveState'
import { useFocusVisible } from '../../platform/web/useFocusVisible'
import { defaultTheme, type Theme } from '../../theme/createTheme'

const isWeb = Platform.OS === 'web'

/** The family's one transition: colour and ring, never layout. */
export const NAV_TRANSITION = ['background-color', 'border-color', 'color', 'box-shadow', 'opacity']
  .map((prop) => `${prop} ${duration.fastest}ms ${easing.easeOut}`)
  .join(', ')

export interface NavInteraction {
  /** Pointer is over the element (web only). */
  isHovered: boolean
  /** Focused from the keyboard — draw the ring. Always false on native. */
  isFocusVisible: boolean
  /** Spread on the element that receives focus. */
  interactiveProps: {
    onMouseEnter?: () => void
    onMouseLeave?: () => void
    onFocus?: () => void
    onBlur?: () => void
  }
}

/** Hover + keyboard-only focus for one navigation target. */
export function useNavInteraction(disabled = false): NavInteraction {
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

/**
 * The keyboard focus ring, web only. `inset` draws it inside the element's
 * box, for targets that sit flush against a clipping edge (a tab strip's
 * hairline, a full-bleed sidebar row).
 */
export function navFocusRing(
  theme: ResolvedThemeMode,
  visible: boolean,
  options?: { inset?: boolean },
  /** From `useThemeContext().tokens`: the brand's colours. */
  { colors }: Theme = defaultTheme
): ViewStyle {
  if (!isWeb || !visible) return {}
  return {
    outlineStyle: 'solid',
    outlineWidth: 2,
    outlineColor: colors.border[theme].focus,
    outlineOffset: options?.inset ? -2 : 2,
  } as ViewStyle
}

/** Web-only base: no UA outline (we draw our own), a pointer, and the motion. */
export function navWebBase(disabled = false): ViewStyle {
  if (!isWeb) return {}
  return {
    outlineStyle: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: NAV_TRANSITION,
  } as unknown as ViewStyle
}

export interface NavA11yStateInput {
  disabled?: boolean
  selected?: boolean
  expanded?: boolean
}

/**
 * `accessibilityState` for native plus the matching `aria-*` props for web.
 * Keys left undefined are omitted, so nothing announces a state it lacks.
 */
export function navA11yState(state: NavA11yStateInput): {
  accessibilityState: AccessibilityState
  'aria-disabled'?: boolean
  'aria-selected'?: boolean
  'aria-expanded'?: boolean
} {
  const accessibilityState: AccessibilityState = {}
  const props: ReturnType<typeof navA11yState> = { accessibilityState }
  if (state.disabled !== undefined) {
    accessibilityState.disabled = state.disabled
    props['aria-disabled'] = state.disabled
  }
  if (state.selected !== undefined) {
    accessibilityState.selected = state.selected
    props['aria-selected'] = state.selected
  }
  if (state.expanded !== undefined) {
    accessibilityState.expanded = state.expanded
    props['aria-expanded'] = state.expanded
  }
  return props
}
