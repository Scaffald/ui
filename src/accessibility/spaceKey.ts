/**
 * The space bar, for a control whose role is not `button`.
 *
 * React Native Web presses a `Pressable` on Enter whatever its role, but on
 * Space only when the role is `button`. A switch, checkbox, radio or tab
 * therefore ignored the one key a keyboard user is told to press, and the
 * page scrolled instead.
 *
 * Spread the result on the `Pressable`. It composes with the press handling
 * already there, and does nothing on native.
 */
import { Platform } from 'react-native'

interface SpaceKeyEvent {
  key: string
  repeat?: boolean
  target?: unknown
  currentTarget?: unknown
  preventDefault: () => void
}

export function spaceKeyProps(
  onSpace: (() => void) | undefined,
  disabled = false
): { onKeyDown?: (event: SpaceKeyEvent) => void } {
  if (Platform.OS !== 'web' || !onSpace || disabled) return {}
  return {
    onKeyDown: (event) => {
      if (event.key !== ' ') return
      // A field or button drawn inside the control keeps its own space bar.
      if (event.target !== event.currentTarget) return
      event.preventDefault()
      if (!event.repeat) onSpace()
    },
  }
}
