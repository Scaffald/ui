/**
 * The Done bar for iOS keyboards that have no return key (Scaffald/SaaS#1462).
 *
 * The iOS number, decimal and phone pads have no return key, so once one is up
 * there is no way to put it away: the keyboard covers the rest of the form and
 * the Post button. `Input` attaches this bar above those keyboards by default
 * (`doneAccessory={false}` opts out). Android's pads carry their own action key,
 * and web has no on-screen keyboard to manage, so it renders nothing there.
 */

import type { ComponentType, ReactNode } from 'react'
import { Keyboard, Platform, Pressable, Text, View } from 'react-native'
import type { InputModeOptions, KeyboardTypeOptions } from 'react-native'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { borderWidth } from '../../tokens/borders'
import { fontSize, fontWeight } from '../../tokens/typography'
import { spacing } from '../../tokens/spacing'

/** iOS keyboards without a return key. */
const PADS_WITHOUT_RETURN = new Set<string>([
  'numeric',
  'number-pad',
  'decimal-pad',
  'phone-pad',
  'ascii-capable-number-pad',
])

/** `inputMode` values that bring up the same pads. */
const INPUT_MODES_WITHOUT_RETURN = new Set<string>(['numeric', 'decimal', 'tel'])

/**
 * Whether an input needs the Done bar: on iOS, for a keyboard with no return
 * key, unless the caller attached its own accessory.
 */
export function needsDoneAccessory({
  platformOS,
  keyboardType,
  inputMode,
  multiline,
}: {
  platformOS: string
  keyboardType?: KeyboardTypeOptions
  inputMode?: InputModeOptions
  multiline?: boolean
}): boolean {
  if (platformOS !== 'ios' || multiline) return false
  if (keyboardType && PADS_WITHOUT_RETURN.has(keyboardType)) return true
  // inputMode wins over keyboardType in RN, but only when keyboardType is unset.
  if (!keyboardType && inputMode && INPUT_MODES_WITHOUT_RETURN.has(inputMode)) return true
  return false
}

export function KeyboardDoneAccessory({
  nativeID,
  label = 'Done',
}: {
  nativeID: string
  label?: string
}) {
  const { theme } = useThemeContext()
  if (Platform.OS !== 'ios') return null
  // iOS-only, and react-native-web has no such export: a static import (even
  // `import * as`) fails the docs site's webpack build, so require it here.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const InputAccessoryView = require('react-native').InputAccessoryView as
    | ComponentType<{ nativeID: string; children?: ReactNode }>
    | undefined
  if (!InputAccessoryView) return null
  return (
    <InputAccessoryView nativeID={nativeID}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          paddingHorizontal: spacing[8],
          backgroundColor: colors.bg[theme].subtle,
          borderTopWidth: borderWidth.thin,
          borderTopColor: colors.border[theme].default,
        }}
      >
        <Pressable
          onPress={() => Keyboard.dismiss()}
          accessibilityRole="button"
          accessibilityLabel={label}
          testID="keyboard-done"
          hitSlop={spacing[8]}
          style={({ pressed }) => ({
            paddingVertical: spacing[10],
            paddingHorizontal: spacing[12],
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Text
            style={{
              fontSize: fontSize.md,
              fontWeight: fontWeight.semibold,
              color: colors.text[theme].emphasis,
            }}
          >
            {label}
          </Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  )
}
