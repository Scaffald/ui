/**
 * PageControl — the page dots under a pager. Each dot is a button with its
 * own name and `aria-current` on the page you are on.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { PageControl } from '../../../components/PageControl'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/PageControl',
  component: PageControl,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { totalPages: 5, currentPage: 1 },
  argTypes: { variant: { control: 'inline-radio', options: ['dots', 'pill'] } },
} satisfies Meta<typeof PageControl>

export default meta
type Story = StoryObj<typeof meta>

function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <View style={styles.item}>
      <Text style={[styles.label, { color: colors.text[theme].tertiary }]}>{label}</Text>
      {children}
    </View>
  )
}

export const Default: Story = {
  render: (args) => {
    const [page, setPage] = useState(args.currentPage)
    return <PageControl {...args} currentPage={page} onPageChange={setPage} />
  },
}

export const Variants: Story = {
  render: () => (
    <View style={styles.stack}>
      <Labelled label="dots · 3 pages">
        <PageControl totalPages={3} currentPage={0} onPageChange={() => {}} />
      </Labelled>
      <Labelled label="dots · 8 pages (edges compress)">
        <PageControl totalPages={8} currentPage={4} onPageChange={() => {}} />
      </Labelled>
      <Labelled label="pill">
        <PageControl totalPages={5} currentPage={2} variant="pill" onPageChange={() => {}} />
      </Labelled>
      <Labelled label="read-only (no onPageChange)">
        <PageControl totalPages={4} currentPage={1} />
      </Labelled>
    </View>
  ),
}

const styles = StyleSheet.create({
  stack: { gap: 24, alignItems: 'flex-start' },
  item: { gap: 8 },
  label: { fontSize: fontSize.xs, fontWeight: fontWeight.medium },
})
