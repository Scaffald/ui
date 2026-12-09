import { Platform, type KeyboardAvoidingViewProps, type PlatformOSType } from 'react-native'

/**
 * What a dialog surface (the View that wraps a Modal's or a Sheet's children)
 * tells assistive technology.
 *
 * It must **not** set `accessible`. On iOS and Android `accessible={true}`
 * makes the view one accessibility element and its descendants stop being
 * focusable, so VoiceOver and TalkBack landed on a single blank element and
 * could not reach the title, the fields or the actions inside the dialog
 * (Scaffald/SaaS#1492). `accessibilityViewIsModal` is what keeps the screen
 * reader inside the dialog on iOS; it does not need `accessible`. Android has
 * no such prop: the dialog is in its own window, and the surface is marked
 * important so nothing above it hides the subtree.
 *
 * On the web the surface is `role="dialog"` with `aria-modal`; the name
 * (`aria-labelledby` or `aria-label`) is the caller's, see `useDialogName`.
 */
export function getDialogSurfaceProps(os: PlatformOSType = Platform.OS): Record<string, unknown> {
  if (os === 'web') return { role: 'dialog', 'aria-modal': 'true' }
  if (os === 'android') return { importantForAccessibility: 'yes' }
  return { accessibilityViewIsModal: true }
}

/**
 * Props for the `KeyboardAvoidingView` that is the overlay of a Modal or a
 * Sheet (Scaffald/SaaS#1543).
 *
 * iOS: the overlay pads its bottom edge by the keyboard's overlap, so a
 * bottom sheet rides up on the keyboard and a centred dialog re-centres in
 * the space that is left, and neither is taller than that space.
 *
 * Android: no behaviour. A React Native `Modal` is its own window and resizes
 * for the keyboard itself; padding as well would count the keyboard twice.
 *
 * Web: `KeyboardAvoidingView` is a plain View there; the browser scrolls a
 * focused field into view.
 */
export function getOverlayKeyboardProps(
  avoidKeyboard: boolean,
  os: PlatformOSType = Platform.OS
): Pick<KeyboardAvoidingViewProps, 'behavior' | 'enabled'> {
  const active = avoidKeyboard && os === 'ios'
  return { behavior: active ? 'padding' : undefined, enabled: active }
}
