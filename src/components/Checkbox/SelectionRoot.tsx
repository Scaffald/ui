/**
 * The root of a Checkbox, Radio or Toggle: the pressable control, or, when it
 * is `decorative`, a picture of one.
 *
 * A control drawn inside something that is already the control (a
 * `SelectionCard` is one big checkbox; a menu row is one big menu item) must
 * not be a second one. Nested, a press could reach both handlers and toggle
 * the value twice, the web got a `role="checkbox"` inside a
 * `role="checkbox"`, and a screen reader announced the state twice
 * (Scaffald/SaaS#1493). A decorative control shows `checked` and nothing
 * else: it takes no presses and no focus, and assistive technology does not
 * see it. The parent owns the role, the state and the press.
 */

import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import { spaceKeyProps } from '../../accessibility/spaceKey'

export interface SelectionRootProps extends Omit<PressableProps, 'children' | 'style' | 'onPress'> {
  onPress: () => void
  decorative?: boolean
  style?: StyleProp<ViewStyle>
  children: (state: { pressed: boolean }) => React.ReactNode
}

export function SelectionRoot({ decorative = false, style, children, onPress, ...pressableProps }: SelectionRootProps) {
  if (decorative) {
    return (
      <View
        style={style}
        pointerEvents="none"
        testID={pressableProps.testID}
        // Hidden on every platform: the web, Android, iOS.
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        {children({ pressed: false })}
      </View>
    )
  }
  return (
    <Pressable
      style={style}
      onPress={onPress}
      {...spaceKeyProps(onPress, !!pressableProps.disabled)}
      {...pressableProps}
    >
      {children}
    </Pressable>
  )
}
