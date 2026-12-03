/**
 * Brand marks for social sign-in: IconApple and IconGoogle.
 */

import type { Meta, StoryObj } from '@storybook/react'
import { View, StyleSheet } from 'react-native'
import { IconApple, IconGoogle } from '../../../components/Icons'
import { Text } from '../../../components/Typography'

const meta: Meta = {
  title: 'Components/Icons',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Brand logos. Both default to the theme\'s primary text colour so they read in dark mode. IconGoogle takes `multicolor` for the four-colour G that Google\'s sign-in guidelines ask for on a neutral button.',
      },
    },
  },
}

export default meta
type Story = StoryObj

const SIZES = [16, 20, 24, 32]

export const BrandMarks: Story = {
  name: 'Brand marks',
  render: () => (
    <View style={{ gap: 24 }}>
      {(
        [
          ['IconApple', (s: number) => <IconApple size={s} />],
          ['IconGoogle', (s: number) => <IconGoogle size={s} />],
          ['IconGoogle multicolor', (s: number) => <IconGoogle size={s} multicolor />],
        ] as const
      ).map(([name, render]) => (
        <View key={name} style={styles.row}>
          <View style={{ width: 180 }}>
            <Text size="xs" color="tertiary" mono>
              {name}
            </Text>
          </View>
          {SIZES.map((s) => (
            <View key={s} style={styles.cell}>
              {render(s)}
            </View>
          ))}
        </View>
      ))}
      <Text size="xs" color="tertiary" mono>
        16 · 20 · 24 · 32
      </Text>
    </View>
  ),
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 20, flexWrap: 'wrap' },
  cell: { width: 40, alignItems: 'center' },
})
