/**
 * EcommerceCartPreviewModal component
 * Modal content variant for cart preview with products, quantity controls, and pricing
 * Mapped from Figma Forsured Design System
 *
 * @example
 * ```tsx
 * import { EcommerceCartPreviewModal } from '@scaffald/ui'
 *
 * <EcommerceCartPreviewModal
 *   items={[
 *     {
 *       id: '1',
 *       title: 'iPhone 15',
 *       description: 'Alpine Green - 1TB',
 *       quantity: 1,
 *       price: 190.0,
 *       image: 'https://example.com/iphone.jpg',
 *     },
 *   ]}
 *   onQuantityChange={(id, quantity) => updateQuantity(id, quantity)}
 *   subtotal={1280.0}
 *   tax={12.0}
 *   total={1292.0}
 *   onApplyCoupon={(code) => applyCoupon(code)}
 * />
 * ```
 */

import { useMemo } from 'react'
import { View, Text, Image, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native'
import { Minus, Plus } from 'lucide-react-native'
import type { EcommerceCartPreviewModalProps } from './EcommerceCartPreviewModal.types'
import { useThemeContext } from '../../../theme'
import type { Theme } from '../../../theme/createTheme'
import type { ResolvedThemeMode } from '../../../tokens/colors'
import { spacing } from '../../../tokens/spacing'
import { borderWidth } from '../../../tokens/borders'
import { Button } from '../../Button'

export function EcommerceCartPreviewModal({
  items,
  onQuantityChange,
  onRemove,
  onApplyCoupon,
  subtotal,
  tax,
  total,
  style,
}: EcommerceCartPreviewModalProps) {
  const { theme, tokens } = useThemeContext()

  // Memoized styles
  const productItemBorderStyle = useMemo(() => getProductItemBorder(theme, tokens), [theme, tokens])
  const productTitleStyle = useMemo(() => getProductTitle(theme, tokens), [theme, tokens])
  const productDescriptionStyle = useMemo(() => getProductDescription(theme, tokens), [theme, tokens])
  const quantityControlsStyle = useMemo(() => getQuantityControls(theme, tokens), [theme, tokens])
  const quantityButtonStyle = useMemo(() => getQuantityButton(theme, tokens), [theme, tokens])
  const quantityValueStyle = useMemo(() => getQuantityValue(theme, tokens), [theme, tokens])
  const quantityTextStyle = useMemo(() => getQuantityText(theme, tokens), [theme, tokens])
  const productPriceStyle = useMemo(() => getProductPrice(theme, tokens), [theme, tokens])
  const priceLabelStyle = useMemo(() => getPriceLabel(theme, tokens), [theme, tokens])
  const priceValueStyle = useMemo(() => getPriceValue(theme, tokens), [theme, tokens])
  const totalRowStyle = useMemo(() => getTotalRow(theme, tokens), [theme, tokens])
  const totalLabelStyle = useMemo(() => getTotalLabel(theme, tokens), [theme, tokens])
  const totalValueStyle = useMemo(() => getTotalValue(theme, tokens), [theme, tokens])

  // Format price for display
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <View style={[localStyles.container, style]}>
      {/* Product List */}
      <View style={localStyles.productsContainer}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <View
              key={item.id}
              style={[
                localStyles.productItem,
                !isLast && productItemBorderStyle,
              ]}
            >
              {/* Product Info */}
              <View style={localStyles.productInfo}>
                {/* Product Image */}
                <View style={[localStyles.productImage, { borderRadius: tokens.borderRadius.s }]}>
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={localStyles.productImageContent}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={[
                        localStyles.productImagePlaceholder,
                        { backgroundColor: tokens.colors.gray[300] },
                      ]}
                    />
                  )}
                </View>

                {/* Product Details */}
                <View style={localStyles.productDetails}>
                  <Text style={productTitleStyle}>
                    {item.title}
                  </Text>
                  {item.description && (
                    <Text style={productDescriptionStyle}>
                      {item.description}
                    </Text>
                  )}

                  {/* Quantity Controls */}
                  <View style={quantityControlsStyle}>
                    <Pressable
                      style={quantityButtonStyle}
                      onPress={() => {
                        if (item.quantity > 1) {
                          onQuantityChange(item.id, item.quantity - 1)
                        }
                      }}
                    >
                      <Minus size={20} color={tokens.colors.text[theme].primary} />
                    </Pressable>
                    <View style={quantityValueStyle}>
                      <Text style={quantityTextStyle}>
                        {item.quantity}
                      </Text>
                    </View>
                    <Pressable
                      style={[quantityButtonStyle, { borderRightWidth: 0 }]}
                      onPress={() => onQuantityChange(item.id, item.quantity + 1)}
                    >
                      <Plus size={20} color={tokens.colors.text[theme].primary} />
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* Product Price */}
              <Text style={productPriceStyle}>
                {formatPrice(item.price * item.quantity)}
              </Text>
            </View>
          )
        })}
      </View>

      {/* Coupon Input */}
      {onApplyCoupon && (
        <View style={localStyles.couponContainer}>
          <View style={localStyles.couponInputWrapper}>
            <View style={localStyles.couponInput}>
              {/* Input placeholder - would use actual Input component with value management */}
            </View>
            <Button
              size="sm"
              variant="filled"
              color="primary"
              onPress={() => {
                // Coupon code would be managed via Input value
                onApplyCoupon('')
              }}
            >
              Apply
            </Button>
          </View>
        </View>
      )}

      {/* Price Summary */}
      <View style={localStyles.priceSummary}>
        <View style={localStyles.priceRow}>
          <Text style={priceLabelStyle}>Subtotal</Text>
          <Text style={priceValueStyle}>{formatPrice(subtotal)}</Text>
        </View>
        <View style={localStyles.priceRow}>
          <Text style={priceLabelStyle}>Tax</Text>
          <Text style={priceValueStyle}>+ {formatPrice(tax)}</Text>
        </View>
        <View style={[localStyles.priceRow, totalRowStyle]}>
          <Text style={totalLabelStyle}>Total</Text>
          <Text style={totalValueStyle}>{formatPrice(total)}</Text>
        </View>
      </View>
    </View>
  )
}

// Helper style functions
function getProductItemBorder(theme: ResolvedThemeMode, tokens: Theme): ViewStyle {
  return {
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: tokens.colors.border[theme].default,
    paddingBottom: spacing[16],
  }
}

function getProductTitle(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphMMedium.fontFamily,
    fontSize: tokens.typography.paragraphMMedium.fontSize,
    fontWeight: tokens.typography.paragraphMMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphMMedium.lineHeight,
    color: tokens.colors.text[theme].primary,
  }
}

function getProductDescription(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.body.fontFamily,
    fontSize: tokens.typography.body.fontSize,
    fontWeight: tokens.typography.body.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.body.lineHeight,
    color: tokens.colors.text[theme].secondary,
  }
}

function getQuantityControls(theme: ResolvedThemeMode, tokens: Theme): ViewStyle {
  return {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[8],
    borderWidth: borderWidth.thin,
    borderColor: tokens.colors.border[theme].default,
    borderRadius: tokens.borderRadius.l,
    overflow: 'hidden',
  }
}

function getQuantityButton(theme: ResolvedThemeMode, tokens: Theme): ViewStyle {
  return {
    width: spacing[32],
    height: spacing[32],
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.bg[theme].default,
    borderRightWidth: borderWidth.thin,
    borderRightColor: tokens.colors.border[theme].default,
  }
}

function getQuantityValue(theme: ResolvedThemeMode, tokens: Theme): ViewStyle {
  return {
    minWidth: spacing[48],
    height: spacing[32],
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.bg[theme].default,
    paddingHorizontal: spacing[12],
    borderRightWidth: borderWidth.thin,
    borderRightColor: tokens.colors.border[theme].default,
  }
}

function getQuantityText(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphMMedium.fontFamily,
    fontSize: tokens.typography.paragraphMMedium.fontSize,
    fontWeight: tokens.typography.paragraphMMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphMMedium.lineHeight,
    color: tokens.colors.text[theme].primary,
    textAlign: 'center',
  }
}

function getProductPrice(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphMMedium.fontFamily,
    fontSize: tokens.typography.paragraphMMedium.fontSize,
    fontWeight: tokens.typography.paragraphMMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphMMedium.lineHeight,
    color: tokens.colors.text[theme].primary,
    textAlign: 'right',
    width: 78,
  }
}

function getPriceLabel(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphMMedium.fontFamily,
    fontSize: tokens.typography.body.fontSize,
    fontWeight: tokens.typography.paragraphMMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.body.lineHeight,
    color: tokens.colors.text[theme].secondary,
  }
}

function getPriceValue(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphMMedium.fontFamily,
    fontSize: tokens.typography.paragraphMMedium.fontSize,
    fontWeight: tokens.typography.paragraphMMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphMMedium.lineHeight,
    color: tokens.colors.text[theme].primary,
  }
}

function getTotalRow(theme: ResolvedThemeMode, tokens: Theme): ViewStyle {
  return {
    borderTopWidth: borderWidth.thin,
    borderTopColor: tokens.colors.border[theme].default,
    borderStyle: 'dashed',
    paddingTop: spacing[16],
    marginTop: spacing[12],
  }
}

function getTotalLabel(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphMMedium.fontFamily,
    fontSize: tokens.typography.paragraphMMedium.fontSize,
    fontWeight: tokens.typography.paragraphMMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphMMedium.lineHeight,
    color: tokens.colors.text[theme].secondary,
  }
}

function getTotalValue(theme: ResolvedThemeMode, tokens: Theme): TextStyle {
  return {
    fontFamily: tokens.typography.paragraphLMedium.fontFamily,
    fontSize: tokens.typography.paragraphLMedium.fontSize,
    fontWeight: tokens.typography.paragraphLMedium.fontWeight as TextStyle['fontWeight'],
    lineHeight: tokens.typography.paragraphLMedium.lineHeight,
    color: tokens.colors.text[theme].primary,
  }
}

const localStyles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    gap: spacing[20],
  },
  productsContainer: {
    flexDirection: 'column',
    gap: spacing[20],
    paddingVertical: spacing[16],
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[6],
  },
  productInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[16],
  },
  productImage: {
    width: 82,
    height: 82,
    overflow: 'hidden',
  },
  productImageContent: {
    width: '100%',
    height: '100%',
  },
  productImagePlaceholder: {
    width: '100%',
    height: '100%',
  },
  productDetails: {
    flex: 1,
    flexDirection: 'column',
    gap: spacing[2],
  },
  couponContainer: {
    marginTop: spacing[8],
  },
  couponInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  couponInput: {
    flex: 1,
  },
  priceSummary: {
    flexDirection: 'column',
    gap: spacing[12],
    paddingTop: spacing[12],
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
})
