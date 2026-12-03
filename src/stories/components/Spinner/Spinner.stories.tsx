/**
 * Spinner component stories
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { Text } from '../../../components/Typography/Text'
import { Spinner } from '../../../components/Spinner'
import { ThemeComparison } from '../../../playground'
import { spacing } from '../../../tokens/spacing'
import { typography, fontSize, lineHeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

// Basic spinner
export const Default: Story = {
  args: {
    size: 'md',
    color: 'primary',
  },
}

// Size variants
export const Sizes: Story = {
  render: () => (
    <View style={styles.variantsContainer}>
      <Text style={styles.sectionTitle}>Size Variants</Text>
      <View style={styles.sizeRow}>
        <View style={styles.sizeItem}>
          <Spinner size="xs" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            xs · 12px
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="sm" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            sm · 16px
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="md" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            md · 20px
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="lg" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            lg · 32px
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="xl" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            xl · 48px
          </Text>
        </View>
      </View>
    </View>
  ),
}

// Color variants
export const Colors: Story = {
  render: () => (
    <View style={styles.variantsContainer}>
      <Text style={styles.sectionTitle}>Color Variants</Text>
      <View style={styles.colorRow}>
        <View style={styles.colorItem}>
          <Spinner size="md" color="gray" />
          <Text color="secondary" style={styles.colorLabel}>
            Base Gray
          </Text>
        </View>
        <View style={styles.colorItem}>
          <Spinner size="md" color="primary" />
          <Text color="secondary" style={styles.colorLabel}>
            Primary (Brand)
          </Text>
        </View>
      </View>
    </View>
  ),
}

// All sizes with primary color
export const AllSizesPrimary: Story = {
  render: () => (
    <View style={styles.variantsContainer}>
      <Text style={styles.sectionTitle}>All Sizes - Primary Color</Text>
      <View style={styles.sizeRow}>
        <View style={styles.sizeItem}>
          <Spinner size="xs" color="primary" />
          <Text color="secondary" style={styles.sizeLabel}>
            XS
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="sm" color="primary" />
          <Text color="secondary" style={styles.sizeLabel}>
            SM
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="md" color="primary" />
          <Text color="secondary" style={styles.sizeLabel}>
            MD
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="lg" color="primary" />
          <Text color="secondary" style={styles.sizeLabel}>
            LG
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="xl" color="primary" />
          <Text color="secondary" style={styles.sizeLabel}>
            XL
          </Text>
        </View>
      </View>
    </View>
  ),
}

// All sizes with gray color
export const AllSizesGray: Story = {
  render: () => (
    <View style={styles.variantsContainer}>
      <Text style={styles.sectionTitle}>All Sizes - Base Gray</Text>
      <View style={styles.sizeRow}>
        <View style={styles.sizeItem}>
          <Spinner size="xs" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            XS
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="sm" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            SM
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="md" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            MD
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="lg" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            LG
          </Text>
        </View>
        <View style={styles.sizeItem}>
          <Spinner size="xl" color="gray" />
          <Text color="secondary" style={styles.sizeLabel}>
            XL
          </Text>
        </View>
      </View>
    </View>
  ),
}

// With loading text (matching Figma design)
export const WithLoadingText: Story = {
  render: () => (
    <View style={styles.variantsContainer}>
      <Text style={styles.sectionTitle}>With Loading Text</Text>
      <View style={styles.spinnerWithText}>
        <Spinner size="md" color="gray" />
        <Text color="secondary" style={styles.loadingText}>
          Loading...
        </Text>
      </View>
      <View style={styles.spinnerWithText}>
        <Spinner size="lg" color="primary" />
        <Text color="secondary" style={styles.loadingTextLarge}>
          Loading...
        </Text>
      </View>
    </View>
  ),
}

// Theme comparison
export const ThemeVariants: Story = {
  render: () => (
    <ThemeComparison>
      {() => (
        <View style={styles.variantsContainer}>
          <View style={styles.themeRow}>
            <View style={styles.themeItem}>
              <Spinner size="md" color="gray" />
              <Text color="secondary" style={styles.themeLabel}>
                Gray
              </Text>
            </View>
            <View style={styles.themeItem}>
              <Spinner size="md" color="primary" />
              <Text color="secondary" style={styles.themeLabel}>
                Primary
              </Text>
            </View>
          </View>
        </View>
      )}
    </ThemeComparison>
  ),
}

// Visibility toggle
export const Visibility: Story = {
  render: () => (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Visibility Control</Text>
      <View style={styles.visibilityRow}>
        <View style={styles.visibilityItem}>
          <Spinner size="md" color="primary" visible={true} />
          <Text color="secondary" style={styles.visibilityLabel}>
            Visible
          </Text>
        </View>
        <View style={styles.visibilityItem}>
          <Spinner size="md" color="primary" visible={false} />
          <Text color="secondary" style={styles.visibilityLabel}>
            Hidden
          </Text>
        </View>
      </View>
    </View>
  ),
}

const styles = StyleSheet.create({
  container: {
    padding: spacing[16],
    alignItems: 'center',
  },
  variantsContainer: {
    gap: spacing[24],
    padding: spacing[16],
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: typography.h6.fontFamily,
    fontSize: typography.h6.fontSize,
    fontWeight: typography.h6.fontWeight,
    lineHeight: typography.h6.lineHeight,
    marginBottom: spacing[8],
  },
  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[24],
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  sizeItem: {
    alignItems: 'center',
    gap: spacing[12],
    minWidth: 100,
  },
  sizeLabel: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: typography.small.lineHeight,
    textAlign: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[32],
    justifyContent: 'center',
  },
  colorItem: {
    alignItems: 'center',
    gap: spacing[16],
  },
  colorLabel: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.md,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: lineHeight.md,
    textAlign: 'center',
  },
  spinnerWithText: {
    alignItems: 'center',
    gap: spacing[12],
  },
  loadingText: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: typography.small.lineHeight,
    textAlign: 'center',
  },
  loadingTextLarge: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.md,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: lineHeight.md,
    textAlign: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[32],
    justifyContent: 'center',
  },
  themeItem: {
    alignItems: 'center',
    gap: spacing[16],
  },
  themeLabel: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: fontSize.md,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: lineHeight.md,
    textAlign: 'center',
  },
  visibilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[32],
    justifyContent: 'center',
  },
  visibilityItem: {
    alignItems: 'center',
    gap: spacing[16],
    width: 80,
    height: 80,
    justifyContent: 'center',
  },
  visibilityLabel: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: typography.small.fontSize,
    fontWeight: typography.bodyMedium.fontWeight,
    lineHeight: typography.small.lineHeight,
    textAlign: 'center',
  },
})
