import type { ScrollViewProps } from 'react-native'

/**
 * Keyboard behaviour for the scroller inside a Modal or Sheet
 * (Scaffald/SaaS#1543). The same three props the app's screen scrollers use:
 *
 * - `automaticallyAdjustKeyboardInsets`: iOS insets the scroll content by the
 *   keyboard's overlap, so a focused field can scroll clear of it. Android
 *   pans the window instead and ignores the prop.
 * - `keyboardShouldPersistTaps="handled"`: the first tap on a button or a
 *   suggestion row acts, instead of only dismissing the keyboard.
 * - `keyboardDismissMode="interactive"`: dragging the content down takes the
 *   keyboard with it.
 *
 * This covers content that scrolls. It does not move the overlay itself, so a
 * sheet shorter than the keyboard is still covered by it.
 */
export const overlayScrollKeyboardProps = {
  automaticallyAdjustKeyboardInsets: true,
  keyboardShouldPersistTaps: 'handled',
  keyboardDismissMode: 'interactive',
} as const satisfies Pick<
  ScrollViewProps,
  'automaticallyAdjustKeyboardInsets' | 'keyboardShouldPersistTaps' | 'keyboardDismissMode'
>
