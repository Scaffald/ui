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
// From the provider module, not the `theme` barrel: TextLink.test.tsx mocks the
// barrel with a context that has no `tokens`.
import { useThemeContext } from '../../theme/ThemeProvider'
import { spacing } from '../../tokens/spacing'
import { duration, easing } from '../../tokens/animations'
import { fontWeight } from '../../tokens/typography'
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
  const { theme, tokens } = useThemeContext()
  const { colors, fontSize, lineHeight } = tokens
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
        { borderRadius: tokens.borderRadius.xxs },
        controlWebBase(isDisabled),
        isFocusVisible && focusRingStyle(theme, undefined, tokens),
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
                {
                  ...tokens.font('body', fontWeight.semibold),
                  fontSize: size === 'md' ? fontSize.md : fontSize.sm,
                  lineHeight: size === 'md' ? lineHeight.md : lineHeight.sm,
                },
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
    // The corner and the type are added by TextLink, from the theme.
  },
})
