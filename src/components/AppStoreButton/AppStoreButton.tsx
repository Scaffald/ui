/**
 * AppStoreButton component
 * Mobile app store download badges
 *
 * @example
 * ```tsx
 * import { AppStoreButton } from '@scaffald/ui'
 *
 * // Apple App Store badge
 * <AppStoreButton store="appStore" onPress={handleAppStorePress} />
 *
 * // Google Play badge
 * <AppStoreButton store="googlePlay" variant="outline" />
 * ```
 */

import { Pressable, View, Text, StyleSheet } from 'react-native'
import { Smartphone } from 'lucide-react-native'
import { spacing } from '../../tokens/spacing'
import { fontWeight } from '../../tokens/typography'
import type { AppStoreButtonProps, AppStore, StoreConfig } from './AppStoreButton.types'
import { useThemeContext } from '../../theme'
import { IconApple } from '../Icons/IconApple'
import { IconGoogle } from '../Icons/IconGoogle'
import { a11yState } from '../../accessibility/a11yState'
import { controlWebBase, focusRingStyle, useControlInteraction } from '../Button/interaction'

/**
 * Store configurations. `width` is the badge's minimum width (the old fixed
 * badge-image widths); the badge grows to fit its own label.
 */
const storeConfigs: Record<AppStore, StoreConfig & { eyebrow: string }> = {
  appStore: { name: 'App Store', eyebrow: 'Download on the', width: 120, height: 40 },
  googlePlay: { name: 'Google Play', eyebrow: 'Get it on', width: 135, height: 40 },
  galaxyStore: { name: 'Galaxy Store', eyebrow: 'Available on', width: 147, height: 40 },
  oneStore: { name: 'ONE store', eyebrow: 'Get it on', width: 135, height: 40 },
  appGallery: { name: 'AppGallery', eyebrow: 'Explore it on', width: 133, height: 40 },
  microsoft: { name: 'Microsoft', eyebrow: 'Get it from', width: 111, height: 40 },
  amazonAppstore: { name: 'Amazon Appstore', eyebrow: 'Available at', width: 137, height: 40 },
  fDroid: { name: 'F-Droid', eyebrow: 'Get it on', width: 112, height: 40 },
}

function StoreGlyph({ store, color }: { store: AppStore; color: string }) {
  if (store === 'appStore') return <IconApple size={20} color={color} />
  if (store === 'googlePlay') return <IconGoogle size={18} color={color} />
  return <Smartphone size={18} color={color} strokeWidth={1.75} />
}

/**
 * A store download badge: glyph, a small eyebrow ("Download on the") and the
 * store's name. It used to render an empty box and leave the artwork to the
 * caller; it now draws a complete, themed badge (official badge artwork can
 * still be supplied by wrapping an image in a Pressable instead).
 */
export function AppStoreButton({
  store,
  variant = 'filled',
  style,
  onPress,
  disabled,
  ...pressableProps
}: AppStoreButtonProps) {
  const config = storeConfigs[store]
  const { theme, tokens } = useThemeContext()
  const { colors } = tokens
  const isDisabled = !!disabled
  const { isHovered, isFocusVisible, interactiveProps } = useControlInteraction(isDisabled)
  const filled = variant === 'filled'
  // A store badge is black in both themes (the stores' own rule); on the
  // dark ground it carries a hairline so its edge does not dissolve.
  const ink = filled ? colors.white : colors.text[theme].primary

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={`${config.eyebrow} ${config.name}`}
      {...a11yState({ disabled: isDisabled || undefined })}
      {...interactiveProps}
      style={({ pressed }) => [
        styles.container,
        controlWebBase(isDisabled),
        {
          minWidth: config.width,
          height: config.height,
          borderRadius: tokens.borderRadius.l,
          backgroundColor: filled ? colors.gray[900] : 'transparent',
          borderColor: filled
            ? theme === 'dark' ? colors.border.dark.default : colors.gray[900]
            : colors.border[theme].emphasis,
        },
        isHovered && { backgroundColor: filled ? colors.gray[800] : colors.bg[theme].muted },
        pressed && !isDisabled && { backgroundColor: filled ? colors.gray[700] : colors.bg[theme].emphasis },
        isDisabled && { opacity: 0.5 },
        isFocusVisible && focusRingStyle(theme, undefined, tokens),
        style,
      ]}
      {...pressableProps}
    >
      <View style={styles.content}>
        <StoreGlyph store={store} color={ink} />
        <View>
          <Text
            style={[
              styles.eyebrow,
              { ...tokens.font('body', fontWeight.regular), fontSize: tokens.fontSize.xxs, color: ink },
            ]} numberOfLines={1}>
            {config.eyebrow}
          </Text>
          <Text
            style={[
              styles.name,
              { ...tokens.font('body', fontWeight.semibold), fontSize: tokens.fontSize.md, color: ink },
            ]} numberOfLines={1}>
            {config.name}
          </Text>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // Corner, typeface and type sizes are added by the component, from the theme.
  container: {
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[12],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[8],
  },
  eyebrow: {
    // Badge type is set tighter than body copy: two lines in a 40px badge.
    lineHeight: 13,
    letterSpacing: 0.2,
  },
  name: {
    lineHeight: 17,
    letterSpacing: -0.2,
  },
})

// Export types
export type { AppStoreButtonProps, AppStore, AppStoreButtonStyle } from './AppStoreButton.types'
