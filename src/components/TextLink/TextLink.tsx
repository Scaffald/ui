/**
 * TextLink — the one text link.
 *
 * The SCF prototype has a single idiom for "go somewhere from here" in prose
 * and section headers: accent text with a trailing "→", underlined on hover.
 * The app had five hand-rolled versions at three sizes and two colours
 * (Scaffald/SaaS#981); this is the one they collapse into.
 *
 * @example
 * ```tsx
 * <TextLink href="/jobs">See all</TextLink>
 * ```
 */

import { ArrowRight } from 'lucide-react-native'
import { Pressable, StyleSheet, View, type PressableStateCallbackType } from 'react-native'
import { useThemeContext } from '../../theme'
import { colors } from '../../tokens/colors'
import { borderRadius } from '../../tokens/borders'
import { spacing } from '../../tokens/spacing'
import { duration, easing } from '../../tokens/animations'
import { fontSize, fontWeight, lineHeight, typography } from '../../tokens/typography'
import { webStyle } from '../../utils/webStyles'
import { a11yState } from '../../accessibility/a11yState'
import { controlWebBase, focusRingStyle, useControlInteraction } from '../Button/interaction'
import { Text } from '../Typography/Text'
import type { TextLinkProps } from './TextLink.types'
import { hitSlopProps } from '../../accessibility/hitTarget'
import { useLink } from '../../navigation/link'

// The arrow's one move: 2px forward on hover, colour-speed. Web only.
const arrowMotion = webStyle({ transition: `transform ${duration.faster}ms ${easing.easeOut}` })

export function TextLink({
  children,
  arrow = true,
  size = 'sm',
  tone = 'accent',
  style,
  textStyle,
  accessibilityLabel,
  disabled = false,
  href,
  target,
  rel,
  ...pressableProps
}: TextLinkProps) {
  const { theme } = useThemeContext()
  const isDisabled = !!disabled
  const { isFocusVisible, interactiveProps } = useControlInteraction(isDisabled)
  const link = useLink({ href, target, rel, disabled: isDisabled, onPress: pressableProps.onPress })
  const rest = tone === 'muted' ? colors.text[theme].secondary : colors.text[theme].emphasis
  // Hover/press deepen the ink rather than fading it.
  const active =
    tone === 'muted'
      ? colors.text[theme].primary
      : theme === 'dark'
        ? colors.primary[200]
        : colors.primary[700]
  const iconSize = size === 'md' ? 16 : 14

  return link.wrap(
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? (typeof children === 'string' ? children : undefined)}
      {...a11yState({ disabled: isDisabled || undefined })}
      {...hitSlopProps(6)}
      disabled={isDisabled}
      {...interactiveProps}
      style={[
        styles.root,
        controlWebBase(isDisabled),
        isFocusVisible && focusRingStyle(theme),
        isDisabled && { opacity: 0.5 },
        style,
      ]}
      {...pressableProps}
      {...link.linkProps}
    >
      {({ hovered, pressed }: PressableStateCallbackType & { hovered?: boolean }) => {
        const engaged = !isDisabled && (hovered || pressed)
        const color = engaged ? active : rest
        return (
          <>
            <Text
              style={StyleSheet.flatten([
                styles.text,
                size === 'md' && styles.textMd,
                { color, textDecorationLine: engaged ? 'underline' : 'none' },
                textStyle,
              ])}
            >
              {children}
            </Text>
            {arrow ? (
              <View style={[arrowMotion, { transform: [{ translateX: engaged ? spacing[2] : 0 }] }]}>
                <ArrowRight size={iconSize} color={color} strokeWidth={2} />
              </View>
            ) : null}
          </>
        )
      }}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing[4],
    borderRadius: borderRadius.xxs,
  },
  text: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.semibold,
  },
  textMd: {
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
  },
})
