/**
 * a11yState — one input, both platforms' state props (Scaffald/SaaS#638).
 *
 * React Native reads `accessibilityState` on iOS and Android. React Native Web
 * 0.21 has no mapping for that object at all: it maps `aria-*` props (and the
 * deprecated `accessibility*` singulars), so a control that only passes
 * `accessibilityState` renders its role on web but never its state. A screen
 * reader hears "checkbox", not "checkbox, checked".
 *
 * Spread the result onto the Pressable (or View) that carries the role:
 *
 * ```tsx
 * <Pressable
 *   accessibilityRole="checkbox"
 *   {...a11yState({ checked: indeterminate ? 'mixed' : checked, disabled })}
 * />
 * ```
 *
 * `pressed` (a toggle button's state) has no `accessibilityState` key and RN
 * native ignores `aria-pressed`, so it is emitted on web only; on native the
 * nearest equivalent is `selected`, which callers can pass alongside it.
 */

import { Platform } from 'react-native'
import type { AccessibilityState } from 'react-native'

export interface A11yStateInput {
  disabled?: boolean
  selected?: boolean
  /** `'mixed'` for an indeterminate checkbox. */
  checked?: boolean | 'mixed'
  busy?: boolean
  expanded?: boolean
  /** Toggle-button state. Web only (`aria-pressed`). */
  pressed?: boolean
}

export interface A11yStateProps {
  accessibilityState: AccessibilityState
  'aria-disabled'?: boolean
  'aria-selected'?: boolean
  'aria-checked'?: boolean | 'mixed'
  'aria-busy'?: boolean
  'aria-expanded'?: boolean
  'aria-pressed'?: boolean
}

/**
 * Returns `accessibilityState` (native) plus the matching `aria-*` props (web)
 * for every key that is defined in `state`. Undefined keys are left out, so a
 * control that is not a toggle never announces "not pressed".
 */
export function a11yState(state: A11yStateInput): A11yStateProps {
  const accessibilityState: AccessibilityState = {}
  const props: A11yStateProps = { accessibilityState }

  if (state.disabled !== undefined) {
    accessibilityState.disabled = state.disabled
    props['aria-disabled'] = state.disabled
  }
  if (state.selected !== undefined) {
    accessibilityState.selected = state.selected
    props['aria-selected'] = state.selected
  }
  if (state.checked !== undefined) {
    accessibilityState.checked = state.checked
    props['aria-checked'] = state.checked
  }
  if (state.busy !== undefined) {
    accessibilityState.busy = state.busy
    props['aria-busy'] = state.busy
  }
  if (state.expanded !== undefined) {
    accessibilityState.expanded = state.expanded
    props['aria-expanded'] = state.expanded
  }
  if (state.pressed !== undefined && Platform.OS === 'web') {
    props['aria-pressed'] = state.pressed
  }

  return props
}
