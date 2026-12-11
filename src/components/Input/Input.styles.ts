/**
 * Input component styles
 *
 * The box, type and colours come from `field.ts`, the shared field anatomy, so
 * an Input lines up with every select and picker built on the same rules.
 */

import { Platform } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'
import type { ResolvedThemeMode } from '../../tokens/colors'
import { spacing } from '../../tokens/spacing'
import { defaultTheme, type Theme } from '../../theme/createTheme'
import {
  fieldStackGap,
  getFieldBoxStyle,
  getFieldFocusRing,
  getFieldHelperStyle,
  getFieldLabelStyle,
  getFieldPalette,
  getFieldRadius,
  getFieldSizes,
  getFieldTextStyle,
  type FieldSize,
} from './field'
import type { InputState, InputType, InputStyleConfig } from './Input.types'

/**
 * Get input styles based on state, type, disabled status, and theme
 */
export function getInputStyles(
  state: InputState,
  type: InputType,
  disabled: boolean,
  hasExternalAddon: boolean,
  theme: ResolvedThemeMode = 'light',
  size: FieldSize = 'md',
  multiline = false,
  hasExternalAddonEnd = false,
  /** The field has focus whatever `state` says (an errored field keeps its error border and gains an error-tinted ring). */
  alsoFocused = false,
  /** The field is in error whatever `state` says. */
  alsoError = false,
  /** From `useThemeContext()`: the brand's colours, typeface, sizes and corners. */
  tokens: Theme = defaultTheme
): InputStyleConfig {
  const { borderRadius, shadows, boxShadows } = tokens
  const fieldRadius = getFieldRadius(tokens)
  const isError = state === 'error' || alsoError
  const isFocused = state === 'focused' || alsoFocused
  const isHover = state === 'hover'
  const palette = getFieldPalette(theme, tokens)
  const sizeConfig = getFieldSizes(tokens)[size]

  // `width: '100%'` is what makes an Input fill its column, which is the common
  // case. It must NOT be paired with `minWidth: '100%'` / `flexShrink: 0`: those
  // made the width a hard floor, so an Input sharing a Row with a sibling (a
  // search field next to an Export button, say) claimed the whole row and pushed
  // the sibling out of bounds — and no caller could opt out, because `flex: 1`
  // from the outside cannot shrink a box below its own minWidth.
  const baseContainer: ViewStyle = {
    width: '100%',
    maxWidth: '100%',
    flexDirection: 'column',
    gap: fieldStackGap,
    flexShrink: 1,
  }

  const box = getFieldBoxStyle(
    theme,
    size,
    { focused: isFocused, hovered: isHover, error: isError, disabled },
    { multiline },
    tokens
  )

  // Classic carries the hairline button shadow so a field sits slightly proud
  // of a white page. Always include the shadow keys (zeroed when inactive) so
  // iOS doesn't see properties added/removed during focus transitions, which
  // can cause a native layout pass that drops first responder. Dark mode has
  // no use for a drop shadow on an inset surface.
  let shadowStyle: ViewStyle = {}
  if (type === 'classic' && Platform.OS !== 'web') {
    shadowStyle =
      !isFocused && !disabled && theme === 'light'
        ? shadows.button
        : {
            shadowColor: 'transparent',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0,
            shadowRadius: 0,
            elevation: 0,
          }
  }

  // Line: an underline, no box. It keeps the bottom border (so the state
  // colours still read) and drops the surface and the horizontal padding.
  const lineOverrides: ViewStyle =
    type === 'line'
      ? {
          borderRadius: borderRadius.none,
          borderTopWidth: 0,
          borderLeftWidth: 0,
          borderRightWidth: 0,
          paddingHorizontal: 0,
          backgroundColor: 'transparent',
          ...(Platform.OS === 'web' ? ({ boxShadow: 'none' } as ViewStyle) : null),
        }
      : {}

  // Web: the classic shadow joins the focus ring rather than being replaced by it.
  // With an addon the ring belongs to the whole group (see `addonGroup`), so
  // the field itself draws none; otherwise the ring would stop at the seam.
  const anyAddonForShadow = hasExternalAddon || hasExternalAddonEnd
  const webBoxShadow =
    isFocused && !disabled
      ? getFieldFocusRing(theme, isError, tokens)
      : theme === 'light' && !disabled
        ? boxShadows.button
        : 'none'
  const webShadow: ViewStyle =
    Platform.OS === 'web' && type === 'classic'
      ? ({ boxShadow: anyAddonForShadow ? 'none' : webBoxShadow } as ViewStyle)
      : {}

  // Beside an external addon the field takes the rest of the row. It had no
  // flex at all there, so CSS sized it to its content (a short field on web)
  // and Yoga collapsed it to a sliver on iOS (Scaffald/SaaS#1089). `minWidth: 0`
  // lets it shrink below its content so a long value clips instead of
  // pushing the row wider.
  const anyAddon = hasExternalAddon || hasExternalAddonEnd
  const inputContainer: ViewStyle = {
    ...box,
    flex: 1,
    width: anyAddon ? undefined : '100%',
    minWidth: anyAddon ? 0 : '100%',
    ...(hasExternalAddon &&
      type === 'classic' && {
        borderTopLeftRadius: borderRadius.none,
        borderBottomLeftRadius: borderRadius.none,
      }),
    ...(hasExternalAddonEnd &&
      type === 'classic' && {
        borderTopRightRadius: borderRadius.none,
        borderBottomRightRadius: borderRadius.none,
      }),
    ...shadowStyle,
    ...webShadow,
    ...lineOverrides,
  }

  const inputText: TextStyle = {
    ...getFieldTextStyle(theme, size, { disabled }, tokens),
    flex: 1,
    // A browser's input is about 20 characters wide at its narrowest unless
    // told otherwise, so two fields side by side overflowed a phone.
    minWidth: 0,
    padding: 0,
    margin: 0,
    // Multiline grows from the top, and on Android needs telling so.
    ...(multiline && {
      textAlignVertical: 'top',
      minHeight: (sizeConfig.text.lineHeight as number) * 3,
      paddingVertical: spacing[2],
    }),
    // Single-line native fields carry no line-height. UIKit draws a one-line
    // field's text at the bottom of its line box rather than centred in it;
    // at the default text size that is a 4px nudge nobody sees, at the
    // largest accessibility size the descenders were cut off by the border
    // (#1580). Without it the field is as tall as its font and centres.
    ...(!multiline && Platform.OS !== 'web' && { lineHeight: undefined }),
    // Single-line web inputs: keep the caret box the line-height, so the text
    // sits optically centred in the field rather than on a 14px baseline box.
    ...(!multiline && { alignSelf: 'stretch' }),
    // With an addon the row is tight, so a long value (a vanity URL slug)
    // ellipsizes rather than running under the border. iOS's UITextField
    // truncates the tail on its own once the field can shrink.
    ...(anyAddon && {
      minWidth: 0,
      ...(Platform.OS === 'web' && ({ textOverflow: 'ellipsis' } as TextStyle)),
    }),
  }

  const externalAddonContainer: ViewStyle | undefined = anyAddon
    ? {
        backgroundColor: palette.addonBackground,
        borderWidth: 1,
        borderRightWidth: 0,
        borderColor: box.borderColor,
        paddingHorizontal: sizeConfig.paddingHorizontal,
        borderTopLeftRadius: fieldRadius,
        borderBottomLeftRadius: fieldRadius,
        borderTopRightRadius: borderRadius.none,
        borderBottomRightRadius: borderRadius.none,
        minHeight: sizeConfig.height,
        justifyContent: 'center',
      }
    : undefined

  const externalAddonText: TextStyle | undefined = anyAddon
    ? {
        ...getFieldTextStyle(theme, size, {}, tokens),
        color: palette.addonText,
      }
    : undefined

  return {
    container: baseContainer,
    input: inputContainer,
    inputText,
    label: getFieldLabelStyle(theme, disabled, tokens),
    helperText: getFieldHelperStyle(theme, isError ? 'error' : disabled ? 'disabled' : 'default', tokens),
    iconColor: disabled ? palette.iconDisabled : isError ? palette.error : palette.icon,
    iconSize: sizeConfig.iconSize,
    externalAddonContainer,
    externalAddonText,
    addonGroup:
      Platform.OS === 'web' && type === 'classic' && anyAddon
        ? ({ borderRadius: fieldRadius, boxShadow: webBoxShadow } as ViewStyle)
        : undefined,
  }
}

/**
 * Get focus shadow style (web-only, for focus ring)
 * @deprecated The ring is part of `getInputStyles().input` now.
 */
export function getFocusShadowStyle(_state: InputState): ViewStyle | undefined {
  return undefined
}

/**
 * Get focus box shadow (web CSS string)
 * @deprecated The ring is part of `getInputStyles().input` now. For callers
 * that still compose it themselves: pass the theme, or get the light ring.
 */
export function getFocusBoxShadow(
  state: InputState,
  theme: ResolvedThemeMode = 'light',
  tokens: Theme = defaultTheme
): string | undefined {
  if (state === 'focused') {
    return getFieldFocusRing(theme, false, tokens)
  }
  return undefined
}
