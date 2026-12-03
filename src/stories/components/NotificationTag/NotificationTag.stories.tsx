/**
 * NotificationTag — a count or short status on a row, tab or icon.
 * Kit side of Scaffald/SaaS#1137: every tone resolves per theme, so a tag
 * never turns into a pale box on the dark ground.
 */

import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { NotificationTag } from '../../../components/NotificationTag'
import type { StatusTone } from '../../../components/StatusIndicator'
import { useThemeContext } from '../../../theme'
import { colors } from '../../../tokens/colors'
import { fontSize, fontWeight } from '../../../tokens/typography'

const meta = {
  title: 'Components/NotificationTag',
  component: NotificationTag,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    tone: {
      control: 'select',
      options: ['neutral', 'accent', 'info', 'success', 'warning', 'attention', 'error'],
    },
  },
} satisfies Meta<typeof NotificationTag>

export default meta
type Story = StoryObj<typeof meta>

const TONES: StatusTone[] = [
  'neutral',
  'accent',
  'info',
  'success',
  'warning',
  'attention',
  'error',
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useThemeContext()
  return (
    <View style={styles.section}>
      <Text style={[styles.label, { color: colors.text[theme].tertiary }]}>{title}</Text>
      {children}
    </View>
  )
}

export const Default: Story = {
  // Storybook's root is a block box, where the tag's own alignSelf has no
  // flex parent to act on and it stretches to the canvas width. Every real
  // parent is a flex container, so give the canvas one too.
  decorators: [
    (Story) => (
      <View style={{ alignItems: 'flex-start' }}>
        <Story />
      </View>
    ),
  ],
  args: { children: '3', size: 'md' },
}

export const Tones: Story = {
  render: () => (
    <View style={styles.stack}>
      {(['md', 'sm'] as const).map((size) => (
        <Section key={size} title={`Size ${size}`}>
          <View style={styles.row}>
            {TONES.map((tone) => (
              <NotificationTag key={tone} tone={tone} size={size}>
                {tone}
              </NotificationTag>
            ))}
          </View>
        </Section>
      ))}
    </View>
  ),
}

export const Counts: Story = {
  render: () => (
    <Section title="Counts align on tabular figures">
      <View style={styles.row}>
        {['1', '8', '12', '99+'].map((n) => (
          <NotificationTag key={n} tone="accent" accessibilityLabel={`${n} unread`}>
            {n}
          </NotificationTag>
        ))}
        {['1', '8', '12', '99+'].map((n) => (
          <NotificationTag key={`sm-${n}`} tone="neutral" size="sm">
            {n}
          </NotificationTag>
        ))}
      </View>
    </Section>
  ),
}

export const InContext: Story = {
  render: () => {
    const Row = ({ label, tag }: { label: string; tag: ReactNode }) => {
      const { theme } = useThemeContext()
      return (
        <View style={[styles.contextRow, { borderBottomColor: colors.border[theme].subtle }]}>
          <Text style={[styles.contextLabel, { color: colors.text[theme].primary }]}>{label}</Text>
          {tag}
        </View>
      )
    }
    return (
      <View style={styles.context}>
        <Row label="Inbox" tag={<NotificationTag tone="accent">4</NotificationTag>} />
        <Row
          label="Email channel"
          tag={
            <NotificationTag tone="success" size="sm">
              Live
            </NotificationTag>
          }
        />
        <Row
          label="SMS channel"
          tag={
            <NotificationTag tone="attention" size="sm">
              Pending
            </NotificationTag>
          }
        />
        <Row
          label="Webhook"
          tag={
            <NotificationTag tone="error" size="sm">
              Failing
            </NotificationTag>
          }
        />
        <Row label="Push" tag={<NotificationTag size="sm">Off</NotificationTag>} />
      </View>
    )
  },
}

const styles = StyleSheet.create({
  stack: { gap: 24 },
  section: { gap: 12 },
  label: { fontSize: fontSize.xs, fontWeight: fontWeight.medium, letterSpacing: 0.4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  context: { maxWidth: 360 },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  contextLabel: { fontSize: fontSize.md },
})
