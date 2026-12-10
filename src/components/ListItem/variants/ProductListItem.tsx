/**
 * ProductListItem component
 * Product list item with logo, tags, and action button
 *
 * @example
 * ```tsx
 * import { ProductListItem } from '@scaffald/ui'
 *
 * <ProductListItem
 *   name="Product Name"
 *   logoSrc="https://example.com/logo.png"
 *   tags={['Tag 1', 'Tag 2', 'Tag 3']}
 *   count={42}
 *   onActionPress={() => console.log('Action')}
 * />
 * ```
 */

import type { TextStyle } from 'react-native'
import { View, Text, Pressable, Image } from 'react-native'
import { ArrowUpRight } from 'lucide-react-native'
import type { ProductProps } from '../ListItem.types'
import { getListItemStyles } from '../ListItem.styles'
import { useThemeContext } from '../../../theme'
import { Chip } from '../../Chip'
import { spacing } from '../../../tokens/spacing'

export function ProductListItem({
  logo,
  logoSrc,
  name,
  tags,
  count,
  onActionPress,
  onPress,
  style,
  accessibilityLabel,
}: Omit<ProductProps, 'variant'>) {
  const { theme, tokens } = useThemeContext()
  const { colors, borderRadius, typographyVariants } = tokens
  const styles = getListItemStyles('product', theme, tokens)

  return (
    <View style={[styles.container, style]}>
      {/* Logo */}
      <View style={styles.leftSection}>
        {logo || (logoSrc && <Image source={{ uri: logoSrc }} style={{ width: 48, height: 48, borderRadius: borderRadius.s }} />) || (
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: borderRadius.s,
              backgroundColor: theme === 'dark' ? colors.primary[500] : colors.primary[600],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.white, fontSize: 24 }}>*</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.contentSection}>
        <Text style={styles.title}>{name}</Text>
        {/* Tags */}
        {tags && tags.length > 0 && (
          <View style={{ flexDirection: 'row', gap: spacing[6], flexWrap: 'wrap' }}>
            {tags.map((tag, index) => (
              <Chip key={index} size="sm" type="default">
                {tag}
              </Chip>
            ))}
          </View>
        )}
      </View>

      {/* Action button with count */}
      {onActionPress && (
        <View style={styles.rightSection}>
          <Pressable
            onPress={onActionPress}
            style={{
              width: 48,
              height: 48,
              borderWidth: 1,
              borderColor: colors.border[theme].default,
              borderRadius: borderRadius.s,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: spacing[4],
            }}
          >
            <ArrowUpRight size={16} color={colors.icon[theme].subtle} />
            {count !== undefined && (
              <Text
                style={{
                  fontFamily: typographyVariants.paragraphSSemiBold.fontFamily,
                  fontSize: typographyVariants.paragraphSSemiBold.fontSize,
                  fontWeight: typographyVariants.paragraphSSemiBold.fontWeight as TextStyle['fontWeight'],
                  lineHeight: typographyVariants.paragraphSSemiBold.lineHeight,
                  letterSpacing: typographyVariants.paragraphSSemiBold.letterSpacing,
                  color: colors.text[theme].primary,
                }}
              >
                {count}
              </Text>
            )}
          </Pressable>
        </View>
      )}
    </View>
  )
}
