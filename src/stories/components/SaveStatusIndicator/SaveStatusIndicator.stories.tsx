/**
 * SaveStatusIndicator — autosave feedback beside a form title. Announced
 * politely; colour carries the tone, never the only signal.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { StyleSheet, Text, View } from 'react-native'
import { SaveStatusIndicator } from '../../../components/SaveStatusIndicator'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/SaveStatusIndicator',
  component: SaveStatusIndicator,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    status: { control: 'inline-radio', options: ['idle', 'saving', 'saved', 'error'] },
  },
} satisfies Meta<typeof SaveStatusIndicator>

export default meta
type Story = StoryObj<typeof meta>

const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000)

export const Saved: Story = {
  args: { status: 'saved', lastSavedAt: twoMinutesAgo, autoHideDuration: 3_600_000 },
}

export const AllStatuses: Story = {
  args: { status: 'saved' },
  render: () => {
    const Row = ({ label, children }: { label: string; children: React.ReactNode }) => {
      const { theme } = useThemeContext()
      return (
        <View style={[styles.row, { borderBottomColor: colors.border[theme].subtle }]}>
          <Text style={[styles.label, { color: colors.text[theme].tertiary }]}>{label}</Text>
          {children}
        </View>
      )
    }
    return (
      <View style={styles.stack}>
        <Row label="idle">
          <SaveStatusIndicator status="idle" lastSavedAt={twoMinutesAgo} />
        </Row>
        <Row label="saving">
          <SaveStatusIndicator status="saving" />
        </Row>
        <Row label="saved">
          <SaveStatusIndicator status="saved" lastSavedAt={twoMinutesAgo} autoHideDuration={3_600_000} />
        </Row>
        <Row label="error">
          <SaveStatusIndicator status="error" error="Couldn't save — retrying" />
        </Row>
      </View>
    )
  },
}

const styles = StyleSheet.create({
  stack: { maxWidth: 420 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 44,
    borderBottomWidth: 1,
  },
  label: { width: 64, fontSize: fontSize.xs, fontWeight: fontWeight.medium },
})
