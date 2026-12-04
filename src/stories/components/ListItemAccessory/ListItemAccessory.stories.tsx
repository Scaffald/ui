/**
 * ListItemAccessory — the trailing slot of a list row: detail text,
 * a check, info, a disclosure chevron, a symbol or a switch.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ListItemAccessory } from '../../../components/ListItemAccessory'
import type { ListItemAccessoryType } from '../../../components/ListItemAccessory'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize } from '../../../tokens/typography'

const meta = {
  title: 'Components/ListItemAccessory',
  component: ListItemAccessory,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { type: 'disclosure' },
  argTypes: {
    type: {
      control: 'select',
      options: ['detail', 'checkmark', 'info', 'disclosure', 'symbol', 'toggle'],
    },
  },
} satisfies Meta<typeof ListItemAccessory>

export default meta
type Story = StoryObj<typeof meta>

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <View style={[styles.row, { borderBottomColor: colors.border[theme].subtle }]}>
      <Text style={[styles.label, { color: colors.text[theme].primary }]}>{label}</Text>
      {children}
    </View>
  )
}

export const Default: Story = {}

export const AllTypes: Story = {
  render: () => {
    const [on, setOn] = useState(true)
    const types: { type: ListItemAccessoryType; label: string; extra?: object }[] = [
      { type: 'detail', label: 'Detail', extra: { detail: '12 crews', showDetail: true } },
      { type: 'checkmark', label: 'Checkmark (row selected)', extra: { selected: true } },
      { type: 'checkmark', label: 'Checkmark', extra: { selected: false } },
      { type: 'info', label: 'Info' },
      { type: 'disclosure', label: 'Disclosure', extra: { detail: 'Electrical', showDetail: true } },
      { type: 'symbol', label: 'Symbol', extra: { symbol: '⌘K' } },
    ]
    return (
      <View style={styles.list}>
        {types.map((t) => (
          <Row key={t.label} label={t.label}>
            <ListItemAccessory type={t.type} {...t.extra} />
          </Row>
        ))}
        <Row label="Toggle">
          <ListItemAccessory type="toggle" accessibilityLabel="Notifications" checked={on} onToggleChange={setOn} />
        </Row>
      </View>
    )
  },
}

const styles = StyleSheet.create({
  list: { maxWidth: 420 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    borderBottomWidth: 1,
  },
  label: { fontSize: fontSize.md },
})
