/**
 * Pagination component stories
 */

import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { View, Text, StyleSheet } from 'react-native'
import { ToneText, ToneView } from '../Layout/storyKit'
import { Pagination } from '../../../components/Pagination'
import { ThemeComparison } from '../../../playground'
import { spacing } from '../../../tokens/spacing'

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

// Basic default pagination
export const Default: Story = {
  args: {
    totalPages: 10,
  },
}

// Few pages (no ellipsis needed)
export const FewPages: Story = {
  args: {
    totalPages: 3,
  },
}

// Many pages with ellipsis
export const ManyPages: Story = {
  args: {
    totalPages: 50,
    defaultPage: 25,
  },
}

// Single page (navigation disabled)
export const SinglePage: Story = {
  args: {
    totalPages: 1,
  },
}

// Type Variants
export const TypeVariants: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Type Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>Numbers (Default)</ToneText>
      <Pagination totalPages={10} defaultPage={5} />

      <ToneText tone="tertiary" style={styles.subtitle}>Label</ToneText>
      <Pagination totalPages={10} defaultPage={5} type="label" />
    </View>
  ),
}

// Position Variants
export const PositionVariants: Story = {
  render: () => (
    <View style={styles.fullWidthContainer}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Position Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>Left Aligned</ToneText>
      <View style={styles.fullWidth}>
        <Pagination totalPages={10} defaultPage={5} position="left" />
      </View>

      <ToneText tone="tertiary" style={styles.subtitle}>Center Aligned (Default)</ToneText>
      <View style={styles.fullWidth}>
        <Pagination totalPages={10} defaultPage={5} position="center" />
      </View>

      <ToneText tone="tertiary" style={styles.subtitle}>Right Aligned</ToneText>
      <View style={styles.fullWidth}>
        <Pagination totalPages={10} defaultPage={5} position="right" />
      </View>
    </View>
  ),
}

// Page Radius Variants
export const PageRadiusVariants: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Page Button Radius Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>Rounded (Default)</ToneText>
      <Pagination totalPages={10} defaultPage={5} pageRadius="rounded" />

      <ToneText tone="tertiary" style={styles.subtitle}>Square</ToneText>
      <Pagination totalPages={10} defaultPage={5} pageRadius="square" />
    </View>
  ),
}

// Navigation Button Variants
export const NavigationVariants: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Navigation Button Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>Icon Only (Default)</ToneText>
      <Pagination totalPages={10} defaultPage={5} />

      <ToneText tone="tertiary" style={styles.subtitle}>With Text Labels</ToneText>
      <Pagination totalPages={10} defaultPage={5} showNavText />

      <ToneText tone="tertiary" style={styles.subtitle}>With Borders</ToneText>
      <Pagination totalPages={10} defaultPage={5} showNavBorder />

      <ToneText tone="tertiary" style={styles.subtitle}>With Text and Borders</ToneText>
      <Pagination totalPages={10} defaultPage={5} showNavText showNavBorder />
    </View>
  ),
}

// State Variants
export const StateVariants: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>State Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>First Page (Previous Disabled)</ToneText>
      <Pagination totalPages={10} defaultPage={1} />

      <ToneText tone="tertiary" style={styles.subtitle}>Last Page (Next Disabled)</ToneText>
      <Pagination totalPages={10} defaultPage={10} />

      <ToneText tone="tertiary" style={styles.subtitle}>Fully Disabled</ToneText>
      <Pagination totalPages={10} defaultPage={5} disabled />
    </View>
  ),
}

// Customization - Sibling Count
export const SiblingCountVariants: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Sibling Count Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>siblingCount = 0 (Minimal)</ToneText>
      <Pagination totalPages={20} defaultPage={10} siblingCount={0} />

      <ToneText tone="tertiary" style={styles.subtitle}>siblingCount = 1 (Default)</ToneText>
      <Pagination totalPages={20} defaultPage={10} siblingCount={1} />

      <ToneText tone="tertiary" style={styles.subtitle}>siblingCount = 2</ToneText>
      <Pagination totalPages={20} defaultPage={10} siblingCount={2} />

      <ToneText tone="tertiary" style={styles.subtitle}>siblingCount = 3</ToneText>
      <Pagination totalPages={20} defaultPage={10} siblingCount={3} />
    </View>
  ),
}

// Customization - Boundary Count
export const BoundaryCountVariants: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Boundary Count Variants</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>boundaryCount = 0</ToneText>
      <Pagination totalPages={20} defaultPage={10} boundaryCount={0} />

      <ToneText tone="tertiary" style={styles.subtitle}>boundaryCount = 1 (Default)</ToneText>
      <Pagination totalPages={20} defaultPage={10} boundaryCount={1} />

      <ToneText tone="tertiary" style={styles.subtitle}>boundaryCount = 2</ToneText>
      <Pagination totalPages={20} defaultPage={10} boundaryCount={2} />
    </View>
  ),
}

// Controlled Mode
export const ControlledMode: Story = {
  render: () => {
    const [currentPage, setCurrentPage] = useState(1)

    return (
      <View style={styles.container}>
        <ToneText tone="secondary" style={styles.sectionTitle}>Controlled Pagination</ToneText>
        <ToneText tone="tertiary" style={styles.subtitle}>Current Page: {currentPage}</ToneText>

        <Pagination totalPages={10} currentPage={currentPage} onPageChange={setCurrentPage} />
      </View>
    )
  },
}

// Interactive Demo with Content
export const InteractiveDemo: Story = {
  render: () => {
    const [currentPage, setCurrentPage] = useState(1)
    const totalPages = 8

    return (
      <View style={styles.container}>
        <ToneText tone="secondary" style={styles.sectionTitle}>Interactive Pagination Demo</ToneText>

        {/* Mock content area */}
        <ToneView ground="subtle" style={styles.contentArea}>
          <ToneText tone="primary" style={styles.contentTitle}>Page {currentPage} Content</ToneText>
          <ToneText tone="tertiary" style={styles.contentText}>
            This is the content for page {currentPage} of {totalPages}.
          </ToneText>
          <ToneText tone="tertiary" style={styles.contentText}>
            Use the pagination controls below to navigate between pages.
          </ToneText>
        </ToneView>

        {/* Pagination */}
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </View>
    )
  },
}

// All Combinations Showcase
export const AllCombinations: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>All Combinations Showcase</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>Numbers + Rounded + Nav Text + Borders</ToneText>
      <Pagination
        totalPages={15}
        defaultPage={8}
        type="numbers"
        pageRadius="rounded"
        showNavText
        showNavBorder
      />

      <ToneText tone="tertiary" style={styles.subtitle}>Numbers + Square + Icon Only</ToneText>
      <Pagination totalPages={15} defaultPage={8} type="numbers" pageRadius="square" />

      <ToneText tone="tertiary" style={styles.subtitle}>Label + Nav Text + Borders</ToneText>
      <Pagination
        totalPages={15}
        defaultPage={8}
        type="label"
        showNavText
        showNavBorder
        pageRadius="rounded"
      />

      <ToneText tone="tertiary" style={styles.subtitle}>Label + Icon Only</ToneText>
      <Pagination totalPages={15} defaultPage={8} type="label" />
    </View>
  ),
}

// Edge Cases
export const EdgeCases: Story = {
  render: () => (
    <View style={styles.container}>
      <ToneText tone="secondary" style={styles.sectionTitle}>Edge Cases</ToneText>

      <ToneText tone="tertiary" style={styles.subtitle}>1 Page Total</ToneText>
      <Pagination totalPages={1} />

      <ToneText tone="tertiary" style={styles.subtitle}>2 Pages Total</ToneText>
      <Pagination totalPages={2} defaultPage={1} />

      <ToneText tone="tertiary" style={styles.subtitle}>5 Pages (Ellipsis Edge Case)</ToneText>
      <Pagination totalPages={5} defaultPage={3} />

      <ToneText tone="tertiary" style={styles.subtitle}>7 Pages (Ellipsis Edge Case)</ToneText>
      <Pagination totalPages={7} defaultPage={4} />

      <ToneText tone="tertiary" style={styles.subtitle}>100 Pages (Many Pages)</ToneText>
      <Pagination totalPages={100} defaultPage={50} />
    </View>
  ),
}

// Theme Comparison
export const ThemeComparison_: Story = {
  render: () => (
    <ThemeComparison>
      {() => (
        <View style={styles.themeContainer}>
          <ToneText tone="tertiary" style={styles.subtitle}>Numbers Type</ToneText>
          <Pagination totalPages={10} defaultPage={5} />

          <ToneText tone="tertiary" style={styles.subtitle}>Label Type</ToneText>
          <Pagination totalPages={10} defaultPage={5} type="label" showNavText showNavBorder />

          <ToneText tone="tertiary" style={styles.subtitle}>Square Buttons</ToneText>
          <Pagination totalPages={10} defaultPage={5} pageRadius="square" />

          <ToneText tone="tertiary" style={styles.subtitle}>Disabled State</ToneText>
          <Pagination totalPages={10} defaultPage={5} disabled />
        </View>
      )}
    </ThemeComparison>
  ),
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[16],
    padding: spacing[16],
    minWidth: 600,
  },
  fullWidthContainer: {
    gap: spacing[16],
    padding: spacing[16],
    width: 800,
  },
  fullWidth: {
    width: '100%',
  },
  themeContainer: {
    gap: spacing[12],
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing[8],
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: spacing[8],
  },
  contentArea: {
    padding: spacing[20],
    borderRadius: 8,
    gap: spacing[8],
    marginBottom: spacing[16],
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  contentText: {
    fontSize: 14,
    lineHeight: 20,
  },
})
